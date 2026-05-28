# 拉了吗版本记录

本文件记录每个版本对用户可见的变化、测试重点和发布状态。每次准备打包前，先更新这里，再调整 `apps/mobile/app.json` 中的版本号和构建号。

## 当前开发记录

日期：2026-05-28

状态：AI 系统完整化已完成代码检查，尚未生成新的移动端构建包。

主要内容：

- 视觉识别支持环境变量切换 `mock`、`openai-compatible` 和 `doubao` provider。
- 豆包视觉接入使用火山方舟 Responses API，支持独立视觉模型、Base URL 和 Key 配置。
- 文字 AI 支持每日文案和近期建议，默认 mock，可切换到 OpenAI-compatible / DeepSeek 风格接口。
- 拍照辅助会先压缩图片，再通过 `/vision/analyze-upload` 上传分析；默认只在内存中分析，不落盘保存原图。
- 识别结果统一归一化为 Bristol 类型、颜色、状态倾向、置信度、图片主体、失败原因和质量问题。
- 识别失败、低置信度、非目标图片都会回到可手动确认的记录流程，不阻塞用户保存。
- API 层增加视觉 provider 异常兜底，远程模型失败时返回 `service_unavailable` 结构化结果，避免上传识别接口直接 500。
- 移动端识别失败状态不再展示内部 provider id 或“置信度 0%”，改为服务暂不可用 / 已手动确认文案。

已验证：

- `npm --workspace services/api run test -- vision ai`
- `npm --workspace packages/shared run test -- vision ai`
- `npm run typecheck`
- `npm test`
- `npm run launch:check`
- 本地临时 API：`/health`、`/ai/daily-copy`、`/vision/analyze` mock 链路返回正常
- 本地远程 provider 失败烟测：`/vision/analyze-upload` 返回 `fallback-vision` / `service_unavailable`

## 0.1.0

状态：Android preview 内测包已生成，iOS preview 等待 Apple 开发者账号登录。

Android preview：

https://expo.dev/accounts/danchaofan/projects/lalema/builds/81f3b556-3756-432d-a7b5-d2290d35b8ae

主要内容：

- 完成今日、趋势、我的三 Tab 信息架构。
- 支持手动记录 Bristol 类型、颜色、状态、备注和生活习惯标签。
- 支持拍照和相册辅助填写，识别失败时可继续手动记录。
- 支持最近记录、详情编辑、删除、清空本地数据。
- 支持近 7 天、14 天、30 天轻量趋势观察。
- 支持 JSON 和 CSV 导出。
- 完成隐私说明、AI 识别说明、变化提醒说明、关于页和反馈支持页。
- 完成移动端图标、Android preview 构建和上线检查脚本。

测试重点：

- 新增、编辑、删除和清空记录不能丢失状态。
- 少量记录时趋势页不要强行展示复杂结论。
- 拍照/相册权限拒绝后不阻塞手动记录。
- 导出 JSON/CSV 可用。
- 三个底部 Tab 和隐藏说明页在真机上可滚动、无明显遮挡。
