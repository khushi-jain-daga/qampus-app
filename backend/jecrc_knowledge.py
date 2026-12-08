"""Curated JECRC public-source knowledge engine. No invented answers."""
import json
import re
from pathlib import Path
from collections import Counter
DATA = json.loads(Path(__file__).with_name("jecrc_knowledge_seed.json").read_text(encoding="utf-8"))
try:
    from .ecosystem import knowledge_extension
except ImportError:
    from ecosystem import knowledge_extension
_extra_sources,_extra_facts=knowledge_extension()
DATA["sources"].extend(_extra_sources)
DATA["facts"].extend(_extra_facts)
DATA["reviewed_on"]=max(DATA["reviewed_on"],"2026-12-08")
SOURCES = {s["id"]:s for s in DATA["sources"]}
STOP = set("what is the a an of for to in on at and or my how much me tell please jecrc university about i can do does which are fees fee".split())

def tokens(s):
    s=s.lower().replace("b.tech","btech").replace("m.tech","mtech").replace("b.sc","bsc").replace("m.sc","msc").replace("b.com","bcom")
    return set(re.findall(r"[a-z0-9]+",s))-STOP

def with_source(record):
    return {**record,"source":SOURCES[record["source_id"]]}

def inventory():
    return {"reviewed_on":DATA["reviewed_on"],"counts":{k:len(DATA[k]) for k in ("sources","schools","fees","facts","curriculum")},"source_categories":dict(Counter(s["category"] for s in DATA["sources"])),"scope":DATA["method"]}

def search(query, category=None, session=None, limit=10):
    q=tokens(query)
    if not q:return {"decision":"clarify","message":"Specify a programme, facility, policy or topic.","results":[]}
    rows=[]
    if category in (None,"fee"):
        for f in DATA["fees"]:
            if session and session!=f["session"]:continue
            words=tokens(f["programme"])
            # Do not boost matches using the school name.
            overlap=q & words
            if overlap: rows.append((len(overlap)/len(q)+0.2*len(overlap)/len(words), "fee",f))
    if category in (None,"fact"):
        for f in DATA["facts"]:
            if session and f["session"]!=session:continue
            words=tokens(f["title"]+" "+f["keywords"]+" "+f["summary"])
            overlap=q & words
            if overlap:rows.append((len(overlap)/len(q)+0.2*len(overlap)/len(words),"fact",f))
    if category in (None,"school") and not session:
        for f in DATA["schools"]:
            words=tokens(f["name"])
            overlap=q & words
            if overlap:rows.append((len(overlap)/len(q)+0.2*len(overlap)/len(words),"school",f))
    rows.sort(key=lambda r:(-r[0],r[2]["id"]))
    if not rows or rows[0][0]<0.5:
        return {"decision":"abstain","message":"No sufficiently relevant curated record. Consult the official source directory.","results":[]}
    results=[{"kind":k,"score":round(score,3),**with_source(f)} for score,k,f in rows[:limit] if score>=0.5]
    conflict=any(r.get("status")=="conflict" for r in results)
    return {"decision":"verify" if conflict else "evidence_matches","message":"Conflicting source wording or snapshot; verify with JECRC." if conflict else "Candidate evidence, not a verified personal entitlement or live answer.","results":results}

def compare_fee(record_id, years, annual_extra=0):
    f=next((f for f in DATA["fees"] if f["id"]==record_id),None)
    if not f:raise ValueError("Unknown programme fee record.")
    if years not in f["duration_options"]:raise ValueError("Select a duration listed in the source.")
    if not isinstance(annual_extra,int) or not 0<=annual_extra<=10000000:raise ValueError("Invalid additional annual budget.")
    # N/A one-time fee is not assumed to be zero; total is explicitly conditional.
    return {"programme":with_source(f),"years":years,"annual_extra":annual_extra,"academic_subtotal":f["annual"]*years,"estimated_total":(f["annual"]+annual_extra)*years+f["one_time"] if f["one_time"] is not None else None,"assumptions":"Constant 2026–27 fee over selected duration; no scholarship, escalation or unlisted charges. User enters hostel and other expenses. N/A one-time fee remains unknown."}

def curriculum(programme=None, cohort=None, semester=None):
    """No extrapolation from one specialisation or cohort to another."""
    if not programme or not cohort:
        return {"decision":"clarify","message":"Select a programme and entry cohort; course schemes vary.","available":[{"programme":"B.Tech CSE Cyber Security (EC-Council)","cohort":"2024-2028"}],"results":[]}
    rows=[r for r in DATA["curriculum"] if r["programme"].casefold()==programme.strip().casefold() and r["cohort"]==cohort and (semester is None or r["semester"]==semester)]
    if not rows:
        return {"decision":"abstain","message":"No matching verified-scope course structure in the current database.","results":[]}
    summaries=[s for s in DATA["curriculum_semesters"] if semester is None or s["semester"]==semester]
    conflict=any(s["status"]=="conflict" for s in summaries)
    return {"decision":"verify" if conflict else "evidence_matches","message":"Printed semester-II total differs from individual credits; ask the academic office." if conflict else "Batch-specific source table; PDF visual verification still required.","results":[with_source(r) for r in rows],"semester_totals":summaries}
