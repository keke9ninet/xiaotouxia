# 小投虾 MVP 实现计划

**版本**：V1.0  
**日期**：2026-05-24  
**依赖文档**：[spec.md](./spec.md)

---

## 1. 实现策略

### 1.1 原则

- **后端先行，前端跟进**：每个模块先让 API 能跑通（curl 可测），再写前端对接
- **一个 task 一个 commit**：每完成一个任务就提交，不堆大 commit
- **先跑通再优化**：MVP 阶段代码能用就行，不做过度抽象和性能优化
- **本地开发，本地验证**：所有功能在本地跑通后再统一推送 GitHub

### 1.2 开发环境

| 工具 | 用途 |
|------|------|
| PostgreSQL 16+ | 业务数据库 |
| Redis 7+ | 会话缓存 |
| Node.js 22+ | 后端运行时 |
| pnpm | 包管理 |
| OpenClaw Gateway | AI 网关（本地运行） |

---

## 2. 文件映射

### 2.1 需要新建的文件

```
backend/src/routes/auth.js          # 登录注册路由
frontend/src/stores/                # 全局状态管理（用户、通知）
frontend/src/stores/user.js         # 用户状态（登录态、角色）
frontend/src/stores/notifications.js # 通知状态（未读数、列表）
```

### 2.2 需要修改的文件

```
# 后端 — 补齐功能
backend/src/index.js                # 注册 /api/auth 路由
backend/src/routes/projects.js      # 补充分页返回 total、补充 PUT 接口
backend/src/routes/chat.js          # 对接 OpenClaw Gateway（替换 mock）
backend/src/routes/upload.js        # 实现 BP 上传到本地/COS
backend/src/routes/notifications.js # 实现通知 CRUD
backend/src/routes/appointments.js  # 实现预约 CRUD
backend/src/db/redis.js             # 对接 Redis 会话存储
backend/.env.example                # 补充 Redis、COS 配置项

# 前端 — 对接真实 API
frontend/src/views/ProjectSquare.vue      # 对接 getProjects API
frontend/src/views/ProjectDetail.vue      # 对接详情、收藏、评论 API
frontend/src/views/PublishProject.vue     # 对接创建项目、BP上传、解析 API
frontend/src/views/PersonalCenter.vue     # 对接项目列表、收藏列表、通知 API
frontend/src/views/Login.vue              # 对接登录 API，写入 store
frontend/src/components/chat/ChatAssistant.vue  # 对接 OpenClaw API，真实消息渲染
frontend/src/App.vue                      # 接入通知 WebSocket，显示未读红点
frontend/src/router/index.js              # 补充路由守卫（需登录的页面）
frontend/src/api/index.js                 # 补充 auth、appointment API 方法

# 配置文件
frontend/.env.development                 # VITE_API_BASE=http://localhost:3000/api
```

---

## 3. 任务分解

### 阶段 1：数据链路打通（预计 3-4 天）

**目标**：前端能调后端、后端能查数据库、数据能完整流动。

#### Task 1.1 数据库初始化

| 项 | 内容 |
|------|------|
| **描述** | 在本地 PostgreSQL 执行 `docs/schema.sql`，创建所有表 |
| **文件** | `docs/schema.sql` |
| **依赖** | PostgreSQL 已安装并运行 |
| **Done** | 8 张表全部创建成功，`\dt` 可看到所有表 |

#### Task 1.2 登录注册 API

| 项 | 内容 |
|------|------|
| **描述** | 实现用户注册/登录接口，JWT 签发，角色选择 |
| **文件** | `backend/src/routes/auth.js`（新建） |
| **接口** | `POST /api/auth/login`、`POST /api/auth/register`、`PUT /api/auth/role` |
| **依赖** | users 表已创建 |
| **Done** | curl 可注册用户 → 获得 token → 用 token 调用需认证的接口成功 |

#### Task 1.3 后端项目接口补全

| 项 | 内容 |
|------|------|
| **描述** | 补全项目 CRUD，修复分页返回 total，增加项目更新接口 |
| **文件** | `backend/src/routes/projects.js` |
| **接口** | 修复 `GET /api/projects`（返回 total 字段）、新增 `PUT /api/projects/:id`、`GET /api/projects/:id/comments` |
| **依赖** | 1.2（需认证） |
| **Done** | curl 可创建项目、查询列表（含分页）、查看详情、更新项目 |

#### Task 1.4 后端上传接口实现

| 项 | 内容 |
|------|------|
| **描述** | 实现 BP 文件上传，先存本地 `uploads/` 目录（COS 后续再配） |
| **文件** | `backend/src/routes/upload.js` |
| **接口** | `POST /api/upload/bp` — 接收文件，返回文件 URL |
| **依赖** | 1.2（需认证） |
| **Done** | curl 上传 PDF → 文件出现在 `uploads/` 目录 → 返回可访问的文件路径 |

#### Task 1.5 后端通知接口实现

| 项 | 内容 |
|------|------|
| **描述** | 实现通知列表查询、标记已读 |
| **文件** | `backend/src/routes/notifications.js` |
| **接口** | `GET /api/notifications`、`PUT /api/notifications/:id/read` |
| **依赖** | 1.2（需认证） |
| **Done** | 数据库手动插入通知 → curl 可查到列表 → 标记已读后状态变更 |

#### Task 1.6 后端预约接口实现

| 项 | 内容 |
|------|------|
| **描述** | 实现预约创建、状态变更 |
| **文件** | `backend/src/routes/appointments.js` |
| **接口** | `POST /api/appointments`、`PUT /api/appointments/:id` |
| **依赖** | 1.2（需认证） |
| **Done** | curl 投资人创建预约 → 项目方可查询 → 项目方可确认/拒绝 |

#### Task 1.7 前端 API 层补全

| 项 | 内容 |
|------|------|
| **描述** | 补充前端 api/index.js，添加 auth 登录、通知、预约等 API 方法，增加 token 携带逻辑 |
| **文件** | `frontend/src/api/index.js` |
| **依赖** | 1.2-1.6（后端接口就绪） |
| **Done** | 浏览器 console 调用 api 方法能正常请求后端并返回数据 |

#### Task 1.8 前端全局状态管理

| 项 | 内容 |
|------|------|
| **描述** | 创建 user store（登录态、token、角色）和 notification store（未读数） |
| **文件** | `frontend/src/stores/user.js`（新建）、`frontend/src/stores/notifications.js`（新建） |
| **依赖** | 1.7 |
| **Done** | 登录后 store 有用户信息，页面刷新不丢失（localStorage 持久化 token） |

#### Task 1.9 路由守卫

| 项 | 内容 |
|------|------|
| **描述** | 发布项目和发布页面需要登录才能访问，未登录跳转登录页 |
| **文件** | `frontend/src/router/index.js` |
| **依赖** | 1.8 |
| **Done** | 未登录访问 `/publish` → 自动跳转 `/login` |

#### Task 1.10 登录页对接

| 项 | 内容 |
|------|------|
| **描述** | 登录页表单对接真实 API，登录成功写入 store，跳转回来源页 |
| **文件** | `frontend/src/views/Login.vue` |
| **依赖** | 1.2、1.7、1.8 |
| **Done** | 输入用户名密码 → 登录成功 → 选择角色 → 跳转首页 → store 有用户信息 |

#### Task 1.11 项目广场对接

| 项 | 内容 |
|------|------|
| **描述** | 项目广场页面调用真实 API，筛选条件→API 参数，渲染真实数据 |
| **文件** | `frontend/src/views/ProjectSquare.vue` |
| **依赖** | 1.3 |
| **Done** | 页面加载显示数据库中的项目，筛选器可用，排序可用，分页可用 |

#### Task 1.12 项目详情页对接

| 项 | 内容 |
|------|------|
| **描述** | 详情页调用 API 获取项目数据，收藏按钮功能实现，评论列表+发表对接 |
| **文件** | `frontend/src/views/ProjectDetail.vue` |
| **依赖** | 1.3、1.8 |
| **Done** | 从广场点进详情 → 看到完整信息 → 可收藏 → 可评论 |

#### Task 1.13 发布项目页对接

| 项 | 内容 |
|------|------|
| **描述** | 分步表单对接创建项目API，实现BP上传+解析进度展示 |
| **文件** | `frontend/src/views/PublishProject.vue` |
| **依赖** | 1.3、1.4 |
| **Done** | 填写表单 → 上传BP → 看到解析结果 → 提交 → 跳转个人中心看到"审核中" |

#### Task 1.14 个人中心对接

| 项 | 内容 |
|------|------|
| **描述** | 个人中心加载用户项目列表/收藏/评论，通知列表对接，数据看板 |
| **文件** | `frontend/src/views/PersonalCenter.vue` |
| **依赖** | 1.3、1.5、1.8 |
| **Done** | 项目方看到自己的项目+状态；投资人看到收藏和评论；双方看到通知列表 |

#### Task 1.15 App.vue 通知红点

| 项 | 内容 |
|------|------|
| **描述** | 导航栏显示未读通知数，连接 WebSocket 实时更新 |
| **文件** | `frontend/src/App.vue` |
| **依赖** | 1.5、1.8 |
| **Done** | 有新通知时导航栏红点数字+1，进入消息中心后清零 |

---

### 阶段 2：AI 核心接入（预计 2-3 天）

**目标**：小龙虾助手真正接入 AI，能理解自然语言并返回结构化消息。

#### Task 2.1 OpenClaw Gateway 安装与配置

| 项 | 内容 |
|------|------|
| **描述** | 本地安装 OpenClaw Gateway，配置 DeepSeek API，跑通基础对话 |
| **文件** | OpenClaw 全局配置 |
| **依赖** | DeepSeek API key |
| **Done** | `openclaw gateway` 启动 → 浏览器访问 http://localhost:18789 可对话 |

#### Task 2.2 Skill 安装与测试

| 项 | 内容 |
|------|------|
| **描述** | 将 `skills/investor-skill`、`skills/project-skill`、`skills/notify-skill` 安装到 Gateway |
| **文件** | `skills/*/` |
| **依赖** | 2.1、阶段1后端接口可用 |
| **Done** | Gateway 可加载 skill，聊天中触发对应工具调用 |

#### Task 2.3 后端 Chat 路由对接 Gateway

| 项 | 内容 |
|------|------|
| **描述** | 将 `backend/src/routes/chat.js` 的 mock 替换为真实转发到 OpenClaw Gateway |
| **文件** | `backend/src/routes/chat.js` |
| **依赖** | 2.1、2.2 |
| **Done** | curl 发消息到 `/api/chat` → 返回 AI 结构化回复（含 type 字段） |

#### Task 2.4 前端 ChatAssistant 对接真实 API

| 项 | 内容 |
|------|------|
| **描述** | 聊天组件调用 `/api/chat`，根据返回的 type 渲染不同消息样式 |
| **文件** | `frontend/src/components/chat/ChatAssistant.vue` |
| **依赖** | 2.3 |
| **Done** | 在聊天框输入"找深圳硬科技天使轮项目" → 返回 project_list 卡片 → 点击卡片跳转详情 |

#### Task 2.5 项目方 AI 对话辅助流

| 项 | 内容 |
|------|------|
| **描述** | 项目方在助手输入"提交项目" → AI引导上传BP → 解析 → 追问缺失字段 → 确认提交 |
| **文件** | `skills/project-skill/`、`backend/src/routes/chat.js` |
| **依赖** | 2.3、1.4 |
| **Done** | 完整走通"提交项目→上传BP→AI解析→追问补全→确认提交"流程 |

---

### 阶段 3：飞书 Bot 接入（预计 1-2 天）

**目标**：用户可以在飞书里 @小龙虾 进行对话。

#### Task 3.1 飞书开放平台应用创建

| 项 | 内容 |
|------|------|
| **描述** | 创建飞书自建应用，配置机器人权限，获取 App ID / Secret |
| **文件** | 无（飞书后台操作） |
| **依赖** | 飞书管理员账号 |
| **Done** | 飞书后台应用状态为"已上线"，权限已配置 |

#### Task 3.2 OpenClaw 飞书渠道配置

| 项 | 内容 |
|------|------|
| **描述** | 在 OpenClaw 配置飞书渠道（App ID、Secret），使用 WebSocket 长连接 |
| **文件** | OpenClaw 渠道配置 |
| **依赖** | 3.1 |
| **Done** | 飞书群聊 @机器人 发送消息 → Gateway 收到 → 回复消息到飞书 |

#### Task 3.3 飞书消息格式适配

| 项 | 内容 |
|------|------|
| **描述** | Skill 根据 channel 参数区分飞书/Web，飞书返回 Markdown 卡片格式 |
| **文件** | `skills/investor-skill/`、`skills/project-skill/` |
| **依赖** | 3.2、2.2 |
| **Done** | 飞书端收到格式化卡片消息（非纯文字），Web 端收到结构化 JSON |

---

### 阶段 4：消息通知闭环（预计 1-2 天）

**目标**：双方能收到实时通知，完成整个平台体验闭环。

#### Task 4.1 WebSocket 实时推送

| 项 | 内容 |
|------|------|
| **描述** | 后端在评论/收藏事件发生时，通过 WebSocket 推送通知到对应在线用户 |
| **文件** | `backend/src/index.js`（WebSocket 逻辑扩充） |
| **依赖** | 阶段1完成 |
| **Done** | 投资人评论 → 项目方页面即时收到通知（无需刷新） |

#### Task 4.2 前端 WebSocket 连接

| 项 | 内容 |
|------|------|
| **描述** | 前端建立 WebSocket 连接，收到通知后更新 store，显示红点 |
| **文件** | `frontend/src/App.vue`、`frontend/src/stores/notifications.js` |
| **依赖** | 4.1 |
| **Done** | 页面打开后自动连接 WebSocket，收到消息即时更新UI |

#### Task 4.3 飞书通知推送

| 项 | 内容 |
|------|------|
| **描述** | 后端在触发通知时，如果用户绑定了飞书，同时通过飞书 Bot 推送 |
| **文件** | `backend/src/routes/notifications.js`、`skills/notify-skill/` |
| **依赖** | 3.2、1.5 |
| **Done** | 评论/收藏事件 → 用户飞书收到 Bot 消息 |

#### Task 4.4 全流程联调测试

| 项 | 内容 |
|------|------|
| **描述** | 按 spec 第10节的 7 条验收标准，逐条手动走通 |
| **文件** | 无（测试清单） |
| **依赖** | 所有前置任务 |
| **Done** | AC-MVP-01 到 AC-MVP-07 全部通过 |

---

## 4. 任务依赖图

```
阶段1: 数据链路
─────────────────────────────
1.1 数据库初始化
  └→ 1.2 登录注册 API
       └→ 1.3 项目接口补全 ──→ 1.11 项目广场对接
       └→ 1.4 上传接口 ──→ 1.13 发布项目对接
       └→ 1.5 通知接口 ──→ 1.14 个人中心对接
       └→ 1.6 预约接口
       └→ 1.7 前端API层补全
            └→ 1.8 全局状态管理
                 └→ 1.9 路由守卫
                 └→ 1.10 登录页对接
                 └→ 1.12 项目详情页对接
                 └→ 1.15 通知红点

阶段2: AI接入 ← 依赖阶段1全部完成
─────────────────────────────
2.1 Gateway安装
  └→ 2.2 Skill安装测试
       └→ 2.3 Chat路由对接Gateway
            └→ 2.4 ChatAssistant对接API
            └→ 2.5 项目方AI对话流

阶段3: 飞书Bot ← 依赖阶段2
─────────────────────────────
3.1 飞书应用创建
  └→ 3.2 Gateway飞书渠道配置
       └→ 3.3 飞书消息格式适配

阶段4: 通知闭环 ← 依赖阶段1+3
─────────────────────────────
4.1 WebSocket推送
  └→ 4.2 前端WebSocket连接
4.3 飞书通知推送
  └→ 4.4 全流程联调
```

---

## 5. 风险与预案

| 风险 | 影响 | 预案 |
|------|------|------|
| DeepSeek API 余额不足或限流 | 阶段2阻塞 | 先用 mock 数据完成前端开发，API 恢复后对接 |
| BP PDF 解析准确率低（扫描版） | 项目方体验差 | MVP 阶段仅支持文字版 PDF，上传时检测是否有文字层 |
| 飞书应用审核不通过 | 阶段3阻塞 | 不影响官网核心功能，飞书可延后上线 |
| PostgreSQL/Redis 本地环境问题 | 阶段1阻塞 | 提供 Docker Compose 一键启动方案 |
| 单人开发时间不够 | 整体延期 | P0 优先，P2 功能果断砍掉，先交付核心闭环 |

---

## 6. 工时估算

| 阶段 | 任务数 | 预估时间 |
|------|--------|---------|
| 阶段1：数据链路 | 15 | 3-4 天 |
| 阶段2：AI 接入 | 5 | 2-3 天 |
| 阶段3：飞书 Bot | 3 | 1-2 天 |
| 阶段4：通知闭环 | 4 | 1-2 天 |
| **合计** | **27** | **7-11 天** |

---

## 7. 你需要做的操作

以下这些只能由你（项目负责人）完成，我无法代劳：

### 7.1 环境准备（一次性，约 30 分钟）

| 序号 | 操作 | 为什么需要 | 怎么做 |
|------|------|-----------|--------|
| 1 | 安装 PostgreSQL 16+ | 数据库，存所有业务数据 | [postgresql.org/download](https://postgresql.org/download) 下载安装，记住密码 |
| 2 | 安装 Redis 7+ | 缓存会话和通知队列 | Windows 上用 `winget install Redis` 或 Docker |
| 3 | 确认 Node.js 版本 ≥ 22 | 后端和 OpenClaw 需要 | `node -v`，不够就去 [nodejs.org](https://nodejs.org) 下载 |
| 4 | 创建数据库 | 建一个叫 `xiaotouxia` 的库 | 打开 pgAdmin 或用命令行 `CREATE DATABASE xiaotouxia;` |

### 7.2 API Key 获取（一次性，约 20 分钟）

| 序号 | 操作 | 为什么需要 | 怎么做 |
|------|------|-----------|--------|
| 5 | 获取 DeepSeek API Key | AI 大脑，驱动小龙虾助手 | 注册 [platform.deepseek.com](https://platform.deepseek.com)，充值 10 元够用很久 |
| 6 | 飞书开放平台创建应用 | 飞书 Bot 渠道接入 | [open.feishu.cn](https://open.feishu.cn) → 创建自建应用 → 开启机器人 → 拿到 App ID/Secret（阶段3才需要，可以先不做） |

### 7.3 每阶段开始前的确认

| 序号 | 操作 | 为什么需要 |
|------|------|-----------|
| 7 | 审阅当阶段要改的文件清单 | 确认改动范围合理 |
| 8 | 每完成一个任务后手动测试 | 确保功能真的可用，不能只看代码 |

### 7.4 我来做的

以下由我（Claude Code）直接完成，不需要你动手：

- 写所有后端代码（路由、中间件、数据库查询）
- 写所有前端代码（页面逻辑、组件、API 对接）
- 写所有 Skill 代码
- 配置 OpenClaw Gateway
- 数据库建表脚本执行
- 启动前后端开发服务器
- 每完成一个任务提交 git commit
- 手动测试 API（用 curl）
