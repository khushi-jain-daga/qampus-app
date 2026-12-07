"""Read-only dataset audit plus operator-local review ledger.
Proposals never modify the running seed. Publication requires reviewed Git commit.
"""
import argparse
import hashlib
import json
import sqlite3
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
try:
    from .jecrc_knowledge import DATA
    from .knowledge_graph import stats
except ImportError:
    from jecrc_knowledge import DATA
    from knowledge_graph import stats

TABLES=("schools","fees","facts","curriculum")
def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(",",":"))
def digest(x):return hashlib.sha256(canonical(x).encode()).hexdigest()
def audit(data=DATA):
    source_ids={s["id"] for s in data["sources"]}
    records=[r for t in TABLES for r in data.get(t,[])]
    all_ids=[s["id"] for s in data["sources"]]+[r["id"] for r in records]
    conflicts=[{"id":r["id"],"title":r.get("title",r.get("name","")),"source_id":r["source_id"]} for r in records if r.get("status")=="conflict"]
    issues=[{"type":"curriculum_credit_discrepancy",**s} for s in data.get("curriculum_semesters",[]) if s.get("status")=="conflict"]
    return {"dataset_sha256":digest(data),"reviewed_on":data["reviewed_on"],"counts":{"sources":len(data["sources"]),**{t:len(data.get(t,[])) for t in TABLES}},"duplicate_ids":[k for k,n in Counter(all_ids).items() if n>1],"missing_sources":[r["id"] for r in records if r.get("source_id") not in source_ids],"source_status":dict(Counter(s.get("status","unknown") for s in data["sources"])),"record_status":dict(Counter(r.get("status","unspecified") for r in records)),"conflicts":conflicts,"curriculum_issues":issues,"unavailable_sources":[s for s in data["sources"] if "unavailable" in s.get("status","")],"graph":stats() if data is DATA else None,"scope":"Structural checks only. Review dates do not establish current validity or factual accuracy."}

def find(record_id):
    for t in TABLES:
        for r in DATA.get(t,[]):
            if r["id"]==record_id:return r
    raise ValueError("Unknown record ID")

def ledger(path):
    path=Path(path);path.parent.mkdir(parents=True,exist_ok=True)
    db=sqlite3.connect(path);db.row_factory=sqlite3.Row
    db.executescript("""CREATE TABLE IF NOT EXISTS proposals(id INTEGER PRIMARY KEY,record_id TEXT NOT NULL,base_hash TEXT NOT NULL,base_json TEXT NOT NULL,proposed_json TEXT NOT NULL,reason TEXT NOT NULL,created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS decisions(id INTEGER PRIMARY KEY,proposal_id INTEGER NOT NULL UNIQUE REFERENCES proposals(id),decision TEXT NOT NULL CHECK(decision IN ('approve','reject')),reason TEXT NOT NULL,created_at TEXT NOT NULL);""")
    db.execute("PRAGMA foreign_keys=ON")
    return db
def now():return datetime.now(timezone.utc).isoformat()
def propose(path,record_id,changes,reason):
    record=find(record_id)
    if not isinstance(changes,dict) or not changes or set(changes)-{"title","summary","keywords","status"} or any(not isinstance(v,str) or not v.strip() or len(v)>3000 for v in changes.values()):raise ValueError("Only nonempty descriptive text fields may be proposed.")
    if any(k not in record for k in changes):raise ValueError("Cannot add unsupported fields.")
    if "status" in changes and changes["status"] not in {"reported","conditional","historical","directory","conflict"}:raise ValueError("Unsupported status")
    if not reason.strip() or len(reason)>1000:raise ValueError("Supply review rationale.")
    proposed={**record,**changes}
    if proposed==record:raise ValueError("No changes.")
    db=ledger(path)
    try:
        with db:
            c=db.execute("INSERT INTO proposals(record_id,base_hash,base_json,proposed_json,reason,created_at) VALUES(?,?,?,?,?,?)",(record_id,digest(record),canonical(record),canonical(proposed),reason,now()))
            return c.lastrowid
    finally:db.close()
def decide(path,id,decision,reason):
    if decision not in ("approve","reject") or not reason.strip() or len(reason)>1000:raise ValueError("Supply valid decision and reason.")
    db=ledger(path)
    try:
        with db:
            row=db.execute("SELECT * FROM proposals WHERE id=?",(id,)).fetchone()
            if not row:raise ValueError("Unknown proposal")
            if decision=="approve" and row["base_hash"]!=digest(find(row["record_id"])):raise ValueError("Source record changed; re-review required.")
            try:db.execute("INSERT INTO decisions(proposal_id,decision,reason,created_at) VALUES(?,?,?,?)",(id,decision,reason,now()))
            except sqlite3.IntegrityError as exc:raise ValueError("Proposal already decided") from exc
    finally:db.close()
def history(path):
    db=ledger(path)
    try:return [dict(r) for r in db.execute("SELECT p.*,d.decision,d.reason AS decision_reason,d.created_at AS decided_at FROM proposals p LEFT JOIN decisions d ON p.id=d.proposal_id ORDER BY p.id DESC")]
    finally:db.close()
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--db",default="local_data/knowledge-review.sqlite")
    sub=p.add_subparsers(dest="command",required=True)
    sub.add_parser("audit");sub.add_parser("history")
    a=sub.add_parser("propose");a.add_argument("record_id");a.add_argument("--changes",required=True);a.add_argument("--reason",required=True)
    a=sub.add_parser("decide");a.add_argument("id",type=int);a.add_argument("decision",choices=["approve","reject"]);a.add_argument("--reason",required=True)
    a=p.parse_args()
    if a.command=="audit":result=audit()
    elif a.command=="history":result=history(a.db)
    elif a.command=="propose":result={"proposal":propose(a.db,a.record_id,json.loads(a.changes),a.reason)}
    else:decide(a.db,a.id,a.decision,a.reason);result={"decision":a.decision,"published":False}
    print(json.dumps(result,ensure_ascii=False,indent=2))
