import { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { Navbar } from "./components/Navbar";
import { FilterPanel } from "./components/FilterPanel";
import { DashboardTab } from "./components/DashboardTab";
import { MapTab } from "./components/MapTab";
import { AnalyticsTab } from "./components/AnalyticsTab";
import { PredictionsTab } from "./components/PredictionsTab";
import { DatasetTab } from "./components/DatasetTab";
import { AboutTab } from "./components/AboutTab";

import { 
  type FilterState, 
  INITIAL_FILTERS, 
  type StatsResponse, 
  buildQueryString, 
  API_BASE 
} from "./api";
import { SlidersHorizontal } from "lucide-react";

function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  
  // Filters & Filter Panel Visibility
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [filterPanelOpen, setFilterPanelOpen] = useState<boolean>(false);

  // Global Dashboard Stats state (shared between Dashboard and Analytics tabs)
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [statsLoading, setStatsLoading] = useState<boolean>(true);
  const [statsError, setStatsError] = useState<string | null>(null);

  // Fetch Dashboard Stats whenever filters change
  useEffect(() => {
    const fetchDashboardStats = async () => {
      setStatsLoading(true);
      setStatsError(null);
      try {
        const query = buildQueryString(filters);
        const response = await fetch(`${API_BASE}/stats${query}`);
        if (!response.ok) {
          throw new Error("Failed to fetch analytical stats from API");
        }
        const data = await response.json();
        setStats(data);
      } catch (err: any) {
        setStatsError(err.message || "An error occurred while communicating with the backend.");
      } finally {
        setStatsLoading(false);
      }
    };

    fetchDashboardStats();
  }, [filters]);

  const renderTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <DashboardTab 
            stats={stats} 
            loading={statsLoading} 
            error={statsError} 
            setActiveTab={setActiveTab}
          />
        );
      case "map":
        return <MapTab filters={filters} />;
      case "analytics":
        return (
          <AnalyticsTab 
            stats={stats} 
            filters={filters} 
            loading={statsLoading} 
          />
        );
      case "predictions":
        return <PredictionsTab />;
      case "dataset":
        return <DatasetTab />;
      case "about":
        return <AboutTab />;
      default:
        return (
          <div className="text-center font-mono py-12">Tab not found</div>
        );
    }
  };

  const hasActiveFilters = () => {
    return Object.entries(filters).some(([key, value]) => {
      if (key === "start_date" || key === "end_date") return value !== "";
      return value !== "All";
    });
  };

  return (
    <div className="flex min-h-screen bg-darkBg text-slate-100 overflow-hidden font-sans">
      {/* 1. Collapsible Navigation Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        collapsed={sidebarCollapsed} 
        setCollapsed={setSidebarCollapsed} 
      />

      {/* 2. Right Hand Main Panel */}
      <div 
        className={`flex-1 flex flex-col min-h-screen overflow-hidden transition-all duration-300 ${
          sidebarCollapsed ? "pl-20" : "pl-64"
        }`}
      >
        {/* Fixed Header */}
        <Navbar activeTab={activeTab} sidebarCollapsed={sidebarCollapsed} />

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto pt-20 pb-10 px-6">
          <div className="max-w-7xl mx-auto pt-6 space-y-6">
            
            {/* Global Filters Control Panel (shown on Dashboard, Map, and Analytics tabs only) */}
            {(activeTab === "dashboard" || activeTab === "map" || activeTab === "analytics") && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setFilterPanelOpen(!filterPanelOpen)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        filterPanelOpen 
                          ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/15" 
                          : "bg-white/5 border-darkBorder text-slate-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <SlidersHorizontal size={14} />
                      <span>{filterPanelOpen ? "Close Filters" : "Filter Attributes"}</span>
                      {hasActiveFilters() && (
                        <span className="w-2 h-2 bg-rose-500 rounded-full animate-ping"></span>
                      )}
                    </button>
                    {hasActiveFilters() && (
                      <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest font-mono bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-lg">
                        Active Query Filter Enabled
                      </span>
                    )}
                  </div>
                  {/* Quick stats indicator */}
                  {!statsLoading && stats && (
                    <div className="text-[10px] font-mono font-bold text-slate-500 hidden sm:block">
                      SUBSET LOG VECTORS: <span className="text-slate-300">{stats.kpis.total_accidents.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                <FilterPanel 
                  filters={filters} 
                  onFilterChange={setFilters} 
                  isOpen={filterPanelOpen}
                  onClose={() => setFilterPanelOpen(false)}
                />
              </div>
            )}

            {/* Dynamic Page Tab Rendering */}
            <div className="transition-all duration-300">
              {renderTabContent()}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
