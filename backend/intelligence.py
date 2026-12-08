"""Bounded and explainable academic algorithms for the QAMPUS prototype."""
from pathlib import Path
import json,heapq,math
from pydantic import BaseModel,Field,model_validator
from fastapi import APIRouter,HTTPException
router=APIRouter()
CATALOG=json.loads((Path(__file__).resolve().parent.parent/"constants"/"growth-catalog.json").read_text(encoding="utf-8"))
SKILLS={s["id"]:s for s in CATALOG["skills"]}
PATHS={"Software":["python","git","web","security","communication"],"AI & data":["python","git","ai","research","communication"],"Cybersecurity":["python","git","security","web","research"],"Entrepreneurship":["business","communication","design","web","git"],"Research & communication":["research","communication","python","design","git"]}

class SkillRequest(BaseModel):
    track:str=Field(max_length=60)
    completed:list[str]=Field(max_length=1000)

@router.post("/api/intelligence/skill-gap")
def skill_gap(req:SkillRequest):
    if req.track not in PATHS:raise HTTPException(422,"Unknown learning pathway")
    done=set(req.completed)
    rows=[]
    for sid in PATHS[req.track]:
        s=SKILLS[sid]
        missing=[{"index":i,"title":v} for i,v in enumerate(s["steps"]) if f"skill:{sid}:{i}" not in done]
        rows.append({"id":sid,"title":s["title"],"completed":len(s["steps"])-len(missing),"total":len(s["steps"]),"missing":missing,"provider":s["provider"],"url":s["url"]})
    return {"track":req.track,"completed":sum(r["completed"] for r in rows),"total":sum(r["total"] for r in rows),"skills":rows,"next_skill":next((r["id"] for r in rows if r["missing"]),None),"scope":"Curated pathway milestones; self-reported progress, not employer requirements, assessed competence or placement prediction."}

class Session(BaseModel):
    id:str=Field(min_length=1,max_length=60)
    teacher:str=Field(min_length=1,max_length=60)
    group:str=Field(min_length=1,max_length=60)
    slot:str=Field(min_length=1,max_length=40)
    room:str=Field(min_length=1,max_length=40)
    allowed_slots:list[str]=Field(min_length=1,max_length=12)
    allowed_rooms:list[str]=Field(min_length=1,max_length=8)
class ScheduleRequest(BaseModel):
    sessions:list[Session]=Field(min_length=1,max_length=16)
    @model_validator(mode="after")
    def validate_domains(self):
        if len({s.id for s in self.sessions})!=len(self.sessions):raise ValueError("Unique session IDs required")
        for s in self.sessions:
            if any(not x.strip() or len(x)>60 for x in s.allowed_slots+s.allowed_rooms+[s.teacher,s.group]):raise ValueError("Invalid domain value")
            if s.slot not in s.allowed_slots or s.room not in s.allowed_rooms:raise ValueError("Original allocation must be in allowed domains")
        return self

def conflicts(rows):
    out=[]
    for i,a in enumerate(rows):
        for b in rows[i+1:]:
            if a["slot"]!=b["slot"]:continue
            shared=[k for k in ("teacher","group","room") if a[k].strip().casefold()==b[k].strip().casefold()]
            if shared:out.append({"a":a["id"],"b":b["id"],"resources":shared})
    return out

@router.post("/api/intelligence/timetable")
def resolve(req:ScheduleRequest):
    original=[s.model_dump() for s in req.sessions]
    domains={s.id:sorted(set((slot,room) for slot in s.allowed_slots for room in s.allowed_rooms),key=lambda p:(p!=(s.slot,s.room),p)) for s in req.sessions}
    ordered=sorted(original,key=lambda s:(len(domains[s["id"]]),s["id"]))
    visited=0;cutoff=False;assigned=[]
    def search(i):
        nonlocal visited,cutoff
        if i==len(ordered):return list(assigned)
        s=ordered[i]
        for slot,room in domains[s["id"]]:
            if visited>=20000:cutoff=True;return None
            visited+=1
            row={**s,"slot":slot,"room":room}
            if any(slot==a["slot"] and any(row[k].strip().casefold()==a[k].strip().casefold() for k in ("teacher","group","room")) for a in assigned):continue
            assigned.append(row)
            result=search(i+1)
            if result is not None:return result
            assigned.pop()
            if cutoff:return None
        return None
    result=search(0)
    return {"status":"feasible" if result is not None else "search_limit" if cutoff else "infeasible","conflicts":conflicts(original),"allocation":result or [],"checked":visited,"remaining_conflicts":conflicts(result) if result is not None else None,"scope":"User-supplied discrete non-overlapping slot labels, room and faculty constraints only. First feasible solution, not minimum-change optimization. Not the official JECRC timetable."}

# Same illustrative image-relative pins as campus-tour.tsx, not surveyed coordinates.
PINS={"entrance":("Main Gate",635,820),"lawn":("Central Lawn",590,520),"buzz":("Buzz Cafeteria",180,220),"nyb":("Nyay Bhawan",320,420),"lib":("Central Library",140,420),"vib":("Vikram Sarabhai Bhawan",960,480),"kab":("KAB Block",1080,260),"nbc":("NBC Block",1020,360)}
LINKS=[("entrance","lawn"),("entrance","vib"),("lawn","nyb"),("nyb","lib"),("nyb","buzz"),("lib","buzz"),("lawn","vib"),("vib","nbc"),("nbc","kab")]
class PathRequest(BaseModel):
    start:str=Field(max_length=20)
    end:str=Field(max_length=20)
    blocked:list[str]=Field(default_factory=list,max_length=8)
@router.get("/api/intelligence/campus-nodes")
def nodes():
    return [{"id":k,"name":v[0]} for k,v in PINS.items()]
@router.post("/api/intelligence/campus-path")
def path(req:PathRequest):
    if any(x not in PINS for x in [req.start,req.end,*req.blocked]) or req.start in req.blocked or req.end in req.blocked:raise HTTPException(422,"Unknown or excluded endpoint")
    adj={k:[] for k in PINS}
    for a,b in LINKS:
        if a in req.blocked or b in req.blocked:continue
        w=math.hypot(PINS[a][1]-PINS[b][1],PINS[a][2]-PINS[b][2])
        adj[a].append((b,w));adj[b].append((a,w))
    heap=[(0,req.start,[])];seen=set()
    while heap:
        dist,node,trail=heapq.heappop(heap)
        if node in seen:continue
        seen.add(node);trail=trail+[node]
        if node==req.end:return {"status":"found","path":[{"id":k,"name":PINS[k][0]} for k in trail],"cost":round(dist,2),"visited":len(seen),"scope":"Illustrative photo-tour graph, image-coordinate units. Not verified walking directions, metres, accessibility or real-time access."}
        for n,w in adj[node]:
            if n not in seen:heapq.heappush(heap,(dist+w,n,trail))
    return {"status":"unreachable","path":[],"cost":None,"visited":len(seen),"scope":"Illustrative photo-tour graph only."}
