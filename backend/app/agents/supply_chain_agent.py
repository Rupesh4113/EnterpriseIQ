"""Agent 2: Supply Chain Intelligence Agent (Primary MVP Module)."""

from typing import Any, Dict, List
from app.agents.base import AgentResult, BaseAgent
from app.ml.supply_chain_ml import run_supply_chain_ml


class SupplyChainAgent(BaseAgent):
    agent_id = "supply_chain"
    agent_name = "Supply Chain Intelligence Agent"
    domain = "supply_chain"

    def run(self, data_store: Any) -> AgentResult:
        self.status = "processing"
        shipments_df = data_store.get("shipments")
        inventory_df = data_store.get("inventory")
        suppliers_df = data_store.get("suppliers")

        analytics = run_supply_chain_ml(shipments_df, inventory_df, suppliers_df)
        kpis = analytics["kpis"]
        top_lane = analytics["lane_risks"][0] if analytics["lane_risks"] else {}

        findings: List[Dict[str, Any]] = [
            {
                "severity": "high" if kpis["high_risk_shipments"] > 300 else "medium",
                "title": f"{kpis['high_risk_shipments']} High-Risk Shipments Identified",
                "detail": (
                    f"XGBoost delay classifier (ROC-AUC {analytics['model_metrics']['delay_classification']['roc_auc']}) "
                    f"flagged {kpis['high_risk_shipments']} shipments with >=65% delay probability. "
                    f"Highest risk lane: {top_lane.get('lane', 'N/A')} ({top_lane.get('delay_rate_pct', 0)}% delay rate)."
                ),
            },
            {
                "severity": "high" if kpis["inventory_shortage_alerts"] > 80 else "medium",
                "title": f"{kpis['inventory_shortage_alerts']} Inventory SKUs Below Reorder Point",
                "detail": f"Stockout exposure is {kpis['inventory_stockout_rate_pct']}% across monitored warehouses.",
            },
            {
                "severity": "medium",
                "title": f"Supplier Disruption Cluster Detected",
                "detail": (
                    f"K-Means clustering segmented {analytics['supplier_segments'].get('High-Risk / Disrupted', 0)} "
                    f"suppliers into High-Risk/Disrupted tier with elevated lead-time variance."
                ),
            },
        ]

        recommendations: List[Dict[str, Any]] = [
            {
                "id": "REC-SC-001",
                "title": f"Reroute High-Risk Freight on {top_lane.get('lane', 'Primary Lane')}",
                "source_agent": self.agent_name,
                "priority": "Critical",
                "risk_level": "High",
                "business_issue": "Sustained port congestion and weather severity causing >30% delay rate on primary import lanes.",
                "root_cause": "Port congestion index >0.60 combined with disrupted Tier-2/3 supplier handoffs.",
                "evidence": {
                    "high_risk_shipments": kpis["high_risk_shipments"],
                    "top_risk_lane": top_lane.get("lane", "N/A"),
                    "lane_delay_rate_pct": top_lane.get("delay_rate_pct", 0),
                    "model_roc_auc": analytics["model_metrics"]["delay_classification"]["roc_auc"],
                },
                "recommended_action": "Shift 25% of critical SKU volume to air-sea hybrid carriers and pre-stage safety stock at Jebel Ali.",
                "estimated_financial_impact": round(kpis["estimated_financial_exposure_usd"] * 0.42, 2),
                "expected_outcome": "Reduce lane delay rate by 12-16 percentage points within 14 days.",
                "responsible_department": "Supply Chain & Logistics",
            },
            {
                "id": "REC-SC-002",
                "title": "Trigger Automated Replenishment for Critical Stockout SKUs",
                "source_agent": self.agent_name,
                "priority": "High",
                "risk_level": "High",
                "business_issue": f"{kpis['inventory_shortage_alerts']} SKUs are below reorder point, threatening fulfillment SLA.",
                "root_cause": "Demand surge outpaced static reorder thresholds on Electronics and Cold Chain SKUs.",
                "evidence": {
                    "shortage_skus": kpis["inventory_shortage_alerts"],
                    "stockout_rate_pct": kpis["inventory_stockout_rate_pct"],
                    "demand_forecast_mape_pct": analytics["model_metrics"]["demand_forecast_mape_pct"],
                },
                "recommended_action": "Issue emergency POs to Strategic/Reliable tier suppliers for top 20 critical SKUs (<4 days of supply).",
                "estimated_financial_impact": round(kpis["estimated_financial_exposure_usd"] * 0.28, 2),
                "expected_outcome": "Prevent stockout penalties and recover 95%+ fill rate.",
                "responsible_department": "Inventory & Procurement",
            },
        ]

        self.status = "alert" if kpis["supply_chain_health_score"] < 78 else "completed"
        result = AgentResult(
            agent_id=self.agent_id,
            agent_name=self.agent_name,
            status=self.status,
            health_score=kpis["supply_chain_health_score"],
            summary=(
                f"Analyzed {kpis['total_shipments']} shipments: {kpis['on_time_delivery_pct']}% on-time, "
                f"{kpis['high_risk_shipments']} high-risk shipments, ${kpis['estimated_financial_exposure_usd']:,.0f} exposure."
            ),
            kpis=kpis,
            findings=findings,
            recommendations=recommendations,
            raw_analytics=analytics,
        )
        self.last_result = result
        return result
