"""Deadline-aware, bounded, preemptive study scheduling (no stored user data)."""
from datetime import date,timedelta
from typing import Literal
from pydantic import BaseModel,Field,model_validator
from fastapi import APIRouter
router=APIRouter()

class StudyTask(BaseModel):
    id:str=Field(min_length=1,max_length=100)
    due:date|None=None
    minutes:int=Field(ge=15,le=1200,multiple_of=15)
    priority:Literal["low","normal","high"]="normal"

class PlanRequest(BaseModel):
    start:date
    days:int=Field(default=7,ge=1,le=30)
    daily_minutes:int=Field(default=120,ge=15,le=480,multiple_of=15)
    tasks:list[StudyTask]=Field(max_length=200)
    @model_validator(mode="after")
    def unique_ids(self):
        if len({t.id for t in self.tasks})!=len(self.tasks):
            raise ValueError("Task IDs must be unique")
        if self.start.year<2000 or self.start.year>2099:
            raise ValueError("Start year must be between 2000 and 2099")
        return self

def schedule(req:PlanRequest):
    """EDF: all tasks available from start; divisible into 15-minute units.
    Priority breaks deadline ties; overdue tasks and missed deadlines are explicit.
    A schedule is a suggestion, not an official timetable."""
    remaining={t.id:t.minutes for t in req.tasks}
    end=req.start+timedelta(days=req.days-1)
    order=sorted(req.tasks,key=lambda t:(t.due or date.max,{"high":0,"normal":1,"low":2}[t.priority],t.id))
    days=[]
    for offset in range(req.days):
        day=req.start+timedelta(days=offset)
        budget=req.daily_minutes
        blocks=[]
        for t in order:
            if not budget:break
            if t.due and t.due<day:continue
            amount=min(budget,remaining[t.id])
            if amount:
                blocks.append({"id":t.id,"minutes":amount})
                remaining[t.id]-=amount
                budget-=amount
        days.append({"date":day.isoformat(),"blocks":blocks,"used_minutes":req.daily_minutes-budget})
    unscheduled=[]
    for t in order:
        if remaining[t.id]:
            reason="already overdue" if t.due and t.due<req.start else "insufficient capacity before deadline" if t.due and t.due<=end else "outside planning capacity"
            unscheduled.append({"id":t.id,"minutes":remaining[t.id],"reason":reason})
    total=sum(t.minutes for t in req.tasks)
    left=sum(remaining.values())
    return {"algorithm":"Earliest deadline first (EDF)","days":days,"unscheduled":unscheduled,"requested_minutes":total,"scheduled_minutes":total-left,"capacity_minutes":req.days*req.daily_minutes,"all_scheduled":left==0,"assumptions":"All tasks available at start; work divisible into 15-minute units; daily budget supplied by student; no timetable or room integration. Priority breaks deadline ties."}

@router.post("/api/study/schedule")
def study_schedule(req:PlanRequest):
    return schedule(req)
