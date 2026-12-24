"use client";

import React, { useEffect, useState } from "react";
import { Download, FileText, Shield } from "lucide-react";
import { API_BASE, apiFetch } from "@/lib/api";

export default function ReportsPage() {
  const [report, setReport] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    apiFetch("/api/reports/executive-report").then(setReport);
    apiFetch("/api/reports/audit-logs")
      .then(setAuditLogs)
      .catch(() => setAuditLogs([]));
  }, []);

  if (!report) return <div className="text-cyan-400 text-sm p-6">Generating Executive Decision Report...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Reports & Export Center</h1>
          <p className="text-xs text-slate-400 mt-0.5">{report.data_classification}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <a
            href={`${API_BASE}/api/reports/export/csv`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>
          <a
            href={`${API_BASE}/api/reports/export/markdown`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Executive Report (.md)</span>
          </a>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">{report.report_title}</h2>
          <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
            Enterprise Health: {report.enterprise_health_score}/100
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">{report.executive_summary}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800">
            <div className="text-slate-400">Supply Chain OTD</div>
            <div className="text-lg font-bold text-white">{report.kpi_framework.supply_chain.on_time_delivery_pct}%</div>
          </div>
          <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800">
            <div className="text-slate-400">Finance Savings</div>
            <div className="text-lg font-bold text-emerald-300">${report.kpi_framework.finance.potential_cost_savings_usd.toLocaleString()}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800">
            <div className="text-slate-400">Customer Churn ROC-AUC</div>
            <div className="text-lg font-bold text-cyan-300">{report.kpi_framework.customer.churn_model_roc_auc}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800">
            <div className="text-slate-400">HR Avg Utilization</div>
            <div className="text-lg font-bold text-violet-300">{report.kpi_framework.hr.avg_utilization_pct}%</div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
        <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          <span>Governance & Security Audit Trail</span>
        </h2>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-slate-400">Sign in as Executive, Admin, or Viewer to inspect immutable audit logs.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-3">Timestamp</th>
                  <th className="py-2 pr-3">Actor</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Action</th>
                  <th className="py-2">Resource</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {auditLogs.slice(0, 15).map((log: any) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-3 text-slate-400 font-mono">{log.created_at.slice(0, 19)}</td>
                    <td className="py-2 pr-3 text-white">{log.actor_email}</td>
                    <td className="py-2 pr-3 text-violet-300 uppercase">{log.actor_role}</td>
                    <td className="py-2 pr-3 text-cyan-300 font-semibold">{log.action}</td>
                    <td className="py-2 text-slate-300">{log.resource}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
