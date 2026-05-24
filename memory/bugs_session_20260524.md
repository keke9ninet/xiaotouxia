---
name: bugs-session-20260524
description: 2026-05-24 可用性检查中发现的 4 个 bug 及其修复，涉及 JWT、SQLite、种子数据
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 07ebb531-5dfe-4b3a-bab8-11bf70ab05ff
---

在丰富种子数据后的首次可用性检查中，发现并修复了 4 个 bug：

## Bug 1: JWT 鉴权全部返回"登录已过期"

**原因**：`auth.js` 默认密钥是 `'xiaotouxia-dev-secret'`，但 `middleware/auth.js` 默认密钥是 `'dev-secret'`。登录时用一个密钥签名，鉴权时用另一个密钥验证，所有 JWT 都失败。

**修复**：将 `middleware/auth.js` 的默认密钥统一为 `'xiaotouxia-dev-secret'`。

**教训**：JWT 密钥/配置常量应提取到一个共享的 config 文件中，避免多处定义不一致。

## Bug 2: 项目列表 total 始终等于当前页数量

**原因**：`projects.js` 中 `total: rows.length`，但 `rows` 是经过 LIMIT/OFFSET 分页后的结果集，不是全部匹配行数。

**修复**：新增独立的 COUNT 查询，应用相同的筛选条件（industry、location、stage、amount_min/max、keyword），返回正确的总数。

## Bug 3: 创建/编辑项目报错 "tried to bind a value of an unknown type (undefined)"

**原因**：sql.js 不接受 `undefined` 值进行参数绑定。创建/编辑项目时，团队介绍、产品介绍等可选字段在前端未传时为 `undefined`，直接传给 SQL 插入语句触发 sql.js 运行时错误。

**修复**：在解构 `req.body` 时为 7 个可选字段（team_intro、product_intro、market_analysis、business_model、competition、funding_usage）设默认值 `''`（空字符串）。

**教训**：sql.js 对参数类型比 PostgreSQL/MySQL 更严格，所有可选字段应在服务端给默认值。

## Bug 4: 评论种子数据归属错乱

**原因**：种子数据中评论数组格式是 `[investor_id, project_id, content, score]`，但 INSERT SQL 列顺序是 `(project_id, investor_id, content, score)`——前两列顺序相反，导致评论内容与项目不匹配。

**修复**：将 seed.js 中 INSERT 列顺序改为 `(investor_id, project_id, content, score)` 以匹配数据。

**教训**：种子数据的列顺序应与 INSERT 语句的列顺序一致，或使用对象格式而非数组格式来避免歧义。
