-- EnterpriseIQ Production PostgreSQL / Supabase Schema
-- Supports pgvector semantic retrieval and Row-Level Security (RLS)

CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'executive', 'analyst', 'viewer')),
    department TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS datasets (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    domain TEXT NOT NULL,
    row_count INTEGER NOT NULL,
    column_count INTEGER NOT NULL,
    quality_score NUMERIC(5,2) NOT NULL,
    is_synthetic BOOLEAN NOT NULL DEFAULT TRUE,
    quality_report_json JSONB NOT NULL,
    created_by TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS recommendations (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    source_agent TEXT NOT NULL,
    priority TEXT NOT NULL,
    risk_level TEXT NOT NULL,
    business_issue TEXT NOT NULL,
    root_cause TEXT NOT NULL,
    evidence_json JSONB NOT NULL,
    recommended_action TEXT NOT NULL,
    estimated_financial_impact NUMERIC(14,2) NOT NULL,
    realized_financial_impact NUMERIC(14,2) DEFAULT 0.0,
    expected_outcome TEXT NOT NULL,
    responsible_department TEXT NOT NULL,
    approval_status TEXT NOT NULL DEFAULT 'awaiting_approval',
    approved_by TEXT,
    approval_notes TEXT,
    outcome_status TEXT NOT NULL DEFAULT 'pending',
    embedding VECTOR(1536),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agent_runs (
    id TEXT PRIMARY KEY,
    agent_name TEXT NOT NULL,
    status TEXT NOT NULL,
    summary TEXT NOT NULL,
    metrics_json JSONB NOT NULL,
    findings_json JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_email TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    resource TEXT NOT NULL,
    details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
