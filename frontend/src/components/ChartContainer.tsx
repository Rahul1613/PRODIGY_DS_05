import React from "react";
import { Download, Loader2 } from "lucide-react";

interface ChartContainerProps {
  title: string;
  subtitle?: string;
  onExport?: () => void;
  loading?: boolean;
  error?: string;
  children: React.ReactNode;
  heightClass?: string;
}

export const ChartContainer: React.FC<ChartContainerProps> = ({
  title,
  subtitle,
  onExport,
  loading = false,
  error,
  children,
  heightClass = "h-80"
}) => {
  return (
    <div className="glass-panel p-5 rounded-2xl border border-darkBorder flex flex-col relative overflow-hidden h-full">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-darkBorder/40">
        <div>
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[10px] text-slate-400 mt-0.5 font-sans leading-none">
              {subtitle}
            </p>
          )}
        </div>
        {onExport && !loading && !error && (
          <button
            onClick={onExport}
            title="Export chart as image/data"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 border border-transparent hover:border-darkBorder transition-all"
          >
            <Download size={14} />
          </button>
        )}
      </div>

      {/* Content Area */}
      <div className={`relative flex-1 w-full ${heightClass}`}>
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-darkBg/20 backdrop-blur-[2px] z-10">
            <Loader2 className="animate-spin text-blue-400" size={24} />
            <span className="text-[10px] text-slate-400 tracking-wider font-mono uppercase">Loading Metrics...</span>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-darkBg/10 border border-rose-500/10 rounded-xl p-4 text-center z-10">
            <span className="text-xs font-medium text-rose-400 font-mono">{error}</span>
          </div>
        )}

        {!loading && !error && children}
      </div>
    </div>
  );
};
