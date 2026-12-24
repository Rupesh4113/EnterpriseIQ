"use client";

import React, { useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { apiFetch } from "@/lib/api";

const SAMPLE_QUESTIONS = [
  "Which shipments are likely to be delayed?",
  "Which logistics lanes have the highest risk?",
  "What is causing delivery performance to decline?",
  "Which suppliers require immediate attention?",
  "What is the expected impact of a 10% increase in demand?",
  "What actions can improve on-time delivery?",
];

export function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string; mode?: string }[]>([
    {
      role: "assistant",
      text: "Hello! I am EnterpriseIQ. Ask me any question about live shipments, high-risk lanes, supplier disruptions, financial anomalies, or demand shocks.",
    },
  ]);

  async function sendQuestion(qText: string) {
    const trimmed = qText.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setQuestion("");
    setLoading(true);
    try {
      const res = await apiFetch<{ answer: string; mode: string }>("/api/chat", {
        method: "POST",
        body: JSON.stringify({ question: trimmed }),
      });
      setMessages((prev) => [...prev, { role: "assistant", text: res.answer, mode: res.mode }]);
    } catch (e: any) {
      setMessages((prev) => [...prev, { role: "assistant", text: `Error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-cyan-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-blue-900/40 hover:opacity-95 transition"
      >
        <Sparkles className="w-4 h-4" />
        <span>Ask EnterpriseIQ AI</span>
      </button>

      {open && (
        <div className="fixed bottom-20 right-5 z-50 w-[390px] max-w-[92vw] rounded-2xl border border-slate-700/70 bg-[#0B1224] shadow-2xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-[#111B33] border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-cyan-400" />
              <div>
                <div className="text-sm font-semibold text-white">EnterpriseIQ AI Copilot</div>
                <div className="text-[11px] text-cyan-400">Grounded in Live ML & Dataset State</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 space-y-2.5 max-h-80 overflow-y-auto text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-2.5 rounded-xl leading-relaxed ${
                  m.role === "user"
                    ? "bg-blue-600/25 border border-blue-500/30 text-white ml-6"
                    : "bg-[#111B33] border border-slate-800 text-slate-200 mr-4"
                }`}
              >
                {m.text}
                {m.mode && (
                  <div className="mt-1 text-[10px] text-slate-400">Source: {m.mode}</div>
                )}
              </div>
            ))}
            {loading && <div className="text-cyan-400 text-xs px-2">Analyzing live enterprise datasets...</div>}
          </div>

          <div className="px-3 pb-2 flex flex-wrap gap-1.5">
            {SAMPLE_QUESTIONS.slice(0, 3).map((sq) => (
              <button
                key={sq}
                onClick={() => sendQuestion(sq)}
                className="text-[10px] px-2 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700 text-cyan-300 border border-slate-700/60 transition text-left"
              >
                {sq}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(question);
            }}
            className="flex items-center gap-2 p-3 border-t border-slate-800 bg-[#060B19]"
          >
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about delays, lanes, suppliers..."
              className="flex-1 bg-[#111B33] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="p-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
