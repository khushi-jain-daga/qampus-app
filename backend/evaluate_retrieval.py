"""Reproducible curated-corpus evaluation, NOT external factual validation.
Cases authored against the existing JECRC seed; no claim of held-out evaluation.
"""
import json
import statistics
import time
from collections import Counter
from datetime import date
from pathlib import Path
try:
    from . import selective_retrieval as r
except ImportError:
    import selective_retrieval as r

CASES=json.loads(Path(__file__).with_name("evaluation_cases.json").read_text(encoding="utf-8"))
AS_OF=date(2026,12,8)

def baseline(q):
    # Similarity-only top-1, no context, conflict logic or abstention.
    v=r.unit(Counter(r.words(q)),r.WI)
    candidates=sorted(((r.dot(v,w),row["record"]["id"]) for w,row in zip(r.WV,r.ROWS)),key=lambda x:(-x[0],x[1]))
    return [candidates[0][1]] if candidates and candidates[0][0]>0 else []

def evaluate():
    details=[]
    for c in CASES:
        t=time.perf_counter()
        a=r.answer(c["query"],as_of=AS_OF,**c["context"])
        elapsed=(time.perf_counter()-t)*1000
        ids=[s["id"] for s in a["sources"]]
        expected=set(c["expected_ids"])
        action_ok=a["action"] in c["actions"]
        hit=bool(expected.intersection(ids)) if expected else not ids
        b=baseline(c["query"])
        b_hit=bool(expected.intersection(b)) if expected else not b
        # Joint criterion is deliberately stricter than evidence hit alone.
        details.append({"id":c["id"],"category":c["category"],"query":c["query"],"expected_actions":c["actions"],"actual_action":a["action"],"expected_ids":c["expected_ids"],"actual_ids":ids,"action_ok":action_ok,"evidence_ok":hit,"joint_ok":action_ok and hit,"baseline_ids":b,"baseline_evidence_ok":b_hit,"latency_ms":round(elapsed,3)})
    n=len(details)
    applicable=[x for x in details if x["expected_ids"]]
    return {"cases":n,"action_correct":sum(x["action_ok"] for x in details),"joint_correct":sum(x["joint_ok"] for x in details),"evidence_cases":len(applicable),"selective_evidence_hits":sum(x["evidence_ok"] for x in applicable),"baseline_evidence_hits":sum(x["baseline_evidence_ok"] for x in applicable),"median_ms":round(statistics.median(x["latency_ms"] for x in details),3),"scope":"Developer-authored curated-corpus regression set, labels derived from seed; no independent fact verification or held-out generalization. Baseline top-1 versus selective up-to-4 (curriculum may return more), so hit rates are not equal-depth comparisons. Timing is in-process only.","details":details}

if __name__=="__main__":
    print(json.dumps(evaluate(),indent=2,ensure_ascii=False))
