from fastapi import APIRouter

from ..llm import get_gateway

router = APIRouter(tags=["health"])


@router.get("/health")
def health() -> dict:
    return {"status": "ok", "llm_enabled": get_gateway().enabled}
