"use client";

import React from "react";

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  accent?: "blue" | "cyan" | "violet" | "emerald" | "rose";
  icon?: React.ReactNode;
}

const ACCENT_MAP = {
  blue: "border-blue-500/25 from-blue-500/10 to-transparent text-blue-400",
  cyan: "border-cyan-500/25 from-cyan-500/10 to-transparent text-cyan-400",
  violet: "border-violet-500/25 from-violet-500/10 to-transparent text-violet-400",
  emerald: "border-emerald-500/25 from-emerald-500/10 to-transparent text-emerald-400",
  rose: "border-rose-500/25 from-rose-500/10 to-transparent text-rose-400",
};

export function KpiCard({ title, value, subtitle, accent = "blue", icon }: KpiCardProps) {
  const style = ACCENT_MAP[accent];
  return (
    <div className={`rounded-xl border bg-gradient-to-br ${style} bg-[#0B1224] p-4 shadow-lg shadow-black/20`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</span>
        {icon && <div className="opacity-80">{icon}</div>}
      </div>
      <div className="mt-2 text-2xl font-bold text-white tracking-tight">{value}</div>
      {subtitle && <div className="mt-1 text-xs text-slate-400">{subtitle}</div>}
    </div>
  );
}
