from functools import lru_cache
import os
from pathlib import Path
from fastapi import APIRouter,HTTPException,Header,Depends,Request
from fastapi.responses import HTMLResponse
from pydantic import BaseModel,Field
try:
    from .collaboration_store import Store,StoreError,SKILLS
except ImportError:
    from collaboration_store import Store,StoreError,SKILLS

router=APIRouter()
@lru_cache(maxsize=1)
def store():
    return Store(os.getenv("QAMPUS_LOCAL_DB","local_data/qampus-local.sqlite"))

def local_only(request:Request):
    # Reject non-loopback and forwarded traffic. Bind only to loopback.
    if os.getenv("QAMPUS_ENABLE_LOCAL_ACCOUNTS")!="1" or not request.client or request.client.host not in ("127.0.0.1","::1") or any(h in request.headers for h in ("forwarded","x-forwarded-for","x-real-ip")):
        raise HTTPException(403,"Local accounts disabled or non-local request.")

def auth(request:Request,authorization:str|None=Header(default=None)):
    local_only(request)
    if not authorization or not authorization.startswith("Bearer "):raise HTTPException(401,"Authentication required.")
    token=authorization[7:]
    try:return store().account(token),token
    except StoreError:raise HTTPException(401,"Authentication required.")

class Credentials(BaseModel):
    username:str=Field(min_length=3,max_length=30)
    password:str=Field(min_length=12,max_length=128)
class Project(BaseModel):
    title:str=Field(min_length=5,max_length=100)
    offered:list[str]=Field(min_length=1,max_length=16)
    needed:list[str]=Field(min_length=1,max_length=16)
    consent:bool=False
class Match(BaseModel):
    offered:list[str]=Field(default_factory=list,max_length=16)
    needed:list[str]=Field(default_factory=list,max_length=16)

@router.get("/api/connect/status")
def status(request:Request):
    try:local_only(request)
    except HTTPException:return {"enabled":False}
    return {"enabled":True,"skills":SKILLS,"warning":"Local demo only; no university identity verification."}
@router.post("/api/connect/register")
def register(req:Credentials,request:Request):
    local_only(request)
    try:return store().register(req.username,req.password)
    except StoreError as e:raise HTTPException(422,str(e))
@router.post("/api/connect/login")
def login(req:Credentials,request:Request):
    local_only(request)
    try:return store().login(req.username,req.password)
    except StoreError:raise HTTPException(401,"Invalid credentials.")
@router.post("/api/connect/logout")
def logout(user=Depends(auth)):
    store().logout(user[1]);return {"ok":True}
@router.delete("/api/connect/account")
def delete_account(user=Depends(auth)):
    store().delete_account(user[0]["id"]);return {"ok":True}
@router.post("/api/connect/projects")
def publish(req:Project,user=Depends(auth)):
    try:return store().publish(user[0]["id"],req.title,req.offered,req.needed,req.consent)
    except StoreError as e:raise HTTPException(422,str(e))
@router.post("/api/connect/match")
def match(req:Match,user=Depends(auth)):
    try:return store().projects(user[0]["id"],req.offered,req.needed)
    except StoreError as e:raise HTTPException(422,str(e))
@router.delete("/api/connect/projects/{project_id}")
def remove(project_id:int,user=Depends(auth)):
    try:store().remove(user[0]["id"],project_id);return {"ok":True}
    except StoreError as e:raise HTTPException(404,str(e))

@router.get("/qampus",response_class=HTMLResponse)
def workspace():
    return HTMLResponse(Path(__file__).with_name("qampus_hub.html").read_text(encoding="utf-8"),headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"})
