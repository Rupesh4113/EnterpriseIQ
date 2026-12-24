"use client";

import React, { useEffect, useState } from "react";
import { Bot, Play, RefreshCw } from "lucide-react";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { StatusBadge } from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";

export default function AgentsControlPage() {
  const [data, setData] = useState<any>(null);
  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState("");

  async function load() {
    const res = await apiFetch("/api/agents");
    setData(res);
  }

  useEffect(() => {
    load();
  }, []);

  async function runWorkflow() {
    setRunning(true);
    setMsg("");
    try {
      const res = await apiFetch("/api/agents/run-workflow", { method: "POST" });
      setMsg(`Workflow completed: ${res.executive_summary}`);
      await load();
    } catch (e: any) {
      setMsg(`Note: ${e.message}. Sign in as Executive/Admin/Analyst to trigger live runs.`);
    } finally {
      setRunning(false);
    }
  }

  async function runSingle(agentId: string) {
    setRunning(true);
    setMsg("");
    try {
      const res = await apiFetch(`/api/agents/${agentId}/run`, { method: "POST" });
      setMsg(`${res.agent_name} completed: ${res.summary}`);
      await load();
    } catch (e: any) {
      setMsg(`Note: ${e.message}`);
    } finally {
      setRunning(false);
    }
  }

  if (!data) return <div className="text-cyan-400 text-sm p-6">Loading AI Agent Control Center...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">AI Agent Control Center</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Five interconnected specialized agents coordinated by the Central Orchestrator
          </p>
        </div>
        <button
          onClick={runWorkflow}
          disabled={running}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 via-cyan-600 to-violet-600 text-xs font-semibold text-white shadow-lg disabled:opacity-50"
        >
          {running ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          <span>Run Full Championship Workflow</span>
        </button>
      </div>

      {msg && (
        <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/30 px-4 py-2.5 text-xs text-cyan-200">
          {msg}
        </div>
      )}

      {/* 5 Agent Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.agents.map((ag: any) => (
          <div key={ag.agent_id} className="rounded-xl border border-slate-800 bg-[#0B1224] p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-semibold text-white">{ag.agent_name}</span>
                </div>
                <StatusBadge status={ag.status} />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{ag.summary}</p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs">
              <span className="text-slate-400">
                Health: <strong className="text-white">{ag.health_score}/100</strong>
              </span>
              <button
                onClick={() => runSingle(ag.agent_id)}
                disabled={running}
                className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] font-medium"
              >
                Execute Agent
              </button>
            </div>
          </div>
        ))}
      </div>

      <ArchitectureDiagram />

      {/* 9-Step Workflow & Trace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-3">9-Step Autonomous Agent Workflow</h2>
          <div className="space-y-2">
            {data.workflow_steps.map((s: any) => (
              <div key={s.step} className="flex items-start gap-3 p-2.5 rounded-lg bg-[#111B33] border border-slate-800/70 text-xs">
                <span className="w-6 h-6 rounded-full bg-blue-600/25 border border-blue-500/40 text-blue-300 flex items-center justify-center font-bold shrink-0">
                  {s.step}
                </span>
                <div>
                  <div className="font-semibold text-white">{s.name}</div>
                  <div className="text-[11px] text-slate-400">{s.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-3">Live Cross-Agent Collaboration Trace</h2>
          <div className="space-y-2.5">
            {data.collaboration_trace.map((t: any, idx: number) => (
              <div key={idx} className="p-3 rounded-lg bg-[#111B33] border border-slate-800 text-xs">
                <div className="flex items-center justify-between text-[11px] text-cyan-400 font-semibold mb-1">
                  <span>{t.step}</span>
                  <span>{t.agent}</span>
                </div>
                <div className="text-slate-200">{t.message}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
