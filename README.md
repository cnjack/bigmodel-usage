# BigMode Usage

BigModel API 用量监控桌面工具，基于 Tauri v2 + Vue 3 + TypeScript 构建。

![Dashboard](asset/dashboard.png)

## 功能

- 实时查看 BigModel API 调用次数和 Token 用量
- 每 10 秒自动轮询刷新，支持暂停
- 手动刷新
- 环形进度图 + 用量明细条形图
- 账户等级显示（Pro/Free）
- 重置倒计时
- Token 持久化存储

## 开始使用

### 环境要求

- [Node.js](https://nodejs.org/) >= 18
- [pnpm](https://pnpm.io/)
- [Rust](https://www.rust-lang.org/tools/install)
- macOS / Windows / Linux

### 安装与运行

```bash
# 安装依赖
pnpm install

# 开发模式
pnpm tauri dev

# 构建产物
pnpm tauri build
```

首次启动后输入你的 BigModel API Token 即可。

## 技术栈

| 层级 | 技术 |
|------|------|
| 桌面框架 | [Tauri v2](https://tauri.app/) |
| 前端框架 | [Vue 3](https://vuejs.org/) (Composition API) |
| 语言 | TypeScript / Rust |
| 构建工具 | [Vite](https://vite.dev/) |
