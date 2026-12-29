import { NextResponse } from "next/server";
import { engine } from "@/lib/enterpriseEngine";

export async function GET() {
  const a = engine.computeAllAnalytics();
  const lines = [
    "# EnterpriseIQ Executive Decision & Championship Scenario Report",
    `**Generated:** ${new Date().toISOString()}`,
    `**Enterprise Health Score:** ${a.executive.enterprise_health_score}/100`,
    "",
    "## Executive Summary",
    a.executive.summary,
    "",
    "## Key Performance Indicators",
    `- **Supply Chain On-Time Rate:** ${a.supply_chain.kpis.on_time_delivery_pct}%`,
    `- **High-Risk Shipments:** ${a.supply_chain.kpis.high_risk_shipments}`,
    `- **Finance Anomalies Detected:** ${a.finance.kpis.anomalies_detected} ($${a.finance.kpis.potential_cost_savings_usd.toLocaleString()} potential savings)`,
    `- **Customer Churn Risk Accounts:** ${a.customer.kpis.high_churn_risk_count} (ROC-AUC ${a.customer.kpis.churn_model_roc_auc})`,
    `- **HR Average Utilization:** ${a.hr.kpis.avg_utilization_pct}%`,
    "",
    "## Prioritized Recommendations",
    ...engine.recommendations.map(
      (r) =>
        `### ${r.id}: ${r.title} [${r.approval_status}]\n- **Agent:** ${r.source_agent} | **Priority:** ${r.priority} | **Est. Impact:** $${r.estimated_financial_impact.toLocaleString()}\n- **Action:** ${r.recommended_action}\n`
    ),
  ];
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown",
      "Content-Disposition": "attachment; filename=enterpriseiq_executive_report.md",
    },
  });
}
