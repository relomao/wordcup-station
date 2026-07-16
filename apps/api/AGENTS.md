# API AGENTS.md

本文件继承仓库根目录 `AGENTS.md`。以下规则仅适用于 `apps/api`，与根规则冲突时以更具体的本文件为准。

## 技术边界

- 使用 NestJS、TypeScript、Prisma、PostgreSQL、LangChain.js 和 Ollama。
- Ollama、LangChain、数据库连接和所有服务端密钥只能在 API 中使用，不能通过响应、日志或前端构建暴露。
- API 配置参考 `.env.example`，至少包括 `DATABASE_URL`、`OLLAMA_BASE_URL`、`OLLAMA_MODEL` 和 `PORT`。
- 不使用 `any`；输入和外部数据优先通过 DTO、类型守卫和 `unknown` 处理。

## NestJS 分层

- 遵循 module、controller、service 分层。
- Controller 只负责 HTTP 协议、参数接收和响应状态；Service 负责业务逻辑；Prisma 查询集中在 Service 或专门的数据访问层。
- Controller 不直接编写复杂业务逻辑或 Prisma 查询。
- 文件遵循 NestJS 后缀约定：`*.module.ts`、`*.controller.ts`、`*.service.ts`、`*.dto.ts`。
- 新增功能优先按领域组织，避免形成过大的 module、service 或 controller。

## 输入、响应与 Prisma

- body、query、params、DTO 和 AI 用户问题必须做运行时校验，优先使用 `class-validator` / `class-transformer`。
- API 响应必须稳定、可序列化并有明确类型；输入错误返回明确的 4xx 和 NestJS 标准异常。
- URL、HTTP 方法、状态码和响应字段修改前必须检查现有调用方，尽量保持向后兼容。
- 列表接口必须明确排序、分页、过滤和空结果行为；时间、时区和比分字段使用稳定且有文档的格式。
- Prisma 查询只选择接口需要的字段，禁止返回密码、token、内部配置或无关关联数据。
- Prisma schema 是数据库模型的唯一事实来源。修改 schema 后检查 seed、关联关系、排序和空值处理，并重新生成 Prisma 客户端或执行 `npm run db:push -w apps/api`。
- 数据库模型变更必须在变更说明中写明迁移步骤、兼容性影响和调用方影响。

## 外部服务与 AI

- 外部数据源和 AI 服务必须考虑超时、不可用、空响应、重复数据和部分失败。
- AI 调用必须有失败兜底。Ollama 不可用时返回用户能理解的离线提示，不暴露内部堆栈、模型配置或密钥。
- 服务端错误需要记录必要上下文，但不得记录密码、token、API key、完整用户敏感输入或内部密钥。
- 外部响应进入业务逻辑前必须校验结构，不能盲信第三方字段。

## 安全与验证

- 仅靠前端隐藏按钮或路由不构成安全控制；敏感操作必须在 API 再次校验身份和权限。
- 未登录和无权限请求返回明确的统一错误；不得通过修改请求参数绕过权限。
- 用户可见错误不得直接展示后端堆栈、数据库错误或内部配置。
- 关键操作若有后端支持，应记录操作者、时间、操作类型和必要的筛选条件快照。
- 变更后至少执行 `npm run build -w apps/api`；涉及 Prisma 时额外执行 `npm run db:push -w apps/api` 或等价 schema 检查。
- 验证输入错误、空数据、网络失败、权限失败、重复请求和 Ollama 离线等关键场景。
