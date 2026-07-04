import React, { useState } from "react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  Cell
} from "recharts";
import { 
  BarChart3, 
  Download, 
  FileText, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  ShieldAlert,
  Grid
} from "lucide-react";
import { ChartContainer } from "./ChartContainer";
import { type StatsResponse, type FilterState, buildQueryString, API_BASE } from "../api";

interface AnalyticsTabProps {
  stats: StatsResponse | null;
  filters: FilterState;
  loading: boolean;
}

export const AnalyticsTab: React.FC<AnalyticsTabProps> = ({ 
  stats, 
  filters,
  loading 
}) => {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [tableSearch, setTableSearch] = useState<string>("");
  const itemsPerPage = 8;

  const charts = stats?.charts || {};
  const monthlyTrend = charts.monthly_trend || [];
  const accidentsByWeekday = charts.accidents_by_weekday || [];
  const tempVsSeverity = charts.temperature_vs_severity || [];
  const visVsSeverity = charts.visibility_vs_severity || [];
  const dangerousRoads = charts.dangerous_roads || [];
  const correlationMatrix = charts.correlation_matrix || [];

  // Table Data logic: we will fetch the accidents markers to populate the table
  const [tableData, setTableData] = useState<any[]>([]);
  const [tableLoading, setTableLoading] = useState<boolean>(false);
  const [tableError, setTableError] = useState<string | null>(null);

  React.useEffect(() => {
    const fetchTableData = async () => {
      setTableLoading(true);
      setTableError(null);
      try {
        const query = buildQueryString(filters);
        const separator = query ? "&" : "?";
        // Fetch up to 100 entries for the data table page
        const response = await fetch(`${API_BASE}/accidents${query}${separator}limit=100`);
        if (!response.ok) {
          throw new Error("Failed to fetch records for table");
        }
        const data = await response.json();
        setTableData(data.markers);
      } catch (err: any) {
        setTableError(err.message || "Error fetching tabular records");
      } finally {
        setTableLoading(false);
      }
    };

    fetchTableData();
    setCurrentPage(1); // reset to first page when filters change
  }, [filters]);

  // CSV Export Trigger
  const handleExportCSV = () => {
    const query = buildQueryString(filters);
    window.open(`${API_BASE}/export/csv${query}`);
  };

  // Report Export Trigger
  const handleExportReport = async () => {
    try {
      const query = buildQueryString(filters);
      const response = await fetch(`${API_BASE}/export/report${query}`);
      if (!response.ok) throw new Error();
      const data = await response.json();
      
      // Create a text file download of the Markdown report
      const blob = new Blob([data.report], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `traffic_insights_report.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert("Failed to export insights report.");
    }
  };

  // Filter local table records by search query
  const filteredTableRows = tableData.filter(row => 
    row.id.toLowerCase().includes(tableSearch.toLowerCase()) ||
    row.street.toLowerCase().includes(tableSearch.toLowerCase()) ||
    row.city.toLowerCase().includes(tableSearch.toLowerCase()) ||
    row.desc.toLowerCase().includes(tableSearch.toLowerCase())
  );

  // Pagination bounds
  const totalPages = Math.ceil(filteredTableRows.length / itemsPerPage);
  const paginatedRows = filteredTableRows.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getSeverityColor = (severity: number) => {
    switch (severity) {
      case 1: return "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20";
      case 2: return "text-blue-400 bg-blue-500/10 border border-blue-500/20";
      case 3: return "text-amber-400 bg-amber-500/10 border border-amber-500/20";
      case 4: return "text-rose-400 bg-rose-500/10 border border-rose-500/20";
      default: return "text-slate-400 bg-slate-505/10 border border-darkBorder";
    }
  };

  // Process unique variables from correlation matrix for grid headers
  const corrVars = Array.from(new Set(correlationMatrix.map(c => c.x)));

  const getCorrCellColor = (value: number) => {
    // 1 is absolute positive correlation (Red)
    // -1 is absolute negative correlation (Blue)
    // 0 is no correlation (Transparent)
    if (value > 0.05) {
      return `rgba(239, 68, 68, ${value * 0.8})`; // Red overlay
    } else if (value < -0.05) {
      return `rgba(59, 130, 246, ${Math.abs(value) * 0.8})`; // Blue overlay
    }
    return "transparent";
  };

  return (
    <div className="space-y-6">
      {/* Action Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/5 border border-darkBorder p-4 rounded-2xl relative overflow-hidden">
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
            <BarChart3 size={16} className="text-blue-400" /> Export Options
          </h3>
          <p className="text-[10px] text-slate-400 font-sans mt-0.5">
            Download the current filtered dataset or compile a summary Markdown insights report.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportReport}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 transition-colors border border-darkBorder"
          >
            <FileText size={13} className="text-blue-400" />
            <span>Export Insights Report</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/10"
          >
            <Download size={13} />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* Row 1: Monthly Line Trend & Weekday Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer
          title="Monthly Accident Trend"
          subtitle="Accident counts tracked chronologically over 2024-2025"
          loading={loading}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={monthlyTrend}
              margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis dataKey="date" stroke="#64748b" fontSize={10} fontFamily="Courier New" />
              <YAxis stroke="#64748b" fontSize={10} fontFamily="Courier New" />
              <Tooltip
                content={({ active, payload, label }: any) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-darkBg/95 backdrop-blur-md border border-darkBorder p-2.5 rounded-xl">
                        <p className="text-[10px] font-bold text-slate-400 font-mono">{label}</p>
                        <p className="text-xs font-bold text-white mt-0.5">
                          Accidents: <span className="text-blue-400">{payload[0].value.toLocaleString()}</span>
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke="#6366f1" 
                strokeWidth={3} 
                dot={{ r: 3, fill: "#6366f1", strokeWidth: 1 }}
                activeDot={{ r: 5, fill: "#818cf8" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer
          title="Accidents by Weekday"
          subtitle="Comparison of accidents across days of the week"
          loading={loading}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={accidentsByWeekday}
              margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis dataKey="weekday" stroke="#64748b" fontSize={10} fontFamily="Courier New" />
              <YAxis stroke="#64748b" fontSize={10} fontFamily="Courier New" />
              <Tooltip
                content={({ active, payload, label }: any) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-darkBg/95 backdrop-blur-md border border-darkBorder p-2.5 rounded-xl">
                        <p className="text-[10px] font-bold text-slate-400 font-mono">{label}</p>
                        <p className="text-xs font-bold text-white mt-0.5">
                          Accidents: <span className="text-blue-400">{payload[0].value.toLocaleString()}</span>
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]}>
                {accidentsByWeekday.map((entry, index) => {
                  const isWeekend = entry.weekday === "Saturday" || entry.weekday === "Sunday";
                  return <Cell key={`cell-${index}`} fill={isWeekend ? "rgba(244, 63, 94, 0.75)" : "#0ea5e9"} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      {/* Row 2: Weather Factor Analysis & Dangerous Roads */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartContainer
          title="Severity vs Temperature"
          subtitle="Mean accident severity mapped across temperature ranges"
          loading={loading}
          heightClass="h-64"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={tempVsSeverity}
              margin={{ top: 10, right: 10, left: -30, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis dataKey="bin" stroke="#64748b" fontSize={9} fontFamily="Courier New" />
              <YAxis stroke="#64748b" fontSize={10} domain={[1.0, 3.5]} fontFamily="Courier New" />
              <Tooltip
                content={({ active, payload, label }: any) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-darkBg/95 backdrop-blur-md border border-darkBorder p-2.5 rounded-xl">
                        <p className="text-[10px] font-bold text-slate-400 font-mono">{label}</p>
                        <p className="text-xs font-bold text-white mt-0.5">
                          Mean Severity: <span className="text-amber-400">{payload[0].value.toFixed(2)}</span>
                        </p>
                        <p className="text-[9px] font-mono text-slate-500 mt-0.5">Accidents: {payload[0].payload.count}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="avg_severity" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                {tempVsSeverity.map((entry, index) => {
                  // highlight freezing temperatures
                  const isCold = parseInt(entry.bin.split("-")[0]) <= 30;
                  return <Cell key={`cell-${index}`} fill={isCold ? "#f43f5e" : "#3b82f6"} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer
          title="Severity vs Visibility"
          subtitle="Average accident severity by visibility range (miles)"
          loading={loading}
          heightClass="h-64"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={visVsSeverity}
              margin={{ top: 10, right: 10, left: -30, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis dataKey="bin" stroke="#64748b" fontSize={9} fontFamily="Courier New" />
              <YAxis stroke="#64748b" fontSize={10} domain={[1.0, 3.5]} fontFamily="Courier New" />
              <Tooltip
                content={({ active, payload, label }: any) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-darkBg/95 backdrop-blur-md border border-darkBorder p-2.5 rounded-xl">
                        <p className="text-[10px] font-bold text-slate-400 font-mono">{label}</p>
                        <p className="text-xs font-bold text-white mt-0.5">
                          Mean Severity: <span className="text-amber-400">{payload[0].value.toFixed(2)}</span>
                        </p>
                        <p className="text-[9px] font-mono text-slate-500 mt-0.5">Accidents: {payload[0].payload.count}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="avg_severity" fill="#10b981" radius={[4, 4, 0, 0]}>
                {visVsSeverity.map((entry, index) => {
                  // highlight poor visibility
                  const isPoor = entry.bin.includes("Poor");
                  return <Cell key={`cell-${index}`} fill={isPoor ? "#ef4444" : "#10b981"} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer
          title="Top 5 High-Risk Streets"
          subtitle="Road segments with highest historical accident counts"
          loading={loading}
          heightClass="h-64"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={dangerousRoads.slice(0, 5)}
              layout="vertical"
              margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" horizontal={false} />
              <XAxis type="number" stroke="#64748b" fontSize={9} fontFamily="Courier New" />
              <YAxis 
                type="category" 
                dataKey="street" 
                stroke="#64748b" 
                fontSize={9} 
                fontFamily="Courier New" 
                width={80}
              />
              <Tooltip
                content={({ active, payload }: any) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-darkBg/95 backdrop-blur-md border border-darkBorder p-2 rounded-xl">
                        <p className="text-[9px] font-bold text-slate-400 font-mono">{payload[0].payload.street}</p>
                        <p className="text-xs font-bold text-white mt-0.5">Accidents: {payload[0].value}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="count" fill="#818cf8" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      {/* Row 3: Custom Correlation Matrix */}
      <div className="grid grid-cols-1 gap-6">
        <div className="glass-panel p-5 rounded-2xl border border-darkBorder flex flex-col relative overflow-hidden">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-darkBorder/40">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Grid size={14} className="text-purple-400" /> Pearson Correlation Matrix Heatmap
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5 font-sans leading-none">
                Statistical relationship between accident variables. Red denotes positive correlation; Blue denotes negative.
              </p>
            </div>
          </div>
          
          {loading || correlationMatrix.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-500 font-mono">
              Generating Heatmap...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[650px] p-2">
                {/* Header labels */}
                <div className="grid grid-cols-14 gap-1.5 mb-1.5">
                  <div className="col-span-2"></div>
                  {corrVars.map((v, i) => (
                    <div key={i} className="text-[8px] font-bold font-mono text-slate-400 text-center truncate px-0.5" title={v}>
                      {v.replace("(F)", "").replace("(%)", "").replace("(in)", "").replace("(mi)", "").replace("(mph)", "").substring(0, 7)}
                    </div>
                  ))}
                </div>
                
                {/* Matrix Rows */}
                {corrVars.map((yVar, yIdx) => (
                  <div key={yIdx} className="grid grid-cols-14 gap-1.5 items-center mb-1">
                    {/* Row Header Label */}
                    <div className="col-span-2 text-[9px] font-bold font-mono text-slate-300 truncate text-left pr-2" title={yVar}>
                      {yVar.substring(0, 15)}
                    </div>
                    {/* Cell Grid */}
                    {corrVars.map((xVar, xIdx) => {
                      const point = correlationMatrix.find(c => c.x === xVar && c.y === yVar);
                      const value = point ? point.value : 0;
                      return (
                        <div
                          key={xIdx}
                          style={{ backgroundColor: getCorrCellColor(value) }}
                          className="h-9 border border-white/5 rounded flex items-center justify-center relative group/cell cursor-help transition-all duration-200 hover:scale-105 hover:border-white/20"
                        >
                          <span className="text-[9px] font-bold font-mono text-white/95">
                            {value.toFixed(2)}
                          </span>
                          {/* Tooltip on Cell Hover */}
                          <div className="absolute bottom-full mb-1 bg-darkBg/95 border border-darkBorder rounded-lg px-2 py-1 text-[9px] text-slate-200 font-mono pointer-events-none opacity-0 group-hover/cell:opacity-100 transition-opacity duration-150 shadow-xl whitespace-nowrap z-50">
                            <div>{yVar} × {xVar}</div>
                            <div className="font-bold text-blue-400 mt-0.5">Corr: {value.toFixed(4)}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 4: Accident Records Tabular View */}
      <div className="grid grid-cols-1 gap-6">
        <div className="glass-panel p-5 rounded-2xl border border-darkBorder flex flex-col relative overflow-hidden">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-2 border-b border-darkBorder/40">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                <ShieldAlert size={14} className="text-blue-400" /> Individual Incident Log Vector
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5 font-sans leading-none">
                Tabular overview of historical traffic events. Page features global text searches.
              </p>
            </div>
            
            {/* Search */}
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="Search street, city, details..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                className="w-full bg-darkBg/60 border border-darkBorder rounded-lg pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 transition-all font-sans"
              />
              <Search size={12} className="absolute left-2.5 top-2.5 text-slate-500" />
            </div>
          </div>

          {/* Table display */}
          <div className="overflow-x-auto rounded-xl border border-darkBorder/60 bg-darkBg/20">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-darkBorder text-[10px] font-bold font-mono text-slate-400 uppercase bg-white/5 tracking-wider">
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Date Time</th>
                  <th className="px-4 py-3">Street</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Weather</th>
                  <th className="px-4 py-3">Temp</th>
                  <th className="px-4 py-3 max-w-[200px]">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-darkBorder/40">
                {tableLoading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500 font-mono text-xs">
                      Loading accident logs...
                    </td>
                  </tr>
                ) : tableError ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-rose-400 font-mono text-xs">
                      Error: {tableError}
                    </td>
                  </tr>
                ) : paginatedRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500 font-mono text-xs">
                      No matching records found.
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((row) => (
                    <tr key={row.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-slate-400">{row.id}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded font-mono ${getSeverityColor(row.severity)}`}>
                          Sev {row.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-300 font-mono text-[10px]">{row.time}</td>
                      <td className="px-4 py-3 font-semibold text-white">{row.street}</td>
                      <td className="px-4 py-3 text-slate-300">{row.city}, {row.state}</td>
                      <td className="px-4 py-3 text-slate-300">{row.weather}</td>
                      <td className="px-4 py-3 font-mono text-slate-300">{row.temp !== null ? `${row.temp}°F` : "N/A"}</td>
                      <td className="px-4 py-3 text-slate-400 max-w-[200px] truncate" title={row.desc}>
                        {row.desc}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center mt-4 px-2">
              <span className="text-[10px] font-bold font-mono text-slate-500">
                PAGE {currentPage} OF {totalPages} ({filteredTableRows.length} ROWS)
              </span>
              
              <div className="flex gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="p-1.5 rounded-lg border border-darkBorder bg-white/5 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none hover:bg-white/10 transition-colors"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="p-1.5 rounded-lg border border-darkBorder bg-white/5 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none hover:bg-white/10 transition-colors"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
