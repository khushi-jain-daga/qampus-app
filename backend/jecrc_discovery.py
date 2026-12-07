"""Bounded public JECRC link discovery. Local operator-run; never follows login forms.
Records URL, source parent, status, content hash and fetch time, not copied page text.
Review terms/robots before running. PDF URLs are inventoried but not downloaded.
"""
import argparse
import hashlib
import json
import re
import time
from collections import deque
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urljoin, urlsplit, urlunsplit, unquote
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.robotparser import RobotFileParser

HOST="jecrcuniversity.edu.in"
AGENT="QampusAcademicResearch/0.1"
MAX_BYTES=2*1024*1024
DENY=re.compile(r"(?:^|[/_.-])(?:login|logout|register|registration|account|student-record|student-list|result|erp|wp-admin|wp-json|wp-login|admin|payment|checkout|cart|password|aadhaar|aadhar|attendance|marksheet|admit-card|merit-list|roll-number|application-form)(?:$|[/_.-])",re.I)
ASSET=re.compile(r"\.(?:jpg|jpeg|png|gif|svg|webp|ico|mp4|mp3|css|js|zip|xlsx?|docx?|pptx?)$",re.I)

def normalize(url, parent="https://"+HOST+"/"):
    try:
        p=urlsplit(urljoin(parent,url))
        if p.scheme!="https" or p.hostname!=HOST or p.username or p.password or p.port not in (None,443) or p.query:return None
        path=p.path or "/"
        decoded=unquote(path)
        if DENY.search(decoded) or ASSET.search(decoded) or "\\" in decoded or ".." in decoded.split("/"):return None
        if decoded.lower().startswith("/wp-content/") and not decoded.lower().endswith(".pdf"):return None
        return urlunsplit(("https",HOST,path,"",""))
    except ValueError:return None

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):return None

class Links(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.urls=[]
    def handle_starttag(self,tag,attrs):
        if tag=="a":
            href=dict(attrs).get("href")
            if href:self.urls.append(href)

def utc():return datetime.now(timezone.utc).isoformat()
def fetch(opener,url,limit=MAX_BYTES):
    with opener.open(Request(url,headers={"User-Agent":AGENT,"Accept":"text/html,text/plain"}),timeout=12) as r:
        data=r.read(limit+1)
        if len(data)>limit:raise ValueError("Response exceeds size limit.")
        return data,r.headers.get_content_type(),r.headers.get_content_charset() or "utf-8"

def load_robots(opener):
    robots=RobotFileParser()
    robots.set_url("https://"+HOST+"/robots.txt")
    try:
        raw,_,encoding=fetch(opener,robots.url,256*1024)
        robots.parse(raw.decode(encoding,errors="replace").splitlines())
    except HTTPError as e:
        if e.code not in (404,410):raise RuntimeError("Robots could not be verified; stopping.") from e
        robots.parse(["User-agent: *","Disallow:"])
    except (URLError,ValueError,LookupError) as e:raise RuntimeError("Robots could not be verified; stopping.") from e
    return robots

def discover(seeds, max_pages=40, max_links=500, delay=2.0):
    if not 1<=max_pages<=150 or not 1<=max_links<=3000 or delay<2:raise ValueError("Invalid crawl bounds.")
    opener=build_opener(NoRedirect())
    robots=load_robots(opener)
    rate=robots.request_rate(AGENT) or robots.request_rate("*")
    delay=max(delay,robots.crawl_delay(AGENT) or robots.crawl_delay("*") or 0,(rate.seconds/rate.requests) if rate and rate.requests else 0)
    queue=deque()
    records={}
    def enqueue(url,parent):
        if not url or url in records or len(records)>=max_links:return
        is_pdf=urlsplit(url).path.lower().endswith(".pdf")
        allowed=robots.can_fetch(AGENT,url)
        records[url]={"url":url,"discovered_from":parent,"kind":"pdf" if is_pdf else "page","status":("blocked_robots" if not allowed else "pdf_link_only" if is_pdf else "queued")}
        if allowed and not is_pdf:queue.append(url)
    for url in seeds:enqueue(normalize(url),None)
    attempts=0
    while queue and attempts<max_pages:
        url=queue.popleft()
        row=records[url]
        attempts+=1
        time.sleep(delay)
        row["checked_at"]=utc()
        try:
            raw,ctype,encoding=fetch(opener,url)
            if ctype not in ("text/html","application/xhtml+xml"):
                row["status"]="non_html_skipped";continue
            row.update(status="fetched",sha256=hashlib.sha256(raw).hexdigest())
            parser=Links()
            parser.feed(raw.decode(encoding,errors="replace"))
            for link in parser.urls:enqueue(normalize(link,url),url)
        except HTTPError as e:
            row.update(status="http_error",http_status=e.code)
            # Do not retry a server that asks us to slow down or blocks access.
            if e.code in (401,403,429,503):break
        except (URLError,ValueError,LookupError,TimeoutError) as e:
            row.update(status="fetch_error",error=type(e).__name__)
    return {"created_at":utc(),"host":HOST,"attempted_pages":attempts,"records":list(records.values()),"scope":"URL inventory only. No PDF contents, private data or complete fact extraction."}

def diff(previous,current):
    old={x["url"]:x for x in previous["records"]}
    return {"new_urls":[x["url"] for x in current["records"] if x["url"] not in old],
        "changed_html":[x["url"] for x in current["records"] if x.get("sha256") and old.get(x["url"],{}).get("sha256") and x["sha256"]!=old[x["url"]]["sha256"]],
        "not_seen_this_run":[u for u in old if u not in {x["url"] for x in current["records"]}]}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--output",required=True,type=Path)
    p.add_argument("--previous",type=Path)
    p.add_argument("--max-pages",type=int,default=40)
    p.add_argument("--max-links",type=int,default=500)
    p.add_argument("--delay",type=float,default=2)
    p.add_argument("--confirm-permission",action="store_true",help="Confirm you reviewed the site's terms and have permission for this crawl.")
    a=p.parse_args()
    if not a.confirm_permission:p.error("Review site terms and permissions first.")
    if a.output.exists():p.error("Use a new snapshot path; existing snapshots are preserved.")
    seed=json.loads(Path(__file__).with_name("jecrc_knowledge_seed.json").read_text(encoding="utf-8"))
    result=discover([s["url"] for s in seed["sources"]],a.max_pages,a.max_links,a.delay)
    if a.previous:result["diff"]=diff(json.loads(a.previous.read_text(encoding="utf-8")),result)
    a.output.parent.mkdir(parents=True,exist_ok=True)
    with a.output.open("x",encoding="utf-8") as f:json.dump(result,f,indent=2)
    print(json.dumps({"attempted_pages":result["attempted_pages"],"discovered":len(result["records"]),"status_counts":{s:sum(x["status"]==s for x in result["records"]) for s in sorted({x["status"] for x in result["records"]})}},indent=2))

if __name__=="__main__":main()
