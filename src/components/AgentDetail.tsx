import { ClipboardList, Sparkles } from "lucide-react";
import type { Agent } from "../types";

type AgentDetailProps = {
  agent: Agent;
  onUseExample: (text: string) => void;
};

export function AgentDetail({ agent, onUseExample }: AgentDetailProps) {
  return (
    <section className="detail-panel">
      <div className="panel-title">
        <Sparkles size={18} />
        <div>
          <span>当前智能体</span>
          <strong>{agent.name}</strong>
        </div>
      </div>
      <p>{agent.description}</p>
      <div className="detail-block">
        <h3>推荐输入</h3>
        <p>{agent.recommendedInput}</p>
      </div>
      <div className="detail-block">
        <h3>输出格式</h3>
        <p>{agent.outputFormat}</p>
      </div>
      <div className="detail-block">
        <h3>示例任务</h3>
        <div className="example-list">
          {agent.exampleTasks.map((task) => (
            <button key={task} type="button" onClick={() => onUseExample(task)}>
              <ClipboardList size={15} />
              {task}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
