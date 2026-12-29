import { NextResponse } from "next/server";
import { engine } from "@/lib/enterpriseEngine";

export async function GET() {
  const a = engine.computeAllAnalytics();
  return NextResponse.json({
    report_title: "EnterpriseIQ Executive Decision & Championship Scenario Report",
    generated_at: new Date().toISOString(),
    data_classification: "Demonstration Synthetic Enterprise Data (Seed 42)",
    enterprise_health_score: a.executive.enterprise_health_score,
    executive_summary: a.executive.summary,
    cross_agent_cascades: a.executive.cascades,
    kpi_framework: {
      supply_chain: a.supply_chain.kpis,
      finance: a.finance.kpis,
      hr: a.hr.kpis,
      customer: a.customer.kpis,
    },
    recommendations: engine.recommendations,
  });
}
