import React from "react";
import { Database, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";

export const DatasetTab: React.FC = () => {
  const dataDictionary = [
    { name: "ID", type: "Categorical (String)", desc: "Unique identifier for each accident event vector." },
    { name: "Severity", type: "Ordinal (Integer)", desc: "Scale from 1 (minor delay, low risk) to 4 (extreme delay, complete road blockage)." },
    { name: "Start_Time", type: "Temporal (Timestamp)", desc: "Starting datetime of the accident occurrence." },
    { name: "End_Time", type: "Temporal (Timestamp)", desc: "Datetime when the accident vector is cleared and lanes reopen." },
    { name: "Start_Lat / Start_Lng", type: "Continuous (Float)", desc: "Exact spatial coordinate latitude and longitude vectors for mapping." },
    { name: "Distance(mi)", type: "Continuous (Float)", desc: "The length of the road segment affected by the accident." },
    { name: "Temperature(F)", type: "Continuous (Float)", desc: "Ambient temperature at the weather station near the crash site." },
    { name: "Humidity(%)", type: "Continuous (Float)", desc: "Air relative humidity percentage at the time of crash." },
    { name: "Pressure(in)", type: "Continuous (Float)", desc: "Atmospheric pressure measurement." },
    { name: "Visibility(mi)", type: "Continuous (Float)", desc: "Visual range in miles (reduced during fog, snow, heavy rain)." },
    { name: "Wind_Speed(mph)", type: "Continuous (Float)", desc: "Wind velocity vector." },
    { name: "Precipitation(in)", type: "Continuous (Float)", desc: "Precipitation depth in inches (water equivalent accumulation)." },
    { name: "Weather_Condition", type: "Categorical (String)", desc: "Atmospheric condition classes: Clear, Cloudy, Rain, Snow, Fog." },
    { name: "Sunrise_Sunset", type: "Categorical (String)", desc: "Lighting status: Day or Night based on standard twilight transitions." },
    { name: "Junction / Crossing / Traffic_Signal / Stop", type: "Boolean (True/False)", desc: "Roadway infrastructure features present near the crash location." }
  ];

  return (
    <div className="space-y-6 text-left">
      {/* 1. Header Information */}
      <div className="glass-panel p-5 rounded-2xl border border-darkBorder relative overflow-hidden bg-gradient-to-r from-blue-900/10 to-indigo-900/5">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-xl text-blue-400">
            <Database size={24} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Dataset Overview</h3>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed font-sans">
              This application models its schema and variables based on the popular Kaggle **US Accidents** dataset (2016-2023). It comprises spatial, meteorological, temporal, and structural road columns.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Grid containing Data Dictionary & Pipeline Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Data Dictionary table */}
        <div className="glass-panel p-5 rounded-2xl border border-darkBorder lg:col-span-2 flex flex-col">
          <div className="flex items-center gap-2 border-b border-darkBorder pb-2.5 mb-3">
            <ShieldCheck className="text-emerald-400" size={15} />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Data Dictionary & Schema</h4>
          </div>

          <div className="overflow-x-auto rounded-xl border border-darkBorder/60 bg-darkBg/20 flex-1">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-darkBorder text-[10px] font-bold font-mono text-slate-400 uppercase bg-white/5 tracking-wider">
                  <th className="px-4 py-2.5">Variable Name</th>
                  <th className="px-4 py-2.5">Data Type</th>
                  <th className="px-4 py-2.5">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-darkBorder/30">
                {dataDictionary.map((item, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-2.5 font-mono font-bold text-blue-400">{item.name}</td>
                    <td className="px-4 py-2.5 font-mono text-[10px] text-slate-300">{item.type}</td>
                    <td className="px-4 py-2.5 text-slate-400 leading-normal">{item.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Preprocessing Specifications */}
        <div className="glass-panel p-5 rounded-2xl border border-darkBorder lg:col-span-1 space-y-4">
          <div className="flex items-center gap-2 border-b border-darkBorder pb-2.5 mb-3">
            <AlertTriangle className="text-amber-500" size={15} />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Preprocessing & Pipeline</h4>
          </div>

          <div className="space-y-4 text-xs leading-relaxed text-slate-400">
            <div>
              <h5 className="font-bold text-slate-200 font-mono uppercase text-[10px] tracking-wider mb-1">
                1. Missing Value Imputation
              </h5>
              <p>
                Continuous weather variables (Temperature, Humidity, Pressure, Visibility, Wind Speed, Precipitation) are imputed using training set **medians** to ensure numerical stability and resist extreme outliers. Categorical fields are filled with the **mode** (most frequent class).
              </p>
            </div>

            <div>
              <h5 className="font-bold text-slate-200 font-mono uppercase text-[10px] tracking-wider mb-1">
                2. Feature Engineering
              </h5>
              <p>
                Temporal features (`Hour`, `Month`, `DayOfWeek`) are engineered by converting raw string dates to standard Datetime timestamps. This captures diurnal rush hour spikes and seasonal fluctuations.
              </p>
            </div>

            <div>
              <h5 className="font-bold text-slate-200 font-mono uppercase text-[10px] tracking-wider mb-1">
                3. Categorical Encodings
              </h5>
              <p>
                To fit machine learning estimators (Random Forest, XGBoost, Decision Tree), categorical features are mapped to label encodings:
                <br />
                <span className="font-mono text-[10px] text-slate-300">Weather Condition</span> &rarr; Clear (0), Cloudy (1), Rain (2), Snow (3), Fog (4).
                <br />
                <span className="font-mono text-[10px] text-slate-300">Sunrise Sunset</span> &rarr; Day (0), Night (1).
              </p>
            </div>

            <div className="bg-white/5 border border-darkBorder p-3.5 rounded-xl flex items-start gap-2 text-[11px]">
              <HelpCircle size={16} className="text-blue-400 shrink-0 mt-0.5" />
              <p className="text-slate-400 leading-normal">
                <span className="font-bold text-slate-300">Target Scaling:</span> Since XGBoost expects target class variables starting at 0, the target variable <span className="font-mono">Severity</span> is shifted from [1, 2, 3, 4] to [0, 1, 2, 3] during model fitting, and shifted back (+1) during browser inference.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
