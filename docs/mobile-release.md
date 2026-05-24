# 拉了吗移动端发布说明

这份文档用于把本地 Expo 项目推进到可测试、可打包、可上架的状态。

## 发布前检查

每次准备给手机测试或打包前先运行：

```bash
npm run launch:check
```

这个命令会检查类型、共享包测试、关键页面可访问性、滚动结构、发布图标、权限文案、EAS 配置和移动端环境模板。

## 本地调试环境

移动端通过 `EXPO_PUBLIC_API_BASE_URL` 连接 API。第一次本地调试可以复制模板：

```bash
cp apps/mobile/.env.example apps/mobile/.env
```

常用地址：

- iOS 模拟器：`http://127.0.0.1:3000`
- Android 模拟器：`http://10.0.2.2:3000`
- 真机 Expo Go：`http://<电脑局域网 IP>:3000`
- 生产 Render API：`https://lalema.onrender.com`

真机调试时，手机和电脑需要在同一个 Wi-Fi 下。

## EAS 构建

当前移动端已经提供 `apps/mobile/eas.json`，生产默认使用：

```bash
EXPO_PUBLIC_API_BASE_URL=https://lalema.onrender.com
```

内部测试包：

```bash
npm run mobile:build:ios:preview
npm run mobile:build:android:preview
```

正式商店包：

```bash
npm run mobile:build:ios:production
npm run mobile:build:android:production
```

如果还没有登录 EAS，需要先运行：

```bash
npm_config_cache=.npm-cache npx eas-cli login
```

当前项目的 EAS 相关脚本会使用仓库内 `.npm-cache`，避免本机用户目录 npm 缓存权限问题影响打包。

## 版本号

发版前检查 `apps/mobile/app.json`：

- `expo.version`：展示给用户看的版本号，例如 `0.1.0`
- `ios.buildNumber`：iOS 构建号
- `android.versionCode`：Android 构建号

`eas.json` 的 production 配置已开启 `autoIncrement`，正式构建时 EAS 可以递增构建号，但每次重要发版仍建议人工确认版本号。

每次准备新版本时同时更新：

- `CHANGELOG.md`：记录本版变化、测试重点和发布状态
- `docs/version-roadmap.md`：确认本轮属于 `0.1.x` 修复、`0.2.0` 体验增强、`0.3.0` AI 增强还是 `1.0.0` 上线候选

## 商店资料要点

产品描述保持轻量，不写成医疗诊断工具：

- 拉了吗用于轻量观察身体信号，不做诊断。
- 记录默认保存在本地。
- 拍照识别只用于辅助填写类型、颜色和状态，保存前用户可以修改。
- 持续不适时应结合自身情况及时咨询专业人士。

截图建议覆盖：

- 今日页：快速记录入口
- 记录页：拍照辅助填写和手动记录
- 趋势页：近 7 天轻量观察
- 我的页：本地保存、导出和隐私说明

商店文案草稿见 `docs/store-listing.md`。

第一轮真机内测计划见 `docs/internal-test-plan.md`。
