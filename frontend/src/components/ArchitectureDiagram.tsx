"use client";

import React from "react";
import { ArrowDown } from "lucide-react";

const LAYERS = [
  { title: "Enterprise Data Sources", sub: "ERP, WMS, TMS, CRM, Finance CSV/Excel & APIs", color: "border-slate-600 bg-slate-900/60" },
  { title: "Data Ingestion & Validation Layer", sub: "Schema validation, duplicate removal, missing value imputation, quality scoring", color: "border-blue-500/40 bg-blue-950/30" },
  { title: "Central Agent Orchestrator", sub: "9-Step Autonomous Workflow & Cross-Agent Event Bus", color: "border-cyan-500/40 bg-cyan-950/30" },
];

const AGENTS = [
  { name: "Supply Chain Agent", sub: "XGBoost, RF, Isolation Forest, K-Means" },
  { name: "Finance Agent", sub: "Anomaly Detection, Cash Flow Forecast" },
  { name: "HR Agent", sub: "Capacity Strain, Skill Gaps (Aggregated)" },
  { name: "Customer Agent", sub: "Churn ROC-AUC, K-Means, Sentiment" },
  { name: "Executive Agent", sub: "Cross-Agent Cascade & Recovery Synthesis" },
];

export function ArchitectureDiagram() {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
      <div className="text-sm font-semibold text-white mb-4">EnterpriseIQ Multi-Agent System Architecture</div>
      <div className="flex flex-col items-center gap-2">
        {LAYERS.map((l) => (
          <React.Fragment key={l.title}>
            <div className={`w-full max-w-2xl rounded-lg border ${l.color} px-4 py-2.5 text-center`}>
              <div className="text-xs font-semibold text-white">{l.title}</div>
              <div className="text-[11px] text-slate-400">{l.sub}</div>
            </div>
            <ArrowDown className="w-4 h-4 text-cyan-400" />
          </React.Fragment>
        ))}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 w-full">
          {AGENTS.map((a) => (
            <div key={a.name} className="rounded-lg border border-violet-500/35 bg-violet-950/25 p-3 text-center">
              <div className="text-xs font-semibold text-violet-200">{a.name}</div>
              <div className="text-[10px] text-slate-400 mt-1">{a.sub}</div>
            </div>
          ))}
        </div>

        <ArrowDown className="w-4 h-4 text-cyan-400" />
        <div className="w-full max-w-2xl rounded-lg border border-emerald-500/35 bg-emerald-950/25 px-4 py-2.5 text-center">
          <div className="text-xs font-semibold text-emerald-200">
            Business Recommendation Engine → Human Approval Gate → Outcome Monitoring
          </div>
          <div className="text-[11px] text-slate-400">
            RBAC-protected Executive Approvals, Audit Logs, and Projected vs Realized Impact Tracking
          </div>
        </div>
      </div>
    </div>
  );
}
