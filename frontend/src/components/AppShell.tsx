"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bot,
  CheckSquare,
  Cpu,
  DollarSign,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Play,
  Settings,
  Truck,
  UploadCloud,
  Users,
  UserCheck,
  X,
} from "lucide-react";
import { AiChatWidget } from "@/components/AiChatWidget";
import { clearSession, getUser, UserSession } from "@/lib/api";

const NAV_ITEMS = [
  { href: "/", label: "Executive Command", icon: LayoutDashboard },
  { href: "/supply-chain", label: "Supply Chain", icon: Truck },
  { href: "/finance", label: "Finance Intelligence", icon: DollarSign },
  { href: "/hr", label: "HR Intelligence", icon: Users },
  { href: "/customer", label: "Customer Intelligence", icon: UserCheck },
  { href: "/agents", label: "AI Agent Control", icon: Bot },
  { href: "/predictive", label: "Predictive Analytics", icon: BarChart3 },
  { href: "/recommendations", label: "Approvals & Actions", icon: CheckSquare },
  { href: "/reports", label: "Reports & Export", icon: FileText },
  { href: "/upload", label: "Data Upload", icon: UploadCloud },
  { href: "/settings", label: "Settings & RBAC", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<UserSession | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setUser(getUser());
  }, [pathname]);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex bg-[#060B19] text-slate-100">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0B1224] border-r border-slate-800/80 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 via-cyan-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Cpu className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">EnterpriseIQ</div>
              <div className="text-[10px] text-cyan-400 font-medium">Dubai AI Championship</div>
            </div>
          </Link>
          <button onClick={() => setMobileOpen(false)} className="lg:hidden text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition ${
                  active
                    ? "bg-gradient-to-r from-blue-600/25 to-cyan-600/15 text-cyan-300 border border-cyan-500/30"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800/80 space-y-2">
          <div className="px-3 py-2 rounded-lg bg-[#111B33] border border-slate-800 text-[11px]">
            <div className="flex items-center gap-1.5 text-cyan-400 font-semibold">
              <Activity className="w-3.5 h-3.5" />
              <span>Demo Mode: Synthetic Data</span>
            </div>
            <div className="text-slate-400 mt-0.5">Seed 42 · 9,500+ enterprise records</div>
          </div>

          {user ? (
            <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-800">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">{user.full_name}</div>
                <div className="text-[10px] text-violet-300 uppercase">{user.role}</div>
              </div>
              <button
                onClick={() => {
                  clearSession();
                  setUser(null);
                  router.push("/login");
                }}
                title="Sign out"
                className="text-slate-400 hover:text-rose-400 p-1"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="block w-full text-center py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
            >
              Sign In / Register
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-slate-800/80 bg-[#0B1224]/80 backdrop-blur px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden text-slate-300">
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs text-slate-400 hidden sm:block">
              Autonomous Multi-Agent Business Intelligence Platform
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/agents"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 hover:opacity-90 text-xs font-semibold text-white shadow"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Championship Scenario</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>

      <AiChatWidget />
    </div>
  );
}
