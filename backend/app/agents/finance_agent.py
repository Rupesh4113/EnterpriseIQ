"""Agent 1: Finance Intelligence Agent."""

from typing import Any, Dict, List
from app.agents.base import AgentResult, BaseAgent
from app.ml.finance_ml import run_finance_ml


class FinanceAgent(BaseAgent):
    agent_id = "finance"
    agent_name = "Finance Intelligence Agent"
    domain = "finance"

    def run(self, data_store: Any) -> AgentResult:
        self.status = "processing"
        finance_df = data_store.get("finance")
        analytics = run_finance_ml(finance_df)
        kpis = analytics["kpis"]

        findings: List[Dict[str, Any]] = [
            {
                "severity": "high" if kpis["anomalies_detected"] >= 20 else "medium",
                "title": f"{kpis['anomalies_detected']} Unusual Financial Transactions Flagged",
                "detail": (
                    f"Isolation Forest detected {kpis['anomalies_detected']} anomalous transactions with "
                    f"elevated budget variance, representing ${kpis['potential_cost_savings_usd']:,.0f} in recoverable spend."
                ),
            },
            {
                "severity": "medium",
                "title": f"Budget Variance at {kpis['budget_variance_pct']}%",
                "detail": f"Total expenditure variance is ${kpis['budget_variance_usd']:,.0f} driven by expedited freight & procurement spikes.",
            },
        ]

        recommendations: List[Dict[str, Any]] = [
            {
                "id": "REC-FIN-001",
                "title": "Audit & Freeze Anomalous Vendor Overbilling Invoices",
                "source_agent": self.agent_name,
                "priority": "High",
                "risk_level": "Medium",
                "business_issue": f"{kpis['anomalies_detected']} vendor transactions exceed budget thresholds by >45%.",
                "root_cause": "Unplanned expedited air rescue charges and unverified vendor rate-card surcharges.",
                "evidence": {
                    "anomalies_detected": kpis["anomalies_detected"],
                    "potential_cost_savings_usd": kpis["potential_cost_savings_usd"],
                    "budget_variance_pct": kpis["budget_variance_pct"],
                },
                "recommended_action": "Place automated payment hold on top anomalous invoices for AP reconciliation and renegotiate spot freight caps.",
                "estimated_financial_impact": kpis["potential_cost_savings_usd"],
                "expected_outcome": "Recover 60-65% of anomalous spend variance within current quarter.",
                "responsible_department": "Finance & Accounts Payable",
            }
        ]

        self.status = "alert" if kpis["anomalies_detected"] > 25 else "completed"
        result = AgentResult(
            agent_id=self.agent_id,
            agent_name=self.agent_name,
            status=self.status,
            health_score=kpis["financial_health_score"],
            summary=(
                f"Net cash flow ${kpis['net_cash_flow_usd']:,.0f}, {kpis['anomalies_detected']} anomalies detected, "
                f"${kpis['potential_cost_savings_usd']:,.0f} potential cost savings."
            ),
            kpis=kpis,
            findings=findings,
            recommendations=recommendations,
            raw_analytics=analytics,
        )
        self.last_result = result
        return result
