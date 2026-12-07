"""Source-linked campus discovery and illustrative career self-assessment."""
from datetime import date
import json
import re
from pathlib import Path
try:
    from .jecrc_knowledge import DATA, with_source
except ImportError:
    from jecrc_knowledge import DATA, with_source
PROFILES=json.loads(Path(__file__).with_name("career_profiles.json").read_text(encoding="utf-8"))
RESOURCES=[f for f in DATA["facts"] if f.get("value",{}).get("type")=="campus_resource"]
OPPORTUNITIES=[f for f in DATA["facts"] if f.get("value",{}).get("type")=="opportunity"]

def explore(category=None, query=""):
    terms=set(re.findall(r"[a-z0-9]+",query.lower()))
    rows=[]
    for f in RESOURCES:
        v=f["value"]
        if category and v["category"]!=category:continue
        words=set(re.findall(r"[a-z0-9]+",(f["title"]+" "+f["summary"]+" "+(v.get("building") or "")).lower()))
        if terms and not terms.issubset(words):continue
        rows.append(with_source(f))
    return {"results":rows,"message":"Building names only where sourced. No indoor route, live occupancy or accessibility guarantee."}

def opportunities(interests=None,include_past=False,as_of=None):
    now=as_of or date.today()
    tags={x.strip().casefold() for x in (interests or []) if x.strip()}
    rows=[]
    for f in OPPORTUNITIES:
        v=f["value"]
        past=bool(v["end"] and date.fromisoformat(v["end"])<now)
        if (past or v["state"]=="historical") and not include_past:continue
        matched=tags & set(v["tags"])
        if tags and not matched:continue
        rows.append({"record":with_source(f),"matched_interests":sorted(matched),"match_count":len(matched),"availability":"past" if past or v["state"]=="historical" else "unconfirmed"})
    rows.sort(key=lambda x:(-x["match_count"],x["record"]["title"]))
    return {"results":rows,"as_of":now.isoformat(),"message":"Resource and programme matches, not live openings or eligibility decisions."}

def assess(profile_id,levels):
    p=next((p for p in PROFILES if p["id"]==profile_id),None)
    if p is None:raise ValueError("Unknown profile.")
    names={s["name"] for s in p["skills"]}
    if set(levels)!=names or any(type(x) is not int or not 0<=x<=3 for x in levels.values()):
        raise ValueError("Supply one self-rating (0–3) for every listed skill.")
    total=sum(s["weight"]*3 for s in p["skills"])
    earned=sum(s["weight"]*levels[s["name"]] for s in p["skills"])
    gaps=[{**s,"level":levels[s["name"]],"weighted_gap":s["weight"]*(3-levels[s["name"]])} for s in p["skills"]]
    gaps.sort(key=lambda s:(-s["weighted_gap"],s["name"]))
    return {"profile":p["title"],"score":round(100*earned/total,1),"gaps":gaps,"message":"Illustrative self-assessment against QAMPUS-authored skill templates, not a JECRC requirement or employability prediction."}
