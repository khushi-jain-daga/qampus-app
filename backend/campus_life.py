"""Non-academic decision support. No user-data retention or external calls."""
import re
try:
    from .jecrc_knowledge import DATA, with_source
except ImportError:
    from jecrc_knowledge import DATA, with_source

SERVICES=[f for f in DATA["facts"] if f.get("value",{}).get("type")=="service_route"]
HOUSING=[f for f in DATA["facts"] if f.get("value",{}).get("housing_type")]

def normalized(s):
    return " ".join(re.findall(r"[a-z0-9]+",s.lower()))

def route(query):
    q=normalized(query)
    scored=[]
    for f in SERVICES:
        v=f["value"]
        matches=[normalized(p) for p in v["phrases"] if " "+normalized(p)+" " in " "+q+" "]
        if matches:
            score=max(len(p.split()) for p in matches)
            scored.append((int(v["urgent"]),score,f))
    scored.sort(key=lambda x:(-x[0],-x[1],x[2]["id"]))
    if not scored:
        return {"decision":"clarify","message":"No clear service match. Use the official Single Window portal or select a service from the directory.","results":[]}
    top=scored[0][:2]
    # Never hide a matched safety channel behind a routine query.
    matches=[with_source(f) for urgent,score,f in scored if (urgent,score)==top or urgent]
    return {"decision":"safety_resources" if top[0] else "clarify" if len(matches)>1 else "suggest_route",
            "message":"If immediate danger exists, call 112; this is resource guidance, not emergency triage." if top[0] else "Suggested starting points only. Official offices decide eligibility and procedure.",
            "results":matches[:8]}

def housing(budget=None,location="all",gender="all",annual_extra=0):
    rows=[]
    for f in HOUSING:
        v=f["value"]
        if location!="all" and location!=v["housing_type"]:continue
        if gender!="all" and v["gender"] not in (gender,"unspecified"):continue
        # Installment sum is the published first-year payable figure;
        # off-campus registration split is unknown, not presumed zero.
        published=v["first_installment_inr"]+v["second_installment_inr"]
        estimate=published+annual_extra
        if budget is not None and estimate>budget:continue
        rows.append({"record":with_source(f),"published_installment_total":published,"estimated_total":estimate,
                     "monthly_equivalent":round(estimate/v["months"],2),"gender_confirm":v["gender"]=="unspecified",
                     "availability":"unknown"})
    rows.sort(key=lambda x:(x["estimated_total"],x["record"]["id"]))
    return {"results":rows,"assumptions":"2026–27 published ten-month charges, plus user-entered annual extras. Actual electricity, GST, summer charges and availability must be confirmed; off-campus registration breakdown unspecified. Monthly equivalent is not a monthly payment plan."}
