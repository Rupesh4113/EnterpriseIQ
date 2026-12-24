"""Agent 4: Customer Intelligence Agent."""

from typing import Any, Dict, List
from app.agents.base import AgentResult, BaseAgent
from app.ml.customer_ml import run_customer_ml


class CustomerAgent(BaseAgent):
    agent_id = "customer"
    agent_name = "Customer Intelligence Agent"
    domain = "customers"

    def run(self, data_store: Any) -> AgentResult:
        self.status = "processing"
        customers_df = data_store.get("customers")
        analytics = run_customer_ml(customers_df)
        kpis = analytics["kpis"]
        top_complaint = analytics["complaint_topics"][0] if analytics["complaint_topics"] else {"topic": "Late Delivery", "count": 0}

        findings: List[Dict[str, Any]] = [
            {
                "severity": "high" if kpis["high_churn_risk_count"] > 150 else "medium",
                "title": f"{kpis['high_churn_risk_count']} Customers at High Churn Risk (${kpis['at_risk_clv_usd']:,.0f} CLV)",
                "detail": (
                    f"Random Forest churn model (ROC-AUC {kpis['churn_model_roc_auc']}) identified "
                    f"${kpis['at_risk_clv_usd']:,.0f} in at-risk CLV. Top complaint driver: {top_complaint['topic']}."
                ),
            }
        ]

        recommendations: List[Dict[str, Any]] = [
            {
                "id": "REC-CUS-001",
                "title": "Launch Proactive Retention Outreach for Delay-Impacted VIP Accounts",
                "source_agent": self.agent_name,
                "priority": "Critical",
                "risk_level": "High",
                "business_issue": f"${kpis['at_risk_clv_usd']:,.0f} in customer lifetime value is at high churn risk, led by '{top_complaint['topic']}' complaints.",
                "root_cause": "Repeated shipment delays (>2 delays) sharply depress customer sentiment below 0.55.",
                "evidence": {
                    "high_churn_risk_count": kpis["high_churn_risk_count"],
                    "at_risk_clv_usd": kpis["at_risk_clv_usd"],
                    "top_complaint_topic": top_complaint["topic"],
                    "churn_model_roc_auc": kpis["churn_model_roc_auc"],
                },
                "recommended_action": "Assign account managers to top 50 at-risk Enterprise/Mid-Market accounts with SLA credits and priority shipping.",
                "estimated_financial_impact": round(kpis["at_risk_clv_usd"] * 0.18, 2),
                "expected_outcome": "Retain 65%+ of high-CLV delay-impacted accounts over next 90 days.",
                "responsible_department": "Customer Success & Key Accounts",
            }
        ]

        self.status = "alert" if kpis["high_churn_risk_count"] > 150 else "completed"
        result = AgentResult(
            agent_id=self.agent_id,
            agent_name=self.agent_name,
            status=self.status,
            health_score=kpis["customer_health_score"],
            summary=(
                f"Retention {kpis['retention_rate_pct']}%, {kpis['high_churn_risk_count']} high-churn-risk customers, "
                f"${kpis['at_risk_clv_usd']:,.0f} CLV at risk (ROC-AUC {kpis['churn_model_roc_auc']})."
            ),
            kpis=kpis,
            findings=findings,
            recommendations=recommendations,
            raw_analytics=analytics,
        )
        self.last_result = result
        return result
