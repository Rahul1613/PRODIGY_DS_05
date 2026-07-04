import React, { useState, useEffect } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  CartesianGrid
} from "recharts";
import { 
  BrainCircuit, 
  Sliders, 
  Info,
  Flame,
  Activity,
  AlertTriangle,
  Lightbulb
} from "lucide-react";
import { ChartContainer } from "./ChartContainer";
import { 
  type PredictionRequest, 
  type PredictionResponse, 
  type ModelsInfoResponse, 
  API_BASE 
} from "../api";

export const PredictionsTab: React.FC = () => {
  // 1. Simulation Input Form State
  const [model, setModel] = useState<string>("random_forest");
  
  // Auto-fill templates for cities
  const cityTemplates = [
    { city: "Los Angeles, CA", lat: 34.0522, lng: -118.2437, temp: 72, weather: "Clear" },
    { city: "New York, NY", lat: 40.7128, lng: -74.0060, temp: 58, weather: "Cloudy" },
    { city: "Seattle, WA", lat: 47.6062, lng: -122.3321, temp: 48, weather: "Rain" },
    { city: "Houston, TX", lat: 29.7604, lng: -95.3698, temp: 85, weather: "Clear" },
    { city: "Chicago, IL", lat: 41.8781, lng: -87.6298, temp: 30, weather: "Snow" }
  ];

  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  
  // Form fields
  const [lat, setLat] = useState<number>(34.0522);
  const [lng, setLng] = useState<number>(-118.2437);
  const [temp, setTemp] = useState<number>(70);
  const [humidity, setHumidity] = useState<number>(50);
  const [pressure, setPressure] = useState<number>(29.92);
  const [visibility, setVisibility] = useState<number>(10);
  const [windSpeed, setWindSpeed] = useState<number>(5);
  const [precipitation, setPrecipitation] = useState<number>(0);
  
  const [hour, setHour] = useState<number>(8);
  const [month, setMonth] = useState<number>(3);
  const [dayOfWeek, setDayOfWeek] = useState<number>(1); // Tuesday
  const [weatherCondition, setWeatherCondition] = useState<string>("Clear");
  const [sunriseSunset, setSunriseSunset] = useState<string>("Day");
  
  // Road flags
  const [junction, setJunction] = useState<boolean>(false);
  const [crossing, setCrossing] = useState<boolean>(false);
  const [trafficSignal, setTrafficSignal] = useState<boolean>(true);
  const [stop, setStop] = useState<boolean>(false);
  const [station, setStation] = useState<boolean>(false);
  const [railway, setRailway] = useState<boolean>(false);
  const [amenity, setAmenity] = useState<boolean>(false);

  // 2. Prediction API Response State
  const [predictionResult, setPredictionResult] = useState<number | null>(null);
  const [predicting, setPredicting] = useState<boolean>(false);
  const [predictError, setPredictError] = useState<string | null>(null);

  // 3. Model Info / Evaluation Metrics state
  const [modelsInfo, setModelsInfo] = useState<ModelsInfoResponse | null>(null);
  const [infoLoading, setInfoLoading] = useState<boolean>(true);
  const [infoError, setInfoError] = useState<string | null>(null);

  // Fetch model metrics on load
  useEffect(() => {
    const fetchModelsInfo = async () => {
      setInfoLoading(true);
      setInfoError(null);
      try {
        const res = await fetch(`${API_BASE}/model-info`);
        if (!res.ok) {
          throw new Error("Model metrics file not generated yet. Ensure train_models.py has completed.");
        }
        const data = await res.json();
        setModelsInfo(data);
      } catch (err: any) {
        setInfoError(err.message || "Error fetching model metrics.");
      } finally {
        setInfoLoading(false);
      }
    };
    fetchModelsInfo();
  }, []);

  // Handle template selection
  const handleTemplateChange = (templateName: string) => {
    setSelectedTemplate(templateName);
    const template = cityTemplates.find(t => t.city === templateName);
    if (template) {
      setLat(template.lat);
      setLng(template.lng);
      setTemp(template.temp);
      setWeatherCondition(template.weather);
      if (template.weather === "Rain" || template.weather === "Snow") {
        setPrecipitation(0.12);
        setHumidity(90);
        setVisibility(3.5);
      } else if (template.weather === "Fog") {
        setPrecipitation(0.0);
        setHumidity(98);
        setVisibility(1.0);
      } else {
        setPrecipitation(0.0);
        setHumidity(45);
        setVisibility(10);
      }
    }
  };

  // Run Inference
  const handleInference = async (e: React.FormEvent) => {
    e.preventDefault();
    setPredicting(true);
    setPredictError(null);
    setPredictionResult(null);

    const payload: PredictionRequest = {
      model,
      Start_Lat: Number(lat),
      Start_Lng: Number(lng),
      Temperature: Number(temp),
      Humidity: Number(humidity),
      Pressure: Number(pressure),
      Visibility: Number(visibility),
      Wind_Speed: Number(windSpeed),
      Precipitation: Number(precipitation),
      Hour: Number(hour),
      Month: Number(month),
      DayOfWeek: Number(dayOfWeek),
      Weather_Condition: weatherCondition,
      Sunrise_Sunset: sunriseSunset,
      Junction: junction,
      Crossing: crossing,
      Traffic_Signal: trafficSignal,
      Stop: stop,
      Station: station,
      Railway: railway,
      Amenity: amenity
    };

    try {
      const response = await fetch(`${API_BASE}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        throw new Error("FastAPI server prediction failed");
      }
      const data: PredictionResponse = await response.json();
      setPredictionResult(data.predicted_severity);
    } catch (err: any) {
      setPredictError(err.message || "An error occurred during prediction inference.");
    } finally {
      setPredicting(false);
    }
  };

  const getSeverityDescription = (sev: number) => {
    const infoMap: Record<number, { title: string; color: string; desc: string }> = {
      1: {
        title: "Severity Level 1 (Minor Risk)",
        color: "from-emerald-600/30 to-emerald-900/10 border-emerald-500",
        desc: "Negligible traffic delays. Incident is cleared quickly. Minimal safety threat, standard local roadway obstruction."
      },
      2: {
        title: "Severity Level 2 (Moderate Risk)",
        color: "from-blue-600/30 to-blue-900/10 border-blue-500",
        desc: "Typical lane blockages or fender-benders. Delays of 15 to 45 minutes. Common at intersections or stop signs."
      },
      3: {
        title: "Severity Level 3 (Significant Risk)",
        color: "from-amber-600/30 to-amber-900/10 border-amber-500",
        desc: "Major highway lane blocks. Expect delays of 1 to 2 hours. High danger factor, commonly involving multiple vehicles or high-speed areas (junctions)."
      },
      4: {
        title: "Severity Level 4 (Critical / Extreme Risk)",
        color: "from-rose-600/30 to-rose-900/10 border-rose-500",
        desc: "Complete roadway closures. Severe accidents requiring emergency responders, tow trucks, or hazardous spill response. High speed crashes under freezing, snow or fog conditions."
      }
    };
    return infoMap[sev] || infoMap[2];
  };

  // Compile models metrics for Recharts
  const comparisonData = modelsInfo ? [
    {
      metric: "Accuracy",
      "Random Forest": modelsInfo.random_forest?.accuracy,
      "XGBoost": modelsInfo.xgboost?.accuracy,
      "Decision Tree": modelsInfo.decision_tree?.accuracy
    },
    {
      metric: "Precision",
      "Random Forest": modelsInfo.random_forest?.precision,
      "XGBoost": modelsInfo.xgboost?.precision,
      "Decision Tree": modelsInfo.decision_tree?.precision
    },
    {
      metric: "Recall",
      "Random Forest": modelsInfo.random_forest?.recall,
      "XGBoost": modelsInfo.xgboost?.recall,
      "Decision Tree": modelsInfo.decision_tree?.recall
    },
    {
      metric: "F1 Score",
      "Random Forest": modelsInfo.random_forest?.f1_score,
      "XGBoost": modelsInfo.xgboost?.f1_score,
      "Decision Tree": modelsInfo.decision_tree?.f1_score
    }
  ] : [];

  const featureImportances = modelsInfo?.[model]?.feature_importances || [];

  return (
    <div className="space-y-6">
      {/* Upper Panel: Form Inputs & Real-Time Prediction result */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Simulator inputs form */}
        <form onSubmit={handleInference} className="glass-panel p-5 rounded-2xl border border-darkBorder lg:col-span-2 space-y-4 text-left">
          <div className="flex items-center gap-2 border-b border-darkBorder pb-2 mb-3">
            <Sliders className="text-blue-400" size={16} />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Simulator Environment Parameters
            </h3>
          </div>

          {/* Model Selector & Location Template */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Classifier Model</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="bg-darkBg/60 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="random_forest">Random Forest Classifier</option>
                <option value="xgboost">XGBoost Classifier</option>
                <option value="decision_tree">Decision Tree Classifier</option>
              </select>
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Autofill City Template</label>
              <select
                value={selectedTemplate}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="bg-darkBg/60 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">-- Choose Preset City --</option>
                {cityTemplates.map(t => (
                  <option key={t.city} value={t.city}>{t.city}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Geographic Coordinates & Weather Condition */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={lat}
                onChange={(e) => setLat(Number(e.target.value))}
                className="bg-darkBg/60 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={lng}
                onChange={(e) => setLng(Number(e.target.value))}
                className="bg-darkBg/60 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Weather Condition</label>
              <select
                value={weatherCondition}
                onChange={(e) => setWeatherCondition(e.target.value)}
                className="bg-darkBg/60 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Clear">Clear / Fair</option>
                <option value="Cloudy">Cloudy</option>
                <option value="Rain">Rain</option>
                <option value="Snow">Snow</option>
                <option value="Fog">Fog</option>
              </select>
            </div>
          </div>

          {/* Environmental Range Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-darkBorder/40 pt-3">
            {/* Temp & Humidity */}
            <div className="space-y-3">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[10px] font-bold font-mono">
                  <span className="text-slate-400 uppercase">Temperature</span>
                  <span className="text-blue-400">{temp}°F</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="110"
                  value={temp}
                  onChange={(e) => setTemp(Number(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-white/5 border border-darkBorder rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[10px] font-bold font-mono">
                  <span className="text-slate-400 uppercase">Humidity</span>
                  <span className="text-blue-400">{humidity}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={humidity}
                  onChange={(e) => setHumidity(Number(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-white/5 border border-darkBorder rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[10px] font-bold font-mono">
                  <span className="text-slate-400 uppercase">Atmospheric Pressure</span>
                  <span className="text-blue-400">{pressure} in</span>
                </div>
                <input
                  type="range"
                  min="28.5"
                  max="31.5"
                  step="0.05"
                  value={pressure}
                  onChange={(e) => setPressure(Number(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-white/5 border border-darkBorder rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>

            {/* Visibility, Wind speed & precip */}
            <div className="space-y-3">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[10px] font-bold font-mono">
                  <span className="text-slate-400 uppercase">Visibility Distance</span>
                  <span className="text-blue-400">{visibility} mi</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  step="0.5"
                  value={visibility}
                  onChange={(e) => setVisibility(Number(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-white/5 border border-darkBorder rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[10px] font-bold font-mono">
                  <span className="text-slate-400 uppercase">Wind Speed</span>
                  <span className="text-blue-400">{windSpeed} mph</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  value={windSpeed}
                  onChange={(e) => setWindSpeed(Number(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-white/5 border border-darkBorder rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[10px] font-bold font-mono">
                  <span className="text-slate-400 uppercase">Precipitation depth</span>
                  <span className="text-blue-400">{precipitation} in</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.02"
                  value={precipitation}
                  onChange={(e) => setPrecipitation(Number(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-white/5 border border-darkBorder rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Temporal values */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-darkBorder/40 pt-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Hour of Day</label>
              <input
                type="number"
                min="0"
                max="23"
                value={hour}
                onChange={(e) => setHour(Number(e.target.value))}
                className="bg-darkBg/60 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Month (1-12)</label>
              <input
                type="number"
                min="1"
                max="12"
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="bg-darkBg/60 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Day of Week</label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(Number(e.target.value))}
                className="bg-darkBg/60 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="0">Monday</option>
                <option value="1">Tuesday</option>
                <option value="2">Wednesday</option>
                <option value="3">Thursday</option>
                <option value="4">Friday</option>
                <option value="5">Saturday</option>
                <option value="6">Sunday</option>
              </select>
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Twilight Status</label>
              <select
                value={sunriseSunset}
                onChange={(e) => setSunriseSunset(e.target.value)}
                className="bg-darkBg/60 border border-darkBorder rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Day">Day</option>
                <option value="Night">Night</option>
              </select>
            </div>
          </div>

          {/* Infrastructure features */}
          <div className="border-t border-darkBorder/40 pt-3">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-2">Roadway infrastructure flags</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "At Junction", state: junction, set: setJunction },
                { label: "At Crossing", state: crossing, set: setCrossing },
                { label: "At Traffic Light", state: trafficSignal, set: setTrafficSignal },
                { label: "At Stop Sign", state: stop, set: setStop },
                { label: "Near Station", state: station, set: setStation },
                { label: "Near Railway", state: railway, set: setRailway },
                { label: "Near Amenity", state: amenity, set: setAmenity }
              ].map((item, idx) => (
                <label key={idx} className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={item.state}
                    onChange={(e) => item.set(e.target.checked)}
                    className="rounded border-darkBorder bg-darkBg text-blue-500 focus:ring-0 focus:ring-offset-0 h-4 w-4 accent-blue-600 cursor-pointer"
                  />
                  <span className="text-xs text-slate-300 group-hover:text-white transition-colors">{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Run button */}
          <div className="border-t border-darkBorder/45 pt-4 flex justify-end">
            <button
              type="submit"
              disabled={predicting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-40 transition-colors shadow-lg shadow-blue-600/10 font-mono uppercase tracking-wider"
            >
              <BrainCircuit size={15} className={predicting ? "animate-pulse" : ""} />
              <span>{predicting ? "Running Classifier..." : "Execute Simulation"}</span>
            </button>
          </div>
        </form>

        {/* Prediction response frame */}
        <div className="glass-panel p-5 rounded-2xl border border-darkBorder flex flex-col justify-between h-full relative overflow-hidden text-left min-h-[300px] lg:min-h-0">
          <div className="flex items-center gap-2 border-b border-darkBorder pb-2 mb-3">
            <Flame className="text-blue-400" size={16} />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
              Inference Evaluation Result
            </h3>
          </div>

          {predicting ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-slate-400 font-mono text-xs">
              <Activity size={24} className="animate-pulse text-blue-400" />
              <span>Querying saved model weights...</span>
            </div>
          ) : predictError ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-1.5 p-4 text-center">
              <AlertTriangle className="text-rose-500 mb-1" size={24} />
              <span className="text-xs font-bold text-white font-mono uppercase">Inference Faulted</span>
              <p className="text-[10px] text-slate-400 leading-relaxed">{predictError}</p>
            </div>
          ) : predictionResult === null ? (
            <div className="flex-1 flex flex-col items-center justify-center p-4 text-center text-slate-500">
              <Info className="mb-2 text-slate-600" size={32} />
              <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400">Simulation Idle</h4>
              <p className="text-[10px] text-slate-500 max-w-[200px] mt-1 leading-relaxed">
                Adjust environment attributes on the left and run inference to predict accident delay severity.
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between">
              {/* Severity Card */}
              <div className={`p-4 rounded-xl border bg-gradient-to-br ${getSeverityDescription(predictionResult).color} transition-all`}>
                <span className="text-[10px] font-bold text-slate-300 font-mono uppercase tracking-wider block mb-1">
                  Classifier Output
                </span>
                <h4 className="text-sm font-bold text-white tracking-wide uppercase font-sans">
                  {getSeverityDescription(predictionResult).title}
                </h4>
                <p className="text-[10px] text-slate-300 mt-2 leading-relaxed font-sans">
                  {getSeverityDescription(predictionResult).desc}
                </p>
              </div>

              {/* Tips panel */}
              <div className="bg-white/5 border border-darkBorder/40 rounded-xl p-3.5 mt-4 text-[10px] text-slate-400 leading-relaxed flex items-start gap-2">
                <Lightbulb size={16} className="text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-300 block mb-0.5">Factor Insights:</span>
                  Accident severity increases with rain/snow/fog conditions and highway junction occurrences due to high velocity limits and poor visibility.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lower Panel: Model Info Comparison Metrics & Feature Importances */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Model Metrics Table comparison */}
        <ChartContainer
          title="Model Validation Metrics"
          subtitle="Precision, Recall, and F1 comparisons computed on a 20% validation split"
          loading={infoLoading}
          error={infoError || undefined}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={comparisonData}
              margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis dataKey="metric" stroke="#64748b" fontSize={10} fontFamily="Courier New" />
              <YAxis stroke="#64748b" fontSize={10} domain={[0.0, 1.0]} fontFamily="Courier New" />
              <Tooltip
                content={({ active, payload, label }: any) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-darkBg/95 backdrop-blur-md border border-darkBorder p-2.5 rounded-xl shadow-xl">
                        <p className="text-[10px] font-bold text-slate-400 font-mono">{label}</p>
                        <div className="space-y-1 mt-1 text-[10px] font-mono">
                          {payload.map((p: any) => (
                            <p key={p.name} style={{ color: p.color }}>
                              {p.name}: <span className="font-bold text-white">{p.value.toFixed(4)}</span>
                            </p>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="Random Forest" fill="#3b82f6" radius={[2, 2, 0, 0]} />
              <Bar dataKey="XGBoost" fill="#f43f5e" radius={[2, 2, 0, 0]} />
              <Bar dataKey="Decision Tree" fill="#10b981" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        {/* Feature importances horizontal bar */}
        <ChartContainer
          title={`Feature Importance: ${model.replace("_", " ").toUpperCase()}`}
          subtitle="Relative importance weights determined by model during training"
          loading={infoLoading}
          error={infoError || undefined}
        >
          {featureImportances.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-500 font-mono">No importances calculated</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={featureImportances.slice(0, 7)}
                layout="vertical"
                margin={{ top: 5, right: 10, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" horizontal={false} />
                <XAxis type="number" stroke="#64748b" fontSize={9} fontFamily="Courier New" />
                <YAxis 
                  type="category" 
                  dataKey="feature" 
                  stroke="#64748b" 
                  fontSize={9} 
                  fontFamily="Courier New" 
                  width={110}
                  tickFormatter={(f) => f.substring(0, 18)}
                />
                <Tooltip
                  content={({ active, payload }: any) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-darkBg/95 backdrop-blur-md border border-darkBorder p-2 rounded-xl">
                          <p className="text-[9px] font-bold text-slate-400 font-mono">{payload[0].payload.feature}</p>
                          <p className="text-xs font-bold text-white mt-0.5">Weight: {payload[0].value.toFixed(5)}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="importance" fill="#a78bfa" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartContainer>
      </div>
    </div>
  );
};
