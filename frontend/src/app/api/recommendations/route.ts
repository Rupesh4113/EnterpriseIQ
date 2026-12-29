import { NextResponse } from "next/server";
import { engine } from "@/lib/enterpriseEngine";

export async function GET() {
  const recs = engine.recommendations;
  return NextResponse.json({
    summary: {
      total_recommendations: recs.length,
      approved_count: recs.filter((r) => r.approval_status === "approved" || r.approval_status === "modified").length,
      awaiting_approval_count: recs.filter((r) => r.approval_status === "awaiting_approval").length,
      estimated_total_impact_usd: recs.reduce((a, b) => a + b.estimated_financial_impact, 0),
      realized_total_impact_usd: recs.reduce((a, b) => a + b.realized_financial_impact, 0),
    },
    recommendations: recs,
  });
}
