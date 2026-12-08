from fastapi import APIRouter,HTTPException,Query
from pydantic import BaseModel,Field
from datetime import date
try:
    from . import selective_retrieval as r, navigation as n
except ImportError:
    import selective_retrieval as r
    import navigation as n
router=APIRouter()
class Ask(BaseModel):
    query:str=Field(min_length=1,max_length=1200)
    session:str|None=Field(default=None,max_length=20)
    programme:str|None=Field(default=None,max_length=120)
    cohort:str|None=Field(default=None,max_length=20)
    semester:int|None=Field(default=None,ge=1,le=8)
    as_of:date|None=None
@router.post("/api/assistant")
def ask(req:Ask):
    return r.answer(**req.model_dump())
@router.get("/api/explore/nearby")
def nearby(category:str|None=Query(default=None,max_length=30)):
    return n.nearby(category)
@router.get("/api/explore/destinations")
def destinations():return n.destinations()
@router.get("/api/explore/destination")
def destination(record_id:str=Query(max_length=40)):
    d=n.destination(record_id)
    if not d:raise HTTPException(404,"Unknown destination")
    return d

@router.get("/api/research/evaluation")
def research_evaluation():
    # Fixed public regression cases only; no personal records or arbitrary workloads.
    try:
        from .evaluate_retrieval import evaluate
    except ImportError:
        from evaluate_retrieval import evaluate
    return evaluate()

try:
    from .study_scheduler import router as study_router
except ImportError:
    from study_scheduler import router as study_router
router.include_router(study_router)

try:
    from .ecosystem import router as ecosystem_router
except ImportError:
    from ecosystem import router as ecosystem_router
router.include_router(ecosystem_router)

try:
    from .intelligence import router as intelligence_router
except ImportError:
    from intelligence import router as intelligence_router
router.include_router(intelligence_router)
