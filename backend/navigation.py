"""Use source-backed destinations; do not invent walkable paths."""
from urllib.parse import urlencode
import heapq
try:
    from .jecrc_knowledge import DATA,with_source
except ImportError:
    from jecrc_knowledge import DATA,with_source

def destinations():
    return [with_source(f) for f in DATA["facts"] if f.get("value",{}).get("type") in ("campus_resource","local_place")]
def nearby(category=None):
    return [x for x in destinations() if x["value"]["type"]=="local_place" and (not category or category==x["value"]["category"])]
def destination(record_id):
    f=next((x for x in destinations() if x["id"]==record_id),None)
    if not f:return None
    v=f["value"]
    if v["type"]=="local_place":return {"record":f,"map_url":v["map_url"],"message":"Third-party location search. Verify the listing before travelling."}
    building=v.get("building")
    return {"record":f,"map_url":"https://www.google.com/maps/search/?"+urlencode({"api":1,"query":building+", JECRC University Vidhani Jaipur"}) if building else None,"message":"Building search only; no validated indoor walking path."}
def shortest_path(nodes,edges,start,end):
    # Generic algorithm for a future surveyed graph; no JECRC edges claimed.
    if start not in nodes or end not in nodes:raise ValueError("Unknown node")
    adj={n:[] for n in nodes}
    for a,b,weight in edges:
        if a not in adj or b not in adj or weight<=0:raise ValueError("Invalid edge")
        adj[a].append((b,weight));adj[b].append((a,weight))
    queue=[(0,start,[start])];seen=set()
    while queue:
        cost,n,path=heapq.heappop(queue)
        if n in seen:continue
        seen.add(n)
        if n==end:return {"distance":cost,"path":path}
        for v,w in adj[n]:
            if v not in seen:heapq.heappush(queue,(cost+w,v,path+[v]))
    return None
