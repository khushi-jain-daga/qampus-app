"""QAMPUS document intelligence: deterministic, non-persistent analysis."""
import base64
import binascii
import io
import re
import zipfile
import xml.etree.ElementTree as ET

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
MAX_FILE = 4 * 1024 * 1024
MAX_XML = 12 * 1024 * 1024

def read_docx(encoded):
    try:
        data = base64.b64decode(encoded, validate=True)
        if not data or len(data) > MAX_FILE:
            raise ValueError("DOCX must be between 1 byte and 4 MB.")
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            entry = z.getinfo("word/document.xml")
            if entry.file_size > MAX_XML:
                raise ValueError("Document XML is too large.")
            raw = z.read(entry)
        if re.search(br"<!\s*(?:DOCTYPE|ENTITY)", raw, re.I):
            raise ValueError("Unsupported XML declaration.")
        return ET.fromstring(raw)
    except (binascii.Error, zipfile.BadZipFile, KeyError, ET.ParseError, RuntimeError) as exc:
        raise ValueError("Invalid or unsupported DOCX file.") from exc

def paragraph_text(p):
    return "".join(t.text or "" for t in p.iter(W+"t")).strip()

SECTIONS = [
    ("Declaration", r"declaration"),
    ("Certificate", r"certificate"),
    ("Acknowledgement", r"acknowledg(?:e)?ment"),
    ("Abstract", r"abstract"),
    ("Table of contents", r"(?:table of )?contents"),
    ("Introduction", r"introduction"),
    ("Literature review", r"literature review(?:\s*/\s*analysis)?"),
    ("System design", r"system design"),
    ("Implementation", r"implementation"),
    ("Testing and results", r"testing\s*(?:&|and)\s*results"),
    ("Conclusion and future work", r"conclusion\s*(?:&|and)\s*future\s*(?:work|scope)"),
    ("References", r"(?:bibliography(?:\s*/\s*references)?|references)"),
]

def normalize_heading(s):
    s = re.sub(r"^\s*(?:chapter\s*[-–]?\s*\d+|\d+(?:\.\d+)*)\s*[:.\-–]?\s*", "", s, flags=re.I)
    return re.sub(r"\s+", " ", s).strip().lower()

def check_report(root):
    body = root.find(W+"body")
    if body is None:
        raise ValueError("Document body is missing.")
    paragraphs = [paragraph_text(p) for p in body.findall(W+"p")]
    paragraphs = [p for p in paragraphs if p]
    headings = [normalize_heading(p) for p in paragraphs]
    checks = []
    def add(rule, status, evidence):
        checks.append(dict(rule=rule, status=status, evidence=evidence))
    for name, pattern in SECTIONS:
        matched = next((p for p,h in zip(paragraphs, headings) if re.fullmatch(pattern,h)), None)
        add(name+" heading", "pass" if matched else "review",
            matched or "Exact standalone heading not detected; check manually.")
    sections = list(body.iter(W+"sectPr"))
    def geometry(tag, expected, tolerance):
        values = []
        for s in sections:
            el = s.find(W+tag)
            if el is None:
                return "review", "Section geometry missing."
            try:
                v = [int(el.attrib[W+k]) for k in expected]
            except (ValueError, KeyError):
                return "review", "Incomplete section geometry."
            values.append(v)
        if not values:
            return "review", "No section geometry detected."
        ok = all(all(abs(a-b)<=tolerance for a,b in zip(v,expected.values())) for v in values)
        return ("pass" if ok else "flag"), str(values)+" twips; expected "+str(list(expected.values()))
    for rule,tag,expected,tol in [
        ("A4 portrait page size","pgSz",{"w":11906,"h":16838},25),
        ("Margins: left 1.5 inch; other sides 1 inch","pgMar",{"left":2160,"right":1440,"top":1440,"bottom":1440},5),
    ]:
        status, evidence = geometry(tag,expected,tol)
        add(rule,status,evidence)
    ids = [i for i,h in enumerate(headings) if h=="abstract"]
    if len(ids)==1:
        content=[]
        for p,h in zip(paragraphs[ids[0]+1:],headings[ids[0]+1:]):
            if re.match(r"^keywords\b", h) or any(re.fullmatch(pat,h) for _,pat in SECTIONS):
                break
            content.append(p)
        count=len(re.findall(r"\b[\w]+(?:[-’'][\w]+)*\b"," ".join(content)))
        add("Abstract length (150–200 words)","pass" if 150<=count<=200 else "flag",f"{count} words detected; excluding keywords.")
    else:
        add("Abstract length (150–200 words)","review","No unique standalone abstract heading.")
    for rule in ("Body font Times New Roman 12 pt","Body justification and 1.5 line spacing","Heading styles, captions and page numbering","Actual diagrams, screenshots, originality and technical quality"):
        add(rule,"review","Requires visual/style-aware or faculty review; not automatically verified.")
    return {"profile":"JECRC Major Project report sample (supplied template)","checks":checks,
            "summary":{s:sum(c["status"]==s for c in checks) for s in ("pass","flag","review")},
            "limitations":"Heading presence does not prove content completeness. Not an official approval or plagiarism check."}

DATE_PATTERN = re.compile(r"\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{1,2}\s+(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?(?:\s+\d{4})?)\b",re.I)
ACTION = re.compile(r"\b(?:submit|upload|bring|carry|complete|attend|register|apply|pay|clear|update|prepare|print|provide|ensure|must|required|mandatory|do not|don't)\b",re.I)

def analyze_notice(text, role):
    if role not in ("student","parent","faculty"):
        raise ValueError("Invalid role.")
    if not text.strip() or len(text)>30000:
        raise ValueError("Paste 1–30,000 characters.")
    lines=[s.strip() for s in text.splitlines() if s.strip()]
    dates=[]
    tasks=[]
    for i,line in enumerate(lines,1):
        for m in DATE_PATTERN.finditer(line):
            dates.append({"value":m.group(),"line":i,"evidence":line})
        if ACTION.search(line):
            tasks.append({"line":i,"evidence":line,"status":"review"})
    return {"role":role,"dates":dates,"tasks":tasks,
        "guidance":{"student":"Confirm which requirements apply to you before checking them off.",
                    "parent":"Use this as general guidance; do not infer private student status.",
                    "faculty":"Review extracted requirements before distributing them."}[role],
        "limitations":"Candidate dates and action lines only. No inferred deadlines, verification, or automatic policy decisions."}
