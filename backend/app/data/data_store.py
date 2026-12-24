"""In-memory dataset store with CSV/Excel ingestion, schema validation, and data quality profiling."""

import io
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple
import pandas as pd

from app.data.synthetic_generator import generate_all_synthetic_datasets


REQUIRED_COLUMNS: Dict[str, List[str]] = {
    "shipments": [
        "shipment_id",
        "origin",
        "destination",
        "expected_transit_days",
        "actual_transit_days",
    ],
    "inventory": ["sku_id", "warehouse", "stock_on_hand", "reorder_point"],
    "suppliers": ["supplier_id", "supplier_name", "on_time_rate"],
    "customers": ["customer_id", "segment", "clv_usd", "sentiment_score"],
    "finance": ["transaction_id", "category", "budget_usd", "actual_usd"],
    "workforce": ["worker_id", "site", "utilization_pct"],
}


class EnterpriseDataStore:
    """Central data store managing active datasets (synthetic demo or user-uploaded)."""

    def __init__(self) -> None:
        self.datasets: Dict[str, pd.DataFrame] = {}
        self.metadata: Dict[str, Dict[str, Any]] = {}
        self.load_synthetic_defaults()

    def load_synthetic_defaults(self) -> Dict[str, Dict[str, Any]]:
        """Reset all domains to reproducible synthetic demonstration datasets."""
        raw_sets = generate_all_synthetic_datasets()
        for domain, df in raw_sets.items():
            cleaned_df, quality_report = self.validate_and_clean(df, domain=domain, is_synthetic=True)
            self.datasets[domain] = cleaned_df
            self.metadata[domain] = quality_report
        return self.metadata

    def get(self, domain: str) -> pd.DataFrame:
        if domain not in self.datasets:
            raise KeyError(f"Unknown dataset domain: {domain}")
        return self.datasets[domain]

    def validate_and_clean(
        self,
        df: pd.DataFrame,
        domain: str,
        is_synthetic: bool = False,
        filename: Optional[str] = None,
    ) -> Tuple[pd.DataFrame, Dict[str, Any]]:
        """Validate schema, detect missing values & duplicates, clean data, and build quality report."""
        original_rows = len(df)
        columns = list(df.columns)
        required = REQUIRED_COLUMNS.get(domain, [])
        missing_required = [c for c in required if c not in columns]

        missing_by_col = {col: int(df[col].isna().sum()) for col in columns if df[col].isna().sum() > 0}
        total_missing = int(sum(missing_by_col.values()))
        duplicate_rows = int(df.duplicated().sum())

        # Clean: drop exact duplicates and impute numeric/categorical missing values
        cleaned = df.drop_duplicates().copy()
        for col in cleaned.columns:
            if cleaned[col].isna().any():
                if pd.api.types.is_numeric_dtype(cleaned[col]):
                    cleaned[col] = cleaned[col].fillna(cleaned[col].median())
                else:
                    mode_vals = cleaned[col].mode()
                    cleaned[col] = cleaned[col].fillna(mode_vals.iloc[0] if not mode_vals.empty else "Unknown")

        # Derive lane / is_delayed / delay_days if user uploaded minimal shipment CSV
        if domain == "shipments" and not missing_required:
            if "lane" not in cleaned.columns:
                cleaned["lane"] = cleaned["origin"].astype(str) + " -> " + cleaned["destination"].astype(str)
            if "is_delayed" not in cleaned.columns:
                cleaned["is_delayed"] = (cleaned["actual_transit_days"] > cleaned["expected_transit_days"] + 0.5).astype(int)
            if "delay_days" not in cleaned.columns:
                cleaned["delay_days"] = (cleaned["actual_transit_days"] - cleaned["expected_transit_days"]).clip(lower=0).round(1)

        total_cells = max(1, original_rows * max(1, len(columns)))
        completeness = 1.0 - (total_missing / total_cells)
        uniqueness = 1.0 - (duplicate_rows / max(1, original_rows))
        schema_score = 1.0 if not missing_required else max(0.0, 1.0 - len(missing_required) / max(1, len(required)))
        quality_score = round((completeness * 0.4 + uniqueness * 0.3 + schema_score * 0.3) * 100, 1)

        dtypes = {col: str(cleaned[col].dtype) for col in cleaned.columns}

        report: Dict[str, Any] = {
            "domain": domain,
            "filename": filename or f"synthetic_{domain}_demo.csv",
            "is_synthetic": is_synthetic,
            "original_row_count": original_rows,
            "cleaned_row_count": len(cleaned),
            "column_count": len(columns),
            "columns": columns,
            "dtypes": dtypes,
            "missing_required_columns": missing_required,
            "missing_values_by_column": missing_by_col,
            "total_missing_values": total_missing,
            "duplicate_rows_detected": duplicate_rows,
            "quality_score": quality_score,
            "validation_passed": len(missing_required) == 0,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        return cleaned, report

    def ingest_bytes(self, content: bytes, filename: str, domain: str) -> Dict[str, Any]:
        """Parse CSV or Excel bytes, validate, clean, and store in active dataset slot."""
        lower = filename.lower()
        if lower.endswith(".csv"):
            df = pd.read_csv(io.BytesIO(content))
        elif lower.endswith((".xlsx", ".xls")):
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise ValueError("Unsupported file format. Please upload .csv, .xlsx, or .xls.")

        cleaned_df, report = self.validate_and_clean(df, domain=domain, is_synthetic=False, filename=filename)
        if not report["validation_passed"]:
            raise ValueError(
                f"Missing required columns for '{domain}': {', '.join(report['missing_required_columns'])}"
            )

        self.datasets[domain] = cleaned_df
        self.metadata[domain] = report
        return report


data_store = EnterpriseDataStore()
