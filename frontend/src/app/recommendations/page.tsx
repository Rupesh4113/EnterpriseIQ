"use client";

import React, { useEffect, useState } from "react";
import { Check, CheckSquare, DollarSign, ShieldCheck, X } from "lucide-react";
import { KpiCard } from "@/components/KpiCard";
import { StatusBadge } from "@/components/StatusBadge";
import { apiFetch, formatCurrency } from "@/lib/api";

export default function RecommendationsPage() {
  const [data, setData] = useState<any>(null);
  const [feedback, setFeedback] = useState("");

  async function load() {
    const res = await apiFetch("/api/recommendations");
    setData(res);
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(id: string, decision: "approved" | "rejected") {
    setFeedback("");
    try {
      await apiFetch(`/api/recommendations/${id}/decide`, {
        method: "POST",
        body: JSON.stringify({
          decision,
          notes: `${decision.toUpperCase()} via Executive Command UI`,
        }),
      });
      setFeedback(`Recommendation ${id} marked as ${decision}.`);
      await load();
    } catch (e: any) {
      setFeedback(`Action blocked: ${e.message}. Sign in as Executive or Admin to approve.`);
    }
  }

  if (!data) return <div className="text-cyan-400 text-sm p-6">Loading Recommendations...</div>;
  const s = data.summary;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Recommendations & Human Approvals</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Human-in-the-loop governance: consequential business actions require authorized manager approval
        </p>
      </div>

      {feedback && (
        <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/30 px-4 py-2.5 text-xs text-cyan-200">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Recommendations" value={s.total_recommendations} subtitle={`${s.awaiting_approval_count} awaiting approval`} accent="blue" icon={<CheckSquare className="w-4 h-4" />} />
        <KpiCard title="Approved Actions" value={s.approved_count} subtitle="Active Outcome Monitoring" accent="emerald" icon={<ShieldCheck className="w-4 h-4" />} />
        <KpiCard title="Estimated Impact" value={formatCurrency(s.estimated_total_impact_usd)} subtitle="Projected Business Value" accent="cyan" icon={<DollarSign className="w-4 h-4" />} />
        <KpiCard title="Realized / Tracked Impact" value={formatCurrency(s.realized_total_impact_usd)} subtitle="Validated Approved Value" accent="violet" icon={<DollarSign className="w-4 h-4" />} />
      </div>

      <div className="space-y-4">
        {data.recommendations.map((r: any) => (
          <div key={r.id} className="rounded-xl border border-slate-800 bg-[#0B1224] p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-cyan-400">{r.id}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">{r.source_agent}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">{r.priority}</span>
                </div>
                <h3 className="text-base font-semibold text-white mt-1">{r.title}</h3>
              </div>
              <StatusBadge status={r.approval_status} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800">
                <div className="text-slate-400 font-semibold mb-1">Business Issue & Root Cause</div>
                <p className="text-slate-200">{r.business_issue}</p>
                <p className="text-slate-400 mt-1">Root cause: {r.root_cause}</p>
              </div>
              <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800">
                <div className="text-slate-400 font-semibold mb-1">Recommended Action & Expected Outcome</div>
                <p className="text-cyan-200">{r.recommended_action}</p>
                <p className="text-emerald-300 mt-1">Outcome: {r.expected_outcome}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
              <div className="flex flex-wrap gap-4 text-slate-300">
                <span>Est. Impact: <strong className="text-white">{formatCurrency(r.estimated_financial_impact)}</strong></span>
                <span>Realized: <strong className="text-emerald-300">{formatCurrency(r.realized_financial_impact)}</strong></span>
                <span>Owner: <strong className="text-slate-200">{r.responsible_department}</strong></span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => decide(r.id, "approved")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve</span>
                </button>
                <button
                  onClick={() => decide(r.id, "rejected")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white font-semibold"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
