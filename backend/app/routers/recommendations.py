"""Recommendations, Human-in-the-Loop Approvals, and Outcome Monitoring Router."""

import json
from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.core.security import require_roles
from app.db.database import get_db, log_audit

router = APIRouter(prefix="/api/recommendations", tags=["Recommendations & Approvals"])


class ApprovalDecision(BaseModel):
    decision: str  # approved | rejected | modified
    notes: Optional[str] = None
    modified_action: Optional[str] = None
    realized_financial_impact: Optional[float] = None


@router.get("")
def list_recommendations():
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM recommendations ORDER BY created_at DESC").fetchall()
    items = []
    for r in rows:
        d = dict(r)
        d["evidence"] = json.loads(d.pop("evidence_json", "{}"))
        items.append(d)
    total_est = sum(x["estimated_financial_impact"] for x in items)
    total_realized = sum(x["realized_financial_impact"] for x in items)
    approved_count = sum(1 for x in items if x["approval_status"] in ("approved", "modified"))
    return {
        "summary": {
            "total_recommendations": len(items),
            "approved_count": approved_count,
            "awaiting_approval_count": sum(1 for x in items if x["approval_status"] == "awaiting_approval"),
            "estimated_total_impact_usd": round(total_est, 2),
            "realized_total_impact_usd": round(total_realized, 2),
        },
        "recommendations": items,
    }


@router.post("/{rec_id}/decide")
def decide_recommendation(
    rec_id: str,
    body: ApprovalDecision,
    user: dict = Depends(require_roles("admin", "executive")),
):
    if body.decision not in ("approved", "rejected", "modified"):
        raise HTTPException(status_code=400, detail="Decision must be 'approved', 'rejected', or 'modified'")

    now = datetime.now(timezone.utc).isoformat()
    with get_db() as conn:
        existing = conn.execute("SELECT * FROM recommendations WHERE id = ?", (rec_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Recommendation not found")

        action_text = body.modified_action or existing["recommended_action"]
        realized = (
            body.realized_financial_impact
            if body.realized_financial_impact is not None
            else (round(existing["estimated_financial_impact"] * 0.85, 2) if body.decision in ("approved", "modified") else 0.0)
        )
        outcome_status = "in_progress_tracking" if body.decision in ("approved", "modified") else "closed_rejected"

        conn.execute(
            """
            UPDATE recommendations
            SET approval_status = ?, approved_by = ?, approval_notes = ?,
                recommended_action = ?, realized_financial_impact = ?,
                outcome_status = ?, updated_at = ?
            WHERE id = ?
            """,
            (body.decision, user["sub"], body.notes, action_text, realized, outcome_status, now, rec_id),
        )

    log_audit(
        user["sub"],
        user["role"],
        f"RECOMMENDATION_{body.decision.upper()}",
        f"recommendations/{rec_id}",
        {"notes": body.notes, "realized_financial_impact": realized},
    )
    return {"status": "updated", "id": rec_id, "approval_status": body.decision, "realized_financial_impact": realized}
