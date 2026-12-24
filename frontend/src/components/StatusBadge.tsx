"use client";

import React from "react";

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  active: { bg: "bg-blue-500/15 border-blue-500/30", text: "text-blue-300", dot: "bg-blue-400", label: "Active" },
  processing: { bg: "bg-cyan-500/15 border-cyan-500/30", text: "text-cyan-300", dot: "bg-cyan-400 animate-pulse", label: "Processing" },
  alert: { bg: "bg-rose-500/15 border-rose-500/30", text: "text-rose-300", dot: "bg-rose-400 animate-ping", label: "Alert" },
  completed: { bg: "bg-emerald-500/15 border-emerald-500/30", text: "text-emerald-300", dot: "bg-emerald-400", label: "Completed" },
  awaiting_approval: { bg: "bg-violet-500/15 border-violet-500/30", text: "text-violet-300", dot: "bg-violet-400", label: "Awaiting Approval" },
  approved: { bg: "bg-emerald-500/15 border-emerald-500/30", text: "text-emerald-300", dot: "bg-emerald-400", label: "Approved" },
  rejected: { bg: "bg-rose-500/15 border-rose-500/30", text: "text-rose-300", dot: "bg-rose-400", label: "Rejected" },
  modified: { bg: "bg-cyan-500/15 border-cyan-500/30", text: "text-cyan-300", dot: "bg-cyan-400", label: "Modified" },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.active;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
