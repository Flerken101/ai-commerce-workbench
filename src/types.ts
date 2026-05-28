export type AgentCategory = "市场洞察" | "产品策略" | "内容营销" | "运营增长" | "客户服务" | "经营分析";

export type Agent = {
  id: string;
  name: string;
  category: AgentCategory;
  platform: string;
  description: string;
  recommendedInput: string;
  prompt: string;
  outputFormat: string;
  exampleTasks: string[];
  accent: string;
};

export type ChatRole = "user" | "assistant";

export type FileAttachment = {
  id: string;
  name: string;
  size: number;
  type: string;
  extension: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  agentId: string;
  attachments?: FileAttachment[];
};

export type Conversation = {
  id: string;
  agentId: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
};

export type UserSettings = {
  model: string;
  temperature: number;
  language: "中文" | "English";
};
