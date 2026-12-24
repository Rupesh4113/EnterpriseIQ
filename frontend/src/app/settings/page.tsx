"use client";

import React, { useEffect, useState } from "react";
import { KeyRound, Server, ShieldCheck, Users } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function SettingsPage() {
  const [health, setHealth] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    apiFetch("/api/health").then(setHealth);
    apiFetch("/api/auth/users")
      .then(setUsers)
      .catch(() => setUsers([]));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Settings, Security & Integrations</h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Role-Based Access Control (RBAC), environment configuration, and enterprise governance controls
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-cyan-400" />
            <span>Platform & Integration Status</span>
          </h2>
          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800 flex justify-between">
              <span className="text-slate-400">Backend API Service</span>
              <span className="text-emerald-300 font-semibold">{health?.status || "Checking..."}</span>
            </div>
            <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800 flex justify-between">
              <span className="text-slate-400">Execution Mode</span>
              <span className="text-cyan-300 font-semibold">{health?.demo_mode ? "Demonstration Mode (Synthetic Seed 42)" : "Production"}</span>
            </div>
            <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800 flex justify-between">
              <span className="text-slate-400">AI Reasoning Engine</span>
              <span className="text-violet-300 font-semibold">LLM API + Deterministic Analytical Fallback</span>
            </div>
            <div className="p-3 rounded-lg bg-[#111B33] border border-slate-800 flex justify-between">
              <span className="text-slate-400">Database Target</span>
              <span className="text-slate-200 font-semibold">SQLite (Local Demo) / PostgreSQL + Supabase Schema</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Security & AI Governance Controls</span>
          </h2>
          <ul className="space-y-2 text-xs text-slate-300">
            <li className="p-2.5 rounded-lg bg-[#111B33] border border-slate-800">• PBKDF2-HMAC-SHA256 password hashing & HMAC-SHA256 signed JWTs</li>
            <li className="p-2.5 rounded-lg bg-[#111B33] border border-slate-800">• Strict RBAC enforcement across Executive, Admin, Analyst, and Viewer roles</li>
            <li className="p-2.5 rounded-lg bg-[#111B33] border border-slate-800">• Human-in-the-loop approval required for all consequential recommendations</li>
            <li className="p-2.5 rounded-lg bg-[#111B33] border border-slate-800">• Privacy-conscious HR analytics (aggregated site/role metrics only)</li>
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
        <h2 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <Users className="w-4 h-4 text-cyan-400" />
          <span>Registered Enterprise Users (RBAC)</span>
        </h2>
        {users.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <KeyRound className="w-4 h-4" />
            <span>Sign in as Admin or Executive to view user directory.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2">Department</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u: any) => (
                  <tr key={u.id}>
                    <td className="py-2 pr-3 text-white font-medium">{u.full_name}</td>
                    <td className="py-2 pr-3 text-slate-300">{u.email}</td>
                    <td className="py-2 pr-3 text-violet-300 uppercase font-semibold">{u.role}</td>
                    <td className="py-2 text-slate-300">{u.department}</td>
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
