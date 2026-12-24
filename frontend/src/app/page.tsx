"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Bot, CheckCircle2, DollarSign, ShieldAlert, Truck, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { KpiCard } from "@/components/KpiCard";
import { StatusBadge } from "@/components/StatusBadge";
import { apiFetch, formatCurrency } from "@/lib/api";

export default function ExecutiveCommandPage() {
  const [execData, setExecData] = useState<any>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([apiFetch("/api/analytics/executive"), apiFetch("/api/agents")])
      .then(([ex, ag]) => {
        setExecData(ex);
        setAgents(ag.agents || []);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return <div className="p-6 rounded-xl border border-rose-500/30 bg-rose-950/20 text-rose-300 text-sm">Failed to load Command Center: {error}</div>;
  }
  if (!execData) {
    return <div className="p-8 text-sm text-cyan-400">Loading Executive Command Center...</div>;
  }

  const sc = execData.domain_snapshots.supply_chain;
  const fin = execData.domain_snapshots.finance;
  const cust = execData.domain_snapshots.customer;
  const hr = execData.domain_snapshots.hr;

  const healthChartData = [
    { agent: "Supply Chain", score: execData.agent_health_scores.supply_chain },
    { agent: "Finance", score: execData.agent_health_scores.finance },
    { agent: "HR", score: execData.agent_health_scores.hr },
    { agent: "Customer", score: execData.agent_health_scores.customer },
    { agent: "Executive", score: execData.agent_health_scores.executive },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Executive Command Center</h1>
          <p className="text-xs text-slate-400 mt-0.5">{execData.summary}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/recommendations"
            className="px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Review Approvals</span>
          </Link>
          <Link
            href="/supply-chain"
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center gap-1.5"
          >
            <span>Supply Chain MVP</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Enterprise Health Score"
          value={`${execData.enterprise_health_score}/100`}
          subtitle={`${execData.kpis.cross_agent_cascades_detected} cross-agent risk cascade active`}
          accent="cyan"
          icon={<Bot className="w-4 h-4" />}
        />
        <KpiCard
          title="On-Time Delivery"
          value={`${sc.on_time_delivery_pct}%`}
          subtitle={`${sc.high_risk_shipments} high-risk shipments (${sc.total_shipments} total)`}
          accent="blue"
          icon={<Truck className="w-4 h-4" />}
        />
        <KpiCard
          title="Logistics Financial Exposure"
          value={formatCurrency(sc.estimated_financial_exposure_usd)}
          subtitle={`${fin.anomalies_detected} finance anomalies (${formatCurrency(fin.potential_cost_savings_usd)} savings)`}
          accent="rose"
          icon={<DollarSign className="w-4 h-4" />}
        />
        <KpiCard
          title="At-Risk Customer CLV"
          value={formatCurrency(cust.at_risk_clv_usd)}
          subtitle={`${cust.high_churn_risk_count} high-churn accounts · HR util ${hr.avg_utilization_pct}%`}
          accent="violet"
          icon={<Users className="w-4 h-4" />}
        />
      </div>

      {/* Agent Health & Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-4">Multi-Agent Domain Health Scores</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={healthChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="agent" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: "#0B1224", borderColor: "#334155", color: "#fff", fontSize: "12px" }} />
                <Bar dataKey="score" fill="#06B6D4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Live Agent Status</h2>
            <Link href="/agents" className="text-xs text-cyan-400 hover:underline">Control Center →</Link>
          </div>
          {agents.map((ag) => (
            <div key={ag.agent_id} className="p-3 rounded-lg bg-[#111B33] border border-slate-800/80 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">{ag.agent_name}</div>
                <div className="text-[11px] text-slate-400">Health: {ag.health_score}/100</div>
              </div>
              <StatusBadge status={ag.status} />
            </div>
          ))}
        </div>
      </div>

      {/* Cross-Agent Cascade Analysis */}
      <div className="rounded-xl border border-rose-500/30 bg-[#0B1224] p-5">
        <div className="flex items-center gap-2 mb-3">
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          <h2 className="text-sm font-semibold text-white">Cross-Agent Causal Cascade Detected (Executive Synthesis)</h2>
        </div>
        {execData.cascades.map((c: any) => (
          <div key={c.cascade_id} className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-rose-300">{c.title}</span>
              <span className="text-xs font-bold text-white bg-rose-500/20 border border-rose-500/30 px-2.5 py-0.5 rounded-full">
                Combined Enterprise Impact: {formatCurrency(c.total_enterprise_impact_usd)}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-2">
              {c.chain.map((step: string, idx: number) => (
                <div key={idx} className="p-3 rounded-lg bg-[#111B33] border border-slate-800 text-xs text-slate-200 flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
