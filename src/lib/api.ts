import type { Agent, ChatMessage, UserSettings } from "../types";

export async function sendAgentMessage(params: {
  agent: Agent;
  input: string;
  history: ChatMessage[];
  settings: UserSettings;
}) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      agent: params.agent,
      input: params.input,
      history: params.history.map(({ role, content }) => ({ role, content })),
      settings: params.settings,
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload?.error || "请求失败，请稍后重试。");
  }

  return payload as { content: string; model: string; usage: unknown };
}
