import { Bot, ChartNoAxesCombined, Headphones, Image, LayoutDashboard, MessageSquareText, PenLine, Settings } from "lucide-react";

type SidebarProps = {
  activeView: string;
  onViewChange: (view: string) => void;
  conversationCount: number;
};

const navItems = [
  { id: "agents", label: "AI 智能体", icon: Bot },
  { id: "chat", label: "AI 对话", icon: MessageSquareText },
  { id: "creative", label: "AI 创作", icon: PenLine },
  { id: "visual", label: "视觉营销", icon: Image },
  { id: "bi", label: "经营 BI", icon: ChartNoAxesCombined },
  { id: "service", label: "客服助手", icon: Headphones },
];

export function Sidebar({ activeView, onViewChange, conversationCount }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">AI</div>
        <div>
          <strong>GrowthDesk</strong>
          <span>电商增长工作台</span>
        </div>
      </div>
      <nav className="nav-list" aria-label="主导航">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              className={activeView === item.id ? "nav-item active" : "nav-item"}
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
      <div className="usage-panel">
        <span>本地会话</span>
        <strong>{conversationCount}</strong>
        <div className="usage-bar">
          <i style={{ width: `${Math.min(conversationCount * 8, 100)}%` }} />
        </div>
      </div>
      <button className="account" type="button">
        <Settings size={17} />
        <span>本机配置</span>
      </button>
    </aside>
  );
}
