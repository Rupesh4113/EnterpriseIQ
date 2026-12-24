"""End-to-end backend test suite for EnterpriseIQ."""

import io
import pandas as pd
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def _login(email: str = "executive@enterpriseiq.ai", password: str = "DemoPass123!") -> str:
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    return resp.json()["access_token"]


def test_health_check():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "healthy"
    assert data["demo_mode"] is True


def test_register_and_login():
    email = "test_championship_user@enterpriseiq.ai"
    reg = client.post(
        "/api/auth/register",
        json={
            "email": email,
            "full_name": "Test Analyst",
            "password": "StrongPassword123!",
            "role": "analyst",
            "department": "Logistics",
        },
    )
    assert reg.status_code in (201, 409)
    login = client.post("/api/auth/login", json={"email": email, "password": "StrongPassword123!"})
    assert login.status_code == 200
    assert "access_token" in login.json()


def test_synthetic_datasets_loaded():
    resp = client.get("/api/datasets")
    assert resp.status_code == 200
    datasets = {d["domain"]: d for d in resp.json()["datasets"]}
    assert datasets["shipments"]["cleaned_row_count"] == 5000
    assert datasets["inventory"]["cleaned_row_count"] == 1000
    assert datasets["suppliers"]["cleaned_row_count"] == 500
    assert datasets["customers"]["cleaned_row_count"] == 2000
    assert datasets["finance"]["cleaned_row_count"] == 500
    assert datasets["workforce"]["cleaned_row_count"] == 500
    # Duplicate and missing value detection verified
    assert datasets["shipments"]["duplicate_rows_detected"] == 25
    assert datasets["shipments"]["total_missing_values"] > 0


def test_supply_chain_ml_and_metrics():
    resp = client.get("/api/analytics/supply-chain")
    assert resp.status_code == 200
    data = resp.json()
    kpis = data["kpis"]
    assert kpis["total_shipments"] == 5000
    assert kpis["high_risk_shipments"] > 0
    metrics = data["model_metrics"]
    assert metrics["delay_classification"]["roc_auc"] > 0.65
    assert metrics["transit_regression"]["mae_days"] >= 0
    assert len(data["top_risk_shipments"]) > 0
    first_ship = data["top_risk_shipments"][0]
    assert "contributing_factors" in first_ship
    assert "recommended_action" in first_ship


def test_all_five_agents_and_orchestration():
    token = _login()
    resp = client.post(
        "/api/agents/run-workflow",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "completed"
    assert len(data["agents"]) == 5
    assert len(data["collaboration_trace"]) >= 5


def test_recommendation_human_approval_rbac():
    # Viewer should be forbidden from approving
    viewer_token = _login("viewer@enterpriseiq.ai", "DemoPass123!")
    recs_resp = client.get("/api/recommendations")
    assert recs_resp.status_code == 200
    recs = recs_resp.json()["recommendations"]
    assert len(recs) > 0
    rec_id = recs[0]["id"]

    forbidden = client.post(
        f"/api/recommendations/{rec_id}/decide",
        headers={"Authorization": f"Bearer {viewer_token}"},
        json={"decision": "approved", "notes": "Unauthorized attempt"},
    )
    assert forbidden.status_code == 403

    # Executive can approve
    exec_token = _login("executive@enterpriseiq.ai", "DemoPass123!")
    approved = client.post(
        f"/api/recommendations/{rec_id}/decide",
        headers={"Authorization": f"Bearer {exec_token}"},
        json={"decision": "approved", "notes": "Approved for Championship Demo"},
    )
    assert approved.status_code == 200
    assert approved.json()["approval_status"] == "approved"


def test_chat_and_what_if_and_exports():
    chat = client.post("/api/chat", json={"question": "Which logistics lanes have the highest risk?"})
    assert chat.status_code == 200
    assert "lane" in chat.json()["answer"].lower() or "risk" in chat.json()["answer"].lower()

    sim = client.get("/api/analytics/what-if?demand_increase_pct=10")
    assert sim.status_code == 200
    assert sim.json()["projected"]["inventory_shortages"] >= sim.json()["baseline"]["inventory_shortages"]

    csv_exp = client.get("/api/reports/export/csv")
    assert csv_exp.status_code == 200
    assert "Estimated Impact USD" in csv_exp.text

    md_exp = client.get("/api/reports/export/markdown")
    assert md_exp.status_code == 200
    assert "EnterpriseIQ Executive Decision" in md_exp.text


def test_csv_upload_validation_and_reset():
    token = _login("analyst@enterpriseiq.ai", "DemoPass123!")
    df = pd.DataFrame(
        {
            "shipment_id": ["SHP-T1", "SHP-T2", "SHP-T2"],
            "origin": ["Dubai, UAE", "Mumbai, IN", "Mumbai, IN"],
            "destination": ["Riyadh, KSA", "Dubai, UAE", "Dubai, UAE"],
            "expected_transit_days": [3.0, 5.0, 5.0],
            "actual_transit_days": [3.0, 8.0, 8.0],
        }
    )
    buf = io.BytesIO()
    df.to_csv(buf, index=False)
    buf.seek(0)
    up = client.post(
        "/api/datasets/upload",
        headers={"Authorization": f"Bearer {token}"},
        data={"domain": "shipments"},
        files={"file": ("test_shipments.csv", buf, "text/csv")},
    )
    assert up.status_code == 200
    assert up.json()["quality_report"]["duplicate_rows_detected"] == 1
    assert up.json()["quality_report"]["cleaned_row_count"] == 2

    # Restore demo data
    reset = client.post("/api/datasets/reset-demo", headers={"Authorization": f"Bearer {token}"})
    assert reset.status_code == 200
