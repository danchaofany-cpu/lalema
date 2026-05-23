# 拉了吗项目交接总结

## 项目概况

“拉了吗”是一个轻量级排便记录 App，定位是低压力记录身体信号，观察近期趋势，不做诊断。目标是同时支持 iOS 和 Android。

当前技术栈：

- 移动端：Expo / React Native
- 后端：NestJS API
- 数据库：Supabase Postgres
- 部署：Render
- 仓库：[https://github.com/danchaofany-cpu/lalema](https://github.com/danchaofany-cpu/lalema)

本地项目路径：

```bash
/Users/zhangjiao/Desktop/栗子生图项目/拉了吗
```

## 当前进度

已经完成一个可运行的 Expo 移动端版本，并已推送到 GitHub。后端已接入 Render 和 Supabase。

之前遇到并已修复的问题：

- Expo Go SDK 54 与项目 SDK 51 不兼容
- Expo Router 在 monorepo 环境中 `EXPO_ROUTER_APP_ROOT` 报错
- 缺少 `color` 依赖导致红屏
- 首页、趋势页、知识页不能上下滑动
- Render 连接 Supabase 时使用 IPv6 直连导致部署失败

## 最近重要提交

最近一次 UI 重构提交：

```bash
eda033b feat: redesign mobile app tabs and UI
```

本次提交完成：

- 底部导航从 4 个 Tab 改为 3 个：`今日 / 趋势 / 我的`
- 删除底部 `知识` Tab
- 将知识内容合并到 `我的 -> 观察说明`
- 新增统一主题变量
- 新增统一 UI 组件：`Card / PageHeader / SectionTitle / Pill`
- 重构今日页、趋势页、我的页
- 底部导航改为统一线性图标
- 清理主界面中偏医疗恐吓或 Demo 感的表达

## 当前信息架构

### 今日

核心目标：快速记录。

- 顶部：拉了吗 / 今天日期
- 大状态卡：今天已记录 / 今天还没记录
- 主按钮：记一下 / 再记一次
- 最近一次记录
- 轻量 7 天概览
- 最近记录入口

### 趋势

核心目标：轻量观察最近有没有变化。

- 顶部：趋势 / 最近有没有变化
- 时间切换：近 7 天 / 近 14 天 / 近 30 天
- 记录少于 5 条时，不展示复杂图表
- 数据足够时展示：记录次数、常见类型、常见时段、Bristol 分布、颜色变化
- 图表保持轻量，不使用粗柱图和笨重圆环

### 我的

核心目标：设置、隐私和说明集中放置。

- 匿名设备档案
- 数据与隐私
- AI 识别说明
- 变化提醒
- 观察说明
- 关于拉了吗
- 清空本地数据放在较后位置，作为危险操作弱化处理

## 视觉方向

当前 UI 按以下方向重构：

- 设计尺寸参考：iPhone 15，393 x 852
- 模式：浅色模式
- 背景：`#F7F3EC`
- 卡片：`#FFFCF7`
- 主绿色：`#43B455`
- 浅绿色：`#EAF7E5`
- 主文字：`#25282B`
- 次文字：`#858B92`
- 分割线：`#EEEAE4`
- 卡片圆角：24
- 按钮圆角：18

整体气质要求：

- 现代
- 温和
- 可信
- 不医疗恐吓
- 不儿童化
- 不做会员商业感

## 本地运行方式

进入项目目录：

```bash
cd /Users/zhangjiao/Desktop/栗子生图项目/拉了吗
```

安装依赖：

```bash
npm install
```

启动 Expo：

```bash
npx expo start
```

或：

```bash
npm --workspace apps/mobile run start
```

常见地址：

- Metro 地址：`http://localhost:8081/`
- Expo Go 地址示例：`exp://192.168.31.73:8081`

注意：`192.168.31.73` 是当时本机局域网 IP，后续可能会变化。以 `npx expo start` 终端里显示的二维码和地址为准。

## 已通过验证

最近 UI 重构后已跑过：

```bash
node apps/mobile/scripts/check-scrollable-pages.mjs
npm --workspace apps/mobile run typecheck
npm run typecheck
npm test
```

Expo bundle 验证也通过：

- iOS bundle：`200 OK`
- Android bundle：`200 OK`

## 当前待排查问题

用户反馈：“打开怎么什么都没有”。

下一步优先确认：

1. Expo 服务是否仍在运行
2. 用户打开的是 `http://localhost:8081/` 还是 Expo Go 的 `exp://...`
3. 手机和电脑是否在同一个 Wi-Fi
4. Metro 终端是否有报错
5. App 是白屏、加载页，还是用户打开了浏览器里的 Metro 服务页面
6. 如果是浏览器打开 `localhost:8081`，这只是 Metro 服务，不等于移动端 App 页面；真正预览移动端应使用 Expo Go 扫码或打开 `exp://...`

建议下一步先执行：

```bash
cd /Users/zhangjiao/Desktop/栗子生图项目/拉了吗
npx expo start --clear
```

然后用 Expo Go 扫终端二维码。如果仍然空白，查看终端错误日志，再继续修。
