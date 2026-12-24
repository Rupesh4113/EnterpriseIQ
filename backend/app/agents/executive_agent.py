"""Agent 5: Executive Decision Intelligence Agent.

Coordinates Finance, Supply Chain, HR, and Customer agents; identifies interconnected
business cascades; prioritizes risks by financial impact; and requires human approval
for consequential actions.
"""

from typing import Any, Dict, List
from app.agents.base import AgentResult, BaseAgent


class ExecutiveAgent(BaseAgent):
    agent_id = "executive"
    agent_name = "Executive Decision Intelligence Agent"
    domain = "executive"

    def synthesize(self, agent_results: Dict[str, AgentResult]) -> AgentResult:
        self.status = "processing"
        sc = agent_results["supply_chain"]
        fin = agent_results["finance"]
        hr = agent_results["hr"]
        cust = agent_results["customer"]

        sc_exposure = float(sc.kpis.get("estimated_financial_exposure_usd", 0))
        fin_savings = float(fin.kpis.get("potential_cost_savings_usd", 0))
        at_risk_clv = float(cust.kpis.get("at_risk_clv_usd", 0))
        high_risk_ships = int(sc.kpis.get("high_risk_shipments", 0))
        strained_staff = int(hr.kpis.get("recommended_staffing_additions", 0))

        # Cross-agent causal cascade analysis
        cascades: List[Dict[str, Any]] = [
            {
                "cascade_id": "CAS-001",
                "title": "Supply Chain Delay -> Revenue & Churn Cascade",
                "chain": [
                    f"Supply Chain: {high_risk_ships} high-risk shipments & {sc.kpis.get('inventory_shortage_alerts', 0)} stockout SKUs",
                    f"Finance: ${sc_exposure:,.0f} direct freight/SLA exposure + ${fin_savings:,.0f} anomalous spend variance",
                    f"HR/Warehouse: {hr.kpis.get('overloaded_capacity_count', 0)} workers >90% utilization creating dock bottlenecks",
                    f"Customer: {cust.kpis.get('high_churn_risk_count', 0)} high-churn-risk accounts (${at_risk_clv:,.0f} CLV) citing Late Delivery",
                ],
                "total_enterprise_impact_usd": round(sc_exposure + fin_savings + at_risk_clv * 0.15, 2),
                "severity": "Critical",
            }
        ]

        # Consolidate all recommendations + add Executive cross-functional recovery plan
        exec_rec = {
            "id": "REC-EXEC-001",
            "title": "Execute Cross-Functional Supply Chain & Retention Recovery Plan",
            "source_agent": self.agent_name,
            "priority": "Critical",
            "risk_level": "High",
            "business_issue": (
                f"Compounding operational disruption: {high_risk_ships} high-risk shipments, "
                f"${sc_exposure:,.0f} logistics exposure, warehouse strain, and ${at_risk_clv:,.0f} CLV at churn risk."
            ),
            "root_cause": (
                "Simultaneous port congestion on primary Asia-UAE/EU lanes, Tier-2/3 supplier variance, "
                "and >92% warehouse utilization at Jebel Ali & Riyadh hubs."
            ),
            "evidence": {
                "supply_chain_on_time_pct": sc.kpis.get("on_time_delivery_pct"),
                "supply_chain_exposure_usd": sc_exposure,
                "finance_anomalies": fin.kpis.get("anomalies_detected"),
                "hr_surge_ftes_needed": strained_staff,
                "customer_at_risk_clv_usd": at_risk_clv,
            },
            "recommended_action": (
                "1) Reroute 25% critical lane volume to hybrid carriers; "
                "2) Deploy surge warehouse staffing at Jebel Ali & Riyadh; "
                "3) Hold anomalous vendor overbilling; "
                "4) Trigger VIP retention outreach with SLA credits."
            ),
            "estimated_financial_impact": round(sc_exposure * 0.55 + fin_savings * 0.65 + at_risk_clv * 0.15, 2),
            "expected_outcome": "Restore on-time delivery above 88%, recover anomalous spend, and protect >$1.5M in enterprise value.",
            "responsible_department": "Executive Operations Committee",
        }

        all_recs = [exec_rec]
        for ag in (sc, fin, hr, cust):
            all_recs.extend(ag.recommendations)

        avg_health = round(
            (sc.health_score * 0.35 + fin.health_score * 0.25 + cust.health_score * 0.25 + hr.health_score * 0.15),
            1,
        )

        self.status = "awaiting_approval"
        result = AgentResult(
            agent_id=self.agent_id,
            agent_name=self.agent_name,
            status=self.status,
            health_score=avg_health,
            summary=(
                f"Enterprise Health {avg_health}/100. Consolidated {len(all_recs)} prioritized actions across "
                f"Supply Chain, Finance, HR, and Customer agents. Human approval required for consequential actions."
            ),
            kpis={
                "enterprise_health_score": avg_health,
                "total_recommendations": len(all_recs),
                "total_estimated_impact_usd": round(sum(r["estimated_financial_impact"] for r in all_recs), 2),
                "cross_agent_cascades_detected": len(cascades),
            },
            findings=cascades,
            recommendations=all_recs,
            raw_analytics={
                "agent_health_scores": {
                    "supply_chain": sc.health_score,
                    "finance": fin.health_score,
                    "hr": hr.health_score,
                    "customer": cust.health_score,
                    "executive": avg_health,
                },
                "cascades": cascades,
            },
        )
        self.last_result = result
        return result
