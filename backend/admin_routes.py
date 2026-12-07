from pathlib import Path
from fastapi import APIRouter
from fastapi.responses import HTMLResponse
try:
    from .knowledge_admin import audit
except ImportError:
    from knowledge_admin import audit
router=APIRouter()
@router.get("/api/admin/knowledge-health")
def health():return audit()
@router.get("/knowledge-admin",response_class=HTMLResponse)
def workspace():
    return HTMLResponse(Path(__file__).with_name("knowledge_admin.html").read_text(encoding="utf-8"),headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"})
