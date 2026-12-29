import { NextRequest, NextResponse } from "next/server";
import { engine, extractAuthUser } from "@/lib/enterpriseEngine";

export async function POST(req: NextRequest, context: { params: Promise<{ agent_id: string }> }) {
  const { agent_id } = await context.params;
  const user = extractAuthUser(req.headers.get("authorization"));
  const a = engine.computeAllAnalytics();
  const map: Record<string, any> = {
    supply_chain: { agent_name: "Supply Chain Intelligence Agent", health_score: a.supply_chain.kpis.supply_chain_health_score, summary: a.supply_chain.summary },
    finance: { agent_name: "Finance Intelligence Agent", health_score: a.finance.kpis.financial_health_score, summary: a.finance.summary },
    hr: { agent_name: "HR Intelligence Agent", health_score: a.hr.kpis.workforce_health_score, summary: a.hr.summary },
    customer: { agent_name: "Customer Intelligence Agent", health_score: a.customer.kpis.customer_health_score, summary: a.customer.summary },
    executive: { agent_name: "Executive Decision Intelligence Agent", health_score: a.executive.enterprise_health_score, summary: a.executive.summary },
  };
  const info = map[agent_id];
  if (!info) {
    return NextResponse.json({ detail: `Agent '${agent_id}' not found` }, { status: 404 });
  }
  engine.logAudit(user?.sub || "demo-analyst@enterpriseiq.ai", user?.role || "analyst", "RUN_AGENT", `agents/${agent_id}`, {
    health_score: info.health_score,
  });
  return NextResponse.json({ agent_id, status: "completed", ...info });
}
