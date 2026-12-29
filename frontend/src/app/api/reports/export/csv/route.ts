import { NextResponse } from "next/server";
import { engine } from "@/lib/enterpriseEngine";

export async function GET() {
  const header = "ID,Title,Source Agent,Priority,Risk Level,Estimated Impact USD,Realized Impact USD,Approval Status,Department";
  const rows = engine.recommendations.map((r) =>
    [
      r.id,
      `"${r.title.replace(/"/g, '""')}"`,
      `"${r.source_agent}"`,
      r.priority,
      r.risk_level,
      r.estimated_financial_impact,
      r.realized_financial_impact,
      r.approval_status,
      `"${r.responsible_department}"`,
    ].join(",")
  );
  return new NextResponse([header, ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=enterpriseiq_executive_report.csv",
    },
  });
}
