import React from "react";
import { Info, Award, Code, CheckCircle, Server, Monitor } from "lucide-react";

export const AboutTab: React.FC = () => {
  return (
    <div className="space-y-6 text-left max-w-4xl mx-auto">
      {/* Overview */}
      <div className="glass-panel p-6 rounded-2xl border border-darkBorder flex flex-col sm:flex-row items-center gap-5 relative overflow-hidden bg-gradient-to-r from-blue-900/10 to-indigo-900/5">
        <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-2xl text-blue-400">
          <Award size={36} className="animate-pulse" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Prodigy InfoTech Internship Project
          </h3>
          <p className="text-xs text-slate-300 font-bold mt-1 font-mono">
            Task-05: Traffic Accident Analytics Dashboard
          </p>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            Developed by **Rahul** for the Prodigy InfoTech Data Science Internship. The primary objective is to analyze traffic accident data vectors to identify patterns related to road conditions, meteorology, temporal metrics, and exact locations to build a commercial Business Intelligence platform.
          </p>
        </div>
      </div>

      {/* Columns: Project architecture & Technical capabilities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Engineering Objectives */}
        <div className="glass-panel p-5 rounded-2xl border border-darkBorder space-y-4">
          <div className="flex items-center gap-2 border-b border-darkBorder pb-2.5">
            <Info className="text-blue-400" size={15} />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Engineering Goals</h4>
          </div>
          
          <ul className="space-y-3.5 text-xs text-slate-400">
            <li className="flex gap-2.5 items-start">
              <CheckCircle size={15} className="text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-200">Interactive GIS Mapping:</strong> Render 800+ spatial markers with Leaflet, leveraging custom glowing CSS pins and overlapping densities to model hotspots.
              </span>
            </li>
            <li className="flex gap-2.5 items-start">
              <CheckCircle size={15} className="text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-200">Exploratory Visualizations:</strong> Provide interactive charts (Recharts) for temporal rush hours, monthly line trends, and weather correlations.
              </span>
            </li>
            <li className="flex gap-2.5 items-start">
              <CheckCircle size={15} className="text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-200">Machine Learning Simulators:</strong> Train and serialize Random Forest, Decision Tree, and XGBoost classifiers to forecast crash severity, displaying feature importances in real time.
              </span>
            </li>
            <li className="flex gap-2.5 items-start">
              <CheckCircle size={15} className="text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-slate-200">Premium BI Aesthetics:</strong> Deliver Looker Studio-grade responsive layouts with dark-mode accents, glassmorphic filters, and animated cards.
              </span>
            </li>
          </ul>
        </div>

        {/* Tech Stack Components */}
        <div className="glass-panel p-5 rounded-2xl border border-darkBorder space-y-4">
          <div className="flex items-center gap-2 border-b border-darkBorder pb-2.5">
            <Code className="text-purple-400" size={15} />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Technology Architecture</h4>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Backend */}
            <div className="bg-white/5 border border-darkBorder/40 rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-blue-400 font-mono text-[10px] font-bold uppercase tracking-wider mb-2">
                <Server size={12} />
                <span>Backend Server</span>
              </div>
              <ul className="text-[10px] text-slate-400 space-y-1 font-mono">
                <li>• FastAPI (Python)</li>
                <li>• Uvicorn Server</li>
                <li>• Pandas & NumPy</li>
                <li>• Scikit-learn</li>
                <li>• XGBoost</li>
                <li>• Joblib Serialization</li>
              </ul>
            </div>

            {/* Frontend */}
            <div className="bg-white/5 border border-darkBorder/40 rounded-xl p-3.5">
              <div className="flex items-center gap-1.5 text-purple-400 font-mono text-[10px] font-bold uppercase tracking-wider mb-2">
                <Monitor size={12} />
                <span>Client Client</span>
              </div>
              <ul className="text-[10px] text-slate-400 space-y-1 font-mono">
                <li>• React 18 & Vite</li>
                <li>• TypeScript</li>
                <li>• Tailwind CSS</li>
                <li>• Recharts (Charts)</li>
                <li>• React Leaflet</li>
                <li>• Framer Motion</li>
              </ul>
            </div>
          </div>
        </div>

      </div>

      {/* Future improvements banner */}
      <div className="glass-panel p-5 rounded-2xl border border-darkBorder">
        <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono mb-2">Future Enhancements</h4>
        <p className="text-xs text-slate-400 leading-relaxed">
          1. **Spatial PostGIS Database Integration:** Migrate local CSV files to a PostgreSQL database with PostGIS extensions to support coordinate spatial queries directly at the DB level.
          <br />
          2. **Real-time Incident Streaming:** Integrate Apache Kafka or WebSockets to stream real-time traffic accidents feeds directly from municipal data portals.
          <br />
          3. **Enhanced ML Forecasting:** Train deep neural networks (PyTorch) to predict accident occurrences based on weather forecasts, generating predictive probability heatmaps.
        </p>
      </div>
    </div>
  );
};
