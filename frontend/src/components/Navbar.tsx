import React from "react";
import { 
  Bell, 
  Wifi, 
  Calendar,
  User
} from "lucide-react";

interface NavbarProps {
  activeTab: string;
  sidebarCollapsed: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, sidebarCollapsed }) => {
  const getPageTitle = (tab: string) => {
    switch (tab) {
      case "dashboard":
        return "Executive Analytics Dashboard";
      case "map":
        return "Spatial Hotspot & Accident Mapping";
      case "analytics":
        return "Deep Exploratory Analysis";
      case "predictions":
        return "Severity Classifier Simulator";
      case "dataset":
        return "Dataset Specifications & Variables";
      case "about":
        return "About Task-05 Project";
      default:
        return "Dashboard";
    }
  };

  const getPageSubtitle = (tab: string) => {
    switch (tab) {
      case "dashboard":
        return "Real-time summary of US traffic accidents and risk factors.";
      case "map":
        return "Interactive GIS mapping of historical accident hotspots.";
      case "analytics":
        return "Statistical correlations, temporal patterns, and road conditions.";
      case "predictions":
        return "Interactive model inference using Random Forest, Decision Tree, and XGBoost.";
      case "dataset":
        return "Original schema detail, columns mapping, and records metrics.";
      case "about":
        return "Prodigy InfoTech Data Science Internship Portfolio.";
      default:
        return "";
    }
  };

  const todayStr = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric"
  });

  return (
    <header 
      className={`glass-panel h-20 fixed top-0 right-0 z-20 border-b border-darkBorder transition-all duration-300 flex items-center justify-between px-6 ${
        sidebarCollapsed ? "left-20" : "left-64"
      }`}
    >
      {/* Title / Subtitle */}
      <div>
        <h1 className="text-lg font-bold text-white leading-tight tracking-wide uppercase font-mono">
          {getPageTitle(activeTab)}
        </h1>
        <p className="text-xs text-slate-400 font-sans hidden sm:block">
          {getPageSubtitle(activeTab)}
        </p>
      </div>

      {/* Right Tools Panel */}
      <div className="flex items-center gap-4">
        {/* Date Display */}
        <div className="hidden md:flex items-center gap-2 text-slate-400 bg-white/5 border border-darkBorder px-3.5 py-1.5 rounded-lg text-xs font-medium font-mono">
          <Calendar size={13} className="text-blue-400" />
          <span>{todayStr}</span>
        </div>

        {/* API connection status indicator */}
        <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase">
          <Wifi size={12} className="animate-pulse" />
          <span>API Connected</span>
        </div>

        {/* Notifications */}
        <button className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors border border-transparent hover:border-darkBorder relative">
          <Bell size={18} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full"></span>
        </button>

        {/* Separator */}
        <div className="h-6 w-[1px] bg-darkBorder"></div>

        {/* User Profile */}
        <div className="flex items-center gap-2.5">
          <div className="bg-gradient-to-tr from-blue-600 to-indigo-500 p-2 rounded-xl text-white shadow-lg">
            <User size={18} />
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-xs font-semibold text-white leading-none">Rahul</div>
            <div className="text-[10px] text-slate-400 leading-none mt-1">Senior Data Scientist (Intern)</div>
          </div>
        </div>
      </div>
    </header>
  );
};
