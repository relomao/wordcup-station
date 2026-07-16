# Web AGENTS.md

本文件继承仓库根目录 `AGENTS.md`。以下规则仅适用于 `apps/web`，与根规则冲突时以更具体的本文件为准。

## 技术边界

- 使用 React 18、TypeScript、Vite、React Router 和 lucide-react。
- 使用函数组件和 Hooks，不使用 class component。
- 当前项目未安装 Zustand、React Hook Form、Zod、Shadcn/ui 或 CSS Modules，不得直接假定这些依赖存在。新增依赖前先确认必要性，并同步更新 package 配置和本文件。
- API 请求统一经过 API client/service，集中处理 base URL、超时、认证头、响应解析和错误格式；页面中不得散落 fetch/axios 配置。

## 推荐目录结构

当前前端规模较小，可以保留简化结构；新增业务功能时按以下领域结构逐步演进，不要为了目录形式创建空目录或过度抽象：

```text
src/
├── app/                         # 应用入口、全局 Provider 和应用级配置
├── pages/                       # 页面级容器，负责业务编排
│   ├── Home/
│   │   ├── index.tsx
│   │   └── components/
│   └── Matches/
│       ├── index.tsx
│       ├── components/
│       ├── hooks/
│       └── types.ts
├── features/                    # 按领域拆分的可复用业务模块
│   ├── matches/
│   ├── teams/
│   ├── news/
│   └── ai/
├── components/                  # 跨页面复用的公共组件
│   ├── ui/                       # Button、Input、Modal 等基础控件
│   ├── layout/                   # Header、Sidebar、Breadcrumb 等布局
│   └── business/                 # 跨领域业务组件
├── hooks/                        # 跨领域通用 hooks
├── services/                    # API client 和按领域拆分的请求模块
│   ├── http/                     # base URL、超时、认证和错误处理
│   └── matches.service.ts
├── store/                        # Zustand store；仅在实际引入后创建
├── router/                       # 路由配置、参数校验和守卫
├── types/                        # 跨领域类型
├── constants/                   # 跨领域常量
├── utils/                       # 无副作用的纯函数工具
└── styles/                      # 全局样式、变量和主题
```

- `pages` 是页面级容器，处理请求、权限和流程编排；`components` 主要负责展示和交互，不直接拉取页面级数据。
- `features` 内部可继续包含 `components`、`hooks`、`services`、`types`，领域逻辑优先放在所属 feature 中。
- 只在多个页面或领域确实复用时，才将代码提升到 `components`、`hooks`、`services` 或 `types` 公共目录。
- 页面和组件文件使用 `PascalCase.tsx`；service 使用 `xxx.service.ts`；store 使用 `xxx.store.ts`；样式文件沿用项目现有样式方式。

## 目录与组件职责

- 页面级组件放在 `src` 下，负责数据请求、权限判断和业务流程编排。
- 展示型组件负责 UI 和交互，不直接发起页面级请求。
- 新增功能优先按领域拆分页面、组件、hooks、types 和 service；跨领域复用的内容才放入公共目录。
- 组件文件使用 `PascalCase.tsx`，hooks 使用 `useXxx.ts`，普通模块使用 `camelCase.ts`，类型使用 `types.ts` 或 `xxx.types.ts`。
- Props 类型命名为 `{ComponentName}Props`。默认导出与命名导出遵循所在模块的现有风格，不为统一形式制造无关改动。

## React 与 Hooks

- 组件保持单一职责；复杂转换、副作用和业务逻辑提取为命名函数或专用 hook。
- Hooks 只能在组件或自定义 hook 顶层调用，依赖数组必须完整。
- 订阅、定时器和可取消异步操作必须清理。
- 不要在 render 中请求网络、修改状态或产生其他副作用。
- 优先使用不可变状态更新；避免嵌套三元表达式以及没有证据的 `useMemo` / `useCallback`。
- 不使用 `any`；避免滥用 `as`，优先通过类型守卫完成类型收窄。

## 路由、请求与状态

- 路由统一由 React Router 管理；路由参数和 query 参数必须校验，不能直接信任 URL 输入。
- 服务端数据、请求状态和缓存优先放在 service 或专用 hook 中。只有跨页面共享的客户端状态才使用 Zustand；如引入，store 按领域拆分，避免重复维护同一份源数据。
- 每个请求明确处理加载、成功、空数据、接口失败和重试状态；避免加载时布局闪烁。
- 列表接口明确排序、分页、过滤和空结果行为。适合用户分享或刷新恢复的筛选条件应与 URL query 同步。
- Request、Response 和页面模型分别定义类型；后端字段与展示字段不一致时，通过 mapper/adapter 或格式化函数集中转换。

## UI、表单与可访问性

- 优先复用现有 `styles.css`、样式变量、布局和控件，不重复实现同一基础 UI。
- 使用语义化 HTML、键盘可操作控件和可访问名称；图标按钮必须有 `aria-label` 或可见文本。
- 表单统一定义输入和响应类型。若引入 React Hook Form + Zod，复杂表单使用 schema 校验，必填项有清晰标识和字段级错误。
- 提交中按钮必须 loading + disabled，防止重复提交；后端字段级错误应映射到对应字段。
- 删除、下架、禁用等危险操作必须二次确认，并说明影响范围；批量操作展示选中数量和影响范围。
- 日期、时区、比分等领域字段使用稳定、明确的格式，通过集中格式化函数展示。

## 前端安全与验证

- 前端隐藏按钮或路由不构成安全控制；敏感操作必须依赖 API 的身份和权限校验。
- 使用 `VITE_` 前缀的环境变量只允许包含前端可公开配置；不得放入密钥、密码、token 或服务端配置。
- 不直接展示后端堆栈、数据库错误或内部配置；网络错误应提供清晰提示和可重试入口。
- 富文本展示前必须确认已完成 XSS 过滤；文件上传若加入，必须限制类型和大小，并处理失败回滚。
- 变更后至少执行 `npm run build -w apps/web`，并验证加载、空数据、接口失败、权限失败和重复提交等相关状态。
