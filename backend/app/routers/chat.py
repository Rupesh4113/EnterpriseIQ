"""Natural-Language AI Business Intelligence Chat Router."""

from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.agents.orchestrator import orchestrator

router = APIRouter(prefix="/api/chat", tags=["AI BI Chat"])


class ChatQuery(BaseModel):
    question: str = Field(..., min_length=2)


@router.post("")
def ask_enterprise_ai(body: ChatQuery):
    return orchestrator.answer_question(body.question)
