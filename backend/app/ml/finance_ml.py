"""Finance Intelligence ML Engine:
- Isolation Forest anomaly detection on financial transactions
- Budget variance analysis by department and category
- Unusual vendor payment detection
- Cash flow & revenue/expenditure forecasting
- Financial health score & cost optimization recommendations
"""

from typing import Any, Dict, List
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest


def run_finance_ml(finance_df: pd.DataFrame) -> Dict[str, Any]:
    df = finance_df.copy()
    df["variance_usd"] = df["actual_usd"] - df["budget_usd"]
    df["variance_pct"] = (df["variance_usd"] / np.maximum(df["budget_usd"], 1.0)) * 100.0

    # Isolation Forest for transaction anomaly detection
    features = df[["budget_usd", "actual_usd", "variance_usd", "variance_pct"]].fillna(0.0)
    iso = IsolationForest(contamination=0.07, random_state=42)
    df["anomaly_flag"] = (iso.fit_predict(features) == -1).astype(int)

    inflows = df[df["flow_type"] == "Inflow"] if "flow_type" in df.columns else df[df["category"].str.contains("Revenue", na=False)]
    outflows = df[df["flow_type"] == "Outflow"] if "flow_type" in df.columns else df[~df["category"].str.contains("Revenue", na=False)]

    total_revenue = float(inflows["actual_usd"].sum())
    total_expenditure = float(outflows["actual_usd"].sum())
    total_budget_out = float(outflows["budget_usd"].sum())
    budget_variance_usd = float(total_expenditure - total_budget_out)
    budget_variance_pct = (budget_variance_usd / max(1.0, total_budget_out)) * 100.0
    net_cash_flow = total_revenue - total_expenditure

    anomalies_df = df[df["anomaly_flag"] == 1].sort_values("variance_usd", ascending=False)
    potential_savings = float(anomalies_df[anomalies_df["variance_usd"] > 0]["variance_usd"].sum() * 0.65)

    # Category variance breakdown
    cat_summary = (
        df.groupby("category")
        .agg(
            budget_usd=("budget_usd", "sum"),
            actual_usd=("actual_usd", "sum"),
            variance_usd=("variance_usd", "sum"),
            tx_count=("transaction_id", "count"),
        )
        .reset_index()
        .sort_values("variance_usd", ascending=False)
    )

    # Monthly cash flow trend + 2-month forecast
    df["month"] = pd.to_datetime(df["date"], errors="coerce").dt.to_period("M").astype(str)
    monthly = (
        df.groupby(["month", "flow_type"])["actual_usd"]
        .sum()
        .unstack(fill_value=0)
        .reset_index()
        .sort_values("month")
    )
    forecast_series: List[Dict[str, Any]] = []
    for _, r in monthly.iterrows():
        rev = float(r.get("Inflow", 0))
        exp = float(r.get("Outflow", 0))
        forecast_series.append(
            {
                "period": r["month"],
                "revenue_usd": round(rev, 2),
                "expenditure_usd": round(exp, 2),
                "net_cash_flow_usd": round(rev - exp, 2),
                "is_forecast": False,
            }
        )

    if len(forecast_series) >= 2:
        avg_rev = float(np.mean([x["revenue_usd"] for x in forecast_series[-3:]]))
        avg_exp = float(np.mean([x["expenditure_usd"] for x in forecast_series[-3:]]))
        for idx, label in enumerate(["2027-01 (Forecast)", "2027-02 (Forecast)"], start=1):
            proj_rev = avg_rev * (1 + 0.025 * idx)
            proj_exp = avg_exp * (1 + 0.015 * idx)
            forecast_series.append(
                {
                    "period": label,
                    "revenue_usd": round(proj_rev, 2),
                    "expenditure_usd": round(proj_exp, 2),
                    "net_cash_flow_usd": round(proj_rev - proj_exp, 2),
                    "is_forecast": True,
                }
            )

    health_score = round(
        max(30.0, min(98.0, 88.0 - max(0.0, budget_variance_pct) * 1.4 - len(anomalies_df) * 0.35)),
        1,
    )

    return {
        "kpis": {
            "financial_health_score": health_score,
            "total_revenue_usd": round(total_revenue, 2),
            "total_expenditure_usd": round(total_expenditure, 2),
            "net_cash_flow_usd": round(net_cash_flow, 2),
            "budget_variance_usd": round(budget_variance_usd, 2),
            "budget_variance_pct": round(budget_variance_pct, 2),
            "anomalies_detected": int(len(anomalies_df)),
            "potential_cost_savings_usd": round(potential_savings, 2),
        },
        "category_variance": [
            {
                "category": r["category"],
                "budget_usd": round(float(r["budget_usd"]), 2),
                "actual_usd": round(float(r["actual_usd"]), 2),
                "variance_usd": round(float(r["variance_usd"]), 2),
                "tx_count": int(r["tx_count"]),
            }
            for _, r in cat_summary.iterrows()
        ],
        "anomalous_transactions": anomalies_df.head(20)[
            ["transaction_id", "date", "category", "department", "vendor_id", "budget_usd", "actual_usd", "variance_usd", "variance_pct"]
        ]
        .round(2)
        .to_dict(orient="records"),
        "cashflow_forecast": forecast_series,
    }
