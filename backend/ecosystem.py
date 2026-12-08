"""Public ecosystem catalogue and transparent content-based recommendation."""
import json,re,math
from pathlib import Path
from urllib.parse import urlparse
from collections import Counter
from fastapi import APIRouter,Query

DATA=json.loads((Path(__file__).resolve().parent.parent/"constants"/"jecrc-ecosystem.json").read_text(encoding="utf-8"))
RECORDS=DATA["records"]
SOURCES=DATA["sources"]
CATEGORIES=Counter(r["category"] for r in RECORDS)
assert len({r["id"] for r in RECORDS})==len(RECORDS)
for r in RECORDS:
    assert r["source"] in SOURCES and r["tags"] and r["name"] and r["role"]
    for key in ("image","linkedin"):
        if r.get(key):
            parsed=urlparse(r[key])
            assert parsed.scheme=="https" and (parsed.hostname=="jecrcuniversity.edu.in" if key=="image" else parsed.hostname in ("www.linkedin.com","in.linkedin.com"))
router=APIRouter()

def words(s):
    return set(re.findall(r"[a-z0-9]+",s.lower()))

def enrich(r):
    return {**r,"evidence":SOURCES[r["source"]]}

def recommend(query="",category="All",limit=20):
    # Inverse document frequency prioritizes specific interests over generic ones.
    q=words(query)
    docs=[words(" ".join([r["name"],r["role"],r["organization"],r["category"],*r["tags"]])) for r in RECORDS]
    df=Counter(t for d in docs for t in d)
    idf={t:math.log((len(docs)+1)/(df[t]+1))+1 for t in q}
    ranked=[]
    for r,d in zip(RECORDS,docs):
        if category!="All" and r["category"]!=category:continue
        matched=q&d
        if q and not matched:continue
        tag_matches=q&set(r["tags"])
        score=sum(idf[t] for t in matched)+sum(idf[t] for t in tag_matches)
        ranked.append({**enrich(r),"matched_terms":sorted(matched),"matched_interests":sorted(tag_matches),"score":round(score,3)})
    ranked.sort(key=lambda x:(-x["score"],x["name"].casefold(),x["id"]))
    return {"total":len(ranked),"results":ranked[:limit],"algorithm":"IDF-weighted token matching with interest-tag boost","scope":DATA["note"]}

@router.get("/api/ecosystem/search")
def search(q:str=Query(default="",max_length=300),category:str=Query(default="All",max_length=40),limit:int=Query(default=20,ge=1,le=100)):
    return recommend(q,category,limit)

@router.get("/api/ecosystem/inventory")
def inventory():
    return {"records":len(RECORDS),"categories":dict(CATEGORIES),"sources":len(SOURCES),"reviewed":DATA["reviewed"],"scope":DATA["note"]}

def knowledge_extension():
    sources=[{"id":"ecosystem-source-"+k,"title":v["title"],"url":v["url"],"category":"ecosystem","authority":"official university website","reviewed_on":DATA["reviewed"],"access":"public webpage","status":"published_snapshot","note":DATA["note"]} for k,v in SOURCES.items()]
    facts=[]
    for r in RECORDS:
        suffix=(" — "+r["organization"]) if r["organization"] else ""
        facts.append({"id":r["id"],"source_id":"ecosystem-source-"+r["source"],"title":r["name"]+" | "+r["category"],"summary":r["name"]+": "+r["role"]+suffix+". JECRC-published "+r["category"].lower()+" listing; snapshot, not current employment or availability verification.","keywords":" ".join([r["category"],r["organization"],*r["tags"]]),"session":None,"status":"published_snapshot","campus":"Jaipur","reviewed_on":r["reviewed"],"ecosystem_category":r["category"],"organization":r["organization"],"entity_name":r["name"]})
    return sources,facts
