from pathlib import Path
from typing import Literal
from fastapi import APIRouter, Query
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
try:
    from . import campus_life as c
except ImportError:
    import campus_life as c
router=APIRouter()

class Problem(BaseModel):
    query:str=Field(min_length=1,max_length=500)

@router.post("/api/life/assist")
def assist(req:Problem):
    return c.route(req.query)

@router.get("/api/life/services")
def services():
    return [c.with_source(f) for f in c.SERVICES]

@router.get("/api/life/housing")
def housing(budget:int|None=Query(default=None,ge=0,le=10000000),location:Literal["all","on-campus","approved off-campus"]="all",gender:Literal["all","boys","girls"]="all",annual_extra:int=Query(default=0,ge=0,le=10000000)):
    return c.housing(budget,location,gender,annual_extra)

@router.get("/life-workspace",response_class=HTMLResponse)
def workspace():
    return HTMLResponse(Path(__file__).with_name("life_workspace.html").read_text(encoding="utf-8"),headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"})
