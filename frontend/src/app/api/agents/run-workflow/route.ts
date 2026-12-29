import { NextRequest, NextResponse } from "next/server";
import { engine, extractAuthUser } from "@/lib/enterpriseEngine";

export async function POST(req: NextRequest) {
  const user = extractAuthUser(req.headers.get("authorization"));
  const exec = engine.runFullWorkflow(false);
  engine.logAudit(user?.sub || "demo-executive@enterpriseiq.ai", user?.role || "executive", "RUN_WORKFLOW", "agents/orchestrator", {
    enterprise_health: exec.enterprise_health_score,
  });
  return NextResponse.json({
    status: "completed",
    executive_summary: exec.summary,
    enterprise_health_score: exec.enterprise_health_score,
    collaboration_trace: engine.collaborationTrace,
  });
}
