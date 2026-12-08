"""Evidence graph and portable SQLite export for the JECRC seed.
Relationships reflect explicit source identifiers and exact school/scheme keys.
No inferred person identity, social links, or private data.
"""
import argparse
import json
import sqlite3
from pathlib import Path
from collections import Counter
from hashlib import sha256
try:
    from .jecrc_knowledge import DATA
except ImportError:
    from jecrc_knowledge import DATA

def build_graph(data):
    nodes={}
    edges=set()
    def node(id,kind,label):
        if id in nodes:
            raise ValueError("Duplicate node: "+id)
        nodes[id]={"id":id,"kind":kind,"label":label}
    def edge(a,b,relation):
        if a not in nodes or b not in nodes:
            raise ValueError("Dangling relationship")
        edges.add((a,b,relation))
    for s in data["sources"]:
        node(s["id"],"source",s["title"])
    schools={}
    for school in data["schools"]:
        node(school["id"],"school",school["name"])
        schools[school["name"]]=school["id"]
        edge(school["id"],school["source_id"],"supported_by")
    for f in data["fees"]:
        node(f["id"],"fee",f["programme"])
        edge(f["id"],f["source_id"],"supported_by")
        if f["school"] in schools:
            edge(f["id"],schools[f["school"]],"fee_listed_under")
    for f in data["facts"]:
        node(f["id"],"fact",f["title"])
        edge(f["id"],f["source_id"],"supported_by")
    # Connect public ecosystem records only through explicitly listed organization names.
    # Exact normalization, no fuzzy identity resolution or invented employment.
    for f in data["facts"]:
        category=f.get("ecosystem_category")
        if not category:continue
        org=f.get("entity_name","") if category=="Companies" else f.get("organization","")
        if not org or org in ("Independent","JECRC University"):continue
        oid="organization:"+sha256(org.casefold().strip().encode()).hexdigest()[:20]
        if oid not in nodes:node(oid,"organization",org)
        edge(f["id"],oid,"listed_corporate_collaborator" if category=="Companies" else "published_organization")
    schemes={}
    for c in data.get("curriculum",[]):
        key=(c["programme"],c["cohort"])
        if key not in schemes:
            sid="scheme:"+str(len(schemes)+1)
            schemes[key]=sid
            node(sid,"scheme",c["programme"]+" | "+c["cohort"])
        node(c["id"],"course",c["title"]+" | semester "+str(c["semester"]))
        edge(c["id"],c["source_id"],"supported_by")
        edge(c["id"],schemes[key],"part_of_scheme")
    return nodes,sorted(edges)

NODES,EDGES=build_graph(DATA)

def stats():
    return {"nodes":len(NODES),"edges":len(EDGES),"node_types":dict(Counter(n["kind"] for n in NODES.values())),"relationship_types":dict(Counter(e[2] for e in EDGES)),"scope":"Derived links, not extra independently sourced facts."}

def related(record_id,limit=40):
    if record_id not in NODES:
        raise ValueError("Unknown record ID.")
    matches=[]
    for a,b,r in EDGES:
        if a==record_id or b==record_id:
            other=b if a==record_id else a
            matches.append({"node":NODES[other],"relationship":r,"direction":"out" if a==record_id else "in"})
    matches.sort(key=lambda x:(x["relationship"],x["node"]["label"],x["node"]["id"]))
    return {"node":NODES[record_id],"total_relationships":len(matches),"related":matches[:limit]}

def export_sqlite(path,data=DATA):
    # Explicitly reserve a new path. Never overwrite a previous database.
    path=Path(path)
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open("xb"):pass
    conn=None
    try:
        nodes,edges=build_graph(data)
        conn=sqlite3.connect(path)
        conn.execute("PRAGMA foreign_keys=ON")
        conn.executescript("""
        CREATE TABLE nodes(id TEXT PRIMARY KEY, kind TEXT NOT NULL, label TEXT NOT NULL);
        CREATE TABLE edges(from_id TEXT REFERENCES nodes(id),to_id TEXT REFERENCES nodes(id),relation TEXT NOT NULL,PRIMARY KEY(from_id,to_id,relation));
        CREATE INDEX edges_target ON edges(to_id,relation);
        CREATE TABLE records(id TEXT PRIMARY KEY REFERENCES nodes(id), source_id TEXT REFERENCES nodes(id), payload TEXT NOT NULL);
        CREATE INDEX records_source ON records(source_id);
        CREATE TABLE metadata(key TEXT PRIMARY KEY,value TEXT NOT NULL);
        """)
        with conn:
            conn.executemany("INSERT INTO nodes VALUES(?,?,?)",[(n["id"],n["kind"],n["label"]) for n in nodes.values()])
            conn.executemany("INSERT INTO edges VALUES(?,?,?)",edges)
            rows=[(r["id"],r.get("source_id"),json.dumps(r,ensure_ascii=False)) for t in ("sources","schools","fees","facts","curriculum") for r in data.get(t,[])]
            conn.executemany("INSERT INTO records VALUES(?,?,?)",rows)
            conn.executemany("INSERT INTO metadata VALUES(?,?)",[("schema_version",str(data["schema_version"])),("reviewed_on",data["reviewed_on"]),("method",data["method"]),("curriculum_semesters",json.dumps(data.get("curriculum_semesters",[])))])
        if conn.execute("PRAGMA integrity_check").fetchone()[0]!="ok" or conn.execute("PRAGMA foreign_key_check").fetchall():
            raise ValueError("SQLite integrity verification failed")
        return {"records":len(rows),"nodes":len(nodes),"edges":len(edges)}
    except Exception:
        if conn:conn.close();conn=None
        path.unlink(missing_ok=True)
        raise
    finally:
        if conn:conn.close()

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--output",required=True,type=Path)
    a=p.parse_args()
    print(json.dumps(export_sqlite(a.output),indent=2))
