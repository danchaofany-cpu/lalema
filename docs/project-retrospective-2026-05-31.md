# 拉了吗项目复盘底稿

日期：2026-05-31  
范围：本稿记录当前对话中确认和处理过的问题，也为其他对话补充早期内容预留位置。  

## 复盘目的

这次复盘不是单纯记录“做了什么”，而是把问题、原因、修复方式和以后必须遵守的规则写清楚，避免后续接手的人重复犯错。

## 当前阶段结果

移动端已经进入 Android preview 内测阶段，当前可安装包为：

- App 版本：`0.1.7`
- Android `versionCode`：`8`
- APK 链接：`https://expo.dev/artifacts/eas/4pm7DTXSmP9nJVks7fYM7X.apk`
- 本地 APK：`builds/lalema-preview-android-0.1.7-build8.apk`

当前版本重点：

- 修复主页面返回和底部导航切换异常。
- 加入 OTA 更新能力。
- 加入 App 内下载 APK 和安装流程。
- APK 下载时加入进度条和可视化状态。
- 更新启动页图片。
- 明确版本号、Render 后台、覆盖安装和本地数据保留规则。

## 遇到的问题和解决方式

### 1. 手机打不开本地地址

问题：手机访问 `127.0.0.1` 或 `localhost` 时打不开。  
原因：手机上的 `127.0.0.1` 指的是手机自己，不是电脑。  
解决：真机调试要使用电脑局域网 IP，或使用生产 API 地址 `https://lalema.onrender.com`。  
经验：本地调试和真机调试地址必须分清，不能把浏览器里的 localhost 当成手机可访问地址。

### 2. 二级页面 UI 不统一、字号过大

问题：隐私、AI 说明、支持、导出等二级页面风格不一致，视觉杂乱。  
原因：页面各自实现，缺少统一二级页面容器和排版规则。  
解决：统一二级页面结构，减少大字号和不必要装饰，保留清晰标题、返回和内容区域。  
经验：二级页面必须复用统一组件，不能每页单独发挥。

### 3. 返回后跳首页、白屏闪烁、导航动画奇怪

问题：从内容页返回时会跳到错误页面，偶尔闪白屏；主 Tab 切换时底部导航动画不自然。  
根因：所有页面都在 Expo Router `Stack` 里走默认转场，同时主页面各自渲染底部导航，导致返回和页面切换时出现重叠动画。  
解决：

- 在 `apps/mobile/app/_layout.tsx` 里关闭 Stack 动画：`animation: "none"`。
- `MainTabBar` 点击当前 Tab 时不再重复 `router.replace`。
- 二级页面使用统一返回逻辑，避免混用 `dismissTo`、`window.location.assign` 等方式。

验证：

- `npm run launch:check`
- 浏览器 route 测试：profile、trends、today、export 返回路径正常。

经验：主 Tab 页面不要依赖默认 Stack 动画解决过渡；底部导航必须稳定，不应在返回时重复挂载和卸载。

### 4. 本地记录被清空的误判

问题：用户反馈安装新版本后本地记录清空。  
原因：覆盖安装和卸载重装的结果不同；卸载会清掉本地 SQLite 数据。  
解决：明确测试规则：只覆盖安装，不卸载。  
经验：测试“更新是否保留数据”时，必须先确认安装方式。只要包名不变且是覆盖安装，本地数据应保留。

### 5. 安装包太大

问题：Android APK 体积约 80MB，用户担心太大。  
原因：Expo/React Native 原生运行时、Hermes、Expo 模块和资源会打进包里，预览 APK 本身不会像普通网页那样很小。  
解决：

- 解释 APK 大小来源。
- 后续优先通过 OTA 发布 JS 和样式修复，减少频繁重新下载安装包。
- 只有改原生依赖、权限、启动图、`app.json`、构建配置时才重新打 APK。

经验：APK 体积问题不能靠单次压缩彻底解决，重点是建立 OTA 和 APK 的边界。

### 6. OTA 更新和 APK 更新混淆

问题：有时发了 OTA，有时发 APK，但版本展示和后台返回没有同步，用户不知道自己是否拿到新版。  
原因：缺少明确版本规则。  
解决：

- OTA 更新：递增 `apps/mobile/src/config/appVersion.ts` 的 `otaUpdateVersion`。
- APK 更新：递增 `apps/mobile/app.json` 的 `expo.version`、`ios.buildNumber`、`android.versionCode`。
- APK 更新同时更新 `nativeAppVersion` 和 `nativeBuildVersion`。
- `检查更新` 行使用紧凑格式，例如 `v0.1.7-0531.5`。

经验：任何对外可见更新，版本号不能和上次一样。

### 7. App 内下载 APK 没有进度条

问题：点击检查更新后下载 APK 没有进度条，用户不知道是否在下载。  
原因：原实现只用 toast 提示，下载过程不可见。  
解决：

- `apps/mobile/src/utils/apkInstaller.ts` 改用 `FileSystem.createDownloadResumable`。
- 回传 `totalBytesWritten`、`totalBytesExpectedToWrite` 和进度比例。
- `apps/mobile/app/profile.tsx` 加入下载弹窗、进度条、百分比和已下载大小。
- 下载完成后打开 Android 系统安装页。

验证：

- `npm --workspace apps/mobile run typecheck`
- `npm run launch:check`
- 发布检查脚本加入 `createDownloadResumable` 和进度 UI 关键字检查。

经验：下载安装包属于长任务，不能只靠 toast。必须有可视化进度。

### 8. Render 后台版本数据未同步

问题：本地已经打出新版 APK，但 App 内检查更新仍返回旧版本。  
原因：线上 Render 的 `/app/version` 仍使用旧环境变量。  
解决：每次 APK 发布后必须告诉用户 Render 后台要改什么值。

本次需要设置：

```text
APP_LATEST_VERSION=0.1.7
APP_DOWNLOAD_URL=https://expo.dev/artifacts/eas/4pm7DTXSmP9nJVks7fYM7X.apk
APP_UPDATE_NOTES=修复启动图先小后大的跳变|统一原生和应用启动遮罩
APP_FORCE_UPDATE=false
```

Render 操作路径：

1. 打开 Render Dashboard。
2. 进入 `lalema-api`。
3. 打开 `Environment`。
4. 修改环境变量。
5. 保存后点 `Manual Deploy`。
6. 部署完成后验证：

```bash
curl "https://lalema.onrender.com/app/version?currentVersion=0.1.4"
```

经验：只改代码或 `render.yaml` 不等于线上生效。必须部署或更新环境变量。

### 9. 启动页设计和接入

问题：原启动页只有形象，没有品牌名；后续生成的第一版图太像宣传海报。第一次只替换 `splash.png` 后，真机反馈启动页没有变化。  
原因：只改 legacy `splash` 字段和图片不够稳，项目当时没有接入 `expo-splash-screen` 插件，也没有 JS 层启动遮罩兜底。  
解决：

- 选用更克制的新图：形象 + `拉了吗` + `轻松记录身体信号`。
- 处理为 `1242x2688` PNG。
- 压缩后大小约 `567KB`。
- 替换 `apps/mobile/assets/splash.png`。
- 安装并配置 `expo-splash-screen`，使用 `resizeMode: "cover"` 和 `enableFullScreenImage_legacy: true`。
- 在 `_layout.tsx` 增加 JS 启动遮罩，冷启动后继续显示同一张启动图，避免原生 splash 很快闪过或未生效。
- 加入发布检查：启动图必须是 PNG、尺寸至少 `1080x2400`、大小不超过 `900KB`。

经验：启动页只承担品牌识别，不承担功能介绍。功能介绍应放首次安装 onboarding。

## 已沉淀的规则文档

- `docs/mobile-update-handoff.md`：移动端更新交接准则。
- `docs/onboarding-image-prompts.md`：首次安装介绍图 image-2 提示词。
- `docs/mobile-release.md`：移动端发布说明。
- `docs/internal-test-plan.md`：真机内测路径。

## 本次关键验证

已通过：

```bash
npm --workspace apps/mobile run typecheck
npm --workspace services/api run typecheck
npm --workspace services/api test
npm run launch:check
unzip -tq builds/lalema-preview-android-0.1.7-build8.apk
```

已确认：

- APK 包内版本为 `0.1.7`。
- Android `versionCode` 为 `8`。
- App 内版本显示为 `v0.1.7-0531.5`。
- 本地后端默认下载地址已更新到新版 APK。
- 线上 Render 尚未部署，仍需后台更新环境变量。

## 仍需跟进

1. 在 Render 后台更新 `APP_LATEST_VERSION`、`APP_DOWNLOAD_URL`、`APP_UPDATE_NOTES`。
2. 部署 Render 后验证 `/app/version`。
3. 真机覆盖安装 `0.1.7 build 8`，确认启动页显示正常。
4. 真机确认覆盖安装不清本地记录。
5. 真机确认旧版本点击“检查更新”可以下载新版 APK，并显示进度条。
6. 如果启动页在部分机型被裁切，再调整 splash 图安全区。

## 给其他对话补充的内容

本稿不是项目最早阶段的完整复盘。其他对话需要补充：

- 项目最初的产品目标和 MVP 范围怎么定的。
- 手动记录、拍照记录、趋势页、历史页最初怎么实现。
- SQLite 本地存储和记录同步的早期决策。
- 设计统一化之前的主要 UI 问题。
- 初次封装 App、EAS 配置、图标和权限文案的过程。
- 第一次 APK 打包遇到的问题。
- 早期 APK 下载安装测试记录。

补充时不要只写流水账，要按同样格式写：问题、原因、解决方式、验证和经验。
