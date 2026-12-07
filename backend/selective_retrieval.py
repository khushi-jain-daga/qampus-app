"""Sparse retrieval inspired by the research paper, not its evaluated benchmark.
Extractive evidence summaries only; no generative model required.
"""
import re
import math
from collections import Counter
from datetime import date
from datetime import datetime,timezone,timedelta
try:
    from .jecrc_knowledge import DATA, with_source, curriculum
    from .campus_life import route
except ImportError:
    from jecrc_knowledge import DATA, with_source, curriculum
    from campus_life import route

STOP=set("the a an in of on at to for and or my i is are do does can could please tell me what how which jecrc university about have has".split())
def words(s):
    s=s.lower().replace("b.tech","btech").replace("m.tech","mtech")
    return [w for w in re.findall(r"[a-z0-9]+",s) if w not in STOP]
def chars(s):
    s=" ".join(words(s))
    return [s[i:i+3] for i in range(len(s)-2)]
def unit(count,idf):
    weighted={k:(1+math.log(v))*idf[k] for k,v in count.items() if k in idf}
    norm=math.sqrt(sum(v*v for v in weighted.values()))
    return {k:v/norm for k,v in weighted.items()} if norm else {}
def index(rows,tokenizer):
    counts=[Counter(tokenizer(r["search_text"])) for r in rows]
    df=Counter(k for c in counts for k in c)
    idf={k:math.log((1+len(rows))/(1+n))+1 for k,n in df.items()}
    return idf,[unit(c,idf) for c in counts]
def dot(a,b):return sum(v*b.get(k,0) for k,v in a.items())
ROWS=[]
for f in DATA["facts"]:
    ROWS.append({"kind":"fact","record":f,"search_text":f["title"]+" "+f["title"]+" "+f["keywords"]+" "+f["summary"],"text":f["summary"]})
for f in DATA["fees"]:
    text=f'{f["programme"]}: INR {f["annual"]:,} annual academic fees for {f["session"]}; one-time charge '+(f'INR {f["one_time"]:,}' if f["one_time"] is not None else "not specified")+"."
    ROWS.append({"kind":"fee","record":f,"search_text":f["programme"]+" fee fees tuition cost annual","text":text})
for f in DATA["schools"]:
    ROWS.append({"kind":"school","record":f,"search_text":f["name"],"text":f["name"]+" is listed in the university disclosure."})
WI,WV=index(ROWS,words)
CI,CV=index(ROWS,chars)

def answer(query,session=None,programme=None,cohort=None,semester=None,as_of=None):
    now=as_of or datetime.now(timezone(timedelta(hours=5,minutes=30))).date()
    q=set(words(query))
    def result(action,text,sources=()):
        return {"action":action,"text":text,"sources":list(sources),"provider":"selective-evidence","verified":False,"as_of":now.isoformat()}
    safety=route(query)
    if safety["decision"]=="safety_resources":
        return result("answer",safety["message"]+"\n"+"\n".join(f["summary"] for f in safety["results"]),[{"id":f["id"],"title":f["title"],"url":f["source"]["url"]} for f in safety["results"]])
    if q & {"curriculum","syllabus","subjects","credits"} and not q & {"scholarship","fee","fees"}:
        c=curriculum(programme,cohort,semester)
        lines=[f'{r["title"]} — {r["credits"]} credits (semester {r["semester"]})' for r in c["results"]]
        src=[{"id":r["id"],"title":r["title"],"url":r["source"]["url"],"page":r["source_page"]} for r in c["results"]]
        return result({"clarify":"clarify","abstain":"abstain","verify":"verify"}.get(c["decision"],"answer"),c["message"]+"\n"+"\n".join(lines),src)
    if not q:return result("clarify","Please specify a university topic.")
    if q & {"deadline","last","date","when","today","tomorrow","open","currently","latest"} and q & {"viva","project","exam","admission","registration","application","internship","event","scholarship"}:
        return result("abstain","I cannot establish a current deadline or live opening from the curated snapshots. Check the official current notice.")
    if safety["decision"]=="suggest_route" and q & {"complaint","deducted","password","transcript","certificate","dues","problem","refund"}:
        return result("answer",safety["message"]+"\n"+"\n".join(f["summary"] for f in safety["results"]),[{"id":f["id"],"title":f["title"],"url":f["source"]["url"]} for f in safety["results"]])
    qw=unit(Counter(words(query)),WI);qc=unit(Counter(chars(query)),CI)
    fee_intent=bool(q & {"fee","fees","tuition","cost"}) and bool(q & {"btech","mtech","bca","mca","mba","bba","bcom"})
    ranked=[]
    for i,r in enumerate(ROWS):
        f=r["record"]
        if fee_intent and r["kind"]!="fee":continue
        if session and f.get("session") and f["session"]!=session:continue
        try:
            if f.get("reviewed_on") and date.fromisoformat(f["reviewed_on"])>now:continue
        except ValueError:continue
        overlap=q & set(words(r["search_text"]))
        if not overlap:continue
        score=.75*dot(qw,WV[i])+.25*dot(qc,CV[i])
        if score>=.18:ranked.append((score,r))
    ranked.sort(key=lambda x:(-x[0],x[1]["record"]["id"]))
    if not ranked or ranked[0][0]<.22:return result("abstain","No sufficiently relevant evidence in the public knowledge index.")
    selected=[(s,r) for s,r in ranked[:4] if s>=ranked[0][0]*.7]
    if fee_intent and len(selected)>1 and selected[1][0]>=selected[0][0]*.85:
        action="clarify";prefix="Multiple programme fee records match. Specify the exact specialization."
    elif any(r["record"].get("status")=="conflict" for _,r in selected):
        action="verify";prefix="The matching evidence includes a documented ambiguity. Confirm with JECRC."
    else:
        action="answer";prefix="Matching source records (not a live or personalized determination):"
    lines=[];sources=[]
    for s,r in selected:
        f=with_source(r["record"])
        lines.append(f'[{len(sources)+1}] {r["text"]}'+(f' Session: {f["session"]}.' if f.get("session") else ""))
        sources.append({"id":f["id"],"title":f.get("title",f.get("programme",f.get("name"))),"url":f["source"]["url"],"status":f.get("status","published_schedule"),"reviewed_on":f.get("reviewed_on",f["source"].get("reviewed_on")),"score":round(s,3)})
    return result(action,prefix+"\n"+"\n".join(lines),sources)
