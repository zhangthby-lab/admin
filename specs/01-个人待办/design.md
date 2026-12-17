# 01 个人待办 · 设计

来源：[PRD](../../docs/prd.md)｜依赖：无｜[需求](requirements.md) · [任务](tasks.md)

## 技术背景

- 项目依据：[AGENTS.md](../../AGENTS.md) · 技术架构实现 §2–3。
- 架构与复用：复用 Next.js 工作台、Better Auth 会话和 tRPC 的 protectedProcedure。
- 数据流：/dashboard → Hono → tRPC → Prisma → PostgreSQL，写入成功后刷新本人列表。
- 设计取舍：只新增一个待办模型和一个路由，不另建登录页或状态管理层。

## D01

[R01](requirements.md#r01) · [T01](tasks.md#t01)：拟在 packages/db 增加 Todo（id、userId、title、completed 默认 false、createdAt）。工作台沿用登录守卫。packages/api 中拟新增 todo.list；所有读写从会话取 userId，不接受客户端指定归属。换号清空旧缓存，用双账号验证隔离。

## D02

[R02](requirements.md#r02) · [T02](tasks.md#t02)：拟在 apps/web 的工作台添加输入框，调用 todo.create({title})。前后端均拒绝去空格后的空标题，失败保留输入。按创建时间倒序显示，连续添加验证顺序。

## D03

[R03](requirements.md#r03) · [T03](tasks.md#t03)：拟用复选框调用 todo.setDone({id, completed})，删除按钮调用 todo.remove({id})。同时匹配 id 与本人 userId；未命中返回不存在，失败时保留原状态。按 PRD L10 验证刷新与换号。
