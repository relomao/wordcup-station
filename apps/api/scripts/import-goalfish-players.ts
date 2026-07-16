import { createReadStream } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'csv-parse';

import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();
const sourcePath = resolve(
  process.env.GOALFISH_PLAYERS_CSV ||
    '../../../../GoalFish/data/wc2026_squads_cleaned.csv',
);
const sourceDataset = 'wc2026_fifa_v2';

const flags: Record<string, string> = {
  ARG: '🇦🇷',
  AUT: '🇦🇹',
  BRA: '🇧🇷',
  CZE: '🇨🇿',
  ENG: '🏴',
  ESP: '🇪🇸',
  FRA: '🇫🇷',
  GER: '🇩🇪',
  JPN: '🇯🇵',
  POR: '🇵🇹',
};

const teamNames: Record<string, string> = {
  ARG: '阿根廷',
  AUT: '奥地利',
  BRA: '巴西',
  CZE: '捷克',
  ENG: '英格兰',
  ESP: '西班牙',
  FRA: '法国',
  GER: '德国',
  JPN: '日本',
  POR: '葡萄牙',
};

function number(value: string | undefined): number | null {
  if (!value?.trim()) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function integer(value: string | undefined): number | null {
  const parsed = number(value);
  return parsed === null ? null : Math.round(parsed);
}

function position(value: string) {
  const positions: Record<string, string> = {
    GK: '门将',
    CB: '后卫',
    FB: '后卫',
    DM: '中场',
    CM: '中场',
    AM: '中场',
    WG: '边锋',
    ST: '前锋',
  };

  return positions[value] || value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseRatings(value: string | undefined): Record<string, unknown> {
  if (!value) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(value);
    return isRecord(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function ratingValue(ratings: Record<string, unknown>, key: string): number {
  const value = ratings[key];
  return typeof value === 'number' ? value * 5 : 0;
}

async function main() {
  const removedDemoPlayers = await db.player.deleteMany({
    where: { source: 'demo' },
  });

  if (removedDemoPlayers.count) {
    console.log(`已移除旧演示球员：${removedDemoPlayers.count} 条。`);
  }

  const rows: Record<string, string>[] = [];

  await new Promise<void>((resolvePromise, reject) => {
    createReadStream(sourcePath)
      .pipe(parse({ columns: true, bom: true, skip_empty_lines: true }))
      .on('data', (row: Record<string, string>) => rows.push(row))
      .on('end', resolvePromise)
      .on('error', reject);
  });

  let imported = 0;
  let skipped = 0;

  const teamIds = new Map<string, number>();

  for (const row of rows) {
    const teamCode = row.team_iso3?.trim();
    if (!teamCode || teamIds.has(teamCode)) {
      continue;
    }

    const team = await db.team.upsert({
      where: { code: teamCode },
      update: {},
      create: {
        name: teamNames[teamCode] || row.team_fifa,
        code: teamCode,
        flag: flags[teamCode] || '⚽',
        group: '未分组',
      },
      select: { id: true },
    });
    teamIds.set(teamCode, team.id);
  }

  for (const row of rows) {
    const externalId = row.player_external_id?.trim();
    const teamCode = row.team_iso3?.trim();
    const rating = number(row.derived_overall);
    const pace = number(row.derived_pace);
    const shooting = number(row.derived_finishing);
    const passing = number(row.derived_passing);
    const defending = number(row.derived_defense);
    const ratings = parseRatings(row.ratings_json);

    if (!externalId || !teamCode || !row.player_name || rating === null || pace === null || shooting === null || passing === null || defending === null) {
      skipped += 1;
      continue;
    }

    await db.player.upsert({
      where: { externalId },
      update: {
        name: row.player_name,
        country: teamNames[teamCode] || row.team_fifa,
        countryCode: teamCode,
        flag: flags[teamCode] || '⚽',
        avatarUrl: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(row.player_name)}`,
        position: position(row.position_primary),
        club: row.club_fifa || row.club_fm,
        rating,
        pace,
        shooting,
        passing,
        dribbling: ratingValue(ratings, '盘带'),
        defending,
        physical: ratingValue(ratings, '身体'),
        attack: number(row.derived_attack),
        finishing: number(row.derived_finishing),
        setPiece: number(row.derived_set_piece),
        goalkeeper: number(row.derived_gk),
        shirtNumber: integer(row.shirt_number),
        age: integer(row.age),
        heightCm: integer(row.height_cm),
        foot: row.foot || null,
        fifaPositionClass: row.fifa_position_class || null,
        capsIntl: integer(row.caps_intl) || 0,
        goalsIntl: integer(row.goals_intl) || 0,
        source: 'goalfish',
        sourceDataset,
        teamId: teamIds.get(teamCode) || null,
      },
      create: {
        externalId,
        name: row.player_name,
        country: teamNames[teamCode] || row.team_fifa,
        countryCode: teamCode,
        flag: flags[teamCode] || '⚽',
        avatarUrl: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(row.player_name)}`,
        position: position(row.position_primary),
        club: row.club_fifa || row.club_fm,
        rating,
        pace,
        shooting,
        passing,
        dribbling: ratingValue(ratings, '盘带'),
        defending,
        physical: ratingValue(ratings, '身体'),
        attack: number(row.derived_attack),
        finishing: number(row.derived_finishing),
        setPiece: number(row.derived_set_piece),
        goalkeeper: number(row.derived_gk),
        shirtNumber: integer(row.shirt_number),
        age: integer(row.age),
        heightCm: integer(row.height_cm),
        foot: row.foot || null,
        fifaPositionClass: row.fifa_position_class || null,
        capsIntl: integer(row.caps_intl) || 0,
        goalsIntl: integer(row.goals_intl) || 0,
        source: 'goalfish',
        sourceDataset,
        teamId: teamIds.get(teamCode) || null,
      },
    });

    imported += 1;
  }

  console.log(`GoalFish 球员导入完成：${imported} 条，跳过：${skipped} 条。`);
}

main()
  .catch((error) => {
    console.error('GoalFish 球员导入失败。', error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
