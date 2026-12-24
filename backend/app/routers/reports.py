"""Reports, Executive Decision Report Export, and Governance Audit Logs Router."""

import csv
import io
import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from fastapi.responses import PlainTextResponse

from app.agents.orchestrator import orchestrator
from app.core.security import require_roles
from app.db.database import get_db

router = APIRouter(prefix="/api/reports", tags=["Reports & Audit"])


@router.get("/executive-report")
def get_executive_report():
    """Structured Executive Decision Report consolidating all 5 agents."""
    ex = orchestrator.results["executive"]
    sc = orchestrator.results["supply_chain"]
    fin = orchestrator.results["finance"]
    hr = orchestrator.results["hr"]
    cust = orchestrator.results["customer"]

    with get_db() as conn:
        recs = [dict(r) for r in conn.execute("SELECT * FROM recommendations ORDER BY created_at DESC").fetchall()]

    return {
        "report_title": "EnterpriseIQ Executive Decision & Championship Scenario Report",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "data_classification": "Demonstration Synthetic Enterprise Data (Seed 42)",
        "enterprise_health_score": ex.health_score,
        "executive_summary": ex.summary,
        "cross_agent_cascades": ex.raw_analytics.get("cascades", []),
        "kpi_framework": {
            "supply_chain": sc.kpis,
            "finance": fin.kpis,
            "hr": hr.kpis,
            "customer": cust.kpis,
        },
        "ml_model_validation": {
            "supply_chain_models": sc.raw_analytics.get("model_metrics", {}),
            "customer_churn_models": cust.raw_analytics.get("model_metrics", {}),
        },
        "recommendations": recs,
    }


@router.get("/export/csv", response_class=PlainTextResponse)
def export_recommendations_csv():
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM recommendations ORDER BY created_at DESC").fetchall()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Title", "Source Agent", "Priority", "Risk Level", "Estimated Impact USD", "Realized Impact USD", "Approval Status", "Department"])
    for r in rows:
        writer.writerow([
            r["id"], r["title"], r["source_agent"], r["priority"], r["risk_level"],
            r["estimated_financial_impact"], r["realized_financial_impact"], r["approval_status"], r["responsible_department"]
        ])
    return PlainTextResponse(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=enterpriseiq_executive_report.csv"},
    )


@router.get("/export/markdown", response_class=PlainTextResponse)
def export_executive_markdown():
    rep = get_executive_report()
    md = [
        f"# {rep['report_title']}",
        f"**Generated:** {rep['generated_at']}",
        f"**Data Source:** {rep['data_classification']}",
        f"**Enterprise Health Score:** {rep['enterprise_health_score']}/100",
        "",
        "## Executive Summary",
        rep["executive_summary"],
        "",
        "## Key Performance Indicators",
        f"- **Supply Chain On-Time Rate:** {rep['kpi_framework']['supply_chain']['on_time_delivery_pct']}%",
        f"- **High-Risk Shipments:** {rep['kpi_framework']['supply_chain']['high_risk_shipments']}",
        f"- **Finance Anomalies Detected:** {rep['kpi_framework']['finance']['anomalies_detected']} (${rep['kpi_framework']['finance']['potential_cost_savings_usd']:,.2f} potential savings)",
        f"- **Customer Churn Risk Accounts:** {rep['kpi_framework']['customer']['high_churn_risk_count']} (ROC-AUC {rep['kpi_framework']['customer']['churn_model_roc_auc']})",
        f"- **HR Average Utilization:** {rep['kpi_framework']['hr']['avg_utilization_pct']}%",
        "",
        "## Prioritized Recommendations",
    ]
    for r in rep["recommendations"]:
        md.append(f"### {r['id']}: {r['title']} [{r['approval_status']}]")
        md.append(f"- **Agent:** {r['source_agent']} | **Priority:** {r['priority']} | **Est. Impact:** ${r['estimated_financial_impact']:,.2f}")
        md.append(f"- **Action:** {r['recommended_action']}")
        md.append("")

    return PlainTextResponse(
        content="\n".join(md),
        media_type="text/markdown",
        headers={"Content-Disposition": "attachment; filename=enterpriseiq_executive_report.md"},
    )


@router.get("/audit-logs")
def get_audit_logs(limit: int = 50, user: dict = Depends(require_roles("admin", "executive", "viewer"))):
    with get_db() as conn:
        rows = conn.execute("SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
    return [
        {**dict(r), "details": json.loads(r["details_json"])}
        for r in rows
    ]
