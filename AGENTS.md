# AGENTS.md

## 项目定位

World Cup Station 是面向球迷的 2026 世界杯信息站 MVP，计划提供赛程、积分榜、新闻聚合和本地 AI 问答。

项目采用 npm workspaces monorepo：

```text
apps/
  web/                    # React + Vite 前端，详见 apps/web/AGENTS.md
  api/                    # NestJS + Prisma 后端，详见 apps/api/AGENTS.md
docker-compose.yml        # Web、API、PostgreSQL 编排
```

目标优先级：数据正确、交互清晰、权限和敏感信息安全、改动可维护。当前是 MVP，新增抽象应以实际复用为依据，避免为未来需求过度设计。

## 通用工程规范

- TypeScript 使用 strict 模式。禁止用 `any` 绕过类型检查；优先使用具体类型、泛型、类型守卫或 `unknown`。
- 使用 2 个空格缩进、单引号、分号和 LF 换行；删除未使用的 import。JSON/YAML 使用 2 个空格。
- 类型、接口和枚举使用 PascalCase；变量、函数和 hooks 使用 camelCase；真正的模块级常量使用 SCREAMING_SNAKE_CASE。
- 类型命名不加 `I` 前缀。`type` 用于联合/映射/工具类型，`interface` 用于对象结构或可扩展契约。
- 公共函数和复杂函数应显式声明返回类型；避免滥用类型断言 `as`，先做类型收窄。
- 优先使用 `?.`、`??` 和不可变状态更新；避免嵌套三元表达式、魔术数字以及没有证据的性能优化。
- 新增功能优先按领域组织，例如 `matches`、`teams`、`news`、`ai`，避免形成过大的页面或通用文件。
- 尚未安装的库不得在代码中假定存在。引入 Zustand、React Hook Form、Zod、Shadcn/ui、CSS Modules 等依赖后，应统一全项目用法，并同步更新 package 配置和对应规则文件。

## 安全与数据保护

- Ollama、LangChain、数据库连接和所有服务端密钥只能在 API 中使用，不得暴露给 Web。
- Web 环境变量必须使用 `VITE_` 前缀；不得把服务端配置、密码、token 或 API key 注入前端构建。
- token 按项目既有认证策略存储和传递；不得打印或提交密码、token、API key、本地 `.env` 或其他敏感信息。仅提交 `.env.example`。
- 仅靠前端隐藏按钮或路由不构成安全控制；敏感操作必须由 API 再次校验身份和权限。
- 用户可见错误要可理解，不能直接展示后端堆栈、数据库错误或内部配置；服务端日志也不得记录敏感值。
- 外部数据源和 AI 服务必须考虑超时、不可用、空响应、重复数据和部分失败。
- 富文本展示前必须确认已完成 XSS 过滤；文件上传若加入，必须限制类型和大小，并处理失败回滚。

## 文件和环境约定

- 目录使用小写短横线或领域复数名；避免 `misc`、`utils2` 等含义模糊的目录。
- 测试文件与被测文件同目录，使用 `*.spec.ts` 或 `*.test.ts(x)`。
- API 配置参考 `apps/api/.env.example`，至少检查 `DATABASE_URL`、`OLLAMA_BASE_URL`、`OLLAMA_MODEL`、`PORT`；Web 使用 `VITE_API_URL`。
- Prisma schema 是数据库模型的唯一事实来源。修改 schema 后必须检查 seed、关联关系、排序、空值处理，并重新生成 Prisma 客户端或执行 `db:push` 等对应的数据库同步检查。

## 常用命令

在仓库根目录执行：

```bash
npm install
npm run dev
npm run start
npm run stop
npm run build
npm run db:push
npm run db:seed
npm run data:import:goalfish -w apps/api
npm run data:import:goalfish-context -w apps/api
npm run docker:up
npm run docker:down
```

单独运行 workspace：

```bash
npm run dev -w apps/web
npm run dev -w apps/api
npm run build -w apps/web
npm run build -w apps/api
npm run db:push -w apps/api
npm run db:seed -w apps/api
```

默认地址：Web `http://localhost:5173`，API `http://localhost:3000`，PostgreSQL `localhost:5432`，Ollama `http://localhost:11434`。

当前 package scripts 尚未提供统一 lint、format 和 test 命令。新增这些工具时，优先在根目录提供统一脚本并同步更新本文件；在此之前至少执行受影响 workspace 的 TypeScript/build 检查。

## 开发流程与验证

- 每个feature 必须要有 spec、design、plan、tasks
- 开发前先阅读spec和既有代码
- 先阅读相关模块、schema、seed、API client、路由和现有调用方，再开始修改。
- 保持改动聚焦，优先复用已有组件、类型、service 和设计令牌；不要为了格式化产生无关 diff。
- 涉及接口或数据库契约时，先检查调用方，并在变更说明中写明响应兼容性、迁移步骤和影响范围。
- 完成功能后运行受影响 workspace 的 build；涉及 Prisma 时额外运行 `db:push` 或等价 schema 检查。
- 验证成功、空数据、输入错误、网络失败、重复提交、权限失败和关键边界；涉及 AI 时验证 Ollama 离线场景。
- 新增或修复共享逻辑应补充回归测试。若项目尚无测试基础设施，在变更说明中记录实际验证方式和剩余风险。
- 提交前检查 diff，确认没有 node_modules、构建产物、数据库文件、本地环境文件或敏感信息。

## Git 与协作安全

- 不执行 `git commit`、`git push`等操作
- 不执行 `git reset --hard`、`git checkout --` 或删除用户现有修改等破坏性操作。
- 不修改与当前任务无关的文件。
- 提交信息使用简短、明确的祈使句，建议格式：`type(scope): summary`，例如 `fix(api): handle offline ollama`。
- 推荐 type：`feat`、`fix`、`refactor`、`docs`、`test`、`chore`。
- 生成代码时应提供完整类型，覆盖相关边界；只有在有助于理解的地方添加注释或 JSDoc，不强制为简单代码堆砌注释。
