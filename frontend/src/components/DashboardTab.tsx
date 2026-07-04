import React from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid
} from "recharts";
import { 
  AlertTriangle, 
  Calendar, 
  MapPin, 
  CloudRain, 
  Clock, 
  Activity,
  Layers,
  Sparkles
} from "lucide-react";
import { StatCard } from "./StatCard";
import { ChartContainer } from "./ChartContainer";
import { type StatsResponse } from "../api";

interface DashboardTabProps {
  stats: StatsResponse | null;
  loading: boolean;
  error: string | null;
  setActiveTab: (tab: string) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({ 
  stats, 
  loading, 
  error,
  setActiveTab
}) => {
  
  if (error) {
    return (
      <div className="glass-panel p-8 rounded-2xl border border-rose-500/20 text-center flex flex-col items-center justify-center min-h-[300px]">
        <AlertTriangle className="text-rose-500 mb-2 animate-bounce" size={32} />
        <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Data Loading Error</h3>
        <p className="text-xs text-slate-400 max-w-md mt-1 leading-relaxed">
          {error}
        </p>
      </div>
    );
  }

  // Fallbacks for KPIs
  const kpis = stats?.kpis || {
    total_accidents: 0,
    avg_severity: 0.0,
    avg_daily_accidents: 0.0,
    most_dangerous_weather: "N/A",
    most_dangerous_time: "N/A",
    highest_state: "N/A"
  };

  const charts = stats?.charts || {};

  // Color mappings for Pie Chart
  const SEVERITY_COLORS: Record<number, string> = {
    1: "#10b981", // Emerald-500
    2: "#3b82f6", // Blue-500
    3: "#f59e0b", // Amber-500
    4: "#f43f5e"  // Rose-500
  };

  const severityPieData = (charts.severity_distribution || []).map(item => ({
    name: `Severity ${item.severity}`,
    value: item.count,
    color: SEVERITY_COLORS[item.severity] || "#3b82f6"
  }));

  // Render tooltip helpers
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-darkBg/95 backdrop-blur-md border border-darkBorder p-2.5 rounded-xl shadow-xl">
          <p className="text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">{label}</p>
          <p className="text-xs font-bold text-white mt-0.5">
            Accidents: <span className="text-blue-400">{payload[0].value.toLocaleString()}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* 1. KPIs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Accidents"
          value={loading ? "..." : kpis.total_accidents.toLocaleString()}
          icon={AlertTriangle}
          subtext="Total logged vectors"
          gradientClass="from-blue-600/20 to-sky-500/10"
        />
        <StatCard
          title="Average Severity"
          value={loading ? "..." : `${kpis.avg_severity} / 4`}
          icon={Activity}
          subtext="1 (Minor) to 4 (Major)"
          gradientClass="from-indigo-600/20 to-purple-500/10"
        />
        <StatCard
          title="Average Daily"
          value={loading ? "..." : kpis.avg_daily_accidents}
          icon={Calendar}
          subtext="Incidents per day"
          gradientClass="from-sky-600/20 to-emerald-500/10"
        />
        <StatCard
          title="Highest State"
          value={loading ? "..." : kpis.highest_state}
          icon={MapPin}
          subtext="Worst accident rate"
          gradientClass="from-amber-600/20 to-red-500/10"
        />
        <StatCard
          title="Worst Weather"
          value={loading ? "..." : kpis.most_dangerous_weather}
          icon={CloudRain}
          subtext="Most frequent condition"
          gradientClass="from-purple-600/20 to-rose-500/10"
        />
        <StatCard
          title="Peak Time Window"
          value={loading ? "..." : kpis.most_dangerous_time.split(" ")[0]}
          icon={Clock}
          subtext={kpis.most_dangerous_time}
          gradientClass="from-emerald-600/20 to-teal-500/10"
        />
      </div>

      {/* 2. Visual Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Severity Donut PieChart */}
        <div className="lg:col-span-1">
          <ChartContainer
            title="Severity Distribution"
            subtitle="Accident count broken down by delay severity levels"
            loading={loading}
          >
            {severityPieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 font-mono">No data</div>
            ) : (
              <div className="h-full flex flex-col justify-center">
                <div className="h-56 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={severityPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {severityPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        content={({ active, payload }: any) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className="bg-darkBg/95 backdrop-blur-md border border-darkBorder p-2.5 rounded-xl shadow-xl">
                                <p className="text-[10px] font-bold font-mono uppercase tracking-wider text-slate-400">{payload[0].name}</p>
                                <p className="text-xs font-bold text-white mt-0.5">
                                  Count: <span className="text-blue-400">{payload[0].value.toLocaleString()}</span>
                                </p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center Text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-2">
                    <span className="text-xs text-slate-400 font-mono uppercase tracking-wider leading-none">Mean Risk</span>
                    <span className="text-2xl font-black text-white mt-1 leading-none">{kpis.avg_severity}</span>
                  </div>
                </div>
                {/* Legend list */}
                <div className="grid grid-cols-2 gap-2.5 mt-2 px-4 text-[10px] font-bold font-mono text-slate-400">
                  {severityPieData.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                      <span className="truncate">{item.name} ({((item.value / kpis.total_accidents) * 100).toFixed(1)}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ChartContainer>
        </div>

        {/* Hourly Accidents AreaChart */}
        <div className="lg:col-span-2">
          <ChartContainer
            title="Hourly Accident Profile"
            subtitle="Accident counts aggregated by hour of the day (24-hour cycle)"
            loading={loading}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={charts.accidents_by_hour || []}
                margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="hourGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis 
                  dataKey="hour" 
                  stroke="#64748b" 
                  fontSize={10} 
                  fontFamily="Courier New"
                  tickFormatter={(hour) => `${hour}:00`}
                />
                <YAxis stroke="#64748b" fontSize={10} fontFamily="Courier New" />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#3b82f6" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#hourGrad)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>
      </div>

      {/* 3. Visual Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Accidents by State BarChart */}
        <div className="lg:col-span-2">
          <ChartContainer
            title="Accident Concentration by State"
            subtitle="Incident volumes mapped across major US states"
            loading={loading}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={charts.accidents_by_state || []}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="state" stroke="#64748b" fontSize={10} fontFamily="Courier New" />
                <YAxis stroke="#64748b" fontSize={10} fontFamily="Courier New" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {(charts.accidents_by_state || []).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? "#2563eb" : "rgba(59, 130, 246, 0.75)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </div>

        {/* Road conditions progress bars */}
        <div className="lg:col-span-1">
          <div className="glass-panel p-5 rounded-2xl border border-darkBorder flex flex-col h-full relative overflow-hidden">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-darkBorder/40">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Roadway Risk Factors
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5 font-sans leading-none">
                  Accident rate percentage by infrastructure feature
                </p>
              </div>
            </div>
            
            <div className="flex-1 flex flex-col justify-between py-2 space-y-4">
              {loading ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500 font-mono">Loading data...</div>
              ) : (charts.road_conditions || []).slice(0, 5).map((road, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between items-center text-[10px] font-bold font-mono">
                    <span className="text-slate-300">{road.condition}</span>
                    <span className="text-blue-400">{road.pct}% <span className="text-slate-500">({road.count.toLocaleString()})</span></span>
                  </div>
                  <div className="w-full bg-white/5 border border-darkBorder h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-blue-600 to-sky-400 h-full rounded-full transition-all duration-1000"
                      style={{ width: `${road.pct}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Action Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-darkBorder flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden bg-gradient-to-r from-blue-900/10 to-indigo-900/5">
        {/* Background glow */}
        <div className="absolute left-1/3 top-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex items-center gap-4">
          <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-2xl text-blue-400">
            <Sparkles size={24} className="animate-pulse" />
          </div>
          <div className="text-left">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Spatial Mapping Ready</h4>
            <p className="text-xs text-slate-400 mt-0.5 leading-tight">
              Plot vector accident clusters and hotspots directly onto an interactive OpenStreetMap.
            </p>
          </div>
        </div>
        <button
          onClick={() => setActiveTab("map")}
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-all font-mono tracking-wider uppercase shadow-lg shadow-blue-600/15"
        >
          <span>Launch Accident Map</span>
          <Layers size={13} />
        </button>
      </div>
    </div>
  );
};
