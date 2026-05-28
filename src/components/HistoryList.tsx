import { Clock3 } from "lucide-react";
import type { Agent, Conversation } from "../types";

type HistoryListProps = {
  conversations: Conversation[];
  agents: Agent[];
  onOpen: (conversation: Conversation) => void;
};

export function HistoryList({ conversations, agents, onOpen }: HistoryListProps) {
  return (
    <section className="history-panel">
      <div className="panel-title compact">
        <Clock3 size={17} />
        <strong>最近对话</strong>
      </div>
      {conversations.length === 0 ? (
        <p className="muted">还没有运行记录。</p>
      ) : (
        <div className="history-list">
          {conversations.slice(0, 8).map((conversation) => {
            const agent = agents.find((item) => item.id === conversation.agentId);
            return (
              <button key={conversation.id} type="button" onClick={() => onOpen(conversation)}>
                <strong>{conversation.title}</strong>
                <span>{agent?.name || "智能体"} · {new Date(conversation.updatedAt).toLocaleString()}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
