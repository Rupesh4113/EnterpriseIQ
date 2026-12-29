import { NextRequest, NextResponse } from "next/server";
import { engine, extractAuthUser } from "@/lib/enterpriseEngine";

export async function POST(req: NextRequest, context: { params: Promise<{ rec_id: string }> }) {
  const { rec_id } = await context.params;
  const user = extractAuthUser(req.headers.get("authorization"));
  if (user && !["admin", "executive"].includes(user.role)) {
    return NextResponse.json({ detail: "Insufficient permissions. Required role: admin, executive" }, { status: 403 });
  }

  const body = await req.json();
  const decision = body.decision;
  if (!["approved", "rejected", "modified"].includes(decision)) {
    return NextResponse.json({ detail: "Decision must be approved, rejected, or modified" }, { status: 400 });
  }

  const rec = engine.recommendations.find((r) => r.id === rec_id);
  if (!rec) {
    return NextResponse.json({ detail: "Recommendation not found" }, { status: 404 });
  }

  const actorEmail = user?.sub || "executive@enterpriseiq.ai";
  rec.approval_status = decision;
  rec.approved_by = actorEmail;
  rec.approval_notes = body.notes || "";
  if (body.modified_action) rec.recommended_action = body.modified_action;
  rec.realized_financial_impact =
    decision === "approved" || decision === "modified" ? Math.round(rec.estimated_financial_impact * 0.85) : 0;
  rec.outcome_status = decision === "rejected" ? "closed_rejected" : "in_progress_tracking";
  rec.updated_at = new Date().toISOString();

  engine.logAudit(
    actorEmail,
    user?.role || "executive",
    `RECOMMENDATION_${decision.toUpperCase()}`,
    `recommendations/${rec_id}`,
    { realized_financial_impact: rec.realized_financial_impact }
  );

  return NextResponse.json({
    status: "updated",
    id: rec_id,
    approval_status: rec.approval_status,
    realized_financial_impact: rec.realized_financial_impact,
  });
}
