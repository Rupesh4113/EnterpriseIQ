"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, Clock, Package, ShieldAlert, Truck } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KpiCard } from "@/components/KpiCard";
import { apiFetch, formatCurrency } from "@/lib/api";

export default function SupplyChainPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/analytics/supply-chain")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="text-rose-400 text-sm">Error: {error}</div>;
  if (!data) return <div className="text-cyan-400 text-sm p-6">Running Supply Chain ML Engine...</div>;

  const k = data.kpis;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Supply Chain Intelligence (Primary MVP)</h1>
        <p className="text-xs text-slate-400 mt-0.5">{data.summary}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Shipments" value={k.total_shipments.toLocaleString()} subtitle={`On-Time Rate: ${k.on_time_delivery_pct}%`} accent="blue" icon={<Truck className="w-4 h-4" />} />
        <KpiCard title="Avg Transit Time" value={`${k.avg_transit_days} days`} subtitle={`Regression MAE: ${data.model_metrics.transit_regression.mae_days}d`} accent="cyan" icon={<Clock className="w-4 h-4" />} />
        <KpiCard title="High-Risk Shipments" value={k.high_risk_shipments} subtitle={`Predicted Delays: ${k.predicted_delays} (ROC-AUC ${data.model_metrics.delay_classification.roc_auc})`} accent="rose" icon={<ShieldAlert className="w-4 h-4" />} />
        <KpiCard title="Inventory Shortage Alerts" value={k.inventory_shortage_alerts} subtitle={`Exposure: ${formatCurrency(k.estimated_financial_exposure_usd)}`} accent="violet" icon={<Package className="w-4 h-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Logistics Lane Delay Risk (%)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.lane_risks} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis dataKey="lane" type="category" stroke="#94a3b8" fontSize={10} width={135} />
                <Tooltip contentStyle={{ backgroundColor: "#0B1224", borderColor: "#334155", fontSize: "12px" }} />
                <Bar dataKey="delay_rate_pct" name="Delay Rate %" fill="#3B82F6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Weekly Demand Forecast (Shipments)</h2>
            <span className="text-xs text-cyan-400">Backtest MAPE: {data.model_metrics.demand_forecast_mape_pct}%</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.demand_forecast}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="period" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: "#0B1224", borderColor: "#334155", fontSize: "12px" }} />
                <Area type="monotone" dataKey="actual_demand" name="Actual Volume" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.2} />
                <Area type="monotone" dataKey="forecast_demand" name="Forecast" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* High-Risk Shipments Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
        <h2 className="text-sm font-semibold text-white mb-3">High-Risk Shipments & Explainable Delay Predictions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2 pr-3">Shipment ID</th>
                <th className="py-2 pr-3">Lane</th>
                <th className="py-2 pr-3">Expected → Predicted</th>
                <th className="py-2 pr-3">Delay Prob</th>
                <th className="py-2 pr-3">Risk</th>
                <th className="py-2 pr-3">Contributing Factors</th>
                <th className="py-2">Recommended Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {data.top_risk_shipments.slice(0, 12).map((s: any) => (
                <tr key={s.shipment_id} className="hover:bg-slate-900/40">
                  <td className="py-2.5 pr-3 font-mono text-cyan-300">{s.shipment_id}</td>
                  <td className="py-2.5 pr-3 text-slate-200">{s.lane}</td>
                  <td className="py-2.5 pr-3 text-slate-300">{s.expected_delivery_date} → <span className="text-rose-300">{s.predicted_delivery_date}</span></td>
                  <td className="py-2.5 pr-3 font-semibold text-white">{(s.delay_probability * 100).toFixed(1)}%</td>
                  <td className="py-2.5 pr-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                      {s.risk_classification}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-300 max-w-xs">{s.contributing_factors.join("; ")}</td>
                  <td className="py-2.5 text-cyan-200 max-w-xs">{s.recommended_action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inventory & Supplier Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <span>Critical Inventory Shortage Alerts</span>
          </h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {data.inventory_alerts.slice(0, 10).map((inv: any) => (
              <div key={inv.sku_id} className="p-2.5 rounded-lg bg-[#111B33] border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono text-cyan-300">{inv.sku_id}</span> · <span className="text-slate-300">{inv.warehouse}</span>
                  <div className="text-[11px] text-slate-400">Stock: {inv.stock_on_hand} / Reorder: {inv.reorder_point} ({inv.days_of_supply}d supply)</div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${inv.severity === "Critical" ? "bg-rose-500/20 text-rose-300" : "bg-amber-500/20 text-amber-300"}`}>
                  {inv.severity}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-3">High-Risk / Disrupted Suppliers (K-Means)</h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {data.high_risk_suppliers.slice(0, 10).map((sup: any) => (
              <div key={sup.supplier_id} className="p-2.5 rounded-lg bg-[#111B33] border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-white">{sup.supplier_name} <span className="text-slate-400 font-normal">({sup.country})</span></div>
                  <div className="text-[11px] text-slate-400">{sup.category} · Defect {(sup.defect_rate * 100).toFixed(2)}% · Lead Var {sup.lead_time_variance_days}d</div>
                </div>
                <span className="text-rose-300 font-semibold">{(sup.on_time_rate * 100).toFixed(1)}% OTD</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
