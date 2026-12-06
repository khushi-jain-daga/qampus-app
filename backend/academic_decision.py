"""Qampus 2.0: selective academic decision layer (synthetic demonstration).
No institutional facts are inferred from these fictional test notices.
"""
from dataclasses import dataclass
from datetime import date
import re

@dataclass(frozen=True)
class Notice:
    id: str
    topic: str
    branch: str
    semester: int
    published: date
    deadline: date
    authority: int = 2
    supersedes: str = ""
    valid_until: date | None = None

def d(s):
    return date.fromisoformat(s)

DEMO_NOTICES = (
    Notice("DEMO-01", "project", "ALL", 7, d("2026-11-20"), d("2026-12-09")),
    Notice("DEMO-02", "project", "CSE", 7, d("2026-12-05"), d("2026-12-12"), supersedes="DEMO-01"),
    Notice("DEMO-03", "project", "ECE", 7, d("2026-12-06"), d("2026-12-14"), supersedes="DEMO-01"),
    Notice("DEMO-04", "internship", "ALL", 7, d("2026-11-25"), d("2026-12-16")),
    Notice("DEMO-05", "scholarship", "ALL", 7, d("2026-12-02"), d("2026-12-20")),
    Notice("DEMO-06", "scholarship", "ALL", 7, d("2026-12-03"), d("2026-12-22")),
    Notice("DEMO-07", "registration", "ALL", 7, d("2026-10-01"), d("2026-10-10"), valid_until=d("2026-10-10")),
    Notice("DEMO-08", "project", "CSE", 7, d("2026-12-10"), d("2026-12-18"), supersedes="DEMO-02"),
    Notice("DEMO-09", "project", "CSE", 7, d("2026-12-06"), d("2026-12-25"), authority=1),
)
ALIASES = {
    "project": {"project", "viva", "dissertation", "capstone"},
    "internship": {"internship", "training"},
    "scholarship": {"scholarship", "bursary"},
    "registration": {"registration", "enrolment", "enrollment"},
}
DATE_WORDS = {"deadline", "date", "when", "due", "last", "until", "submit", "submission", "schedule"}

def _select(records, branch):
    scoped = [n for n in records if n.branch in ("ALL", branch)]
    # Only applicable successors may override a notice, and never a higher-authority notice.
    superseded = {n.supersedes for n in scoped if n.supersedes and
                  any(o.id == n.supersedes and n.authority >= o.authority for o in scoped)}
    scoped = [n for n in scoped if n.id not in superseded]
    if not scoped:
        return []
    strength = max((n.authority, n.branch != "ALL") for n in scoped)
    return [n for n in scoped if (n.authority, n.branch != "ALL") == strength]

def decide(query: str, branch: str | None = None, semester: int | None = None,
           as_of: date | None = None, records=DEMO_NOTICES):
    as_of = as_of or d("2026-12-07")
    tokens = set(re.findall(r"[a-z]+", query.lower()))
    topics = [t for t, words in ALIASES.items() if words & tokens]
    def result(action, text, evidence=()):
        return {"action": action, "text": text, "verified": False,
                "provider": "selective-demo", "demo": True, "as_of": as_of.isoformat(),
                "sources": [{"id": n.id, "topic": n.topic, "branch": n.branch,
                             "semester": n.semester, "published": n.published.isoformat(),
                             "deadline": n.deadline.isoformat(), "authority": n.authority}
                            for n in evidence]}
    if not topics or not (tokens & DATE_WORDS):
        return result("abstain", "No supported deadline evidence in the fictional demo corpus.")
    if len(topics) != 1:
        return result("clarify", "Which deadline do you mean? Ask about one topic at a time.")
    if semester is None:
        return result("clarify", "Which semester applies? Select your semester before asking again.")
    eligible = [n for n in records if n.topic == topics[0] and n.semester == semester
                and n.published <= as_of and (n.valid_until is None or as_of <= n.valid_until)]
    if not eligible:
        return result("abstain", "No applicable, currently valid notice exists in the demo corpus.")
    branch = branch.upper().strip() if branch else None
    if branch and branch not in {"CSE", "ECE", "OTHER"}:
        return result("clarify", "Select CSE, ECE or Other for the fictional demonstration.")
    if branch is None:
        choices = [_select(eligible, b) for b in ("CSE", "ECE", "OTHER")]
        outcomes = [{n.deadline for n in c} for c in choices]
        if any(o != outcomes[0] for o in outcomes[1:]):
            return result("clarify", "The applicable deadline differs by branch. Select CSE, ECE or Other.")
        selected = list({n.id: n for c in choices for n in c}.values())
    else:
        selected = _select(eligible, branch)
    if not selected:
        return result("abstain", "No notice applies to this student context.")
    deadlines = {n.deadline for n in selected}
    if len(deadlines) != 1:
        return result("abstain", "Applicable notices conflict; the evidence does not establish one deadline.", selected)
    deadline = next(iter(deadlines))
    return result("answer", f"Fictional demo deadline: {deadline.strftime('%d %B %Y')}. This is not a university announcement.", selected)
