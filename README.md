# 小投虾 (XiaoTouXia)

AI 驱动的投资人项目对接平台。

## 项目架构

```
xiaotouxiacode/
├── frontend/          # Vue 3 + Vite + Element Plus
├── backend/           # Node.js + Express + PostgreSQL + Redis
├── skills/            # OpenClaw Skills (TypeScript)
│   ├── investor-skill/   # 投资人服务：筛选、查看BP、收藏、预约
│   ├── project-skill/    # 项目方服务：BP解析、对话补全、状态查询
│   └── notify-skill/     # 消息通知：多端推送、已读未读
└── docs/              # 文档
```

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + Vite + Element Plus + ECharts + PDF.js |
| 后端 | Node.js + Express |
| AI 网关 | OpenClaw Gateway |
| 数据库 | PostgreSQL + Redis |
| 文件存储 | 腾讯云 COS |
| 部署 | Docker + 腾讯云轻量服务器 |

## 快速开始

### 前端

```bash
cd frontend
npm install
npm run dev
```

### 后端

```bash
cd backend
cp .env.example .env   # 编辑 .env 填写数据库密码等
npm install
node src/index.js
```

### Skills

Skills 安装到 OpenClaw Gateway 的 skills 目录（`~/.openclaw/skills/`），由 OpenClaw Gateway 加载运行。

## 核心功能

### 投资人
- 传统筛选器：行业/地区/轮次/金额 勾选筛选
- AI 筛选：自然语言 "找深圳硬科技天使轮" 对话式搜索
- BP 在线预览（带水印）
- 收藏、预约沟通

### 项目方
- 5 步分步表单填写项目资料
- AI 辅助：上传 BP 自动解析填表，对话补全缺失字段
- 审核状态查询
- 数据看板（浏览量、收藏数、评论数）

### 消息通知
- 飞书 Bot 推送
- 站内消息中心 + WebSocket 实时推送
