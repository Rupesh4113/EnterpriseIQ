"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, DollarSign, TrendingUp, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { KpiCard } from "@/components/KpiCard";
import { apiFetch, formatCurrency } from "@/lib/api";

export default function FinancePage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiFetch("/api/analytics/finance").then(setData);
  }, []);

  if (!data) return <div className="text-cyan-400 text-sm p-6">Loading Finance Intelligence...</div>;
  const k = data.kpis;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Finance Intelligence Agent</h1>
        <p className="text-xs text-slate-400 mt-0.5">{data.summary}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Financial Health Score" value={`${k.financial_health_score}/100`} subtitle={`Budget Variance: ${k.budget_variance_pct}%`} accent="cyan" icon={<TrendingUp className="w-4 h-4" />} />
        <KpiCard title="Net Cash Flow" value={formatCurrency(k.net_cash_flow_usd)} subtitle={`Rev ${formatCurrency(k.total_revenue_usd)}`} accent="emerald" icon={<Wallet className="w-4 h-4" />} />
        <KpiCard title="Anomalies Detected" value={k.anomalies_detected} subtitle="Isolation Forest Flagged" accent="rose" icon={<AlertTriangle className="w-4 h-4" />} />
        <KpiCard title="Potential Cost Savings" value={formatCurrency(k.potential_cost_savings_usd)} subtitle="Recoverable Overbilling/Variance" accent="violet" icon={<DollarSign className="w-4 h-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Revenue vs Expenditure & Cash Flow Forecast</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.cashflow_forecast}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="period" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: "#0B1224", borderColor: "#334155", fontSize: "12px" }} />
                <Legend />
                <Bar dataKey="revenue_usd" name="Revenue" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenditure_usd" name="Expenditure" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Budget Variance by Category</h2>
          <div className="space-y-2.5">
            {data.category_variance.map((c: any) => (
              <div key={c.category} className="p-3 rounded-lg bg-[#111B33] border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-white">{c.category}</div>
                  <div className="text-[11px] text-slate-400">Budget {formatCurrency(c.budget_usd)} · Actual {formatCurrency(c.actual_usd)}</div>
                </div>
                <span className={`font-bold ${c.variance_usd > 0 ? "text-rose-400" : "text-emerald-400"}`}>
                  {c.variance_usd > 0 ? "+" : ""}{formatCurrency(c.variance_usd)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
        <h2 className="text-sm font-semibold text-white mb-3">Anomalous Transactions & Vendor Payment Alerts</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2 pr-3">Tx ID</th>
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2 pr-3">Vendor</th>
                <th className="py-2 pr-3">Budget</th>
                <th className="py-2 pr-3">Actual</th>
                <th className="py-2">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {data.anomalous_transactions.slice(0, 10).map((tx: any) => (
                <tr key={tx.transaction_id}>
                  <td className="py-2 pr-3 font-mono text-cyan-300">{tx.transaction_id}</td>
                  <td className="py-2 pr-3 text-slate-300">{tx.date}</td>
                  <td className="py-2 pr-3 text-white">{tx.category}</td>
                  <td className="py-2 pr-3 text-slate-300">{tx.vendor_id}</td>
                  <td className="py-2 pr-3 text-slate-300">{formatCurrency(tx.budget_usd)}</td>
                  <td className="py-2 pr-3 text-white font-semibold">{formatCurrency(tx.actual_usd)}</td>
                  <td className="py-2 text-rose-400 font-semibold">+{tx.variance_pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
