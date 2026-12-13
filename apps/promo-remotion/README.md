# 拉了吗 25 秒竖屏宣传片

Remotion + React 实现，视频规格为 1080x1920、30fps、25 秒。

## 预览

```bash
cd apps/promo-remotion
npm run dev
```

默认打开 Remotion Studio，端口为 `3030`。`npm run preview` 也保留可用。

## 导出

```bash
cd apps/promo-remotion
npm run render
```

导出文件：`apps/promo-remotion/out/lalema-promo.mp4`。如果没有 `voice.mp3` 和 `bgm.mp3`，导出脚本会自动使用静音视频，避免生成无意义音轨。

## 素材

素材位于 `public/assets`：

- `logo.png`
- `screen-home.png`
- `screen-record.png`
- `screen-trend.png`
- `screen-profile.png`

图片组件带有缺失兜底，素材不存在时会显示占位区域，渲染不会因图片加载失败而中断。

## 音频

如果存在以下文件，会在 `npm run dev` / `npm run render` 前自动检测并加入音频；不存在时正常预览和渲染：

- `public/assets/voice.mp3`，音量 `1`
- `public/assets/bgm.mp3`，音量 `0.12`，循环播放
