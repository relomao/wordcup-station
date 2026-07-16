import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function main() {
  const [matchCount, newsCount, venueCount] = await Promise.all([
    db.match.count(),
    db.news.count(),
    db.venue.count(),
  ]);

  if (matchCount || newsCount || venueCount) {
    console.log('部分演示数据已存在，仅补充缺失的数据。');
  }

  const demoTeams = [
    ['阿根廷', 'ARG', '🇦🇷', 'A'],
    ['法国', 'FRA', '🇫🇷', 'A'],
    ['巴西', 'BRA', '🇧🇷', 'B'],
    ['西班牙', 'ESP', '🇪🇸', 'B'],
    ['德国', 'GER', '🇩🇪', 'C'],
    ['日本', 'JPN', '🇯🇵', 'C'],
    ['英格兰', 'ENG', '🏴', 'D'],
    ['葡萄牙', 'POR', '🇵🇹', 'D'],
  ] as const;

  const teams = await Promise.all(
    demoTeams.map(([name, code, flag, group], index) =>
      db.team.upsert({
        where: { code },
        update: {},
        create: {
          name,
          code,
          flag,
          group,
          points: [7, 6, 4, 3, 2, 1, 1, 0][index] ?? 0,
          played: 3,
          wins: 2,
          draws: 0,
          losses: 1,
          goalsFor: 5,
          goalsAgainst: 2,
        },
        select: { id: true, code: true },
      }),
    ),
  );

  const by = Object.fromEntries(teams.map((team) => [team.code, team.id]));

  if (!matchCount) {
    await db.match.createMany({
    data: [
      {
        kickoff: new Date('2026-06-11T03:00:00Z'),
        homeTeamId: by.ARG,
        awayTeamId: by.FRA,
        homeScore: null,
        awayScore: null,
        status: 'upcoming',
        venue: '墨西哥城体育场',
        round: '小组赛 · A组',
      },
      {
        kickoff: new Date('2026-06-12T18:00:00Z'),
        homeTeamId: by.BRA,
        awayTeamId: by.ESP,
        homeScore: null,
        awayScore: null,
        status: 'upcoming',
        venue: '多伦多体育场',
        round: '小组赛 · B组',
      },
      {
        kickoff: new Date('2026-06-10T18:00:00Z'),
        homeTeamId: by.GER,
        awayTeamId: by.JPN,
        homeScore: 2,
        awayScore: 1,
        status: 'finished',
        venue: '休斯敦体育场',
        round: '小组赛 · C组',
      },
    ],
  });

  }

  if (!newsCount) {
    await db.news.createMany({
    data: [
      {
        title: '三座主办城市，三种完全不同的足球性格',
        summary:
          '从墨西哥城的高原节奏，到纽约的霓虹夜场，我们提前走进 2026 世界杯的主场。',
        category: '城市漫游',
        readTime: '6 min read',
        publishedAt: new Date('2026-07-10'),
      },
      {
        title: '为什么这支法国队依然是夺冠第一热门？',
        summary: '年轻天才、成熟中轴线，以及德尚留下的战术遗产。',
        category: '战术拆解',
        readTime: '9 min read',
        publishedAt: new Date('2026-07-08'),
      },
      {
        title: '球迷指南：第一次去现场看世界杯',
        summary: '从购票、交通到球场周边的每一个细节，这份指南请收好。',
        category: '观赛指南',
        readTime: '4 min read',
        publishedAt: new Date('2026-07-05'),
      },
    ],
  });

  }

  if (!venueCount) {
    await db.venue.createMany({
    data: [
      {
        name: '阿兹台克体育场',
        city: '墨西哥城',
        capacity: 87523,
        image: 'azteca',
      },
      {
        name: '大都会体育场',
        city: '纽约 / 新泽西',
        capacity: 82500,
        image: 'metlife',
      },
      {
        name: 'BC Place',
        city: '温哥华',
        capacity: 54500,
        image: 'bcplace',
      },
    ],
    });
  }

  const playerCount = await db.player.count();

  if (!playerCount) {
    await db.player.createMany({
      data: [
        { name: '利昂内尔·梅西', country: '阿根廷', flag: '🇦🇷', position: '前锋', club: '迈阿密国际', rating: 91, pace: 85, shooting: 92, passing: 96, dribbling: 96, defending: 38, physical: 65, teamId: by.ARG },
        { name: '基利安·姆巴佩', country: '法国', flag: '🇫🇷', position: '前锋', club: '皇家马德里', rating: 92, pace: 97, shooting: 92, passing: 85, dribbling: 94, defending: 39, physical: 88, teamId: by.FRA },
        { name: '维尼修斯·儒尼奥尔', country: '巴西', flag: '🇧🇷', position: '边锋', club: '皇家马德里', rating: 90, pace: 95, shooting: 88, passing: 81, dribbling: 94, defending: 32, physical: 79, teamId: by.BRA },
        { name: '裘德·贝林厄姆', country: '英格兰', flag: '🏴', position: '中场', club: '皇家马德里', rating: 90, pace: 82, shooting: 87, passing: 89, dribbling: 88, defending: 78, physical: 85, teamId: by.ENG },
        { name: '罗德里', country: '西班牙', flag: '🇪🇸', position: '中场', club: '曼彻斯特城', rating: 89, pace: 65, shooting: 80, passing: 93, dribbling: 83, defending: 87, physical: 88, teamId: by.ESP },
        { name: '托尼·克罗斯', country: '德国', flag: '🇩🇪', position: '中场', club: '皇家马德里', rating: 88, pace: 54, shooting: 75, passing: 95, dribbling: 81, defending: 70, physical: 65, teamId: by.GER },
        { name: '布鲁诺·费尔南德斯', country: '葡萄牙', flag: '🇵🇹', position: '中场', club: '曼彻斯特联', rating: 88, pace: 76, shooting: 86, passing: 91, dribbling: 84, defending: 64, physical: 74, teamId: by.POR },
        { name: '久保建英', country: '日本', flag: '🇯🇵', position: '边锋', club: '皇家社会', rating: 84, pace: 88, shooting: 78, passing: 84, dribbling: 91, defending: 43, physical: 56, teamId: by.JPN },
      ],
    });
    console.log('球员演示数据已写入。');
  } else {
    console.log('球员数据已存在，跳过球员 seed。');
  }
}

main().finally(() => db.$disconnect());
