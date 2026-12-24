# EnterpriseIQ – Autonomous Business Intelligence Agent

**Dubai AI Agent Championship Project**

EnterpriseIQ is a production-oriented, multi-agent autonomous business intelligence platform that transforms raw organizational data into actionable, explainable, and human-governed executive decisions.

## Key Capabilities

1. **Five Specialized, Interconnected AI Agents**
   - **Supply Chain Intelligence Agent (Primary MVP)**: XGBoost & Random Forest delay prediction, Random Forest transit-time regression, Isolation Forest anomaly detection, K-Means supplier/lane segmentation, weekly demand forecasting with MAPE, and per-shipment contributing-factor explainability.
   - **Finance Intelligence Agent**: Isolation Forest transaction anomaly detection, budget variance analysis, cash flow forecasting, and recoverable spend identification.
   - **HR Intelligence Agent**: Privacy-conscious aggregated workforce utilization, capacity strain alerts, skill gap analysis, and staffing forecasts (never makes automated hiring/firing/disciplinary decisions).
   - **Customer Intelligence Agent**: Logistic Regression & Random Forest churn prediction (ROC-AUC), K-Means customer segmentation, CLV at-risk estimation, and complaint topic analysis.
   - **Executive Decision Intelligence Agent**: Cross-agent causal cascade synthesis, prioritized recovery planning, and human-in-the-loop approval gating.

2. **9-Step Autonomous Agent Workflow**
   Data Ingestion → Data Validation → Agent Activation → Intelligence Generation → Agent Collaboration → Executive Synthesis → Recommendations → Human Approval → Outcome Monitoring.

3. **12-Page Enterprise Command Center (Next.js + Tailwind + Recharts)**
   - Login & Registration (with RBAC demo roles)
   - Executive Command Center
   - Supply Chain Intelligence
   - Finance Intelligence
   - HR Intelligence
   - Customer Intelligence
   - AI Agent Control Center
   - Predictive Analytics & What-If Simulator
   - Recommendations & Human Approvals
   - Reports & Export Center (CSV, Markdown, Audit Logs)
   - Data Upload & Quality Center (CSV/Excel)
   - Settings & RBAC

## Quick Start (Local Development)

### 1. Backend (FastAPI + Python 3.12)
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
API Docs: `http://127.0.0.1:8000/docs`

### 2. Frontend (Next.js 15 + TypeScript)
```powershell
cd frontend
npm run dev
```
Dashboard: `http://localhost:3000`

### 3. Run Backend Test Suite
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```

## Demo Accounts (Password: `DemoPass123!`)
- `executive@enterpriseiq.ai` (Executive — can approve/reject recommendations)
- `admin@enterpriseiq.ai` (Admin — full RBAC & system access)
- `analyst@enterpriseiq.ai` (Analyst — upload datasets, run agents)
- `viewer@enterpriseiq.ai` (Viewer — read-only & audit logs)

## Documentation
- [System Architecture](docs/ARCHITECTURE.md)
- [PostgreSQL / Supabase Schema](docs/DATABASE_SCHEMA.sql)
- [Security & Governance](docs/SECURITY_AND_GOVERNANCE.md)
- [Deployment Guide (Vercel, Render/Railway, Supabase)](docs/DEPLOYMENT.md)
- [Championship Presentation & 5-Min Demo Script](docs/CHAMPIONSHIP_PITCH.md)
