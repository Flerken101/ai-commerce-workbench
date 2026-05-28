import "dotenv/config";
import express from "express";

const app = express();
const port = Number(process.env.PORT || 8787);
const apiKey = process.env.DEEPSEEK_API_KEY;
const model = process.env.DEEPSEEK_MODEL || "deepseek-chat";

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, provider: "deepseek", model, configured: Boolean(apiKey) });
});

app.post("/api/chat", async (req, res) => {
  const { agent, input, history = [], settings = {} } = req.body || {};

  if (!apiKey) {
    return res.status(400).json({
      error: "缺少 DEEPSEEK_API_KEY，请复制 .env.example 为 .env 并填入密钥。",
    });
  }

  if (!agent?.prompt || !agent?.name) {
    return res.status(400).json({ error: "缺少有效的智能体配置。" });
  }

  if (!input || typeof input !== "string" || !input.trim()) {
    return res.status(400).json({ error: "请输入任务内容。" });
  }

  const safeHistory = Array.isArray(history)
    ? history
        .filter((message) => ["user", "assistant"].includes(message?.role) && typeof message?.content === "string")
        .slice(-8)
    : [];

  const systemPrompt = [
    "你是一个电商增长 AI 工作台中的专业智能体。",
    `当前智能体：${agent.name}`,
    `智能体说明：${agent.description || ""}`,
    `输出格式：${agent.outputFormat || "结构化中文建议"}`,
    "要求：结论先行，给出可执行步骤；遇到数据不足时说明假设；不要编造具体平台后台数据。",
    agent.prompt,
  ].join("\n\n");

  try {
    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: settings.model || model,
        temperature: Number.isFinite(settings.temperature) ? settings.temperature : 0.7,
        messages: [
          { role: "system", content: systemPrompt },
          ...safeHistory,
          { role: "user", content: input.trim() },
        ],
      }),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res.status(response.status).json({
        error: payload?.error?.message || "DeepSeek 请求失败，请检查密钥、网络或模型配置。",
      });
    }

    const content = payload?.choices?.[0]?.message?.content;
    res.json({
      content: content || "模型未返回有效内容。",
      model: payload?.model || settings.model || model,
      usage: payload?.usage || null,
    });
  } catch (_error) {
    res.status(502).json({ error: "无法连接 DeepSeek 服务，请检查本机网络后重试。" });
  }
});

app.listen(port, "127.0.0.1", () => {
  console.log(`AI workbench API listening on http://127.0.0.1:${port}`);
});
