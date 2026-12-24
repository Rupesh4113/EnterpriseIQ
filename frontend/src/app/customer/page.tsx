"use client";

import React, { useEffect, useState } from "react";
import { HeartHandshake, MessageSquareWarning, TrendingDown, UserCheck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { KpiCard } from "@/components/KpiCard";
import { apiFetch, formatCurrency } from "@/lib/api";

export default function CustomerPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiFetch("/api/analytics/customer").then(setData);
  }, []);

  if (!data) return <div className="text-cyan-400 text-sm p-6">Loading Customer Intelligence...</div>;
  const k = data.kpis;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Customer Intelligence Agent</h1>
        <p className="text-xs text-slate-400 mt-0.5">{data.summary}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Customer Retention" value={`${k.retention_rate_pct}%`} subtitle={`${k.total_customers.toLocaleString()} accounts`} accent="emerald" icon={<UserCheck className="w-4 h-4" />} />
        <KpiCard title="Churn Model ROC-AUC" value={k.churn_model_roc_auc} subtitle={`High Risk: ${k.high_churn_risk_count} accounts`} accent="cyan" icon={<TrendingDown className="w-4 h-4" />} />
        <KpiCard title="At-Risk CLV" value={formatCurrency(k.at_risk_clv_usd)} subtitle={`Avg CLV: ${formatCurrency(k.avg_clv_usd)}`} accent="rose" icon={<HeartHandshake className="w-4 h-4" />} />
        <KpiCard title="Avg Sentiment Score" value={k.avg_sentiment_score} subtitle="NLP & Complaint Classifier" accent="violet" icon={<MessageSquareWarning className="w-4 h-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-4">K-Means Customer Segments (Avg CLV USD)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.segments}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="segment" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: "#0B1224", borderColor: "#334155", fontSize: "12px" }} />
                <Bar dataKey="avg_clv_usd" name="Avg CLV ($)" fill="#06B6D4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-3">Complaint Topic Classification & Churn Correlation</h2>
          <div className="space-y-2.5">
            {data.complaint_topics.map((t: any) => (
              <div key={t.topic} className="p-3 rounded-lg bg-[#111B33] border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-white">{t.topic}</div>
                  <div className="text-[11px] text-slate-400">{t.count} customer complaints</div>
                </div>
                <span className="text-rose-300 font-semibold">{t.avg_churn_prob_pct}% avg churn prob</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
        <h2 className="text-sm font-semibold text-white mb-3">Top At-Risk High-CLV Accounts</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2 pr-3">Customer ID</th>
                <th className="py-2 pr-3">Segment</th>
                <th className="py-2 pr-3">CLV</th>
                <th className="py-2 pr-3">Delays Exp.</th>
                <th className="py-2 pr-3">Top Complaint</th>
                <th className="py-2 pr-3">Sentiment</th>
                <th className="py-2">Churn Prob</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {data.high_risk_customers.slice(0, 10).map((c: any) => (
                <tr key={c.customer_id}>
                  <td className="py-2 pr-3 font-mono text-cyan-300">{c.customer_id}</td>
                  <td className="py-2 pr-3 text-white">{c.segment}</td>
                  <td className="py-2 pr-3 text-emerald-300 font-semibold">{formatCurrency(c.clv_usd)}</td>
                  <td className="py-2 pr-3 text-slate-300">{c.delays_experienced}</td>
                  <td className="py-2 pr-3 text-amber-300">{c.complaint_topic}</td>
                  <td className="py-2 pr-3 text-slate-300">{c.sentiment_score}</td>
                  <td className="py-2 text-rose-400 font-bold">{(c.churn_probability * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
