"""Customer Intelligence ML Engine:
- Logistic Regression & Random Forest churn prediction with ROC-AUC
- K-Means customer segmentation
- Customer Lifetime Value (CLV) analysis
- Sentiment & complaint topic classification
"""

from typing import Any, Dict
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler


def run_customer_ml(customers_df: pd.DataFrame) -> Dict[str, Any]:
    df = customers_df.copy()

    feature_cols = [
        "tenure_months",
        "order_frequency_annual",
        "avg_order_value_usd",
        "clv_usd",
        "delays_experienced",
        "complaints_count",
        "sentiment_score",
    ]
    X = df[feature_cols].astype(float).fillna(0.0)
    y = df["churned"].astype(int)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42, stratify=y if y.nunique() > 1 else None
    )

    lr = LogisticRegression(max_iter=500, random_state=42)
    lr.fit(X_train, y_train)
    lr_probs = lr.predict_proba(X_test)[:, 1]

    rf = RandomForestClassifier(n_estimators=80, max_depth=7, random_state=42, n_jobs=-1)
    rf.fit(X_train, y_train)
    rf_probs = rf.predict_proba(X_test)[:, 1]
    rf_preds = (rf_probs >= 0.5).astype(int)

    rf_auc = float(roc_auc_score(y_test, rf_probs)) if y_test.nunique() > 1 else 0.5
    lr_auc = float(roc_auc_score(y_test, lr_probs)) if y_test.nunique() > 1 else 0.5

    df["churn_probability"] = np.round(rf.predict_proba(X_scaled)[:, 1], 3)
    df["churn_risk_tier"] = np.where(
        df["churn_probability"] >= 0.65,
        "High",
        np.where(df["churn_probability"] >= 0.35, "Medium", "Low"),
    )

    # K-Means Customer Segmentation
    seg_features = StandardScaler().fit_transform(df[["clv_usd", "order_frequency_annual", "sentiment_score"]])
    kmeans = KMeans(n_clusters=4, random_state=42, n_init=10)
    df["ml_cluster"] = kmeans.fit_predict(seg_features)

    cluster_stats = (
        df.groupby("ml_cluster")
        .agg(
            customers=("customer_id", "count"),
            avg_clv_usd=("clv_usd", "mean"),
            avg_sentiment=("sentiment_score", "mean"),
            avg_churn_prob=("churn_probability", "mean"),
        )
        .reset_index()
        .sort_values("avg_clv_usd", ascending=False)
    )
    cluster_names = ["VIP Champions", "Growth Accounts", "At-Risk Value", "Price-Sensitive"]
    cluster_map = {int(row["ml_cluster"]): cluster_names[idx] for idx, (_, row) in enumerate(cluster_stats.iterrows())}
    df["ml_segment_name"] = df["ml_cluster"].map(cluster_map)

    segments_summary = [
        {
            "segment": cluster_map[int(r["ml_cluster"])],
            "customers": int(r["customers"]),
            "avg_clv_usd": round(float(r["avg_clv_usd"]), 2),
            "avg_sentiment": round(float(r["avg_sentiment"]), 3),
            "avg_churn_prob_pct": round(float(r["avg_churn_prob"]) * 100, 1),
        }
        for _, r in cluster_stats.iterrows()
    ]

    # Complaint topic breakdown
    complaints = df[df["complaint_topic"] != "None"]
    complaint_breakdown = (
        complaints.groupby("complaint_topic")
        .agg(count=("customer_id", "count"), avg_churn_prob=("churn_probability", "mean"))
        .reset_index()
        .sort_values("count", ascending=False)
    )

    high_risk_customers = (
        df.sort_values(["churn_probability", "clv_usd"], ascending=[False, False])
        .head(20)[
            ["customer_id", "segment", "region", "clv_usd", "delays_experienced", "complaints_count", "complaint_topic", "sentiment_score", "churn_probability", "churn_risk_tier"]
        ]
        .to_dict(orient="records")
    )

    retention_rate = float(1.0 - df["churned"].mean())
    at_risk_clv = float(df.loc[df["churn_risk_tier"] == "High", "clv_usd"].sum())

    return {
        "kpis": {
            "customer_health_score": round(float(df["sentiment_score"].mean() * 55 + retention_rate * 45), 1),
            "total_customers": int(len(df)),
            "retention_rate_pct": round(retention_rate * 100, 1),
            "high_churn_risk_count": int((df["churn_risk_tier"] == "High").sum()),
            "avg_clv_usd": round(float(df["clv_usd"].mean()), 2),
            "at_risk_clv_usd": round(at_risk_clv, 2),
            "avg_sentiment_score": round(float(df["sentiment_score"].mean()), 3),
            "churn_model_roc_auc": round(rf_auc, 4),
        },
        "model_metrics": {
            "random_forest_roc_auc": round(rf_auc, 4),
            "logistic_regression_roc_auc": round(lr_auc, 4),
            "precision": round(float(precision_score(y_test, rf_preds, zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, rf_preds, zero_division=0)), 4),
        },
        "segments": segments_summary,
        "complaint_topics": [
            {
                "topic": r["complaint_topic"],
                "count": int(r["count"]),
                "avg_churn_prob_pct": round(float(r["avg_churn_prob"]) * 100, 1),
            }
            for _, r in complaint_breakdown.iterrows()
        ],
        "high_risk_customers": high_risk_customers,
    }
