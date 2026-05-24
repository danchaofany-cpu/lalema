# 拉了吗第一轮内测计划

这份计划用于拿到 EAS preview 包后做第一轮真机验收。目标是先确认核心体验可靠，再进入商店截图和正式包阶段。

## 打包前

先确认本地和线上服务状态：

```bash
npm run launch:check
curl https://lalema.onrender.com/health
```

确认 `apps/mobile/app.json` 当前版本号、iOS buildNumber 和 Android versionCode 符合本轮测试。

## 生成内测包

Android preview 包：

```bash
npm run mobile:build:android:preview
```

当前 Android preview 包：

https://expo.dev/accounts/danchaofan/projects/lalema/builds/81f3b556-3756-432d-a7b5-d2290d35b8ae

iOS preview 包：

```bash
npm run mobile:build:ios:preview
```

如果 EAS 提示未登录，先运行：

```bash
npm_config_cache=.npm-cache npx eas-cli login
```

如果 EAS 提示需要初始化项目，按提示绑定当前 Expo 项目，不要改应用名称、bundle identifier 或 package name。

你也可以用下面命令确认登录状态：

```bash
npm run eas:whoami
```

## 真机测试路径

每个测试设备至少完成一次完整路径：

1. 首次打开 App，确认没有白屏、闪退或卡在加载。
2. 进入“今日”，确认底部导航只有“今日 / 趋势 / 我的”。
3. 点击“记录一次”，手动保存一条记录。
4. 回到“今日”，确认今日状态和最近一次记录更新。
5. 进入“趋势”，确认少量记录时显示轻量提示，不强行展示复杂分析。
6. 进入“我的”的观察说明，确认 Bristol、颜色和习惯说明可以打开。
7. 进入“最近记录”，打开详情，修改类型、颜色、状态和备注后保存。
8. 删除一条记录，确认出现二次确认。
9. 使用拍照入口；拒绝权限时，应能继续手动记录。
10. 使用相册入口；取消选择时，不应影响手动记录。
11. 进入“我的”，打开隐私说明、AI 识别说明、变化提醒说明、关于拉了吗、反馈与支持。
12. 导出 JSON 和 CSV，确认分享或下载流程可用。
13. 清空本地数据，确认出现二次确认，清空后首页和趋势页状态正常。

## 通过标准

- 核心页面没有白屏、遮挡、文字溢出或无法滚动。
- 记录能新增、编辑、删除、清空。
- 拍照和相册权限失败时有兜底，不阻塞手动记录。
- 趋势页在记录少时保持克制提示。
- 导出 JSON/CSV 可用。
- 文案保持“轻量观察，不做诊断”。

## 记录问题

发现问题时记录：

- 设备型号和系统版本
- App 版本和构建号
- 发生页面
- 操作步骤
- 截图或屏幕录制
- 是否稳定复现

高优先级问题包括：数据保存失败、记录丢失、导出失败、拍照权限卡死、清空数据无确认、页面白屏或闪退。
