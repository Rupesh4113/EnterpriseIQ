"use client";

import React, { useEffect, useState } from "react";
import { Award, Shield, UserPlus, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { KpiCard } from "@/components/KpiCard";
import { apiFetch } from "@/lib/api";

export default function HRPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiFetch("/api/analytics/hr").then(setData);
  }, []);

  if (!data) return <div className="text-cyan-400 text-sm p-6">Loading HR Intelligence...</div>;
  const k = data.kpis;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">HR Intelligence Agent</h1>
        <p className="text-xs text-slate-400 mt-0.5">{data.summary}</p>
      </div>

      <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 px-4 py-3 flex items-center gap-2.5 text-xs text-cyan-200">
        <Shield className="w-4 h-4 text-cyan-400 shrink-0" />
        <span>{data.governance_note}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Workforce Health" value={`${k.workforce_health_score}/100`} subtitle={`Attendance: ${k.avg_attendance_pct}%`} accent="cyan" icon={<Users className="w-4 h-4" />} />
        <KpiCard title="Avg Utilization" value={`${k.avg_utilization_pct}%`} subtitle={`${k.overloaded_capacity_count} records >90% load`} accent="rose" icon={<Users className="w-4 h-4" />} />
        <KpiCard title="Skill Coverage" value={`${k.skill_coverage_pct}%`} subtitle={`Engagement: ${k.avg_engagement_score}/100`} accent="blue" icon={<Award className="w-4 h-4" />} />
        <KpiCard title="Surge Staffing Needed" value={`+${k.recommended_staffing_additions} FTEs`} subtitle={`Forecast Error: ${k.staffing_forecast_error_pct}%`} accent="violet" icon={<UserPlus className="w-4 h-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Site Capacity & Utilization (%)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.site_capacity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="site" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: "#0B1224", borderColor: "#334155", fontSize: "12px" }} />
                <Bar dataKey="avg_utilization_pct" name="Utilization %" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-3">Aggregated Site Retention & Staffing Matrix</h2>
          <div className="space-y-2.5">
            {data.site_capacity.map((s: any) => (
              <div key={s.site} className="p-3 rounded-lg bg-[#111B33] border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-white">{s.site}</div>
                  <div className="text-[11px] text-slate-400">Headcount: {s.headcount} · Overtime: {s.avg_overtime_hours}h/mo · Engagement: {s.avg_engagement}</div>
                </div>
                <div className="text-right">
                  <div className={`font-semibold ${s.aggregated_retention_risk === "Elevated" ? "text-rose-400" : "text-cyan-300"}`}>
                    {s.aggregated_retention_risk} Risk
                  </div>
                  <div className="text-[11px] text-slate-400">+{s.recommended_additional_staff} FTEs</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
        <h2 className="text-sm font-semibold text-white mb-3">Role-Level Skill Gap Report</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Headcount</th>
                <th className="py-2 pr-3">Skill Coverage</th>
                <th className="py-2 pr-3">Gap to Target (85%)</th>
                <th className="py-2">Avg Training (YTD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {data.skill_gaps.map((g: any) => (
                <tr key={g.role}>
                  <td className="py-2.5 pr-3 text-white font-medium">{g.role}</td>
                  <td className="py-2.5 pr-3 text-slate-300">{g.headcount}</td>
                  <td className="py-2.5 pr-3 text-cyan-300">{g.avg_skill_coverage}%</td>
                  <td className="py-2.5 pr-3 text-amber-300">{g.skill_gap_pct}%</td>
                  <td className="py-2.5 text-slate-300">{g.avg_training_hours_ytd} hrs</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
