# 项目多环境部署说明

## 1. 环境划分

| 环境        | 分支      | 用途           |
| ----------- | --------- | -------------- |
| Development | feature/* | 本地功能开发   |
| Staging     | develop   | 功能集成与测试 |
| Production  | main      | 正式生产环境   |

## 2. 环境地址规划

### 开发环境

- Web：localhost:3001
- API：localhost:3000
- 数据库：本地 PostgreSQL

### 测试环境（规划中）

- Web：staging-web.zhangthby.asia
- API：staging-api.zhangthby.asia
- 数据库：独立测试数据库

### 生产环境

- Web：web.zhangthby.asia
- API：api.zhangthby.asia
- 数据库：AWS Aurora PostgreSQL

## 3. 开发规范

1. 从 develop 创建功能分支。
2. 在功能分支完成开发及本地测试。
3. 通过 Pull Request 合并至 develop。
4. 测试环境验收通过后合并至 main。
5. 禁止将数据库密码及认证密钥提交到 Git。
