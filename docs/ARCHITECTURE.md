# EnterpriseIQ System Architecture

## High-Level Architecture Flow

```
Enterprise Data Sources (CSV, Excel, ERP/WMS/CRM APIs)
        │
        ▼
Data Ingestion Layer (FastAPI Multipart + Pandas Parser)
        │
        ▼
Data Validation and Processing (Schema Check, Deduplication, Imputation, Quality Score)
        │
        ▼
Central Agent Orchestrator (9-Step Workflow & Cross-Agent Event Bus)
        │
        ├──► Finance Intelligence Agent (Isolation Forest, Budget Variance, Cash Flow)
        ├──► Supply Chain Intelligence Agent (XGBoost, RF, K-Means, Demand Forecast)
        ├──► HR Intelligence Agent (Aggregated Capacity, Skill Gaps, Staffing)
        ├──► Customer Intelligence Agent (Churn RF/LR, K-Means, Sentiment)
        └──► Executive Decision Intelligence Agent (Cascade Synthesis & Recovery Plan)
        │
        ▼
Analytics and Predictive Intelligence (Real Evaluation Metrics & Feature Attribution)
        │
        ▼
Business Recommendation Engine (Evidence-Backed, Quantified Financial Impact)
        │
        ▼
Human Approval and Action Layer (RBAC-Gated Approve / Reject / Modify)
        │
        ▼
Executive Dashboard and Outcome Monitoring (Projected vs Realized Impact & Audit Logs)
```

## Extensibility
New agents inherit from `BaseAgent` (`backend/app/agents/base.py`), implement `run(data_store) -> AgentResult`, and register in `AgentOrchestrator.agents` without modifying existing domain agents.
