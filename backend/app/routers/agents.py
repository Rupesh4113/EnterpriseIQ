"""AI Agent Control Center & Multi-Agent Orchestration Router."""

from fastapi import APIRouter, Depends, HTTPException

from app.agents.orchestrator import WORKFLOW_STEPS, orchestrator
from app.core.security import require_roles
from app.db.database import get_db, log_audit

router = APIRouter(prefix="/api/agents", tags=["AI Agents & Orchestration"])


@router.get("")
def get_agents_overview():
    return {
        "agents": orchestrator.get_statuses(),
        "workflow_steps": WORKFLOW_STEPS,
        "collaboration_trace": orchestrator.collaboration_trace,
        "last_workflow_run_at": orchestrator.last_workflow_run_at,
    }


@router.post("/run-workflow")
def run_championship_workflow(user: dict = Depends(require_roles("admin", "executive", "analyst"))):
    """Execute the 9-step autonomous multi-agent workflow (Steps 1-7 + approval queueing)."""
    exec_res = orchestrator.run_full_workflow(persist_recommendations=True)
    log_audit(user["sub"], user["role"], "RUN_WORKFLOW", "agents/orchestrator", {"enterprise_health": exec_res.health_score})
    return {
        "status": "completed",
        "executive_summary": exec_res.summary,
        "enterprise_health_score": exec_res.health_score,
        "agents": orchestrator.get_statuses(),
        "collaboration_trace": orchestrator.collaboration_trace,
    }


@router.post("/{agent_id}/run")
def run_single_agent(agent_id: str, user: dict = Depends(require_roles("admin", "executive", "analyst"))):
    try:
        res = orchestrator.run_single_agent(agent_id)
    except KeyError:
        raise HTTPException(status_code=404, detail=f"Agent '{agent_id}' not found")
    log_audit(user["sub"], user["role"], "RUN_AGENT", f"agents/{agent_id}", {"health_score": res.health_score})
    return {
        "agent_id": res.agent_id,
        "agent_name": res.agent_name,
        "status": res.status,
        "health_score": res.health_score,
        "summary": res.summary,
        "kpis": res.kpis,
        "findings": res.findings,
    }


@router.get("/runs/history")
def get_agent_run_history(limit: int = 25):
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM agent_runs ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
    return [dict(r) for r in rows]
