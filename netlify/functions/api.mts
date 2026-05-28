import type { Config, Context } from "@netlify/functions";

declare const Netlify: {
  env: {
    get(name: string): string | undefined;
  };
};

type ChatMessage = {
  role?: string;
  content?: string;
};

type ChatRequest = {
  agent?: {
    name?: string;
    description?: string;
    outputFormat?: string;
    prompt?: string;
  };
  input?: string;
  history?: ChatMessage[];
  settings?: {
    model?: string;
    temperature?: number;
  };
};

function getEnv(name: string) {
  return Netlify.env.get(name) || process.env[name];
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

function buildSystemPrompt(agent: NonNullable<ChatRequest["agent"]>) {
  return [
    "你是一个电商增长 AI 工作台中的专业智能体。",
    `当前智能体：${agent.name}`,
    `智能体说明：${agent.description || ""}`,
    `输出格式：${agent.outputFormat || "结构化中文建议"}`,
    "要求：结论先行，给出可执行步骤；遇到数据不足时说明假设；不要编造具体平台后台数据。",
    agent.prompt,
  ].join("\n\n");
}

async function parseBody(req: Request) {
  try {
    return (await req.json()) as ChatRequest;
  } catch {
    return {};
  }
}

export default async (req: Request, _context: Context) => {
  const apiKey = getEnv("DEEPSEEK_API_KEY");
  const defaultModel = getEnv("DEEPSEEK_MODEL") || "deepseek-chat";
  const path = new URL(req.url).pathname;

  if (path === "/api/health" && req.method === "GET") {
    return json({ ok: true, provider: "deepseek", model: defaultModel, configured: Boolean(apiKey) });
  }

  if (path !== "/api/chat" || req.method !== "POST") {
    return json({ error: "接口不存在或请求方法不支持。" }, 405);
  }

  const { agent, input, history = [], settings = {} } = await parseBody(req);

  if (!apiKey) {
    return json({ error: "缺少 DEEPSEEK_API_KEY，请在 Netlify 环境变量中配置密钥。" }, 400);
  }

  if (!agent?.prompt || !agent?.name) {
    return json({ error: "缺少有效的智能体配置。" }, 400);
  }

  if (!input || typeof input !== "string" || !input.trim()) {
    return json({ error: "请输入任务内容。" }, 400);
  }

  const safeHistory = Array.isArray(history)
    ? history
        .filter((message) => ["user", "assistant"].includes(message?.role || "") && typeof message?.content === "string")
        .slice(-8)
    : [];

  try {
    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: settings.model || defaultModel,
        temperature: Number.isFinite(settings.temperature) ? settings.temperature : 0.7,
        messages: [
          { role: "system", content: buildSystemPrompt(agent) },
          ...safeHistory,
          { role: "user", content: input.trim() },
        ],
      }),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      return json(
        {
          error: payload?.error?.message || "DeepSeek 请求失败，请检查密钥、网络或模型配置。",
        },
        response.status,
      );
    }

    return json({
      content: payload?.choices?.[0]?.message?.content || "模型未返回有效内容。",
      model: payload?.model || settings.model || defaultModel,
      usage: payload?.usage || null,
    });
  } catch {
    return json({ error: "无法连接 DeepSeek 服务，请稍后重试。" }, 502);
  }
};

export const config: Config = {
  path: ["/api/chat", "/api/health"],
};
