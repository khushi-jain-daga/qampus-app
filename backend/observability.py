"""Process-local aggregate metrics; never retain request data or user identifiers."""
import time,threading,sqlite3
from fastapi import APIRouter,Request
try:
    from . import knowledge_graph as graph
except ImportError:
    import knowledge_graph as graph
router=APIRouter()
lock=threading.Lock()
metrics={}
started=time.monotonic()

async def observe(request:Request,call_next):
    start=time.perf_counter();status=500
    try:
        response=await call_next(request);status=response.status_code;return response
    finally:
        route=request.scope.get("route")
        template=getattr(route,"path","unmatched")
        if isinstance(template,str) and template.startswith("/api/") and template!="/api/intelligence/system":
            elapsed=(time.perf_counter()-start)*1000
            with lock:
                row=metrics.setdefault(template,{"count":0,"errors":0,"client_errors":0,"total_ms":0.0,"max_ms":0.0})
                row["count"]+=1;row["errors"]+=int(status>=500);row["client_errors"]+=int(400<=status<500);row["total_ms"]+=elapsed;row["max_ms"]=max(row["max_ms"],elapsed)

def integrity():
    # Validate an isolated SQLite projection of the current graph, not private account databases.
    with sqlite3.connect(":memory:") as db:
        db.execute("PRAGMA foreign_keys=ON")
        db.executescript("CREATE TABLE nodes(id TEXT PRIMARY KEY); CREATE TABLE edges(a TEXT REFERENCES nodes(id), b TEXT REFERENCES nodes(id), relation TEXT, PRIMARY KEY(a,b,relation));")
        db.executemany("INSERT INTO nodes VALUES(?)",[(k,) for k in graph.NODES])
        db.executemany("INSERT INTO edges VALUES(?,?,?)",graph.EDGES)
        return {"integrity":db.execute("PRAGMA integrity_check").fetchone()[0],"foreign_key_violations":len(db.execute("PRAGMA foreign_key_check").fetchall()),"nodes":len(graph.NODES),"edges":len(graph.EDGES),"scope":"In-memory SQLite projection of public graph; no protected database inspection."}

@router.get("/api/intelligence/system")
def system():
    with lock:
        rows=[{"route":k,"requests":v["count"],"server_errors":v["errors"],"client_errors":v["client_errors"],"mean_ms":round(v["total_ms"]/v["count"],3),"max_ms":round(v["max_ms"],3)} for k,v in sorted(metrics.items())]
    return {"uptime_seconds":round(time.monotonic()-started,1),"requests":sum(r["requests"] for r in rows),"server_errors":sum(r["server_errors"] for r in rows),"routes":rows,"database":integrity(),"scope":"Process-local aggregate response-header timings; resets on restart. Excludes system endpoint, request bodies, credentials, user IDs and streamed body duration."}
