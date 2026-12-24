"""Reproducible synthetic enterprise dataset generator for EnterpriseIQ Demonstration Mode.

All generated datasets are explicitly labeled as synthetic demonstration data.
Relationships across shipments, suppliers, inventory, finance, HR, and customers
are correlated to support realistic cross-agent Championship Scenario analysis.
"""

from datetime import datetime, timedelta
from typing import Dict
import numpy as np
import pandas as pd


SEED = 42


def generate_all_synthetic_datasets(seed: int = SEED) -> Dict[str, pd.DataFrame]:
    """Generate all 6 interconnected enterprise datasets with realistic anomalies and data quality issues."""
    rng = np.random.default_rng(seed)

    suppliers_df = _generate_suppliers(rng, n=500)
    inventory_df = _generate_inventory(rng, suppliers_df, n=1000)
    shipments_df = _generate_shipments(rng, suppliers_df, n=5000)
    customers_df = _generate_customers(rng, shipments_df, n=2000)
    finance_df = _generate_finance(rng, shipments_df, suppliers_df, n=500)
    workforce_df = _generate_workforce(rng, shipments_df, n=500)

    return {
        "shipments": shipments_df,
        "inventory": inventory_df,
        "suppliers": suppliers_df,
        "customers": customers_df,
        "finance": finance_df,
        "workforce": workforce_df,
    }


def _generate_suppliers(rng: np.random.Generator, n: int = 500) -> pd.DataFrame:
    countries = ["UAE", "China", "Germany", "India", "Singapore", "USA", "Saudi Arabia", "UK", "South Korea", "Netherlands"]
    categories = ["Electronics", "Industrial Parts", "Packaging", "Raw Materials", "Cold Chain", "Consumer Goods"]
    tiers = ["Tier 1", "Tier 2", "Tier 3"]

    supplier_ids = [f"SUP-{1000 + i}" for i in range(n)]
    names = [f"{rng.choice(['Gulf', 'Apex', 'Meridian', 'Nexus', 'Horizon', 'Atlas', 'Vanguard', 'Al-Futtaim', 'Emirates', 'Pacific'])} {rng.choice(['Logistics', 'Materials', 'Components', 'Industries', 'Supply', 'Tech'])} {i+1}" for i in range(n)]
    country = rng.choice(countries, size=n, p=[0.18, 0.20, 0.10, 0.12, 0.10, 0.08, 0.08, 0.05, 0.05, 0.04])
    category = rng.choice(categories, size=n)
    tier = rng.choice(tiers, size=n, p=[0.25, 0.45, 0.30])

    # Create a cluster of disrupted suppliers
    disrupted_mask = rng.random(n) < 0.14
    on_time_rate = np.where(
        disrupted_mask,
        rng.uniform(0.52, 0.76, size=n),
        rng.uniform(0.84, 0.99, size=n),
    )
    defect_rate = np.where(
        disrupted_mask,
        rng.uniform(0.035, 0.11, size=n),
        rng.uniform(0.002, 0.028, size=n),
    )
    lead_time_variance_days = np.where(
        disrupted_mask,
        rng.uniform(3.5, 9.5, size=n),
        rng.uniform(0.3, 2.5, size=n),
    )
    annual_spend_usd = np.round(rng.lognormal(mean=12.2, sigma=0.85, size=n), 2)
    financial_stability_score = np.round(
        np.clip(on_time_rate * 85 - defect_rate * 180 + rng.normal(10, 5, size=n), 25, 99),
        1,
    )

    df = pd.DataFrame(
        {
            "supplier_id": supplier_ids,
            "supplier_name": names,
            "country": country,
            "category": category,
            "tier": tier,
            "on_time_rate": np.round(on_time_rate, 3),
            "defect_rate": np.round(defect_rate, 4),
            "lead_time_variance_days": np.round(lead_time_variance_days, 2),
            "annual_spend_usd": annual_spend_usd,
            "financial_stability_score": financial_stability_score,
            "is_disrupted": disrupted_mask,
        }
    )
    return df


def _generate_inventory(rng: np.random.Generator, suppliers_df: pd.DataFrame, n: int = 1000) -> pd.DataFrame:
    warehouses = ["WH-DXB-01 (Jebel Ali)", "WH-AUH-02 (Khalifa Port)", "WH-RUH-03 (Riyadh)", "WH-SIN-04 (Singapore)", "WH-LON-05 (London)"]
    categories = ["Electronics", "Industrial Parts", "Packaging", "Raw Materials", "Cold Chain", "Consumer Goods"]

    sku_ids = [f"SKU-{20000 + i}" for i in range(n)]
    warehouse = rng.choice(warehouses, size=n, p=[0.35, 0.20, 0.20, 0.15, 0.10])
    category = rng.choice(categories, size=n)
    sup_ids = rng.choice(suppliers_df["supplier_id"].values, size=n)

    daily_demand = np.round(rng.gamma(shape=3.0, scale=18.0, size=n), 1)
    lead_time_days = rng.integers(3, 28, size=n)
    reorder_point = np.round(daily_demand * (lead_time_days * 0.8 + 4), 0).astype(int)

    # Inject realistic shortage items (~16%)
    shortage_mask = rng.random(n) < 0.16
    stock_on_hand = np.where(
        shortage_mask,
        np.maximum(0, (reorder_point * rng.uniform(0.1, 0.65, size=n)).astype(int)),
        (reorder_point * rng.uniform(1.05, 3.2, size=n)).astype(int),
    )
    unit_cost_usd = np.round(rng.lognormal(mean=4.2, sigma=0.9, size=n), 2)

    df = pd.DataFrame(
        {
            "sku_id": sku_ids,
            "warehouse": warehouse,
            "category": category,
            "supplier_id": sup_ids,
            "stock_on_hand": stock_on_hand,
            "reorder_point": reorder_point,
            "daily_demand": daily_demand,
            "lead_time_days": lead_time_days,
            "unit_cost_usd": unit_cost_usd,
            "days_of_supply": np.round(stock_on_hand / np.maximum(daily_demand, 0.1), 1),
        }
    )
    return df


def _generate_shipments(rng: np.random.Generator, suppliers_df: pd.DataFrame, n: int = 5000) -> pd.DataFrame:
    lanes = [
        ("Shanghai, CN", "Dubai (Jebel Ali), UAE", 6100, 14),
        ("Rotterdam, NL", "Dubai (Jebel Ali), UAE", 6400, 16),
        ("Singapore, SG", "Dubai (Jebel Ali), UAE", 5800, 11),
        ("Mumbai, IN", "Dubai (Jebel Ali), UAE", 1950, 5),
        ("Dubai (Jebel Ali), UAE", "Riyadh, KSA", 980, 3),
        ("Dubai (Jebel Ali), UAE", "London, UK", 5500, 12),
        ("Jeddah, KSA", "Dubai (Jebel Ali), UAE", 1700, 4),
        ("Hamburg, DE", "Abu Dhabi, UAE", 6200, 15),
    ]
    carriers = ["Maersk Line", "MSC Cargo", "DP World Express", "DHL Global", "Emirates SkyCargo", "CMA CGM"]
    modes = ["Ocean Freight", "Air Freight", "Road Freight"]

    lane_idx = rng.choice(len(lanes), size=n, p=[0.20, 0.15, 0.14, 0.14, 0.15, 0.10, 0.06, 0.06])
    origins = [lanes[i][0] for i in lane_idx]
    destinations = [lanes[i][1] for i in lane_idx]
    distances = np.array([lanes[i][2] for i in lane_idx], dtype=float)
    base_days = np.array([lanes[i][3] for i in lane_idx], dtype=float)

    carrier = rng.choice(carriers, size=n)
    mode = rng.choice(modes, size=n, p=[0.58, 0.22, 0.20])
    # Air freight is faster
    expected_days = np.where(mode == "Air Freight", np.maximum(2, np.round(base_days * 0.35)), base_days)

    sup_sample = suppliers_df.sample(n=n, replace=True, random_state=SEED).reset_index(drop=True)
    supplier_ids = sup_sample["supplier_id"].values
    supplier_on_time = sup_sample["on_time_rate"].values

    base_date = datetime(2026, 7, 1)
    ship_offsets = rng.integers(0, 170, size=n)
    ship_dates = [base_date + timedelta(days=int(d)) for d in ship_offsets]

    # Recent surge in delays (last 35 days) to support Championship Scenario
    recent_surge = ship_offsets > 135
    weather_severity = np.clip(rng.beta(2.0, 5.0, size=n) + np.where(recent_surge, 0.22, 0.0), 0, 1)
    port_congestion = np.clip(
        rng.beta(2.2, 4.5, size=n)
        + np.where(np.isin(lane_idx, [0, 1, 4]), 0.20, 0.0)
        + np.where(recent_surge, 0.18, 0.0),
        0,
        1,
    )
    weight_kg = np.round(rng.lognormal(mean=7.4, sigma=1.0, size=n), 1)
    shipment_value_usd = np.round(weight_kg * rng.uniform(8.0, 42.0, size=n), 2)

    # True delay probability driven by port congestion, weather, supplier reliability, and lane
    delay_logit = (
        -2.6
        + 2.8 * port_congestion
        + 2.1 * weather_severity
        + 3.2 * (1.0 - supplier_on_time)
        + np.where(recent_surge, 0.65, 0.0)
        + np.where(mode == "Ocean Freight", 0.35, -0.3)
    )
    delay_prob_true = 1.0 / (1.0 + np.exp(-delay_logit))
    is_delayed = rng.random(n) < delay_prob_true

    extra_days = np.where(
        is_delayed,
        np.round(1 + 5.5 * port_congestion + 4.0 * weather_severity + rng.exponential(1.8, size=n), 1),
        np.round(rng.uniform(-0.8, 0.4, size=n), 1),
    )
    actual_days = np.maximum(1.0, np.round(expected_days + extra_days, 1))

    expected_dates = [(sd + timedelta(days=float(ed))).strftime("%Y-%m-%d") for sd, ed in zip(ship_dates, expected_days)]
    actual_dates = [(sd + timedelta(days=float(ad))).strftime("%Y-%m-%d") for sd, ad in zip(ship_dates, actual_days)]

    df = pd.DataFrame(
        {
            "shipment_id": [f"SHP-{100000 + i}" for i in range(n)],
            "ship_date": [sd.strftime("%Y-%m-%d") for sd in ship_dates],
            "origin": origins,
            "destination": destinations,
            "lane": [f"{o.split(',')[0]} -> {d.split(',')[0]}" for o, d in zip(origins, destinations)],
            "carrier": carrier,
            "transport_mode": mode,
            "supplier_id": supplier_ids,
            "distance_km": distances,
            "weight_kg": weight_kg,
            "shipment_value_usd": shipment_value_usd,
            "port_congestion_index": np.round(port_congestion, 3),
            "weather_severity_index": np.round(weather_severity, 3),
            "supplier_on_time_rate": np.round(supplier_on_time, 3),
            "expected_transit_days": expected_days,
            "actual_transit_days": actual_days,
            "expected_delivery_date": expected_dates,
            "actual_delivery_date": actual_dates,
            "is_delayed": is_delayed.astype(int),
            "delay_days": np.round(np.maximum(0.0, actual_days - expected_days), 1),
        }
    )

    # Inject realistic data quality issues (~1.5% missing values, 25 duplicates)
    missing_idx_w = rng.choice(n, size=int(n * 0.015), replace=False)
    df.loc[missing_idx_w, "weight_kg"] = np.nan
    missing_idx_p = rng.choice(n, size=int(n * 0.01), replace=False)
    df.loc[missing_idx_p, "port_congestion_index"] = np.nan
    dups = df.iloc[:25].copy()
    df = pd.concat([df, dups], ignore_index=True)

    return df


def _generate_customers(rng: np.random.Generator, shipments_df: pd.DataFrame, n: int = 2000) -> pd.DataFrame:
    segments = ["Enterprise", "Mid-Market", "SMB", "Retail"]
    regions = ["UAE", "Saudi Arabia", "UK", "EU", "APAC"]

    customer_ids = [f"CUST-{5000 + i}" for i in range(n)]
    segment = rng.choice(segments, size=n, p=[0.18, 0.30, 0.32, 0.20])
    region = rng.choice(regions, size=n, p=[0.35, 0.25, 0.15, 0.15, 0.10])
    tenure_months = rng.integers(2, 72, size=n)
    order_frequency = np.round(rng.gamma(2.5, 4.0, size=n), 1)
    avg_order_value = np.where(
        segment == "Enterprise",
        rng.uniform(18000, 85000, size=n),
        np.where(segment == "Mid-Market", rng.uniform(5000, 22000, size=n), rng.uniform(800, 6000, size=n)),
    )
    clv_usd = np.round(avg_order_value * order_frequency * (tenure_months / 12.0) * 0.35, 2)

    # Link delivery delays experienced to churn & complaints
    delays_experienced = rng.poisson(lam=1.6, size=n)
    complaints_count = np.where(delays_experienced >= 3, rng.integers(1, 6, size=n), rng.poisson(0.4, size=n))
    sentiment_score = np.round(
        np.clip(0.82 - 0.11 * delays_experienced - 0.09 * complaints_count + rng.normal(0, 0.12, size=n), 0.05, 0.99),
        3,
    )

    churn_logit = -2.2 + 0.55 * delays_experienced + 0.65 * complaints_count - 2.4 * sentiment_score - 0.015 * tenure_months
    churn_prob = 1.0 / (1.0 + np.exp(-churn_logit))
    churned = (rng.random(n) < churn_prob).astype(int)

    complaint_topics = np.where(
        complaints_count > 0,
        rng.choice(["Late Delivery", "Damaged Goods", "Billing Discrepancy", "Stockout", "Support Response"], size=n, p=[0.48, 0.18, 0.12, 0.14, 0.08]),
        "None",
    )

    return pd.DataFrame(
        {
            "customer_id": customer_ids,
            "segment": segment,
            "region": region,
            "tenure_months": tenure_months,
            "order_frequency_annual": order_frequency,
            "avg_order_value_usd": np.round(avg_order_value, 2),
            "clv_usd": clv_usd,
            "delays_experienced": delays_experienced,
            "complaints_count": complaints_count,
            "complaint_topic": complaint_topics,
            "sentiment_score": sentiment_score,
            "churned": churned,
        }
    )


def _generate_finance(rng: np.random.Generator, shipments_df: pd.DataFrame, suppliers_df: pd.DataFrame, n: int = 500) -> pd.DataFrame:
    categories = ["Freight & Logistics", "Procurement", "Warehouse Ops", "Expedited Air Rescue", "Customs & Duties", "Revenue - B2B", "Revenue - Retail"]
    departments = ["Supply Chain", "Procurement", "Operations", "Sales", "Finance"]

    tx_ids = [f"FIN-{80000 + i}" for i in range(n)]
    base_date = datetime(2026, 7, 1)
    dates = [(base_date + timedelta(days=int(d))).strftime("%Y-%m-%d") for d in rng.integers(0, 175, size=n)]
    cat = rng.choice(categories, size=n, p=[0.22, 0.20, 0.14, 0.08, 0.08, 0.16, 0.12])
    dept = rng.choice(departments, size=n)
    is_revenue = np.isin(cat, ["Revenue - B2B", "Revenue - Retail"])

    budget_usd = np.round(rng.uniform(12000, 180000, size=n), 2)
    actual_usd = np.round(budget_usd * rng.normal(1.02, 0.12, size=n), 2)

    # Inject ~7% financial anomalies (duplicate/inflated vendor invoices, budget spikes)
    anomaly_mask = rng.random(n) < 0.07
    actual_usd = np.where(anomaly_mask & ~is_revenue, np.round(budget_usd * rng.uniform(1.45, 2.35, size=n), 2), actual_usd)

    vendor_ids = rng.choice(suppliers_df["supplier_id"].values, size=n)
    tx_type = np.where(is_revenue, "Inflow", "Outflow")

    return pd.DataFrame(
        {
            "transaction_id": tx_ids,
            "date": dates,
            "category": cat,
            "department": dept,
            "vendor_id": np.where(is_revenue, "CUSTOMER-AR", vendor_ids),
            "flow_type": tx_type,
            "budget_usd": budget_usd,
            "actual_usd": actual_usd,
            "variance_usd": np.round(actual_usd - budget_usd, 2),
            "is_injected_anomaly": anomaly_mask.astype(int),
        }
    )


def _generate_workforce(rng: np.random.Generator, shipments_df: pd.DataFrame, n: int = 500) -> pd.DataFrame:
    sites = ["WH-DXB-01 (Jebel Ali)", "WH-AUH-02 (Khalifa Port)", "WH-RUH-03 (Riyadh)", "WH-SIN-04 (Singapore)", "HQ-DXB (Command Center)"]
    roles = ["Warehouse Associate", "Logistics Coordinator", "Forklift Operator", "Supply Planner", "QA Inspector", "Data Analyst"]

    emp_ids = [f"EMP-{3000 + i}" for i in range(n)]
    site = rng.choice(sites, size=n, p=[0.34, 0.20, 0.20, 0.14, 0.12])
    role = rng.choice(roles, size=n, p=[0.32, 0.20, 0.18, 0.12, 0.10, 0.08])

    # Jebel Ali and Riyadh have high utilization / capacity strain
    strained = np.isin(site, ["WH-DXB-01 (Jebel Ali)", "WH-RUH-03 (Riyadh)"])
    utilization_pct = np.round(
        np.clip(np.where(strained, rng.normal(93.5, 6.0, size=n), rng.normal(78.0, 8.5, size=n)), 45, 115),
        1,
    )
    overtime_hours_month = np.round(np.maximum(0, (utilization_pct - 82) * 1.4 + rng.normal(2, 3, size=n)), 1)
    attendance_rate = np.round(np.clip(rng.normal(0.95, 0.035, size=n) - np.where(utilization_pct > 98, 0.03, 0.0), 0.78, 1.0), 3)
    skill_coverage_score = np.round(np.clip(rng.normal(79, 11, size=n), 42, 99), 1)
    engagement_score = np.round(np.clip(84 - 0.35 * overtime_hours_month + rng.normal(0, 7, size=n), 30, 98), 1)
    training_hours_ytd = rng.integers(4, 48, size=n)

    return pd.DataFrame(
        {
            "worker_id": emp_ids,
            "site": site,
            "role": role,
            "utilization_pct": utilization_pct,
            "overtime_hours_month": overtime_hours_month,
            "attendance_rate": attendance_rate,
            "skill_coverage_score": skill_coverage_score,
            "engagement_score": engagement_score,
            "training_hours_ytd": training_hours_ytd,
        }
    )
