# 拉了吗

拉了吗是一个隐私优先的个人排便记录和趋势观察 App。

## 当前阶段

当前代码已经覆盖移动端 MVP、API 开发闭环和基础发布准备：

- Expo 移动端工程
- 手动记录、拍照记录、记录详情编辑和软删除
- 本机 SQLite 持久化
- 今日、记录、历史、趋势、我的页面
- 三 Tab 移动端信息架构：今日 / 趋势 / 我的
- 拍照辅助填写、相册选择、识别失败后的手动兜底
- 本地 JSON/CSV 导出和清空本地数据确认
- 隐私说明、AI 识别说明、变化提醒说明、关于页面
- AI 网关 API：拍照识别、每日文案、近期建议，默认 mock，可换成服务端大模型 Key
- 手动开发同步：移动端上传记录到 API、从 API 拉取并合并记录
- 记录同步元数据：`deviceId`、`syncStatus`、`lastSyncedAt`
- 匿名设备 ID 持久化，用于后续账号绑定和设备级同步
- 同步合并报告，可区分远端新增、远端覆盖、本机保留
- NestJS 开发 API
- API 本地 JSON 持久化，默认写入 `runtime/records.json`
- Admin 开发后台，可查看 API 状态和记录列表
- 共享领域类型
- 记录校验、趋势统计、同步合并规则测试
- Expo 发布图标、启动图、权限文案和 EAS 构建配置
- 移动端上线前检查脚本

生产级账号、对象存储和后台权限会在后续阶段实现。移动端发布流程见 `docs/mobile-release.md`。

## 开发命令

安装依赖：

```bash
npm install
```

启动移动端：

```bash
npm run mobile
```

启动 API：

```bash
npm run api
```

如需指定 API 记录文件：

```bash
LALEMA_RECORDS_FILE=runtime/dev-records.json npm run api
```

如需使用 PostgreSQL：

```bash
DATABASE_URL=postgres://user:password@host:5432/db npm run api
```

未设置 `DATABASE_URL` 时，API 会继续使用本地 JSON 存储。

Supabase/PostgreSQL 配置见 `docs/supabase-setup.md`。

API 线上部署见 `docs/deploy-api.md`。

AI provider 默认使用 mock，方便本地开发：

```bash
VISION_PROVIDER=mock npm run api
```

如需接真实大模型，把 Key 放在后端环境变量里，移动端只配置 API 地址。文字模型和视觉模型可以分开：

```bash
VISION_PROVIDER=doubao \
VISION_LLM_API_KEY=volcengine-ark-key \
VISION_LLM_BASE_URL=https://ark.cn-beijing.volces.com/api/v3 \
VISION_LLM_MODEL=doubao-seed-2-0-lite-260428 \
VISION_LLM_JSON_MODE=false \
AI_TEXT_PROVIDER=openai-compatible \
TEXT_LLM_API_KEY=deepseek-key \
TEXT_LLM_BASE_URL=https://api.deepseek.com \
TEXT_LLM_MODEL=deepseek-chat \
npm run api
```

`VISION_PROVIDER=doubao` 会使用火山方舟 Responses API。`VISION_LLM_MODEL` 请填写火山方舟控制台里已经开通的模型 ID 或接入点 ID。

拍照上传默认只在内存中分析，不落盘保存。只有显式设置 `VISION_SAVE_UPLOADS=true` 时，API 才会把上传图片写到 `runtime/uploads`。

检查更新和反馈支持由后端提供：

```bash
APP_LATEST_VERSION=0.1.7 \
APP_DOWNLOAD_URL="https://expo.dev/artifacts/eas/4pm7DTXSmP9nJVks7fYM7X.apk" \
APP_UPDATE_NOTES="修复启动图先小后大的跳变|统一原生和应用启动遮罩" \
FEEDBACK_FILE=runtime/feedback.json \
npm run api
```

移动端“检查更新”会请求 `/app/version`；“反馈与支持”会提交到 `/app/feedback`，默认保存到 `runtime/feedback.json`。

启动 Admin 开发后台：

```bash
npm run admin
```

默认访问：

```bash
http://127.0.0.1:5173
```

Mock 识别需要移动端知道 API 地址：

```bash
EXPO_PUBLIC_API_BASE_URL=http://127.0.0.1:3000 npm run mobile
```

开发同步也使用同一个 `EXPO_PUBLIC_API_BASE_URL`。移动端进入“我的”页面后可以：

- 检查 API 状态
- 上传本机记录到开发 API
- 从开发 API 拉取记录并合并到本机 SQLite

真机调试时不要用 `127.0.0.1`，改成电脑局域网 IP，例如：

```bash
EXPO_PUBLIC_API_BASE_URL=http://192.168.31.35:3000 npm run mobile
```

Android 模拟器通常使用：

```bash
EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:3000 npm run mobile
```

运行测试：

```bash
npm test
```

运行类型检查：

```bash
npm run typecheck
```

运行移动端上线前检查：

```bash
npm run launch:check
```

移动端打包和商店准备见：

```bash
docs/mobile-release.md
```
