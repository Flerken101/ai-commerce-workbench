import { ArrowRight, Star } from "lucide-react";
import type { Agent } from "../types";

type AgentCardProps = {
  agent: Agent;
  active: boolean;
  favorite: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
};

export function AgentCard({ agent, active, favorite, onSelect, onToggleFavorite }: AgentCardProps) {
  return (
    <article className={active ? "agent-card active" : "agent-card"} style={{ "--accent": agent.accent } as React.CSSProperties}>
      <div className="agent-card-header">
        <div className="agent-icon">{agent.name.slice(0, 1)}</div>
        <button className={favorite ? "icon-button selected" : "icon-button"} type="button" onClick={onToggleFavorite} aria-label="收藏">
          <Star size={16} />
        </button>
      </div>
      <button className="agent-card-body" type="button" onClick={onSelect}>
        <strong>{agent.name}</strong>
        <span>{agent.description}</span>
        <div className="agent-tags">
          <em>{agent.platform}</em>
          <em>{agent.category}</em>
        </div>
      </button>
      <button className="agent-action" type="button" onClick={onSelect}>
        <span>开始任务</span>
        <ArrowRight size={15} />
      </button>
    </article>
  );
}
