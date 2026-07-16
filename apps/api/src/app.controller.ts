import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import type { Response } from 'express';

import { AiService } from './ai.service';
import { AppService } from './app.service';
import { AskDto } from './dto/ask.dto';

@Controller()
export class AppController {
  constructor(
    private readonly app: AppService,
    private readonly ai: AiService,
  ) {}

  @Get('health')
  health(): { ok: true; service: string } {
    return { ok: true, service: 'world-cup-api' };
  }

  @Get('api/matches')
  matches() {
    return this.app.getMatches();
  }

  @Get('api/standings')
  standings() {
    return this.app.getStandings();
  }

  @Get('api/news')
  news() {
    return this.app.getNews();
  }

  @Get('api/venues')
  venues() {
    return this.app.getVenues();
  }

  @Get('api/players')
  players() {
    return this.app.getPlayers();
  }

  @Get('api/team-intelligence')
  teamIntelligence() {
    return this.app.getTeamIntelligence();
  }

  @Get('api/history')
  history() {
    return this.app.getHistory();
  }

  @Post('api/ai/ask')
  async ask(@Body() body: AskDto, @Res() response: Response): Promise<void> {
    response.status(200);
    response.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    response.setHeader('Cache-Control', 'no-cache, no-transform');
    response.setHeader('Connection', 'keep-alive');
    response.setHeader('X-Accel-Buffering', 'no');
    response.flushHeaders();

    let closed = false;
    const onClose = () => {
      closed = true;
    };
    response.on('close', onClose);

    const heartbeat = setInterval(() => {
      if (!closed && !response.writableEnded) {
        response.write(': keep-alive\n\n');
      }
    }, 10_000);

    try {
      response.write('data: {"ready":true}\n\n');

      for await (const text of this.ai.streamAnswer(body.question.trim())) {
        if (closed || response.writableEnded) {
          break;
        }

        response.write(`data: ${JSON.stringify({ text })}\n\n`);
      }

      if (!closed && !response.writableEnded) {
        response.write('data: {"done":true}\n\n');
      }
    } finally {
      clearInterval(heartbeat);
      response.removeListener('close', onClose);
      if (!response.writableEnded) {
        response.end();
      }
    }
  }
}
