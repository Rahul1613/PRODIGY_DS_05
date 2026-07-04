import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from "react-leaflet";
import L from "leaflet";
import { 
  MapPin, 
  Flame, 
  Clock, 
  Thermometer, 
  Eye, 
  Search,
  AlertTriangle
} from "lucide-react";
import { type AccidentMarker, type FilterState, buildQueryString, API_BASE } from "../api";

// Recenter helper component
interface RecenterProps {
  center: [number, number];
  zoom: number;
}

const ChangeView: React.FC<RecenterProps> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

interface MapTabProps {
  filters: FilterState;
}

export const MapTab: React.FC<MapTabProps> = ({ filters }) => {
  const [markers, setMarkers] = useState<AccidentMarker[]>([]);
  const [totalFound, setTotalFound] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const [mapCenter, setMapCenter] = useState<[number, number]>([37.0902, -95.7129]); // US Center
  const [mapZoom, setMapZoom] = useState<number>(4);
  const [selectedAccident, setSelectedAccident] = useState<AccidentMarker | null>(null);
  
  const [layerType, setLayerType] = useState<"markers" | "heatmap">("markers");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    const fetchAccidents = async () => {
      setLoading(true);
      setError(null);
      try {
        const query = buildQueryString(filters);
        const separator = query ? "&" : "?";
        // limit set to 800 to ensure high frame rate
        const response = await fetch(`${API_BASE}/accidents${query}${separator}limit=800`);
        if (!response.ok) {
          throw new Error("Failed to fetch spatial data from API");
        }
        const data = await response.json();
        setMarkers(data.markers);
        setTotalFound(data.total_found);
        
        // If state is selected and we have markers, auto-center map to the first marker
        if (filters.state !== "All" && data.markers.length > 0) {
          setMapCenter([data.markers[0].lat, data.markers[0].lng]);
          setMapZoom(7);
        } else if (filters.city !== "All" && data.markers.length > 0) {
          setMapCenter([data.markers[0].lat, data.markers[0].lng]);
          setMapZoom(11);
        } else {
          setMapCenter([37.0902, -95.7129]);
          setMapZoom(4);
        }
      } catch (err: any) {
        setError(err.message || "An error occurred while loading map data.");
      } finally {
        setLoading(false);
      }
    };

    fetchAccidents();
  }, [filters]);

  // Handle clicking on an accident from the sidebar list
  const handleSelectAccident = (acc: AccidentMarker) => {
    setSelectedAccident(acc);
    setMapCenter([acc.lat, acc.lng]);
    setMapZoom(13);
  };

  // Custom marker generator (glowing pulsing circles)
  const createCustomMarker = (severity: number) => {
    const colors = {
      1: "bg-emerald-500 shadow-emerald-500/50",
      2: "bg-blue-500 shadow-blue-500/50",
      3: "bg-amber-500 shadow-amber-500/50",
      4: "bg-rose-500 shadow-rose-500/50"
    };
    const colorClass = colors[severity as 1|2|3|4] || colors[2];
    
    return L.divIcon({
      html: `<div class="relative flex items-center justify-center">
               <span class="animate-ping absolute inline-flex h-3 w-3 rounded-full opacity-45 ${colorClass}"></span>
               <span class="relative inline-flex rounded-full h-2.5 w-2.5 ${colorClass} border border-white/20"></span>
             </div>`,
      className: "custom-leaflet-marker",
      iconSize: [12, 12],
      iconAnchor: [6, 6]
    });
  };

  const getSeverityBadge = (severity: number) => {
    const badges = {
      1: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
      2: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
      3: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
      4: "bg-rose-500/10 text-rose-400 border border-rose-500/20"
    };
    const label = { 1: "Minor", 2: "Moderate", 3: "Significant", 4: "Critical" };
    return (
      <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${badges[severity as 1|2|3|4] || badges[2]}`}>
        {label[severity as 1|2|3|4] || "Moderate"}
      </span>
    );
  };

  // Filter markers based on sidebar search bar query
  const filteredList = markers.filter(acc => 
    acc.street.toLowerCase().includes(searchQuery.toLowerCase()) ||
    acc.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    acc.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-10rem)]">
      {/* 1. Sidebar list of accidents */}
      <div className="glass-panel rounded-2xl border border-darkBorder flex flex-col p-4 lg:col-span-1 h-full overflow-hidden">
        {/* Search */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search active street/city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-darkBg/60 border border-darkBorder rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-blue-500 transition-all font-sans"
          />
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
        </div>

        {/* Info */}
        <div className="flex items-center justify-between text-[10px] font-bold font-mono text-slate-400 border-b border-darkBorder pb-2 mb-2 px-1">
          <span>SHOWING {filteredList.length} OF {totalFound}</span>
          <span className="text-blue-400">GEO SAMPLED</span>
        </div>

        {/* List scroll */}
        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
          {loading ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-400 font-mono">
              Fetching records...
            </div>
          ) : filteredList.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-400 font-mono text-center px-4">
              No matching accident vectors found.
            </div>
          ) : (
            filteredList.map((acc) => (
              <div
                key={acc.id}
                onClick={() => handleSelectAccident(acc)}
                className={`p-3 rounded-xl border transition-all cursor-pointer text-left ${
                  selectedAccident?.id === acc.id
                    ? "bg-blue-600/10 border-blue-500/50 shadow-md shadow-blue-500/5"
                    : "bg-white/5 border-darkBorder hover:bg-white/10 hover:border-slate-500/30"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold text-slate-400 font-mono">
                    {acc.id}
                  </span>
                  {getSeverityBadge(acc.severity)}
                </div>
                <div className="text-xs font-semibold text-white truncate">
                  {acc.street}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                  {acc.city}, {acc.state} • {acc.weather}
                </div>
                <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1 font-mono">
                  <Clock size={10} />
                  <span>{acc.time.split(" ")[1]}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 2. Map display container */}
      <div className="lg:col-span-3 h-full relative rounded-2xl overflow-hidden shadow-glass border border-darkBorder">
        {/* Layer controls toggle */}
        <div className="absolute top-3 right-3 z-[1000] flex gap-1.5 bg-darkBg/80 backdrop-blur-md border border-darkBorder p-1 rounded-xl">
          <button
            onClick={() => setLayerType("markers")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono tracking-wider uppercase transition-all ${
              layerType === "markers"
                ? "bg-blue-600 text-white shadow-md"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <MapPin size={12} />
            <span>Markers</span>
          </button>
          <button
            onClick={() => setLayerType("heatmap")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold font-mono tracking-wider uppercase transition-all ${
              layerType === "heatmap"
                ? "bg-blue-600 text-white shadow-md"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Flame size={12} />
            <span>Heatmap</span>
          </button>
        </div>

        {error && (
          <div className="absolute top-16 left-3 z-[1000] bg-rose-950/90 border border-rose-500/30 text-rose-200 text-xs px-4 py-2 rounded-xl backdrop-blur-md shadow-xl flex items-center gap-2">
            <AlertTriangle size={14} className="text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Map widget */}
        <MapContainer
          center={mapCenter}
          zoom={mapZoom}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <ChangeView center={mapCenter} zoom={mapZoom} />
          
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Markers layer */}
          {layerType === "markers" && markers.map((acc) => (
            <Marker
              key={acc.id}
              position={[acc.lat, acc.lng]}
              icon={createCustomMarker(acc.severity)}
              eventHandlers={{
                click: () => {
                  setSelectedAccident(acc);
                },
              }}
            >
              <Popup>
                <div className="p-1 font-sans text-slate-200">
                  <div className="flex items-center justify-between border-b border-darkBorder pb-1.5 mb-2 gap-4">
                    <span className="text-[10px] font-bold text-slate-400 font-mono">{acc.id}</span>
                    {getSeverityBadge(acc.severity)}
                  </div>
                  <h4 className="text-xs font-bold text-white mb-0.5">{acc.street}</h4>
                  <p className="text-[10px] text-slate-400 mb-2">{acc.city}, {acc.state}</p>
                  
                  <div className="bg-white/5 border border-darkBorder rounded-lg p-2 space-y-1.5 mb-2">
                    <div className="text-[10px] flex items-center justify-between text-slate-400">
                      <span className="flex items-center gap-1"><Clock size={11} className="text-blue-400" /> Time:</span>
                      <span className="font-mono text-white font-medium">{acc.time}</span>
                    </div>
                    {acc.temp !== null && (
                      <div className="text-[10px] flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1"><Thermometer size={11} className="text-amber-500" /> Temp:</span>
                        <span className="font-mono text-white font-medium">{acc.temp}°F</span>
                      </div>
                    )}
                    {acc.visibility !== null && (
                      <div className="text-[10px] flex items-center justify-between text-slate-400">
                        <span className="flex items-center gap-1"><Eye size={11} className="text-sky-400" /> Visibility:</span>
                        <span className="font-mono text-white font-medium">{acc.visibility} mi</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="text-[10px] text-slate-400 italic bg-darkBg/60 p-2 rounded-lg border border-darkBorder leading-relaxed">
                    "{acc.desc}"
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Density Heatmap circles layer */}
          {layerType === "heatmap" && markers.map((acc) => {
            const opacity = 0.12;
            const colors = {
              1: "#10b981", // green
              2: "#3b82f6", // blue
              3: "#f59e0b", // amber
              4: "#f43f5e"  // rose
            };
            const color = colors[acc.severity as 1|2|3|4] || colors[2];
            
            return (
              <Circle
                key={`heat-${acc.id}`}
                center={[acc.lat, acc.lng]}
                radius={2400} // ~1.5 miles radius to allow overlap
                pathOptions={{
                  fillColor: color,
                  fillOpacity: opacity,
                  color: color,
                  opacity: opacity * 0.5,
                  weight: 1
                }}
              />
            );
          })}
        </MapContainer>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 z-[1000] glass-panel border border-darkBorder px-3 py-2 rounded-xl text-left">
          <h5 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono mb-1.5">
            Severity Legend
          </h5>
          <div className="flex gap-3 text-[9px] font-bold font-mono">
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-white/10 shadow-sm shadow-emerald-500/20"></span>
              <span className="text-slate-300">Level 1</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 border border-white/10 shadow-sm shadow-blue-500/20"></span>
              <span className="text-slate-300">Level 2</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 border border-white/10 shadow-sm shadow-amber-500/20"></span>
              <span className="text-slate-300">Level 3</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-white/10 shadow-sm shadow-rose-500/20"></span>
              <span className="text-slate-300">Level 4</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
