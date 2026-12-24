"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Cpu, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { apiFetch, saveSession } from "@/lib/api";

const DEMO_ACCOUNTS = [
  { label: "Executive (COO)", email: "executive@enterpriseiq.ai", role: "executive" },
  { label: "Platform Admin", email: "admin@enterpriseiq.ai", role: "admin" },
  { label: "Supply Chain Analyst", email: "analyst@enterpriseiq.ai", role: "analyst" },
  { label: "Compliance Viewer", email: "viewer@enterpriseiq.ai", role: "viewer" },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("executive@enterpriseiq.ai");
  const [password, setPassword] = useState("DemoPass123!");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("analyst");
  const [department, setDepartment] = useState("Supply Chain");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { email, full_name: fullName, password, role, department };
      const res = await apiFetch<{ access_token: string; user: any }>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      saveSession(res.access_token, res.user);
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  async function quickDemoLogin(demoEmail: string) {
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch<{ access_token: string; user: any }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: demoEmail, password: "DemoPass123!" }),
      });
      saveSession(res.access_token, res.user);
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Demo login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060B19] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0B1224] p-7 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-cyan-500 to-violet-600 flex items-center justify-center">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">EnterpriseIQ</h1>
            <p className="text-xs text-cyan-400">Autonomous Business Intelligence Platform</p>
          </div>
        </div>

        <div className="flex rounded-lg bg-[#060B19] p-1 mb-5 border border-slate-800">
          <button
            onClick={() => setMode("login")}
            className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition ${
              mode === "login" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setMode("register")}
            className={`flex-1 py-1.5 rounded-md text-xs font-semibold transition ${
              mode === "register" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "register" && (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Amira Al-Mansoori"
                  className="w-full bg-[#111B33] border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-400 mb-1">Enterprise Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#111B33] border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#111B33] border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {mode === "register" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">RBAC Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-[#111B33] border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white"
                >
                  <option value="analyst">Analyst</option>
                  <option value="executive">Executive</option>
                  <option value="admin">Admin</option>
                  <option value="viewer">Viewer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Department</label>
                <input
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-[#111B33] border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:opacity-95 text-xs font-semibold text-white shadow-lg disabled:opacity-50"
          >
            {loading ? "Authenticating..." : mode === "login" ? "Sign In to Command Center" : "Create Enterprise Account"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 mb-2.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Quick Championship Demo Login (RBAC Roles)</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                onClick={() => quickDemoLogin(acc.email)}
                className="text-left px-3 py-2 rounded-lg bg-[#111B33] hover:bg-slate-800 border border-slate-800 text-[11px] transition"
              >
                <div className="font-semibold text-cyan-300">{acc.label}</div>
                <div className="text-[10px] text-slate-400 truncate">{acc.email}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
