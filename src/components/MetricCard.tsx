import { ReactNode } from "react";

interface MetricCardProps {
  id?: string;
  label: string;
  value: string | number;
  subtext: string;
  highlighted?: boolean;
  icon?: ReactNode;
  onClick?: () => void;
  statusBadge?: ReactNode;
}

export default function MetricCard({
  id,
  label,
  value,
  subtext,
  highlighted = false,
  icon,
  onClick,
  statusBadge,
}: MetricCardProps) {
  return (
    <div
      id={id}
      onClick={onClick}
      className={`relative p-5 flex flex-col justify-center bg-black/60 border-l-2 transition-all duration-300 ${
        onClick ? "cursor-pointer active:scale-[0.98]" : ""
      } ${
        highlighted
          ? "border-cyan-500 border-y-0 border-r-0 shadow-[0_0_15px_rgba(6,182,212,0.06)]"
          : "border-slate-700 border-y-0 border-r-0"
      }`}
    >
      {/* Structural grid visual line background anchor */}
      <div className="absolute top-0 right-4 h-full w-px bg-slate-800/20 pointer-events-none" />

      {/* Label section */}
      <div className="flex items-center justify-between gap-1 mb-1">
        <span className={`text-[10px] font-mono tracking-widest font-bold uppercase ${
          highlighted ? "text-cyan-500" : "text-slate-500"
        }`}>
          {label}
        </span>
        <div className="flex items-center gap-1 text-cyan-400/80">
          {icon}
          {statusBadge}
        </div>
      </div>

      {/* Main output counter value styled with Geometric Balance fonts */}
      <div className="flex items-end justify-between font-mono">
        <span className={`text-3xl sm:text-4xl font-mono tracking-tight font-bold ${
          highlighted ? "text-white cyan-glow" : "text-slate-100"
        }`}>
          {value}
        </span>
      </div>

      {/* Description tag */}
      <div className="mt-1.5 text-[11px] font-mono text-slate-500 leading-normal">
        {subtext}
      </div>
    </div>
  );
}
