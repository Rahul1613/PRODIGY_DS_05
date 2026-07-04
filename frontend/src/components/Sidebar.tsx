import React from "react";
import { 
  LayoutDashboard, 
  Map, 
  BarChart3, 
  BrainCircuit, 
  Database, 
  Info,
  ChevronLeft,
  ChevronRight,
  ShieldAlert
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  collapsed, 
  setCollapsed 
}) => {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "map", label: "Accident Map", icon: Map },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "predictions", label: "Predictions", icon: BrainCircuit },
    { id: "dataset", label: "Dataset Info", icon: Database },
    { id: "about", label: "About", icon: Info },
  ];

  return (
    <aside 
      className={`glass-panel h-screen fixed left-0 top-0 z-30 transition-all duration-300 flex flex-col border-r border-darkBorder ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="p-5 flex items-center justify-between border-b border-darkBorder">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-blue-600 to-sky-400 p-2 rounded-lg text-white shadow-lg">
            <ShieldAlert size={20} />
          </div>
          {!collapsed && (
            <span className="font-bold text-lg bg-gradient-to-r from-white via-slate-200 to-blue-400 bg-clip-text text-transparent truncate">
              PRODIGY_DS_05
            </span>
          )}
        </div>
        {!collapsed && (
          <button 
            onClick={() => setCollapsed(true)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
        )}
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-3 py-4 space-y-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group relative ${
                isActive 
                  ? "bg-gradient-to-r from-blue-600/30 to-sky-500/10 border-l-4 border-blue-500 text-white font-medium shadow-md shadow-blue-500/5"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border-l-4 border-transparent"
              }`}
            >
              <Icon size={20} className={`${isActive ? "text-blue-400" : "group-hover:text-slate-200"} transition-colors`} />
              {!collapsed && <span className="text-sm truncate">{item.label}</span>}
              {collapsed && (
                <div className="absolute left-full ml-4 px-2 py-1.5 bg-darkBg border border-darkBorder rounded-md text-xs font-semibold text-white whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity duration-150 shadow-xl z-50">
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Toggle Section */}
      <div className="p-4 border-t border-darkBorder flex items-center justify-center">
        {collapsed ? (
          <button 
            onClick={() => setCollapsed(false)}
            className="p-2 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        ) : (
          <div className="w-full text-center text-[10px] text-slate-500">
            <div>Prodigy InfoTech Internship</div>
            <div className="font-semibold text-slate-400 mt-0.5">Task 05 • DS Track</div>
          </div>
        )}
      </div>
    </aside>
  );
};
