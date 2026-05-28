import { Search, SquarePen } from "lucide-react";
import { useMemo, useState } from "react";
import { AgentCard } from "./components/AgentCard";
import { AgentDetail } from "./components/AgentDetail";
import { ChatPanel } from "./components/ChatPanel";
import { HistoryList } from "./components/HistoryList";
import { Sidebar } from "./components/Sidebar";
import { agents, categories } from "./data/agents";
import { sendAgentMessage } from "./lib/api";
import { storage } from "./lib/storage";
import type { Agent, ChatMessage, Conversation, FileAttachment, UserSettings } from "./types";

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getInitialAgent() {
  const recents = storage.getRecents();
  return agents.find((agent) => agent.id === recents[0]) || agents[0];
}

export default function App() {
  const [activeView, setActiveView] = useState("agents");
  const [selectedAgent, setSelectedAgent] = useState<Agent>(getInitialAgent);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("全部");
  const [favorites, setFavorites] = useState<string[]>(storage.getFavorites);
  const [recents, setRecents] = useState<string[]>(storage.getRecents);
  const [conversations, setConversations] = useState<Conversation[]>(storage.getConversations);
  const [settings, setSettings] = useState<UserSettings>(storage.getSettings);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<FileAttachment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const filteredAgents = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return agents.filter((agent) => {
      const matchedCategory = category === "全部" || agent.category === category;
      const matchedKeyword =
        !keyword ||
        [agent.name, agent.description, agent.platform, agent.category].some((value) => value.toLowerCase().includes(keyword));
      return matchedCategory && matchedKeyword;
    });
  }, [category, query]);

  function persistFavorites(next: string[]) {
    setFavorites(next);
    storage.setFavorites(next);
  }

  function persistRecents(agentId: string) {
    const next = [agentId, ...recents.filter((id) => id !== agentId)].slice(0, 8);
    setRecents(next);
    storage.setRecents(next);
  }

  function persistSettings(next: UserSettings) {
    setSettings(next);
    storage.setSettings(next);
  }

  function selectAgent(agent: Agent) {
    setSelectedAgent(agent);
    persistRecents(agent.id);
    setCurrentConversationId(null);
    setMessages([]);
    setAttachments([]);
    setError("");
  }

  function toggleFavorite(agentId: string) {
    persistFavorites(favorites.includes(agentId) ? favorites.filter((id) => id !== agentId) : [agentId, ...favorites]);
  }

  function persistConversation(nextMessages: ChatMessage[]) {
    const title = nextMessages.find((message) => message.role === "user")?.content.slice(0, 28) || selectedAgent.name;
    const updatedAt = new Date().toISOString();
    const id = currentConversationId || createId("conv");
    const conversation: Conversation = {
      id,
      agentId: selectedAgent.id,
      title,
      messages: nextMessages,
      updatedAt,
    };
    const next = [conversation, ...conversations.filter((item) => item.id !== id)];
    setCurrentConversationId(id);
    setConversations(next);
    storage.setConversations(next);
    persistRecents(selectedAgent.id);
  }

  async function submitMessage() {
    const content = input.trim();
    if ((!content && attachments.length === 0) || loading) return;

    setError("");
    setLoading(true);
    const attachmentSummary =
      attachments.length > 0
        ? `\n\n附件：${attachments.map((file) => `${file.name} (${file.extension}, ${(file.size / 1024 / 1024).toFixed(2)} MB)`).join("；")}`
        : "";
    const userMessage: ChatMessage = {
      id: createId("msg"),
      role: "user",
      content: content || `已上传 ${attachments.length} 个附件，请结合附件信息给出下一步处理建议。`,
      createdAt: new Date().toISOString(),
      agentId: selectedAgent.id,
      attachments,
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setAttachments([]);

    try {
      const result = await sendAgentMessage({
        agent: selectedAgent,
        input: `${content || "用户上传了附件，请根据附件名称和类型给出处理建议。"}${attachmentSummary}`,
        history: messages,
        settings,
      });
      const assistantMessage: ChatMessage = {
        id: createId("msg"),
        role: "assistant",
        content: result.content,
        createdAt: new Date().toISOString(),
        agentId: selectedAgent.id,
      };
      const completeMessages = [...nextMessages, assistantMessage];
      setMessages(completeMessages);
      persistConversation(completeMessages);
    } catch (err) {
      const message = err instanceof Error ? err.message : "请求失败，请稍后重试。";
      setError(message);
      persistConversation(nextMessages);
    } finally {
      setLoading(false);
    }
  }

  function openConversation(conversation: Conversation) {
    const agent = agents.find((item) => item.id === conversation.agentId) || selectedAgent;
    setSelectedAgent(agent);
    setCurrentConversationId(conversation.id);
    setMessages(conversation.messages);
    setInput("");
    setAttachments([]);
    setError("");
    persistRecents(agent.id);
  }

  return (
    <div className="app-shell">
      <Sidebar activeView={activeView} conversationCount={conversations.length} onViewChange={setActiveView} />
      <main className="workspace">
        <section className="hero">
          <div>
            <span className="eyebrow">AI 智能体</span>
            <h1>电商增长工作台</h1>
            <p>把选款、调研、竞品、视觉、内容、运营、客服和经营分析集中到一个本机 AI 工作流中。</p>
          </div>
          <button className="primary-action" type="button" onClick={() => setInput(selectedAgent.exampleTasks[0])}>
            <SquarePen size={18} />
            发起新任务
          </button>
        </section>

        <section className="topbar">
          <div className="search-box">
            <Search size={18} />
            <input placeholder="搜索智能体名称、平台或能力" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <div className="category-tabs">
            {categories.map((item) => (
              <button className={category === item ? "active" : ""} key={item} type="button" onClick={() => setCategory(item)}>
                {item}
              </button>
            ))}
          </div>
        </section>

        <div className="content-grid">
          <section className="agent-section">
            <div className="section-heading">
              <div>
                <span>全部智能体</span>
                <strong>{filteredAgents.length} 个可用模块</strong>
              </div>
              <span className="recents">最近：{recents.map((id) => agents.find((agent) => agent.id === id)?.name).filter(Boolean).join("、") || "暂无"}</span>
            </div>
            <div className="agent-grid">
              {filteredAgents.map((agent) => (
                <AgentCard
                  active={agent.id === selectedAgent.id}
                  agent={agent}
                  favorite={favorites.includes(agent.id)}
                  key={agent.id}
                  onSelect={() => selectAgent(agent)}
                  onToggleFavorite={() => toggleFavorite(agent.id)}
                />
              ))}
            </div>
          </section>

          <aside className="right-rail">
            <AgentDetail agent={selectedAgent} onUseExample={setInput} />
            <HistoryList agents={agents} conversations={conversations} onOpen={openConversation} />
          </aside>
        </div>

        <ChatPanel
          agent={selectedAgent}
          error={error}
          input={input}
          loading={loading}
          messages={messages}
          attachments={attachments}
          settings={settings}
          onAttachmentsChange={setAttachments}
          onInputChange={setInput}
          onSettingsChange={persistSettings}
          onSubmit={submitMessage}
        />
      </main>
    </div>
  );
}
