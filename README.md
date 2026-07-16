# 世界杯信息站 · World Cup Station

一个面向球迷的 2026 世界杯信息站 MVP，包含赛程、积分榜、新闻聚合和本地 AI 球迷问答。

## Docker 启动（推荐）

Docker 已开启时，直接运行：

```bash
docker compose up --build
```

首次启动后，在另一个终端写入演示数据：

```bash
docker compose exec api npm run db:seed
```

- Web: http://localhost:5173
- API: http://localhost:3000
- PostgreSQL: localhost:5432，用户/密码/数据库均为 `worldcup`

停止服务：

```bash
docker compose down
```

## 本地启动

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

导入 GoalFish 中的世界杯 2026 球员名单（需与 `GoalFish` 项目放在同级目录，或设置 `GOALFISH_PLAYERS_CSV`）：

```bash
npm run data:import:goalfish -w apps/api
npm run data:import:goalfish-context -w apps/api
```

该导入包含 48 支球队和 1176 名球员。俱乐部优先使用 GoalFish 的 `club_fifa` 字段；能力评分为 GoalFish 基于 FM 数据计算的派生值，不代表 FIFA 官方评分。数据来源和数据集版本会保存到数据库的 `source`、`sourceDataset` 字段。

`data:import:goalfish-context` 还会同步 48 支球队的教练、阵型、战术描述和阵容状态，以及 152 场 2024 国际比赛历史数据。前端对应提供球队情报和历史战绩视图。

- Web: http://localhost:5173
- API: http://localhost:3000
- Ollama: 默认读取 `http://localhost:11434`，模型为 `qwen3.5:4b-mlx`

本地启动需要 PostgreSQL，连接配置参考 [apps/api/.env.example]。Docker 中 API 默认通过 `host.docker.internal` 连接宿主机 Ollama；也可以在根目录 `.env` 中覆盖 `OLLAMA_BASE_URL`、`OLLAMA_MODEL` 与 `VITE_API_URL`。
