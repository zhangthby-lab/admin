# 01 个人待办 · 任务

来源：[PRD](../../docs/prd.md)｜依赖：无｜[需求](requirements.md) · [设计](design.md)

## T01

- [ ] T01 建立本人待办列表
- 追溯：[PRD L5](../../docs/prd.md#L5) → [R01](requirements.md#r01) → [AC01](requirements.md#ac01) → [D01](design.md#d01)
- 前置任务：无
- 跨模块依赖：无
- 可并行候选：无
- 直接后续：[01-T02](#t02)
- 完成条件：访客跳转，双账号数据隔离。
- 阻塞项：待独立审查及复核（本次由 Codex 开发）。
- 开发记录：Codex｜Todo 模型、增量 SQL、按用户查询及缓存分区
- 审查记录：未执行。
- 复核记录：未执行。
- 验证记录：通过｜临时 PostgreSQL + Chrome，node test.cjs：访客跳转、第二账号列表为空，跨账号修改和删除返回 404

## T02

- [ ] T02 添加待办
- 追溯：[PRD L6](../../docs/prd.md#L6) → [R02](requirements.md#r02) → [AC02](requirements.md#ac02) → [D02](design.md#d02)
- 前置任务：[01-T01](#t01)
- 跨模块依赖：无
- 可并行候选：无
- 直接后续：[01-T03](#t03)
- 完成条件：空标题被拒绝，新条目排在最前。
- 阻塞项：待独立审查及复核（本次由 Codex 开发）。
- 开发记录：Codex｜标题校验与新增表单
- 审查记录：未执行。
- 复核记录：未执行。
- 验证记录：通过｜临时 PostgreSQL + Chrome，node test.cjs：空白标题禁止提交，接口返回 400；连续新增两条，最新在前

## T03

- [ ] T03 切换完成状态与单条删除
- 追溯：[PRD L7](../../docs/prd.md#L7) → [R03](requirements.md#r03) → [AC03](requirements.md#ac03) → [D03](design.md#d03)
- 前置任务：[01-T02](#t02)
- 跨模块依赖：无
- 可并行候选：无
- 直接后续：无
- 完成条件：勾选可撤销；删除另一条后刷新并换号，结果符合 PRD L10。
- 阻塞项：待独立审查及复核（本次由 Codex 开发）。
- 开发记录：Codex｜勾选、恢复、删除和列表刷新
- 审查记录：未执行。
- 复核记录：未执行。
- 验证记录：通过｜临时 PostgreSQL + Chrome，node test.cjs：完成、撤销、再次完成、删除另一条，375px 刷新后只剩已完成项
