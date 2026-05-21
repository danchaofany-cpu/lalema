# 系统架构

## 整体架构

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│  App (RN)   │────▶│  NestJS API │────▶│  PostgreSQL  │
│  + SQLite   │     │             │────▶│  S3 存储     │
└─────────────┘     │             │────▶│  Vision AI   │
                    └─────────────┘     └──────────────┘
                           │
                    ┌──────┴──────┐
                    │  Web Admin  │
                    └─────────────┘
```

## 前端架构

- 本地优先：所有记录先写入 SQLite，登录后异步同步
- 离线可用：核心记录功能不依赖网络
- 同步队列：本地维护待同步队列，网络恢复后自动上传

## 后端模块

| 模块 | 职责 |
|------|------|
| Auth | 游客匿名 ID、登录、设备绑定、Token |
| Records | 记录 CRUD、趋势聚合查询 |
| Vision | 图片上传、AI 识别、结构化结果、原图删除 |
| Sync | 游客数据合并、云端同步 |
| Privacy | 授权记录、原图保留策略、删除请求 |
| Insights | 近 7 天趋势计算、异常趋势提示 |

## 数据模型

核心实体：排便记录（BowelRecord）

关键字段：
- `id` / `userId` / `recordedAt`
- `inputType`：photo | manual
- `bristolType`：1-7
- `color` / `shape` / `tendency`
- `confidence` / `aiExplanation` / `userEdited`
- `photoLocalUri` / `photoRemoteKey` / `photoRetention`
- `notes` / `habits`（轻量标签：饮水、辛辣、油腻、蔬果、运动、熬夜、压力）
- `createdAt` / `updatedAt` / `deletedAt`（软删除）

## 同步策略

- 本地记录立即可见
- 登录后后台异步同步
- 合并以本地记录 ID + createdAt 为准，避免重复
- 删除操作同步为软删除
- 原图删除请求必须同步到对象存储
- 云端失败时保留本地记录 + 重试队列

## 运营后台

独立 Web Admin，与后端共用 API 层：
- 登录 + RBAC（admin / operator / support）
- 首页运营指标仪表盘
- 用户管理、记录排查、AI 日志
- 模型 Provider 配置
- 隐私删除请求处理
- 审计日志（操作人、时间、对象、类型、前后摘要）
