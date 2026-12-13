# 拉了吗移动端更新交接准则

这份文档只写更新时最容易犯错的地方。以后只要碰到版本、OTA、APK 下载、安装包链接或发布检查，先按这里走。

## 1. 先分清两种更新

### OTA

只改 JS、文案、样式、页面逻辑、下载进度 UI 这类内容时，走 OTA。

必须同步：

- `apps/mobile/src/config/appVersion.ts`
- `OTA` 发布到正确 channel
- `launch:check`

### APK / 原生包

只要改到原生依赖、权限、`app.json`、安装流程、Android/iOS 构建配置，就必须重新出包。

必须同步：

- `apps/mobile/app.json`
- `apps/mobile/src/config/appVersion.ts`
- `services/api/src/app/app.service.ts`
- `render.yaml`
- `.env.example`
- 真机安装包和后台下载链接

## 2. 版本号规则

任何对外可见的更新，版本号都不能和上一次一样。

- OTA 更新：只递增 `otaUpdateVersion`
- APK 更新：递增 `expo.version`、`ios.buildNumber`、`android.versionCode`
- APK 更新同时也要更新 `nativeAppVersion` 和 `nativeBuildVersion`

`检查更新` 右侧只显示紧凑格式：

- `v0.1.7-0531.5`

不要把长版本号直接塞进这一行。

## 3. APK 下载规则

Android 里只要是“下载安装包”，必须有可视化进度。

要求：

- 使用 `FileSystem.createDownloadResumable`
- 能拿到 `totalBytesWritten` 和 `totalBytesExpectedToWrite`
- 弹出下载遮罩
- 显示进度条、百分比、已下载/总大小
- 下载完成后打开系统安装页
- 下载失败后隐藏弹窗，并回退到外部下载链接

禁止回退成这些做法：

- 只 toast
- 只打开链接，不显示进度
- 只显示一个“正在下载”文本

## 4. 后台版本信息规则

`/app/version` 的返回必须和真实发布一致：

- `APP_LATEST_VERSION`
- `APP_DOWNLOAD_URL`
- `APP_UPDATE_NOTES`
- `APP_FORCE_UPDATE`

如果后台还是旧值，App 里再怎么改 UI 都不会触发正确的更新流程。

每次发新版 APK，都必须在交付说明里写清楚 Render 要改哪些值。至少包含：

```text
APP_LATEST_VERSION=<新版 App 版本>
APP_DOWNLOAD_URL=<新版 APK 直链>
APP_UPDATE_NOTES=<更新说明，用 | 分隔>
APP_FORCE_UPDATE=false
```

Render 修改路径：

1. 打开 Render Dashboard。
2. 进入 `lalema-api` 服务。
3. 打开 `Environment`。
4. 修改上面的环境变量。
5. 保存后点 `Manual Deploy`，选择 `Deploy latest commit`。
6. 部署完成后用 `/app/version?currentVersion=<旧版本>` 验证。

## 5. 数据安全规则

真机测试时默认只做覆盖安装，不卸载。

原因：

- 本地 SQLite 和缓存数据会被保留
- 卸载会把记录清空，测试结果失真

如果要验证“是否覆盖数据”，先确认是覆盖安装，不要先卸载再装。

## 6. 发布前检查

每次更新前至少跑这些：

```bash
npm run launch:check
npm --workspace apps/mobile run typecheck
```

如果是 APK 发布，还要确认：

```bash
curl https://lalema.onrender.com/app/version?currentVersion=<当前版本>
```

如果是 OTA 发布，还要确认：

```bash
npm_config_cache=../../.npm-cache npx eas-cli update:view <group-id> --json
```

## 7. 这次之后的默认习惯

- 先想清楚是 OTA 还是 APK，不要混着改
- 只要用户能看到版本变化，就必须把版本号一起改掉
- 改了下载流程，就必须验证 Android 真机路径
- 任何和安装包有关的改动，都要保证“下载进度可视化”不丢
