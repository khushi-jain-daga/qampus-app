import os
from functools import lru_cache
from urllib.parse import urlsplit
from fastapi import APIRouter,Depends,Header,HTTPException,Request
from pydantic import BaseModel,Field,StrictInt
try:
    from .learning_store import LearningStore,LearningError,public_catalog,FEEDBACK,curriculum
except ImportError:
    from learning_store import LearningStore,LearningError,public_catalog,FEEDBACK,curriculum

router=APIRouter(prefix="/api/learn")
@lru_cache(maxsize=1)
def store():return LearningStore(os.getenv("QAMPUS_LEARNING_DB","local_data/learning-demo.sqlite"))
def local_only(request:Request):
    if os.getenv("QAMPUS_ENABLE_LEARNING_DEMO")!="1" or not request.client or request.client.host not in ("127.0.0.1","::1") or any(h in request.headers for h in ("forwarded","x-forwarded-for","x-real-ip","x-forwarded-host")):raise HTTPException(403,"Fictional learning demo disabled or non-local request")
    try:host=urlsplit("//"+request.headers.get("host","")).hostname
    except ValueError:host=None
    if host not in ("localhost","127.0.0.1","::1"):raise HTTPException(403,"Loopback host required")
    origin=request.headers.get("origin")
    if origin and origin not in {"http://localhost:8081","http://127.0.0.1:8081","http://localhost:8000","http://127.0.0.1:8000"}:raise HTTPException(403,"Origin not allowed")
def auth(request:Request,authorization:str|None=Header(default=None)):
    local_only(request)
    if not authorization or not authorization.startswith("Bearer "):raise HTTPException(401,"Authentication required")
    token=authorization[7:]
    try:return store().account(token),token
    except LearningError:raise HTTPException(401,"Authentication required")
class Credentials(BaseModel):
    username:str=Field(min_length=3,max_length=30)
    password:str=Field(min_length=12,max_length=128)
class Attempt(BaseModel):
    question_id:str=Field(max_length=40)
    selected:StrictInt=Field(ge=0,le=3)
class Review(BaseModel):
    student_id:StrictInt=Field(gt=0)
    message:str=Field(max_length=100)
class Revoke(BaseModel):
    viewer_id:StrictInt=Field(gt=0)
@router.get("/catalog")
def catalog():return public_catalog()
@router.get("/status")
def status(request:Request):
    try:local_only(request)
    except HTTPException:return {"enabled":False}
    return {"enabled":True,"scope":"Fictional operator-provisioned accounts only"}
@router.post("/login")
def login(req:Credentials,request:Request):
    local_only(request)
    try:return store().login(req.username,req.password)
    except LearningError:raise HTTPException(401,"Invalid credentials")
@router.post("/logout")
def logout(user=Depends(auth)):
    store().logout(user[1]);return {"ok":True}
@router.get("/students")
def students(user=Depends(auth)):return store().students(user[0])
@router.get("/progress/{student_id}")
def progress(student_id:int,user=Depends(auth)):
    try:return store().progress(user[0],student_id)
    except LearningError:raise HTTPException(403,"Student not linked")
@router.get("/syllabus/{student_id}")
def syllabus(student_id:int,user=Depends(auth)):
    try:p=store().progress(user[0],student_id)["student"]
    except LearningError:raise HTTPException(403,"Student not linked")
    return curriculum(p["programme"],p["cohort"],p["semester"])
@router.get("/library/{student_id}")
def library(student_id:int,user=Depends(auth)):
    try:p=store().progress(user[0],student_id)["student"]
    except LearningError:raise HTTPException(403,"Student not linked")
    c=curriculum(p["programme"],p["cohort"])
    catalog=public_catalog()
    return {"scope":c["message"]+" Official course outline only; source permission and review required before adding notes, past papers or other documents.","courses":c["results"],"availability":[{"kind":"Source-linked course rows","count":len(c["results"]),"message":"Exact programme and cohort only."},{"kind":"Original DSA concept questions","count":sum(len(t["questions"]) for t in catalog["topics"]),"message":"Career practice; not past papers."},{"kind":"Original coding exercises","count":sum(bool(t.get("exercise")) for t in catalog["topics"]),"message":"Self-check in a local IDE; no online judge."},{"kind":"Authorized PYQ files","count":0,"message":"Awaiting permitted university materials."},{"kind":"Authorized lecture notes","count":0,"message":"Awaiting faculty contributions and approval."}]}
@router.post("/attempt")
def attempt(req:Attempt,user=Depends(auth)):
    if user[0]["role"]!="student":raise HTTPException(403,"Students only")
    try:return store().submit(user[0],req.question_id,req.selected)
    except LearningError as e:raise HTTPException(422,str(e))
@router.get("/review-options")
def review_options(user=Depends(auth)):
    if user[0]["role"]!="teacher":raise HTTPException(403,"Teachers only")
    return sorted(FEEDBACK)
@router.post("/review")
def review(req:Review,user=Depends(auth)):
    try:store().review(user[0],req.student_id,req.message);return {"ok":True}
    except LearningError as e:raise HTTPException(403,str(e))
@router.get("/links")
def links(user=Depends(auth)):
    try:return store().links(user[0])
    except LearningError:raise HTTPException(403,"Students only")
@router.post("/revoke")
def revoke(req:Revoke,user=Depends(auth)):
    try:store().revoke(user[0],req.viewer_id);return {"ok":True}
    except LearningError:raise HTTPException(403,"Students only")

class ProjectSubmission(BaseModel):
    title:str=Field(min_length=5,max_length=100)
    outcome:str=Field(min_length=20,max_length=500)
    evidence:str=Field(min_length=8,max_length=300)
class ProjectReview(BaseModel):
    decision:str=Field(max_length=12)
    feedback:str=Field(min_length=10,max_length=500)
@router.get("/projects/{student_id}")
def projects(student_id:int,user=Depends(auth)):
    try:return store().projects(user[0],student_id)
    except LearningError:raise HTTPException(403,"Student not linked")
@router.post("/projects")
def submit_project(req:ProjectSubmission,user=Depends(auth)):
    if user[0]["role"]!="student":raise HTTPException(403,"Students only")
    try:return store().submit_project(user[0],req.title,req.outcome,req.evidence)
    except LearningError as e:raise HTTPException(422,str(e))
@router.post("/projects/{project_id}/review")
def review_project(project_id:int,req:ProjectReview,user=Depends(auth)):
    if user[0]["role"]!="teacher":raise HTTPException(403,"Teachers only")
    try:return store().review_project(user[0],project_id,req.decision,req.feedback)
    except LearningError as e:raise HTTPException(403,str(e))

@router.get("/adaptive-next")
def adaptive_next(user=Depends(auth)):
    if user[0]["role"]!="student":raise HTTPException(403,"Students only")
    return store().adaptive_next(user[0])
