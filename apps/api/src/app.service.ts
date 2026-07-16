import { Injectable } from '@nestjs/common';

import { PrismaService } from './prisma.service';

@Injectable()
export class AppService {
  constructor(private readonly db: PrismaService) {}

  getMatches() {
    return this.db.match.findMany({
      select: {
        id: true,
        kickoff: true,
        homeScore: true,
        awayScore: true,
        status: true,
        venue: true,
        round: true,
        home: { select: { name: true, code: true, flag: true } },
        away: { select: { name: true, code: true, flag: true } },
      },
      orderBy: { kickoff: 'asc' },
    });
  }

  getStandings() {
    return this.db.team.findMany({
      select: {
        name: true,
        code: true,
        flag: true,
        points: true,
        played: true,
        wins: true,
        draws: true,
        losses: true,
        goalsFor: true,
        goalsAgainst: true,
      },
      orderBy: [{ points: 'desc' }, { goalsFor: 'desc' }, { name: 'asc' }],
    });
  }

  getNews() {
    return this.db.news.findMany({
      select: {
        title: true,
        summary: true,
        category: true,
        readTime: true,
      },
      orderBy: { publishedAt: 'desc' },
    });
  }

  getVenues() {
    return this.db.venue.findMany({
      select: { id: true, name: true, city: true, capacity: true, image: true },
      orderBy: { name: 'asc' },
    });
  }

  getPlayers() {
    return this.db.player.findMany({
      orderBy: [{ rating: 'desc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        country: true,
        countryCode: true,
        flag: true,
        avatarUrl: true,
        position: true,
        club: true,
        rating: true,
        pace: true,
        shooting: true,
        passing: true,
        dribbling: true,
        defending: true,
        physical: true,
      },
    });
  }

  getTeamIntelligence() {
    return this.db.team.findMany({
      orderBy: [{ group: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        code: true,
        flag: true,
        group: true,
        headCoach: true,
        formationPrimary: true,
        formationSecondary: true,
        tacticalLabel: true,
        tacticalDescription: true,
        squadStatus: true,
        _count: { select: { players: true } },
      },
    });
  }

  getHistory() {
    return this.db.historicalMatch.findMany({
      select: {
        id: true,
        matchDate: true,
        homeCode: true,
        awayCode: true,
        homeScore: true,
        awayScore: true,
        knockout: true,
        hostCode: true,
        competition: true,
      },
      orderBy: { matchDate: 'desc' },
      take: 50,
    });
  }
}
