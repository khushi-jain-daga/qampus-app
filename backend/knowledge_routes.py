from pathlib import Path
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, Field
from typing import Literal
try:
    from . import jecrc_knowledge as k, knowledge_graph as g
except ImportError:
    import jecrc_knowledge as k
    import knowledge_graph as g

router=APIRouter()
@router.get("/api/knowledge/inventory")
def inventory():
    return k.inventory()
@router.get("/api/knowledge/sources")
def sources():
    return k.DATA["sources"]
@router.get("/api/knowledge/fees")
def fees():
    return [k.with_source(f) for f in k.DATA["fees"]]
@router.get("/api/knowledge/record")
def record(record_id:str=Query(min_length=1,max_length=100)):
    for table in ("facts","fees","schools","curriculum"):
        for row in k.DATA[table]:
            if row["id"]==record_id:return k.with_source(row)
    raise HTTPException(404,"Record not found")
@router.get("/api/knowledge/search")
def search(q:str=Query(min_length=1,max_length=300),category:Literal["fee","fact","school"]|None=None,session:str|None=Query(default=None,max_length=20)):
    return k.search(q,category,session)
@router.get("/api/knowledge/curriculum")
def curriculum(programme:str|None=Query(default=None,max_length=120),cohort:str|None=Query(default=None,max_length=20),semester:int|None=Query(default=None,ge=1,le=8)):
    return k.curriculum(programme,cohort,semester)

@router.get("/api/knowledge/graph")
def graph_stats():
    return g.stats()
@router.get("/api/knowledge/related")
def related(record_id:str=Query(min_length=1,max_length=100)):
    try:return g.related(record_id)
    except ValueError as e:raise HTTPException(404,str(e)) from e

class Budget(BaseModel):
    record_id:str=Field(max_length=30)
    years:int=Field(ge=1,le=6)
    annual_extra:int=Field(default=0,ge=0,le=10000000)
@router.post("/api/knowledge/budget")
def budget(req:Budget):
    try:return k.compare_fee(req.record_id,req.years,req.annual_extra)
    except ValueError as e:raise HTTPException(422,str(e)) from e
@router.get("/knowledge-workspace",response_class=HTMLResponse)
def workspace():
    return HTMLResponse(Path(__file__).with_name("knowledge_workspace.html").read_text(encoding="utf-8"),headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"})
