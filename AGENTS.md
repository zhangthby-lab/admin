# Ultracite 代码规范

本项目采用 **Ultracite**。这套预设无需配置，通过自动格式化和静态检查落实严格的代码质量标准。

## 常用命令

- **格式化代码**：`pnpm exec ultracite fix`
- **检查问题**：`pnpm exec ultracite check`
- **诊断配置**：`pnpm exec ultracite doctor`

底层引擎 Biome 负责静态检查和代码格式化，能自动修复大多数问题。

---

## 核心原则

编写**无障碍、性能好、类型安全且易于维护**的代码。优先保证代码清晰、意图明确，不要一味追求简短。

### 类型安全与显式声明

- 如果显式标注类型能让代码更清晰，就为函数参数和返回值标注类型。
- 类型确实未知时，优先使用 `unknown` 而非 `any`。
- 对不可变值和字面量类型使用常量断言（`as const`）。
- 优先使用 TypeScript 的类型收窄机制，而非类型断言。
- 使用有意义的变量名，将魔法数字提取为名称明确的常量。

### 现代 JavaScript/TypeScript

- 使用箭头函数，将其赋给 `const` 声明的常量，并在使用前定义。
- 优先使用 `for...of` 循环，而非 `.forEach()` 或基于索引的 `for` 循环。
- 使用可选链（`?.`）和空值合并运算符（`??`）提高属性访问的安全性。
- 优先使用模板字面量，避免拼接字符串。
- 使用解构赋值从对象和数组中提取值。
- 默认使用 `const`，仅在需要重新赋值时使用 `let`，不要使用 `var`。

### 异步编程与 Promise

- 在异步函数中始终使用 `await` 等待 Promise 完成，并使用其返回值。
- 使用 `async/await` 代替 Promise 链，提高可读性。
- 在异步代码中使用 try-catch 块妥善处理错误。
- 不要将异步函数用作 Promise 的执行器。

### React 与 JSX

- 优先使用函数组件，而非类组件。
- 只在顶层调用 Hook，不要在条件分支中调用。
- 当检查工具提示 Hook 依赖问题时，先确认是否需要该副作用，再检查添加依赖是否会改变它的执行时机。
- 为迭代渲染的元素设置 `key` 属性，优先使用唯一 ID 而非数组索引。
- 将子元素写在开始标签和结束标签之间，不要通过属性传递。
- 不要在组件内部定义其他组件。
- JSX 涉及多个条件分支时，在 `return` 之前用变量或辅助函数确定结果，不要串联三元表达式。

### 无障碍访问

- 优先使用语义化 HTML，只有找不到合适的原生元素时才使用 ARIA。
- 为图片提供有意义的替代文本。
- 使用正确的标题层级。
- 为表单输入控件添加标签。
- 可点击的控件应使用 `<button>` 或链接，以支持键盘操作。不要给 `<div>` 添加键盘事件处理器。
- 使用语义化元素（如 `<button>`、`<nav>`），不要用设置了 role 属性的 div 代替。

### 错误处理与调试

- 从生产代码中移除 `console.log`、`debugger` 和 `alert`。
- 抛出带有明确错误信息的 `Error` 对象，不要抛出字符串或其他值。
- 使用 `try-catch` 时应实际处理错误，不要仅为了原样重新抛出而捕获错误。
- 处理异常情况时优先提前返回，避免嵌套条件判断。

### 代码组织

- 让函数职责单一，将认知复杂度控制在合理范围内。
- 将复杂条件提取为命名清晰的布尔变量。
- 通过提前返回减少嵌套。每个 `if` 语句体都要加花括号，即使只有一行守卫语句也不例外。
- 在两个值之间选择时使用单个三元表达式。结果有三种或更多时，使用提前返回或查表方式，禁止嵌套三元表达式。
- 将相关代码放在一起，分离不同的关注点。
- 避免循环导入。将共享代码提取到独立模块，供双方导入。
- 新代码中不要留下 TODO 或 FIXME 注释。对于已有注释，应完成对应任务、删除已完成任务的注释，或保留原文。不要为绕过静态检查而改写注释。

### 安全性

- 链接使用 `target="_blank"` 时，添加 `rel="noopener noreferrer"`。
- 除非确有必要，否则不要使用 `dangerouslySetInnerHTML`。
- 不要使用 `eval()`，也不要直接给 `document.cookie` 赋值。
- 校验并清理用户输入。

### 性能

- 避免在循环中对累加器使用展开语法。
- 将正则表达式字面量定义在顶层，避免在循环中反复创建。带有 `g` 或 `y` 标志的正则表达式除外，因为共享实例会在多次调用之间保留匹配位置。
- 应用内部避免使用仅转导出其他模块的索引文件（barrel 文件），包的入口文件除外。
- 优先使用合适的图片组件（如 Next.js 的 `<Image>`），而非 `<img>` 标签。

### 各框架的具体规范

**Next.js：**

- 使用 Next.js 的 `<Image>` 组件展示图片。
- 使用 `next/head` 或 App Router 的元数据 API 管理文档头部元素。
- 在服务端组件中异步获取数据，不要使用异步客户端组件获取数据。

**React 19 及以上版本：**

- 将 ref 作为属性传递，不要使用 `React.forwardRef`。

**Solid/Svelte/Vue/Qwik：**

- 使用 `class` 和 `for` 属性，不要使用 `className` 或 `htmlFor`。

---

## 测试

- 将断言写在 `it()` 或 `test()` 块中。
- 异步测试使用 async/await，避免使用 done 回调。
- 提交的代码中不得使用 `.only` 或 `.skip`。
- 测试套件的层级应尽量扁平，避免过度嵌套 `describe`。

## 需要人工检查的内容

Biome 能自动发现大多数可通过固定规则识别的问题。请重点检查以下方面：

1. **业务逻辑的正确性**：Biome 无法验证算法是否正确。
2. **命名是否清晰**：为函数、变量和类型使用能说明其用途的名称。
3. **架构决策**：检查组件结构、数据流和 API 设计。
4. **边界情况**：处理边界条件和错误状态。
5. **用户体验**：兼顾无障碍访问、性能和易用性。
6. **文档与注释**：优先让代码本身表达意图，为复杂逻辑补充注释。

---

Biome 能自动修复大多数格式问题和常见错误。提交前运行 `pnpm exec ultracite fix`，确保代码符合规范。

## 项目目录结构

基于 `tree` 分析的核心工程目录构造（已过滤 `node_modules`、构建产物与缓存目录）：

```text
my-better-t-app-1/
├── .agents/skills/              # AI Agent 共享技能库（admin-flow、hono、prisma、better-auth、shadcn 等）
├── .claude/                     # Claude Code 配置与技能软链
├── .codex/                      # Codex CLI 配置与 Hooks
├── .gemini/                     # Gemini / Antigravity 配置与自定义命令（/admin-flow）
├── apps/                        # 应用层
│   ├── web/                     # 前端主应用（Next.js 16 App Router，端口 3001）
│   │   ├── .env.schema          # 前端环境变量校验 Schema（Varlock）
│   │   ├── next.config.ts       # 开启 typedRoutes、reactCompiler 与 Varlock 插件
│   │   └── src/
│   │       ├── app/             # 页面与路由（/、/login、/dashboard 等）
│   │       ├── components/      # 业务组件（登录/注册表单、导航栏、Providers、主题切换）
│   │       ├── lib/             # auth-client.ts（Better-Auth 前端实例）
│   │       ├── utils/           # trpc.ts（tRPC + TanStack Query 客户端封装）
│   │       └── env.ts           # Varlock 自动生成的环境变量类型
│   ├── server/                  # 后端 API 服务（Hono + Node.js，端口 3000）
│   │   ├── .env.schema          # 后端环境变量校验 Schema（Varlock）
│   │   ├── tsdown.config.ts     # 服务端构建打包配置
│   │   └── src/
│   │       ├── index.ts         # Hono 入口：CORS、日志、/api/auth/*、/trpc/* 挂载
│   │       ├── services.ts      # 数据库（db）与认证（auth）单例初始化
│   │       ├── context.ts       # 解析请求头会话，构造 tRPC Context
│   │       └── env.server.ts    # 服务端环境变量导出
│   └── fumadocs/                # 独立文档站点（Next.js + Fumadocs MDX，端口 4000，含 /llms.txt）
├── packages/                    # 共享包层
│   ├── api/                     # @my-better-t-app-1/api：tRPC 路由与过程定义
│   │   └── src/
│   │       ├── index.ts         # tRPC 初始化、publicProcedure、protectedProcedure
│   │       ├── context.ts       # API Context 类型定义（session + db）
│   │       └── routers/         # 业务路由聚合（appRouter / AppRouter）
│   ├── auth/                    # @my-better-t-app-1/auth：Better-Auth 认证配置
│   │   └── src/index.ts         # createAuth（Prisma Adapter、邮箱密码登录、跨域 Cookie 策略）
│   ├── db/                      # @my-better-t-app-1/db：数据访问层（Prisma 7 + PostgreSQL）
│   │   ├── prisma.config.ts     # Prisma CLI 配置
│   │   ├── prisma/schema/       # 多文件 Prisma Schema（schema.prisma、auth.prisma 等）
│   │   └── src/index.ts         # createPrismaClient（基于 @prisma/adapter-pg 驱动适配器）
│   ├── ui/                      # @my-better-t-app-1/ui：共享 UI 组件库（Tailwind v4 + shadcn + Base UI）
│   │   └── src/
│   │       ├── components/      # 基础组件（Button、Card、Input、Checkbox、Dropdown、Empty、Sonner 等）
│   │       ├── hooks/           # 共享 UI Hooks
│   │       ├── lib/utils.ts     # 样式合并工具（cn）
│   │       └── styles/          # 全局样式（globals.css）
│   └── config/                  # @my-better-t-app-1/config：共享 TypeScript 基础配置
├── docs/                        # 原始产品需求文档（prd.md）
├── specs/                       # 按可独立验收业务流程拆分的规格目录（requirements / design / tasks）
├── biome.json                   # Biome / Ultracite 静态检查与格式化配置
├── bts.jsonc                    # Better-T-Stack 脚手架元数据
├── pnpm-workspace.yaml          # Workspace 包范围与 catalog 依赖版本集中管理
└── turbo.json                   # Turborepo 任务流水线（dev、build、check-types、db:*）
```

---

## 技术架构实现

本项目基于 **Better-T-Stack** 构建，采用**前后端分离部署、端到端类型共享**的 TypeScript 全栈 Monorepo 架构：

### 1. 工程化与基础设施

- **包管理与构建编排**：使用 `pnpm` Workspaces（配合 `catalog:` 锁定跨包共享依赖版本）与 **Turborepo** 编排 `build`、`dev`、`check-types` 及数据库任务。
- **环境变量类型安全**：采用 **Varlock** 管理环境变量，各子包通过 `.env.schema` 声明必填项、类型与敏感级别，在 `postinstall` / `pnpm run env:generate` 时自动生成强类型定义。
- **代码规范守护**：通过 **Biome + Ultracite** 统一执行零配置 Lint 与格式化。

### 2. 分层架构与职责边界

| 层级       | 包 / 目录       | 核心技术栈                                                                                    | 架构职责                                                                                                                                      |
| ---------- | --------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 前端展现层 | `apps/web`      | Next.js 16 (App Router)、React 19.3、React Compiler、TanStack Query v5、TanStack Form、Zod v4 | 页面路由（开启 `typedRoutes`）、SSR 会话守卫、客户端状态缓存与乐观更新、表单校验与响应式交互                                                  |
| 文档站点层 | `apps/fumadocs` | Next.js 16.5、Fumadocs MDX、Base UI                                                           | 项目文档展示，原生提供 `/llms.txt` 与 `/llms-full.txt` 供大模型检索                                                                           |
| 服务接入层 | `apps/server`   | Hono v5、`@hono/node-server`、`@hono/trpc-server`、`tsdown`                                   | 独立 HTTP 服务（默认 `:3000`），处理 CORS、请求日志，将 `/api/auth/*` 转发给 Better-Auth，将 `/trpc/*` 桥接至 `packages/api`                  |
| 接口契约层 | `packages/api`  | tRPC v11、Zod v4                                                                              | 定义 `publicProcedure` 与强制登录态的 `protectedProcedure`，集中组织业务 Router 并向前端输出 `AppRouter` 类型，实现零代码生成的端到端类型安全 |
| 身份认证层 | `packages/auth` | Better-Auth 1.7（Prisma Adapter）                                                             | 封装邮箱+密码认证、会话签发与校验、可信跨域源（`trustedOrigins`）及 `httpOnly` + `sameSite: "none"` Cookie 策略                               |
| 数据持久层 | `packages/db`   | Prisma ORM 7、`@prisma/adapter-pg`、`pg`、PostgreSQL                                          | 多文件 Prisma Schema 管理数据模型，输出原生 ESM 客户端，通过连接池驱动适配器访问 PostgreSQL                                                   |
| 设计系统层 | `packages/ui`   | Tailwind CSS v4、shadcn/ui、`@base-ui/react`、Lucide、Sonner                                  | 提供无障碍、可复用的原子 UI 组件与全局设计 Token，按子路径导出供 `apps/web` 消费                                                              |

### 3. 核心请求与数据流

```mermaid
flowchart LR
    Web["apps/web (Next.js :3001)"] -->|"credentials: include\n/api/auth/*"| HonoAuth["apps/server Hono (:3000)\nBetter-Auth Handler"]
    Web -->|"httpBatchLink + Cookie\n/trpc/*"| HonoTRPC["apps/server Hono (:3000)\ntRPC Adapter + createContext"]
    HonoAuth --> AuthPkg["packages/auth\nBetter-Auth + PrismaAdapter"]
    HonoTRPC -->|"auth.api.getSession(headers)"| AuthPkg
    HonoTRPC -->|"ctx: { session, db }"| ApiPkg["packages/api\nappRouter / protectedProcedure"]
    AuthPkg --> DbPkg["packages/db\nPrisma 7 + @prisma/adapter-pg"]
    ApiPkg --> DbPkg
    DbPkg --> PG[("PostgreSQL")]
```

1. **认证链路**：前端通过 `authClient`（`apps/web/src/lib/auth-client.ts`）向后端 `:3000/api/auth/*` 发起注册、登录与会话查询，基于跨域 `credentials: "include"` 携带 `httpOnly` 会话 Cookie；Next.js 服务端组件通过 `headers()` 透传请求头完成 SSR 登录态拦截与 `/login` 重定向。
2. **业务 API 链路**：前端通过 `@trpc/tanstack-react-query` 调用 `trpc.<router>.<procedure>` → 经 `httpBatchLink` 发往后端 `:3000/trpc` → `apps/server/src/context.ts` 调用 `auth.api.getSession` 解析当前用户并连同 `db` 实例注入 `Context` → `packages/api` 中的 `protectedProcedure` 校验登录态后执行对应业务逻辑并通过 Prisma 读写 PostgreSQL。

---

## 项目命令

当用户消息的第一个词恰好是 `/admin-flow` 时，读取并遵循
`.agents/skills/admin-flow/SKILL.md`，将剩余文本作为任务内容。

## 项目经验

### ✅ 已验证：个人待办的账号隔离

- 现象：两个账号共用同一个工作台地址，页面路径不能区分数据归属。
- 原因：登录校验只确认用户身份，不会自动限制数据库查询范围或区分前端缓存。
- 解决方案：服务端从会话取得 userId，创建时写入归属，查询时按用户过滤，修改和删除同时匹配 id 与 userId。前端将 userId 纳入待办列表的查询键。
- 验证方法：在隔离的 PostgreSQL 和 Chrome 中，A 新建待办后切换至 B，确认 B 看不到 A 的待办，修改和删除 A 的记录均返回 404。详见 [待办验证记录](specs/01-个人待办/tasks.md#t01)。

## 待解决问题

- ⚠️ 流程阻塞：[个人待办 T01–T03](specs/01-个人待办/tasks.md) 尚待独立代码审查与复核。功能测试已通过，这不是已知的数据隔离缺陷。

## 数据库

账号name：admin-flow
host：localhost
port：5432
数据库名：my_better_t_app_1
连接配置：使用 `apps/server/.env` 中的 `DATABASE_URL`，不在文档中记录密码。
