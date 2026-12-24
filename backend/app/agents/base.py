"""Base interface and status lifecycle for EnterpriseIQ specialized AI agents."""

from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Dict, List, Literal

AgentStatus = Literal["active", "processing", "alert", "completed", "awaiting_approval"]


@dataclass
class AgentResult:
    agent_id: str
    agent_name: str
    status: AgentStatus
    health_score: float
    summary: str
    kpis: Dict[str, Any]
    findings: List[Dict[str, Any]]
    recommendations: List[Dict[str, Any]]
    raw_analytics: Dict[str, Any] = field(default_factory=dict)
    executed_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class BaseAgent:
    """Abstract base class ensuring modular extensibility for adding new agents."""

    agent_id: str = "base"
    agent_name: str = "Base Agent"
    domain: str = "general"

    def __init__(self) -> None:
        self.status: AgentStatus = "active"
        self.last_result: AgentResult | None = None

    def run(self, data_store: Any) -> AgentResult:
        raise NotImplementedError
