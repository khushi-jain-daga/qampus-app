from pathlib import Path
from fastapi import APIRouter, Query, HTTPException
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
try:
    from . import growth_engine as g
except ImportError:
    import growth_engine as g
router=APIRouter()

@router.get("/api/growth/explore")
def explore(category:str|None=Query(default=None,max_length=30),q:str=Query(default="",max_length=150)):
    return g.explore(category,q)

@router.get("/api/growth/opportunities")
def opportunities(interests:str=Query(default="",max_length=300),include_past:bool=False):
    return g.opportunities(interests.split(","),include_past)

@router.get("/api/growth/profiles")
def profiles():return g.PROFILES

class Assessment(BaseModel):
    profile_id:str=Field(max_length=30)
    levels:dict[str,int]

@router.post("/api/growth/assess")
def assess(req:Assessment):
    try:return g.assess(req.profile_id,req.levels)
    except ValueError as e:raise HTTPException(422,str(e)) from e

@router.get("/growth-workspace",response_class=HTMLResponse)
def workspace():
    return HTMLResponse(Path(__file__).with_name("growth_workspace.html").read_text(encoding="utf-8"),headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"})
