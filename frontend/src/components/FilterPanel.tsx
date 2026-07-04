import React, { useState, useEffect } from "react";
import { Filter, RotateCcw, X, SlidersHorizontal } from "lucide-react";
import { type FilterState, INITIAL_FILTERS } from "../api";

interface FilterPanelProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  isOpen: boolean;
  onClose?: () => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  onFilterChange,
  isOpen,
  onClose
}) => {
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);

  // Keep local filters in sync with parent state changes
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const states = ["All", "CA", "TX", "FL", "NY", "IL", "WA", "GA", "MA"];
  
  // State to City map
  const stateCitiesMap: Record<string, string[]> = {
    All: [
      "Los Angeles", "San Francisco", "Houston", "Austin", 
      "Miami", "Orlando", "New York", "Chicago", "Seattle", 
      "Atlanta", "Boston"
    ],
    CA: ["Los Angeles", "San Francisco"],
    TX: ["Houston", "Austin"],
    FL: ["Miami", "Orlando"],
    NY: ["New York"],
    IL: ["Chicago"],
    WA: ["Seattle"],
    GA: ["Atlanta"],
    MA: ["Boston"]
  };

  const getCities = () => {
    return ["All", ...(stateCitiesMap[localFilters.state] || stateCitiesMap.All)];
  };

  const handleFieldChange = (field: keyof FilterState, value: string) => {
    const updated = { ...localFilters, [field]: value };
    
    // If state changes, reset city filter to avoid invalid combinations (e.g. State=CA, City=Houston)
    if (field === "state") {
      updated.city = "All";
    }
    
    setLocalFilters(updated);
  };

  const handleApply = () => {
    onFilterChange(localFilters);
    if (onClose) onClose();
  };

  const handleReset = () => {
    setLocalFilters(INITIAL_FILTERS);
    onFilterChange(INITIAL_FILTERS);
    if (onClose) onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="glass-panel p-5 rounded-2xl border border-darkBorder w-full mb-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl -z-10"></div>
      
      {/* Title */}
      <div className="flex items-center justify-between mb-4 border-b border-darkBorder pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-blue-400" />
          <span className="font-semibold text-sm tracking-wider text-white uppercase font-mono">
            Analytics Filters
          </span>
        </div>
        {onClose && (
          <button 
            onClick={onClose} 
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Grid of inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-5">
        {/* State */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">State</label>
          <select
            value={localFilters.state}
            onChange={(e) => handleFieldChange("state", e.target.value)}
            className="bg-darkBg/80 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors w-full"
          >
            {states.map((st) => (
              <option key={st} value={st}>
                {st === "All" ? "All States (US)" : st}
              </option>
            ))}
          </select>
        </div>

        {/* City */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">City</label>
          <select
            value={localFilters.city}
            onChange={(e) => handleFieldChange("city", e.target.value)}
            className="bg-darkBg/80 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors w-full"
          >
            {getCities().map((ct) => (
              <option key={ct} value={ct}>
                {ct === "All" ? "All Cities" : ct}
              </option>
            ))}
          </select>
        </div>

        {/* Severity */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Severity</label>
          <select
            value={localFilters.severity}
            onChange={(e) => handleFieldChange("severity", e.target.value)}
            className="bg-darkBg/80 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors w-full"
          >
            <option value="All">All Severities</option>
            <option value="1">Severity 1 (Minor)</option>
            <option value="2">Severity 2 (Moderate)</option>
            <option value="3">Severity 3 (Significant)</option>
            <option value="4">Severity 4 (Critical)</option>
          </select>
        </div>

        {/* Weather */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Weather</label>
          <select
            value={localFilters.weather}
            onChange={(e) => handleFieldChange("weather", e.target.value)}
            className="bg-darkBg/80 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors w-full"
          >
            <option value="All">All Weather</option>
            <option value="Clear">Clear / Fair</option>
            <option value="Cloudy">Cloudy</option>
            <option value="Rain">Rain</option>
            <option value="Snow">Snow</option>
            <option value="Fog">Fog</option>
          </select>
        </div>

        {/* Start Date */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Start Date</label>
          <input
            type="date"
            value={localFilters.start_date}
            min="2024-01-01"
            max="2025-12-31"
            onChange={(e) => handleFieldChange("start_date", e.target.value)}
            className="bg-darkBg/80 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors w-full"
          />
        </div>

        {/* End Date */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">End Date</label>
          <input
            type="date"
            value={localFilters.end_date}
            min="2024-01-01"
            max="2025-12-31"
            onChange={(e) => handleFieldChange("end_date", e.target.value)}
            className="bg-darkBg/80 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors w-full"
          />
        </div>

        {/* Time of Day */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Time of Day</label>
          <select
            value={localFilters.time_of_day}
            onChange={(e) => handleFieldChange("time_of_day", e.target.value)}
            className="bg-darkBg/80 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors w-full"
          >
            <option value="All">All Times</option>
            <option value="Morning">Morning (6AM - 12PM)</option>
            <option value="Afternoon">Afternoon (12PM - 5PM)</option>
            <option value="Evening">Evening (5PM - 10PM)</option>
            <option value="Night">Night (10PM - 6AM)</option>
          </select>
        </div>

        {/* Road Conditions */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Road Feature</label>
          <select
            value={localFilters.road_condition}
            onChange={(e) => handleFieldChange("road_condition", e.target.value)}
            className="bg-darkBg/80 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-colors w-full"
          >
            <option value="All">All Features</option>
            <option value="Junction">Near Junction</option>
            <option value="Crossing">At Crossing</option>
            <option value="Traffic Signal">At Traffic Signal</option>
            <option value="Stop">At Stop Sign</option>
            <option value="Roundabout">At Roundabout</option>
            <option value="Railway">Near Railway</option>
            <option value="Station">Near Station</option>
          </select>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3 border-t border-darkBorder pt-4">
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-colors border border-darkBorder"
        >
          <RotateCcw size={13} />
          <span>Reset Filters</span>
        </button>
        <button
          onClick={handleApply}
          className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/15"
        >
          <Filter size={13} />
          <span>Apply Filters</span>
        </button>
      </div>
    </div>
  );
};
