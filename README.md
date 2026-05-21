# 拉了吗

拉了吗是一个隐私优先的个人排便记录和趋势观察 App。

## 当前阶段

当前代码只实现第一阶段基础能力：

- Expo 移动端工程
- 手动记录
- 本地状态
- 首页、记录、历史、趋势、我的基础页面
- NestJS 开发 API
- Admin 开发后台
- 共享领域类型

AI 识别、后端同步、开发同步和基础后台已经进入开发阶段。生产级账号、数据库持久化、对象存储和运营权限会在后续阶段实现。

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
