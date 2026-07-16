import { Injectable } from '@nestjs/common';
import { Ollama } from 'ollama';

@Injectable()
export class AiService {
  async *streamAnswer(question: string): AsyncGenerator<string> {
    const model = process.env.OLLAMA_MODEL || 'qwen3.5:4b-mlx';
    const client = new Ollama({
      host: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
    });

    try {
      const stream = await client.chat({
        model,
        messages: [
          {
            role: 'user',
            content: `你是世界杯信息站的中文足球编辑。请基于可靠的足球常识，简洁回答球迷问题：${question}`,
          },
        ],
        stream: true,
        think: false,
      });

      for await (const chunk of stream) {
        if (chunk.message.content) {
          yield chunk.message.content;
        }
      }
    } catch {
      yield '本地球探暂时离线。请确认 Ollama 已启动，并已运行：ollama run qwen3.5:4b-mlx';
    }
  }
}
