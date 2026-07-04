import React from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  subtext?: string;
  trend?: {
    value: string;
    isPositive: boolean; // positive meaning "good trend" or just green/red
  };
  gradientClass?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  subtext,
  trend,
  gradientClass = "from-blue-600/20 to-sky-500/10"
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileHover={{ y: -3, scale: 1.01 }}
      className="glass-panel relative p-5 rounded-2xl border border-darkBorder flex items-center justify-between overflow-hidden cursor-default group"
    >
      {/* Background card gradient */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradientClass} opacity-20 -z-10 group-hover:opacity-30 transition-opacity duration-300`}></div>
      <div className="absolute top-0 right-0 w-16 h-16 bg-white/5 rounded-full blur-2xl -z-10"></div>

      {/* Main Details */}
      <div className="flex flex-col gap-1.5 flex-1 min-w-0">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
          {title}
        </span>
        <span className="text-2xl font-extrabold text-white tracking-tight leading-none truncate font-sans">
          {value}
        </span>
        
        {/* Footer Subtext / Trend */}
        <div className="flex items-center gap-1.5 mt-1">
          {trend && (
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded font-mono ${
              trend.isPositive 
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
            }`}>
              {trend.value}
            </span>
          )}
          {subtext && (
            <span className="text-[10px] text-slate-400 truncate max-w-full">
              {subtext}
            </span>
          )}
        </div>
      </div>

      {/* Icon Frame */}
      <div className="ml-4 bg-white/5 border border-darkBorder p-3 rounded-xl text-blue-400 shadow-md group-hover:text-white group-hover:bg-blue-600 transition-all duration-300">
        <Icon size={22} className="transition-transform duration-300 group-hover:scale-110" />
      </div>
    </motion.div>
  );
};
