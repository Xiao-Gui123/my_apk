# 飞鸭AI记账 - 构建与运行指南

## 项目位置

```
/root/.openclaw/workspace/feiyaai-accounting/
```

## 环境要求

- Node.js 18+
- npm 或 yarn
- Android Studio (用于构建 APK)
- Android SDK
- JDK 11+

## 方法一：使用 Expo Go 测试（最简单）

### 步骤

1. **安装 Expo CLI**
```bash
npm install -g expo-cli
```

2. **启动项目**
```bash
cd /root/.openclaw/workspace/feiyaai-accounting
npm start
```

3. **在手机上运行**
   - 在 Android 手机上安装 [Expo Go](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - 扫描终端显示的二维码
   - 即可在手机上预览应用

### 优点
- 无需配置 Android Studio
- 快速测试和调试
- 支持热重载

### 缺点
- 需要安装 Expo Go 应用
- 不是独立 APK

---

## 方法二：使用 EAS Build 构建 APK（推荐）

### 步骤

1. **安装 EAS CLI**
```bash
npm install -g eas-cli
```

2. **登录 Expo 账户**
```bash
eas login
```

3. **配置项目**
```bash
cd /root/.openclaw/workspace/feiyaai-accounting
eas build:configure
```

4. **构建 APK**
```bash
eas build --platform android
```

### 优点
- 生成独立 APK
- 专业级构建质量
- 支持签名配置

### 缺点
- 需要 Expo 账户（免费）
- 构建需要一些时间

---

## 方法三：使用 Android Studio 构建

### 步骤

1. **预构建项目**
```bash
cd /root/.openclaw/workspace/feiyaai-accounting
npx expo prebuild
```

2. **在 Android Studio 中打开**
```
打开目录: feiyaai-accounting/android
```

3. **构建 APK**
- 在 Android Studio 中：Build > Build Bundle(s) / APK(s) > Build APK(s)
- APK 位置：`android/app/build/outputs/apk/debug/app-debug.apk`

### 优点
- 完全本地构建
- 自定义配置

### 缺点
- 需要配置 Android Studio
- 构建时间较长

---

## 方法四：生成预览版本（EAS Preview）

```bash
cd /root/.openclaw/workspace/feiyaai-accounting
eas build --platform android --profile preview
```

---

## 注意事项

### 1. 网络要求
- 构建过程中需要稳定的网络连接
- npm install 需要访问 npm 仓库

### 2. 空间要求
- 项目依赖包较大（约 300MB+）
- 建议至少预留 2GB 可用空间

### 3. Android SDK 配置
- 确保已安装 Android SDK
- 设置 `ANDROID_HOME` 环境变量
- 安装 Build Tools 和 Platform Tools

### 4. JDK 版本
- 建议使用 JDK 11 或 17
- 设置 `JAVA_HOME` 环境变量

---

## 快速测试（推荐新手）

如果你只是想快速体验应用，使用 **方法一（Expo Go）** 是最快的：

```bash
# 1. 安装依赖（已完成）
cd /root/.openclaw/workspace/feiyaai-accounting

# 2. 启动开发服务器
npm start

# 3. 用手机 Expo Go 扫码
```

---

## 故障排除

### 问题：npm install 失败
```bash
# 清除缓存
npm cache clean --force
rm -rf node_modules
npm install
```

### 问题：Metro 捆绑器错误
```bash
# 清除缓存
npx expo start -c
```

### 问题：构建失败
```bash
# 检查环境
expo doctor
```

---

## 项目结构

```
feiyaai-accounting/
├── App.js                 # 主入口
├── package.json           # 依赖配置
├── app.json              # Expo 配置
├── src/
│   ├── screens/          # 页面组件
│   │   ├── HomeScreen.jsx      # 账单列表
│   │   ├── ChatScreen.jsx      # AI 聊天记账
│   │   ├── StatsScreen.jsx     # 统计图表
│   │   └── AddTransactionScreen.jsx  # 手动记账
│   ├── services/         # 服务层
│   │   ├── StorageService.js   # 本地存储
│   │   └── AIService.js        # AI 分析
│   ├── components/       # 可复用组件
│   └── utils/           # 工具函数
└── assets/              # 静态资源
```

---

## 技术支持

如遇到问题，可以查看：
- [Expo 官方文档](https://docs.expo.dev/)
- [React Native 官方文档](https://reactnative.dev/)
- [Expo 论坛](https://forums.expo.dev/)

---

**祝构建顺利！** 🚀
