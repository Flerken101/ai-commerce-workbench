# AI 电商增长工作台

本项目是一个本机可运行的 AI 应用工作台 MVP，首版聚焦电商增长智能体，前端使用 React + Vite，后端使用 Express 代理 DeepSeek Chat Completions。

## 运行

```bash
npm install
copy .env.example .env
npm run dev:all
```

在 `.env` 中填入 `DEEPSEEK_API_KEY` 后，访问 Vite 输出的本地地址。前端会通过 `/api/chat` 调用本地代理，避免把密钥暴露到浏览器。

## 脚本

- `npm run dev`：启动前端。
- `npm run server`：启动 DeepSeek API 代理。
- `npm run dev:all`：同时启动前端与代理。
- `npm run build`：类型检查并构建生产产物。
