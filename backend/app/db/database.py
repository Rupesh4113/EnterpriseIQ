"""SQLite persistence layer for users, datasets, agent runs, recommendations, and audit logs."""

import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Any, Iterator, Optional

from app.core.config import get_settings
from app.core.security import hash_password


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


@contextmanager
def get_db() -> Iterator[sqlite3.Connection]:
    settings = get_settings()
    conn = sqlite3.connect(settings.DATABASE_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db() -> None:
    """Create tables and seed default demonstration users."""
    with get_db() as conn:
        cur = conn.cursor()
        cur.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'analyst',
                department TEXT NOT NULL DEFAULT 'Operations',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS datasets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                domain TEXT NOT NULL,
                row_count INTEGER NOT NULL,
                column_count INTEGER NOT NULL,
                quality_score REAL NOT NULL,
                is_synthetic INTEGER NOT NULL DEFAULT 1,
                quality_report_json TEXT NOT NULL,
                created_by TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS recommendations (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                source_agent TEXT NOT NULL,
                priority TEXT NOT NULL,
                risk_level TEXT NOT NULL,
                business_issue TEXT NOT NULL,
                root_cause TEXT NOT NULL,
                evidence_json TEXT NOT NULL,
                recommended_action TEXT NOT NULL,
                estimated_financial_impact REAL NOT NULL,
                realized_financial_impact REAL DEFAULT 0.0,
                expected_outcome TEXT NOT NULL,
                responsible_department TEXT NOT NULL,
                approval_status TEXT NOT NULL DEFAULT 'awaiting_approval',
                approved_by TEXT,
                approval_notes TEXT,
                outcome_status TEXT NOT NULL DEFAULT 'pending',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS agent_runs (
                id TEXT PRIMARY KEY,
                agent_name TEXT NOT NULL,
                status TEXT NOT NULL,
                summary TEXT NOT NULL,
                metrics_json TEXT NOT NULL,
                findings_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                actor_email TEXT NOT NULL,
                actor_role TEXT NOT NULL,
                action TEXT NOT NULL,
                resource TEXT NOT NULL,
                details_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )

        # Seed default demo accounts if not present
        demo_users = [
            ("executive@enterpriseiq.ai", "Amira Al-Mansoori (COO)", "DemoPass123!", "executive", "Executive Office"),
            ("admin@enterpriseiq.ai", "Tariq Haddad (Platform Admin)", "DemoPass123!", "admin", "IT & Governance"),
            ("analyst@enterpriseiq.ai", "Layla Khan (Supply Chain Lead)", "DemoPass123!", "analyst", "Supply Chain"),
            ("viewer@enterpriseiq.ai", "Omar Farooq (Auditor)", "DemoPass123!", "viewer", "Risk & Compliance"),
        ]
        for email, name, pw, role, dept in demo_users:
            existing = cur.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
            if not existing:
                cur.execute(
                    "INSERT INTO users (email, full_name, password_hash, role, department, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                    (email, name, hash_password(pw), role, dept, _utc_now()),
                )


def log_audit(
    actor_email: str,
    actor_role: str,
    action: str,
    resource: str,
    details: Optional[dict[str, Any]] = None,
) -> None:
    """Record an immutable governance audit log entry."""
    with get_db() as conn:
        conn.execute(
            "INSERT INTO audit_logs (actor_email, actor_role, action, resource, details_json, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (actor_email, actor_role, action, resource, json.dumps(details or {}), _utc_now()),
        )
