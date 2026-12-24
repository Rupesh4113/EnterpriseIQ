"""Data Upload, Validation, Quality Reporting, and Preview Router."""

import json
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from app.agents.orchestrator import orchestrator
from app.core.security import get_current_user, require_roles
from app.data.data_store import data_store
from app.db.database import get_db, log_audit

router = APIRouter(prefix="/api/datasets", tags=["Data Upload & Management"])


@router.get("")
def list_datasets():
    """Return metadata and quality reports for all active enterprise datasets."""
    return {
        "demo_mode": True,
        "datasets": list(data_store.metadata.values()),
    }


@router.get("/{domain}/preview")
def preview_dataset(domain: str, limit: int = 25):
    try:
        df = data_store.get(domain)
    except KeyError:
        raise HTTPException(status_code=404, detail=f"Dataset '{domain}' not found")
    return {
        "domain": domain,
        "metadata": data_store.metadata[domain],
        "rows": df.head(min(limit, 100)).fillna("").to_dict(orient="records"),
    }


@router.post("/upload")
async def upload_dataset(
    domain: str = Form(...),
    file: UploadFile = File(...),
    user: dict = Depends(require_roles("admin", "executive", "analyst")),
):
    """Upload CSV or Excel file, validate schema, clean data, and re-run affected AI agents."""
    if domain not in data_store.datasets:
        raise HTTPException(status_code=400, detail=f"Unsupported domain '{domain}'. Valid: {list(data_store.datasets.keys())}")

    content = await file.read()
    try:
        report = data_store.ingest_bytes(content, file.filename or "upload.csv", domain)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO datasets (name, domain, row_count, column_count, quality_score, is_synthetic, quality_report_json, created_by, created_at)
            VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)
            """,
            (
                report["filename"],
                domain,
                report["cleaned_row_count"],
                report["column_count"],
                report["quality_score"],
                json.dumps(report),
                user["sub"],
                datetime.now(timezone.utc).isoformat(),
            ),
        )

    # Re-run full multi-agent pipeline on newly uploaded data
    orchestrator.run_full_workflow(persist_recommendations=True)
    log_audit(user["sub"], user["role"], "DATASET_UPLOAD", f"datasets/{domain}", {"filename": report["filename"], "rows": report["cleaned_row_count"]})
    return {"status": "ingested_and_analyzed", "quality_report": report}


@router.post("/reset-demo")
def reset_demo_datasets(user: dict = Depends(require_roles("admin", "executive", "analyst"))):
    """Restore reproducible synthetic demonstration datasets and re-run all 5 agents."""
    meta = data_store.load_synthetic_defaults()
    orchestrator.run_full_workflow(persist_recommendations=True)
    log_audit(user["sub"], user["role"], "RESET_DEMO_DATA", "datasets/all")
    return {"status": "demo_datasets_restored", "datasets": list(meta.values())}
