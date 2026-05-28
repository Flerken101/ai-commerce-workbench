# AI 电商增长工作台 Agent 指南

## 项目概览

这是一个 AI 电商增长工作台 MVP。前端使用 React + Vite，后端本地开发使用 Express 代理 DeepSeek，线上部署使用 Netlify Functions 提供同样的 `/api/chat` 与 `/api/health` 接口。

核心能力：
- 电商增长智能体目录：市场选款、产品调研、竞品分析、视觉营销、内容生成、运营推广、客服话术、财税/报表助手。
- 任务执行区：文本输入、DeepSeek 对话、本地文件选择、附件列表展示、会话历史记录。
- 文件上传当前是浏览器本地选择与校验能力：最多 50 个文件，单文件最大 100MB，支持常用文档和图片格式。当前不会把文件内容上传到服务器，也不会解析文件正文。

## 线上部署

Netlify 生产站点已经部署完成：

- Site URL: https://ai-commerce-workbench.netlify.app
- Netlify Project: https://app.netlify.com/projects/ai-commerce-workbench
- Site ID: `dfb2de74-3dcf-426c-9a27-a73a45e4f6c9`
- Team slug: `flerken906`
- Latest verified Deploy ID: `6a17a214b35951d774e21dec`
- Deploy context: `production`
- Framework: `vite`
- Published API routes:
  - `/api/health`
  - `/api/chat`

已验证：
- 首页 `https://ai-commerce-workbench.netlify.app` 返回 HTTP `200`。
- `https://ai-commerce-workbench.netlify.app/api/health` 返回 `ok: true` 且 `configured: true`。
- `https://ai-commerce-workbench.netlify.app/api/chat` 已成功调用 DeepSeek 并返回内容。

## 常用命令

```bash
npm install
npm run dev
npm run server
npm run dev:all
npm run build
npm run preview
```

说明：
- `npm run dev` 启动 Vite 前端，默认地址为 `http://127.0.0.1:5173`。
- `npm run server` 启动本地 Express API 代理，默认地址为 `http://127.0.0.1:8787`。
- `npm run dev:all` 同时启动前端和本地 API 代理。
- `npm run build` 执行 TypeScript 检查并构建生产产物，是提交和部署前的主要验证命令。

## Netlify 部署配置

关键文件：
- `netlify.toml`：Netlify 构建配置。
- `netlify/functions/api.mts`：线上 serverless API，负责 `/api/chat` 和 `/api/health`。
- `dist/`：`npm run build` 生成的静态发布目录。

当前 `netlify.toml` 约定：

```toml
[build]
  command = "npm run build"
  publish = "dist"

[functions]
  node_bundler = "esbuild"
```

Netlify Function 使用 in-code config 暴露路径：

```ts
export const config = {
  path: ["/api/chat", "/api/health"],
};
```

部署方式：
- 优先使用 @netlify 插件或 Netlify MCP 返回的受控部署命令。
- 部署会上传当前项目源码、函数代码和构建产物到 Netlify。
- 首次站点已创建，后续不要重复创建新站点，直接使用现有 Site ID 部署。

## 环境变量

本地 `.env`：

```bash
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_MODEL=deepseek-chat
PORT=8787
```

Netlify 环境变量：
- `DEEPSEEK_API_KEY`
- `DEEPSEEK_MODEL=deepseek-chat`

注意：
- 不要提交 `.env`，项目 `.gitignore` 已排除该文件。
- 不要在前端暴露 DeepSeek API Key。
- 线上密钥应只配置在 Netlify Environment variables 中。
- Function 当前通过 `Netlify.env.get(name) || process.env[name]` 读取环境变量，以兼容 Netlify 运行时。

## 关键文件

- `src/App.tsx`：主应用状态和数据流，包括选中智能体、会话、附件元数据、收藏、最近使用和设置。
- `src/components/ChatPanel.tsx`：任务执行区 UI，包括模型设置、消息列表、文件上传按钮、附件列表、输入框和发送按钮。
- `src/data/agents.ts`：首批电商增长智能体模板和分类。
- `src/lib/api.ts`：前端调用 `/api/chat` 的封装。本地由 Vite proxy 转发到 Express，线上由 Netlify Function 处理。
- `src/lib/storage.ts`：localStorage 读写封装。
- `src/types.ts`：Agent、Conversation、ChatMessage、FileAttachment 等共享类型。
- `server/index.js`：本地 Express API 代理，仅用于本地开发。
- `netlify/functions/api.mts`：线上 Netlify Function API。
- `src/styles.css`：全局样式和工作台布局。

## 开发约束

- 保持当前“工具型后台”风格：信息密度高、布局克制、避免营销页式大面积装饰。
- UI 控件优先使用 `lucide-react` 图标；上传按钮当前使用 `Paperclip`，发送按钮使用 `SendHorizontal`。
- 文件上传能力目前只做本地选择、类型/数量/大小校验、附件元数据展示和会话记录，不要假装已实现文件内容解析。
- 不要把大文件内容写入 localStorage。会话历史只保存附件的 `name`、`size`、`type`、`extension` 等元数据。
- 修改 DeepSeek 调用时保持服务端代理模式：本地走 Express，线上走 Netlify Function。
- 新增用户可见中文文案时，确保文件按 UTF-8 保存，避免乱码。

## 文件上传要求

任务执行区上传接口的当前约束：
- 上传图标位于发送按钮左侧。
- `input[type="file"]` 使用 `multiple`。
- 支持扩展名至少包括：`pdf`、`doc`、`docx`、`xls`、`xlsx`、`ppt`、`pptx`、`txt`、`jpg`、`jpeg`、`png`、`gif`、`webp`。
- 额外支持：`csv`、`md`、`rtf`、`odt`、`ods`、`odp`、`bmp`、`svg`、`tif`、`tiff`。
- 最多保留 50 个文件。
- 单文件大小不能超过 100MB。
- 用户可在发送前移除单个附件。

## 验证清单

每次改动后至少执行：

```bash
npm run build
```

本地服务验证：

```bash
npm run dev:all
```

检查：
- `http://127.0.0.1:5173` 能打开前端。
- `http://127.0.0.1:8787/api/health` 返回 `ok: true`。
- 未配置 DeepSeek Key 时，`/api/chat` 返回清晰错误。
- 配置 DeepSeek Key 后，任务执行区能正常获得模型回复。

线上部署验证：

```powershell
Invoke-WebRequest -Uri https://ai-commerce-workbench.netlify.app -UseBasicParsing
Invoke-RestMethod -Uri https://ai-commerce-workbench.netlify.app/api/health
```

期望：
- 首页返回 HTTP `200`。
- `/api/health` 返回 `ok: true`、`provider: deepseek`、`configured: true`。
- `/api/chat` 能返回 DeepSeek 内容。

涉及文件上传时额外检查：
- 上传按钮仍在发送按钮左侧。
- 可选择多个允许格式文件。
- 超过 50 个文件时只保留前 50 个并显示提示。
- 超过 100MB 的单文件会被拒绝并显示提示。
- 不支持的扩展名会被拒绝。
- 发送后附件元数据出现在用户消息中。

## 后续扩展建议

- 如果要真正让 AI 读取文件内容，需要新增文件解析/上传后端接口，并明确每种格式的解析策略。
- 如果要支持图片多模态识别，需要引入支持图片输入的模型或 Provider，并设计文件到模型输入的转换层。
- 如果要支持多人或跨设备数据，需要把 localStorage 迁移到服务端数据库。
