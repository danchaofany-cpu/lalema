# 技术栈规范

## 前端（App）

- 框架：React Native + Expo
- 本地数据库：SQLite（expo-sqlite）
- 状态管理：Zustand
- 请求缓存：TanStack Query
- 图表：Victory Native 或 React Native SVG Charts
- 相机：Expo Camera
- 推送：Expo Notifications（后续按区域迁移原生推送）
- 导航：React Navigation

## 后端

- 运行时：Node.js
- 框架：NestJS
- 数据库：PostgreSQL
- ORM：Prisma 或 TypeORM
- 对象存储：S3 兼容（国内可替换为腾讯云 COS / 阿里云 OSS）
- AI 视觉：VisionProvider 抽象层，不绑定单一模型

## 登录方式

- 游客匿名 ID（设备级）
- Apple 登录
- 手机号验证码
- Google 登录（Android 国际版）
- 微信登录（国内版后续）

## 运营后台

- Web Admin，可与后端同仓库或独立前端工程
- 角色权限：admin / operator / support
- 所有敏感操作记录审计日志

## 约束

- 前端优先本地存储，登录后异步同步
- 后端 VisionProvider 必须可切换，不硬编码模型
- 图片上传前必须压缩 + 去除 EXIF 位置信息
- 对象存储 key 不包含用户可识别信息
- 使用 TypeScript 全栈
- 依赖版本锁定，不使用开放范围
