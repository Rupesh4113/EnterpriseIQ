"use client";

import React, { useEffect, useState } from "react";
import { Cpu, Sliders } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { KpiCard } from "@/components/KpiCard";
import { apiFetch, formatCurrency } from "@/lib/api";

export default function PredictiveAnalyticsPage() {
  const [sc, setSc] = useState<any>(null);
  const [cust, setCust] = useState<any>(null);
  const [demandPct, setDemandPct] = useState(10);
  const [sim, setSim] = useState<any>(null);

  useEffect(() => {
    Promise.all([apiFetch("/api/analytics/supply-chain"), apiFetch("/api/analytics/customer")]).then(([s, c]) => {
      setSc(s);
      setCust(c);
    });
  }, []);

  useEffect(() => {
    apiFetch(`/api/analytics/what-if?demand_increase_pct=${demandPct}`).then(setSim);
  }, [demandPct]);

  if (!sc || !cust) return <div className="text-cyan-400 text-sm p-6">Loading ML Model Benchmarks...</div>;

  const clf = sc.model_metrics.delay_classification;
  const reg = sc.model_metrics.transit_regression;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Predictive Analytics & ML Explainability</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Real-time evaluation metrics across XGBoost, Random Forest, Isolation Forest, K-Means, and Time-Series Forecasting
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="XGBoost Delay ROC-AUC" value={clf.roc_auc} subtitle={`Precision ${clf.precision} · Recall ${clf.recall}`} accent="cyan" icon={<Cpu className="w-4 h-4" />} />
        <KpiCard title="Transit Time MAE" value={`${reg.mae_days} days`} subtitle={`RMSE ${reg.rmse_days}d · R² ${reg.r2_score}`} accent="blue" icon={<Cpu className="w-4 h-4" />} />
        <KpiCard title="Demand Forecast MAPE" value={`${sc.model_metrics.demand_forecast_mape_pct}%`} subtitle="Holdout 4-week backtest" accent="violet" icon={<Cpu className="w-4 h-4" />} />
        <KpiCard title="Churn Model ROC-AUC" value={cust.model_metrics.random_forest_roc_auc} subtitle={`LogReg baseline: ${cust.model_metrics.logistic_regression_roc_auc}`} accent="emerald" icon={<Cpu className="w-4 h-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-4">XGBoost Feature Importance (Delay Drivers)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sc.model_metrics.feature_importance} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis dataKey="feature" type="category" stroke="#94a3b8" fontSize={10} width={145} />
                <Tooltip contentStyle={{ backgroundColor: "#0B1224", borderColor: "#334155", fontSize: "12px" }} />
                <Bar dataKey="importance" name="Importance" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Interactive Demand Shock Simulator</span>
            </h2>
            <span className="text-xs font-bold text-cyan-300">+{demandPct}% Demand</span>
          </div>
          <input
            type="range"
            min={0}
            max={40}
            step={5}
            value={demandPct}
            onChange={(e) => setDemandPct(Number(e.target.value))}
            className="w-full accent-cyan-500"
          />
          {sim && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800">
                <div className="text-slate-400">Inventory Shortages</div>
                <div className="text-base font-bold text-white mt-1">
                  {sim.baseline.inventory_shortages} → <span className="text-rose-400">{sim.projected.inventory_shortages} SKUs</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800">
                <div className="text-slate-400">Projected Delay Rate</div>
                <div className="text-base font-bold text-white mt-1">
                  {sim.baseline.delay_rate_pct}% → <span className="text-rose-400">{sim.projected.delay_rate_pct}%</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800">
                <div className="text-slate-400">Financial Exposure</div>
                <div className="text-base font-bold text-white mt-1">
                  {formatCurrency(sim.baseline.financial_exposure_usd)} → <span className="text-amber-300">{formatCurrency(sim.projected.financial_exposure_usd)}</span>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800">
                <div className="text-slate-400">Surge Staffing Needed</div>
                <div className="text-base font-bold text-white mt-1">
                  +{sim.baseline.recommended_surge_ftes} → <span className="text-cyan-300">+{sim.projected.recommended_surge_ftes} FTEs</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
