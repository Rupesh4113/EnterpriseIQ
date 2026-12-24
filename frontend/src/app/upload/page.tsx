"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle, Database, RefreshCw, UploadCloud } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function UploadPage() {
  const [datasets, setDatasets] = useState<any[]>([]);
  const [selectedDomain, setSelectedDomain] = useState("shipments");
  const [preview, setPreview] = useState<any>(null);
  const [file, setFile] = useState<File | null>(null);
  const [statusMsg, setStatusMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadDatasets() {
    const res = await apiFetch("/api/datasets");
    setDatasets(res.datasets || []);
  }

  async function loadPreview(domain: string) {
    const res = await apiFetch(`/api/datasets/${domain}/preview?limit=10`);
    setPreview(res);
  }

  useEffect(() => {
    loadDatasets();
    loadPreview(selectedDomain);
  }, [selectedDomain]);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setStatusMsg("");
    try {
      const form = new FormData();
      form.append("domain", selectedDomain);
      form.append("file", file);
      const res = await apiFetch("/api/datasets/upload", { method: "POST", body: form });
      setStatusMsg(
        `Ingested ${res.quality_report.filename}: ${res.quality_report.cleaned_row_count} clean rows (Quality Score ${res.quality_report.quality_score}%). All 5 AI agents re-executed.`
      );
      await loadDatasets();
      await loadPreview(selectedDomain);
    } catch (err: any) {
      setStatusMsg(`Upload error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function resetDemo() {
    setLoading(true);
    try {
      await apiFetch("/api/datasets/reset-demo", { method: "POST" });
      setStatusMsg("Restored reproducible synthetic demonstration datasets (Seed 42).");
      await loadDatasets();
      await loadPreview(selectedDomain);
    } catch (err: any) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Data Upload & Quality Center</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Upload CSV or Excel datasets, validate schemas, detect duplicates & missing values, and trigger AI agents
          </p>
        </div>
        <button
          onClick={resetDemo}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 border border-slate-700"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Synthetic Demo Data</span>
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/30 px-4 py-2.5 text-xs text-cyan-200">
          {statusMsg}
        </div>
      )}

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="rounded-xl border border-dashed border-cyan-500/40 bg-[#0B1224] p-5 flex flex-col md:flex-row items-center gap-4">
        <div className="flex items-center gap-3 flex-1">
          <UploadCloud className="w-8 h-8 text-cyan-400 shrink-0" />
          <div>
            <div className="text-sm font-semibold text-white">Upload Enterprise Dataset (.csv, .xlsx)</div>
            <div className="text-xs text-slate-400">Schema validation, duplicate removal, and ML re-scoring run automatically</div>
          </div>
        </div>
        <select
          value={selectedDomain}
          onChange={(e) => setSelectedDomain(e.target.value)}
          className="bg-[#111B33] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
        >
          <option value="shipments">Shipments (Supply Chain)</option>
          <option value="inventory">Inventory</option>
          <option value="suppliers">Suppliers</option>
          <option value="customers">Customers</option>
          <option value="finance">Finance Transactions</option>
          <option value="workforce">Workforce (HR)</option>
        </select>
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="text-xs text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-800 file:text-cyan-300"
        />
        <button
          type="submit"
          disabled={!file || loading}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white disabled:opacity-50"
        >
          Upload & Validate
        </button>
      </form>

      {/* Quality Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {datasets.map((d) => (
          <div
            key={d.domain}
            onClick={() => setSelectedDomain(d.domain)}
            className={`cursor-pointer rounded-xl border p-4 transition ${
              selectedDomain === d.domain
                ? "border-cyan-500/60 bg-[#111B33]"
                : "border-slate-800 bg-[#0B1224] hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" />
                <span className="text-sm font-semibold text-white capitalize">{d.domain}</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300 font-semibold">
                <CheckCircle className="w-3.5 h-3.5" />
                {d.quality_score}% Quality
              </span>
            </div>
            <div className="text-xs text-slate-300 space-y-1">
              <div>Rows: <strong>{d.cleaned_row_count.toLocaleString()}</strong> · Columns: <strong>{d.column_count}</strong></div>
              <div className="text-[11px] text-slate-400">
                Missing imputed: {d.total_missing_values} · Duplicates removed: {d.duplicate_rows_detected}
              </div>
              <div className="text-[10px] text-violet-300">{d.is_synthetic ? "Synthetic Demonstration Data" : `Uploaded: ${d.filename}`}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Table */}
      {preview && (
        <div className="rounded-xl border border-slate-800 bg-[#0B1224] p-5">
          <h2 className="text-sm font-semibold text-white mb-3 capitalize">{preview.domain} Dataset Preview (Top 10 Rows)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  {preview.metadata.columns.slice(0, 8).map((col: string) => (
                    <th key={col} className="py-2 pr-3 whitespace-nowrap">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {preview.rows.map((row: any, idx: number) => (
                  <tr key={idx}>
                    {preview.metadata.columns.slice(0, 8).map((col: string) => (
                      <td key={col} className="py-2 pr-3 text-slate-300 whitespace-nowrap">{String(row[col])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
