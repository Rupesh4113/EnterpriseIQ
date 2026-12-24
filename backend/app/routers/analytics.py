"""Domain Analytics & Predictive Intelligence Router."""

from fastapi import APIRouter
from app.agents.orchestrator import orchestrator

router = APIRouter(prefix="/api/analytics", tags=["Domain Analytics & ML"])


@router.get("/executive")
def get_executive_analytics():
    ex = orchestrator.results["executive"]
    sc = orchestrator.results["supply_chain"]
    fin = orchestrator.results["finance"]
    hr = orchestrator.results["hr"]
    cust = orchestrator.results["customer"]
    return {
        "enterprise_health_score": ex.health_score,
        "summary": ex.summary,
        "kpis": ex.kpis,
        "agent_health_scores": ex.raw_analytics.get("agent_health_scores", {}),
        "cascades": ex.raw_analytics.get("cascades", []),
        "domain_snapshots": {
            "supply_chain": sc.kpis,
            "finance": fin.kpis,
            "hr": hr.kpis,
            "customer": cust.kpis,
        },
    }


@router.get("/supply-chain")
def get_supply_chain_analytics():
    res = orchestrator.results["supply_chain"]
    return {
        "agent": res.agent_name,
        "status": res.status,
        "summary": res.summary,
        "findings": res.findings,
        **res.raw_analytics,
    }


@router.get("/finance")
def get_finance_analytics():
    res = orchestrator.results["finance"]
    return {
        "agent": res.agent_name,
        "status": res.status,
        "summary": res.summary,
        "findings": res.findings,
        **res.raw_analytics,
    }


@router.get("/hr")
def get_hr_analytics():
    res = orchestrator.results["hr"]
    return {
        "agent": res.agent_name,
        "status": res.status,
        "summary": res.summary,
        "findings": res.findings,
        **res.raw_analytics,
    }


@router.get("/customer")
def get_customer_analytics():
    res = orchestrator.results["customer"]
    return {
        "agent": res.agent_name,
        "status": res.status,
        "summary": res.summary,
        "findings": res.findings,
        **res.raw_analytics,
    }


@router.get("/what-if")
def simulate_demand_shock(demand_increase_pct: float = 10.0):
    """Interactive what-if simulator for demand shocks grounded in live Supply Chain & HR KPIs."""
    sc = orchestrator.results["supply_chain"].kpis
    hr = orchestrator.results["hr"].kpis
    factor = 1.0 + (demand_increase_pct / 100.0)
    cur_shortages = sc["inventory_shortage_alerts"]
    proj_shortages = int(round(cur_shortages * (1 + (demand_increase_pct / 100.0) * 2.6)))
    proj_delay_pct = round(max(0.0, (100.0 - sc["on_time_delivery_pct"]) * (1 + (demand_increase_pct / 100.0) * 1.4)), 1)
    proj_exposure = round(sc["estimated_financial_exposure_usd"] * (1 + (demand_increase_pct / 100.0) * 1.7), 2)
    proj_ftes = int(round(hr["recommended_staffing_additions"] * factor + max(0, demand_increase_pct * 0.4)))
    return {
        "demand_increase_pct": demand_increase_pct,
        "baseline": {
            "inventory_shortages": cur_shortages,
            "delay_rate_pct": round(100.0 - sc["on_time_delivery_pct"], 1),
            "financial_exposure_usd": sc["estimated_financial_exposure_usd"],
            "recommended_surge_ftes": hr["recommended_staffing_additions"],
        },
        "projected": {
            "inventory_shortages": proj_shortages,
            "delay_rate_pct": proj_delay_pct,
            "financial_exposure_usd": proj_exposure,
            "recommended_surge_ftes": proj_ftes,
        },
    }
