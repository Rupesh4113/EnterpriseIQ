"""Agent 3: HR Intelligence Agent (Privacy-Conscious & Aggregated)."""

from typing import Any, Dict, List
from app.agents.base import AgentResult, BaseAgent
from app.ml.hr_ml import run_hr_ml


class HRAgent(BaseAgent):
    agent_id = "hr"
    agent_name = "HR Intelligence Agent"
    domain = "workforce"

    def run(self, data_store: Any) -> AgentResult:
        self.status = "processing"
        workforce_df = data_store.get("workforce")
        analytics = run_hr_ml(workforce_df)
        kpis = analytics["kpis"]
        strained_sites = [s for s in analytics["site_capacity"] if s["avg_utilization_pct"] > 88]

        findings: List[Dict[str, Any]] = [
            {
                "severity": "high" if strained_sites else "low",
                "title": f"{len(strained_sites)} Fulfillment Sites Experiencing Capacity Strain",
                "detail": (
                    f"Sites above 88% utilization: {', '.join(s['site'] for s in strained_sites) or 'None'}. "
                    f"Recommended additional surge staffing: {kpis['recommended_staffing_additions']} FTEs."
                ),
            },
            {
                "severity": "medium",
                "title": f"Workforce Skill Coverage at {kpis['skill_coverage_pct']}%",
                "detail": "Aggregated training gap analysis highlights upskilling opportunities in planning and QA roles.",
            },
        ]

        recommendations: List[Dict[str, Any]] = [
            {
                "id": "REC-HR-001",
                "title": "Deploy Cross-Trained Surge Staffing to Strained Warehouses",
                "source_agent": self.agent_name,
                "priority": "High",
                "risk_level": "Medium",
                "business_issue": "Warehouse utilization >92% at Jebel Ali & Riyadh hubs correlates with elevated overtime and fulfillment bottlenecks.",
                "root_cause": "Peak shipment backlog compressing receiving & dispatch windows without proportional shift allocation.",
                "evidence": {
                    "strained_sites": [s["site"] for s in strained_sites],
                    "overloaded_capacity_count": kpis["overloaded_capacity_count"],
                    "recommended_staffing_additions": kpis["recommended_staffing_additions"],
                },
                "recommended_action": f"Authorize {max(8, kpis['recommended_staffing_additions'])} temporary shift-transfer/contractor FTEs and rebalance shift schedules.",
                "estimated_financial_impact": 85000.0,
                "expected_outcome": "Reduce site utilization from >93% to optimal 82-85% band and cut overtime spend.",
                "responsible_department": "Human Resources & Warehouse Ops",
            }
        ]

        self.status = "alert" if strained_sites else "completed"
        result = AgentResult(
            agent_id=self.agent_id,
            agent_name=self.agent_name,
            status=self.status,
            health_score=kpis["workforce_health_score"],
            summary=(
                f"Monitored {kpis['total_headcount']} workforce records (aggregated): {kpis['avg_utilization_pct']}% avg utilization, "
                f"{kpis['recommended_staffing_additions']} surge FTEs recommended."
            ),
            kpis=kpis,
            findings=findings,
            recommendations=recommendations,
            raw_analytics=analytics,
        )
        self.last_result = result
        return result
