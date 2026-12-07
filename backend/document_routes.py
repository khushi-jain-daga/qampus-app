"""Standalone QAMPUS document workspace, served by the existing FastAPI app."""
from pathlib import Path
from fastapi import APIRouter, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
try:
    from .document_intelligence import read_docx, check_report, analyze_notice
except ImportError:
    from document_intelligence import read_docx, check_report, analyze_notice

router=APIRouter()
class ReportInput(BaseModel):
    content_base64: str=Field(min_length=1,max_length=5600000)
class NoticeInput(BaseModel):
    text: str=Field(min_length=1,max_length=30000)
    role: str=Field(default="student",max_length=20)

@router.post("/api/documents/report-check")
def report_check(req: ReportInput):
    try:
        return check_report(read_docx(req.content_base64))
    except ValueError as e:
        raise HTTPException(422, str(e)) from e

@router.post("/api/documents/notice")
def notice(req: NoticeInput):
    try:
        return analyze_notice(req.text,req.role)
    except ValueError as e:
        raise HTTPException(422,str(e)) from e

@router.get("/document-workspace",response_class=HTMLResponse)
def workspace():
    return HTMLResponse(Path(__file__).with_name("document_workspace.html").read_text(encoding="utf-8"),
        headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"})
