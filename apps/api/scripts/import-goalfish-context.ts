import { createReadStream } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'csv-parse';

import { Prisma, PrismaClient } from '@prisma/client';

const db = new PrismaClient();
const root = resolve(process.env.GOALFISH_ROOT || '../../../../GoalFish');
const metadataPath = resolve(root, 'data/wc2026_team_metadata.csv');
const historyPath = resolve(root, 'data/holdout/intl_holdout_2024.csv');
const sourceDataset = 'goalfish_wc2026_context_v1';

const flags: Record<string, string> = {
  ARG: '🇦🇷', AUT: '🇦🇹', BRA: '🇧🇷', CZE: '🇨🇿', ENG: '🏴', ESP: '🇪🇸',
  FRA: '🇫🇷', GER: '🇩🇪', JPN: '🇯🇵', POR: '🇵🇹',
};

function readRows(path: string): Promise<Record<string, string>[]> {
  return new Promise((resolveRows, reject) => {
    const rows: Record<string, string>[] = [];
    createReadStream(path)
      .pipe(parse({ columns: true, bom: true, skip_empty_lines: true }))
      .on('data', (row: Record<string, string>) => rows.push(row))
      .on('end', () => resolveRows(rows))
      .on('error', reject);
  });
}

function integer(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.round(parsed) : 0;
}

function isInputJsonValue(value: unknown): value is Prisma.InputJsonValue {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return true;
  }

  if (Array.isArray(value)) {
    return value.every(isInputJsonValue);
  }

  if (typeof value === 'object' && value !== null) {
    return Object.values(value).every(isInputJsonValue);
  }

  return false;
}

function parseMetadata(value: string | undefined): Prisma.InputJsonValue | typeof Prisma.JsonNull {
  if (!value) {
    return Prisma.JsonNull;
  }

  try {
    const parsed: unknown = JSON.parse(value);
    return isInputJsonValue(parsed) ? parsed : Prisma.JsonNull;
  } catch {
    return Prisma.JsonNull;
  }
}

async function main() {
  const teamRows = await readRows(metadataPath);
  const historyRows = await readRows(historyPath);
  const teamIds = new Map(
    (await db.team.findMany({ select: { id: true, code: true } })).map((team) => [team.code, team.id]),
  );

  for (const row of teamRows) {
    const code = row.team_iso3;
    if (!code) continue;

    const team = await db.team.upsert({
      where: { code },
      update: {
        name: row.team_zh || row.team_fifa,
        flag: flags[code] || '⚽',
        group: row.group_label || '未分组',
        headCoach: row.head_coach || null,
        formationPrimary: row.formation_primary || null,
        formationSecondary: row.formation_secondary || null,
        tacticalLabel: row.tactical_label || null,
        tacticalDescription: row.tactical_description || null,
        keyPlayerUids: row.key_player_uids || null,
        squadStatus: row.squad_status || null,
        source: 'goalfish',
        sourceDataset,
        metadataJson: parseMetadata(row.metadata_json),
      },
      create: {
        name: row.team_zh || row.team_fifa,
        code,
        flag: flags[code] || '⚽',
        group: row.group_label || '未分组',
        headCoach: row.head_coach || null,
        formationPrimary: row.formation_primary || null,
        formationSecondary: row.formation_secondary || null,
        tacticalLabel: row.tactical_label || null,
        tacticalDescription: row.tactical_description || null,
        keyPlayerUids: row.key_player_uids || null,
        squadStatus: row.squad_status || null,
        source: 'goalfish',
        sourceDataset,
        metadataJson: parseMetadata(row.metadata_json),
      },
      select: { id: true },
    });
    teamIds.set(code, team.id);
  }

  for (const row of historyRows) {
    const externalKey = `${row.date}-${row.home_iso3}-${row.away_iso3}-${row.competition}`;
    await db.historicalMatch.upsert({
      where: { externalKey },
      update: {
        matchDate: new Date(row.date),
        homeCode: row.home_iso3,
        awayCode: row.away_iso3,
        homeScore: integer(row.home_score),
        awayScore: integer(row.away_score),
        knockout: row.knockout === 'true',
        hostCode: row.host_iso3 || null,
        competition: row.competition,
        source: 'goalfish',
        sourceDataset,
      },
      create: {
        externalKey,
        matchDate: new Date(row.date),
        homeCode: row.home_iso3,
        awayCode: row.away_iso3,
        homeScore: integer(row.home_score),
        awayScore: integer(row.away_score),
        knockout: row.knockout === 'true',
        hostCode: row.host_iso3 || null,
        competition: row.competition,
        source: 'goalfish',
        sourceDataset,
      },
    });
  }

  console.log(`GoalFish 上下文导入完成：球队 ${teamRows.length} 条，历史比赛 ${historyRows.length} 条。`);
}

main()
  .catch((error) => {
    console.error('GoalFish 上下文导入失败。', error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
