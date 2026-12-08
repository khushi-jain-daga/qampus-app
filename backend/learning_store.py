"""Fictional-account learning prototype. No ERP integration or real student records.
All identity and access links are provisioned by an operator locally. No public signup.
"""
import argparse, hashlib, hmac, json, secrets, sqlite3, time
from contextlib import contextmanager
from datetime import datetime,timezone,timedelta
from pathlib import Path
from urllib.parse import urlsplit
try:
    from .jecrc_knowledge import curriculum
except ImportError:
    from jecrc_knowledge import curriculum

CATALOG=json.loads(Path(__file__).with_name("learning_catalog.json").read_text(encoding="utf-8"))
TOPICS={t["id"]:t for t in CATALOG["topics"]}
QUESTIONS={q["id"]:(t,q) for t in CATALOG["topics"] for q in t["questions"]}
ROLES={"student","parent","teacher"}
FEEDBACK={"Review fundamentals","Practice more boundary cases","Explain complexity","Discuss progress in mentoring session","Good progress — continue practice"}
class LearningError(ValueError):pass

def hash_password(password,salt):return hashlib.pbkdf2_hmac("sha256",password.encode(),bytes.fromhex(salt),600000).hex()
def hash_token(token):return hashlib.sha256(token.encode()).hexdigest()
def today():return datetime.now(timezone(timedelta(hours=5,minutes=30))).date().isoformat()
class LearningStore:
    def __init__(self,path):
        self.path=Path(path);self.path.parent.mkdir(parents=True,exist_ok=True)
        with self.db() as db:
            db.executescript("""
            CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, role TEXT NOT NULL CHECK(role IN ('student','parent','teacher')), salt TEXT NOT NULL, password_hash TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS students(user_id INTEGER PRIMARY KEY REFERENCES users(id), programme TEXT NOT NULL, cohort TEXT NOT NULL, semester INTEGER NOT NULL CHECK(semester BETWEEN 1 AND 8));
            CREATE TABLE IF NOT EXISTS links(viewer_id INTEGER REFERENCES users(id), student_id INTEGER REFERENCES students(user_id), active INTEGER NOT NULL CHECK(active IN (0,1)), PRIMARY KEY(viewer_id,student_id));
            CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER REFERENCES users(id), expires INTEGER NOT NULL);
            CREATE TABLE IF NOT EXISTS attempts(id INTEGER PRIMARY KEY, student_id INTEGER REFERENCES students(user_id), question_id TEXT NOT NULL, selected INTEGER NOT NULL, correct INTEGER NOT NULL CHECK(correct IN (0,1)), day TEXT NOT NULL, created INTEGER NOT NULL);
            CREATE TABLE IF NOT EXISTS rewards(student_id INTEGER REFERENCES students(user_id), event_key TEXT NOT NULL, xp INTEGER NOT NULL CHECK(xp>0), day TEXT NOT NULL, PRIMARY KEY(student_id,event_key));
            CREATE TABLE IF NOT EXISTS feedback(id INTEGER PRIMARY KEY, student_id INTEGER REFERENCES students(user_id), teacher_id INTEGER REFERENCES users(id), message TEXT NOT NULL, created INTEGER NOT NULL);
            CREATE TABLE IF NOT EXISTS project_submissions(id INTEGER PRIMARY KEY, student_id INTEGER NOT NULL REFERENCES students(user_id), title TEXT NOT NULL, outcome TEXT NOT NULL, evidence TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('pending','reviewed','revision')), teacher_id INTEGER REFERENCES users(id), feedback TEXT, created INTEGER NOT NULL, reviewed INTEGER, UNIQUE(student_id,evidence));
            CREATE INDEX IF NOT EXISTS attempts_student ON attempts(student_id,question_id);
            """)
    @contextmanager
    def db(self):
        db=sqlite3.connect(self.path,timeout=5);db.row_factory=sqlite3.Row
        db.execute("PRAGMA foreign_keys=ON")
        try:
            with db:yield db
        finally:db.close()
    def seed(self):
        """Only seed an empty database; credentials generated at runtime."""
        output={}
        with self.db() as db:
            db.execute("BEGIN IMMEDIATE")
            if db.execute("SELECT count(*) FROM users").fetchone()[0]:raise LearningError("Demo already initialized. Use an empty DB path.")
            ids={}
            for name,role in (("student_demo","student"),("student_other","student"),("parent_demo","parent"),("teacher_demo","teacher")):
                password=secrets.token_urlsafe(18);salt=secrets.token_hex(16)
                ids[name]=db.execute("INSERT INTO users(username,role,salt,password_hash) VALUES(?,?,?,?)",(name,role,salt,hash_password(password,salt))).lastrowid
                output[name]=password
                if role=="student":db.execute("INSERT INTO students VALUES(?,?,?,?)",(ids[name],"B.Tech CSE Cyber Security (EC-Council)","2024-2028",3))
            for name in ("parent_demo","teacher_demo"):db.execute("INSERT INTO links VALUES(?,?,1)",(ids[name],ids["student_demo"]))
        return output
    def login(self,username,password):
        with self.db() as db:
            r=db.execute("SELECT * FROM users WHERE username=?",(username.strip().lower(),)).fetchone()
            digest=hash_password(password,r["salt"] if r else "0"*32)
            if not r or not hmac.compare_digest(digest,r["password_hash"]):raise LearningError("Invalid credentials")
            token=secrets.token_urlsafe(32);now=int(time.time())
            db.execute("DELETE FROM sessions WHERE expires<=? OR user_id=?",(now,r["id"]))
            db.execute("INSERT INTO sessions VALUES(?,?,?)",(hash_token(token),r["id"],now+3600))
            return {"token":token,"role":r["role"],"username":r["username"],"expires_in":3600}
    def account(self,token):
        if not token or len(token)>128:raise LearningError("Authentication required")
        with self.db() as db:
            r=db.execute("SELECT u.id,u.username,u.role FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token_hash=? AND s.expires>?",(hash_token(token),int(time.time()))).fetchone()
            if not r:raise LearningError("Authentication required")
            return dict(r)
    def logout(self,token):
        with self.db() as db:db.execute("DELETE FROM sessions WHERE token_hash=?",(hash_token(token),))
    def allowed(self,db,user,student_id):
        if user["role"]=="student":return user["id"]==student_id
        return bool(db.execute("SELECT 1 FROM links WHERE viewer_id=? AND student_id=? AND active=1",(user["id"],student_id)).fetchone())
    def students(self,user):
        with self.db() as db:
            if user["role"]=="student":rows=db.execute("SELECT u.id,u.username,s.programme,s.cohort,s.semester FROM students s JOIN users u ON s.user_id=u.id WHERE u.id=?",(user["id"],))
            else:rows=db.execute("SELECT u.id,u.username,s.programme,s.cohort,s.semester FROM students s JOIN users u ON s.user_id=u.id JOIN links l ON l.student_id=s.user_id WHERE l.viewer_id=? AND l.active=1",(user["id"],))
            return [dict(r) for r in rows]
    def links(self,user):
        if user["role"]!="student":raise LearningError("Student only")
        with self.db() as db:return [dict(r) for r in db.execute("SELECT u.id,u.username,u.role,l.active FROM links l JOIN users u ON l.viewer_id=u.id WHERE l.student_id=?",(user["id"],))]
    def revoke(self,user,viewer_id):
        if user["role"]!="student":raise LearningError("Student only")
        with self.db() as db:db.execute("UPDATE links SET active=0 WHERE student_id=? AND viewer_id=?",(user["id"],viewer_id))
    def operator_link(self,viewer,student,active):
        with self.db() as db:
            v=db.execute("SELECT id,role FROM users WHERE username=?",(viewer,)).fetchone()
            s=db.execute("SELECT u.id FROM users u JOIN students s ON s.user_id=u.id WHERE u.username=?",(student,)).fetchone()
            if not v or v["role"] not in ("parent","teacher") or not s:raise LearningError("Invalid assigned demo accounts")
            db.execute("INSERT INTO links VALUES(?,?,?) ON CONFLICT(viewer_id,student_id) DO UPDATE SET active=excluded.active",(v["id"],s["id"],int(active)))
    def progress(self,user,student_id):
        with self.db() as db:
            if not self.allowed(db,user,student_id):raise LearningError("Student not linked")
            student=dict(db.execute("SELECT u.username,s.programme,s.cohort,s.semester FROM users u JOIN students s ON s.user_id=u.id WHERE u.id=?",(student_id,)).fetchone())
            rows=db.execute("SELECT question_id,correct,day FROM attempts WHERE student_id=? ORDER BY id",(student_id,)).fetchall()
            solved={r["question_id"] for r in rows if r["correct"] and r["question_id"] in QUESTIONS}
            xp=db.execute("SELECT coalesce(sum(xp),0) FROM rewards WHERE student_id=?",(student_id,)).fetchone()[0]
            mastery=[]
            for t in CATALOG["topics"]:
                ids={q["id"] for q in t["questions"]};done=len(ids&solved)
                mastery.append({"id":t["id"],"title":t["title"],"solved":done,"total":len(ids),"mastered":done==len(ids),"attempts":sum(r["question_id"] in ids for r in rows)})
            completed={m["id"] for m in mastery if m["mastered"]}
            ready=[t for t in CATALOG["topics"] if t["id"] not in completed and set(t["prerequisites"]).issubset(completed)]
            ready.sort(key=lambda t:(t["semester"],next(i for i,m in enumerate(mastery) if m["id"]==t["id"])))
            feedback=[dict(r) for r in db.execute("SELECT f.message,f.created,u.username AS teacher FROM feedback f JOIN users u ON u.id=f.teacher_id WHERE f.student_id=? ORDER BY f.id DESC LIMIT 30",(student_id,))]
            badges=[]
            if solved:badges.append("First correct answer")
            if len(solved)>=10:badges.append("Problem solver")
            if len(completed)>=5:badges.append("Topic explorer")
            if len(solved)==len(QUESTIONS):badges.append("Starter bank complete")
            return {"student":student,"student_id":student_id,"attempts":len(rows),"correct_attempts":sum(r["correct"] for r in rows),"unique_solved":len(solved),"question_count":len(QUESTIONS),"xp":xp,"level":1+xp//100,"badges":badges,"mastery":mastery,"recommended":[{"id":t["id"],"title":t["title"],"reason":"Prerequisites complete; topic not yet mastered"} for t in ready[:3]],"active_days":len({r["day"] for r in rows}),"feedback":feedback,"scope":"Practice results within QAMPUS only; not official grades, attendance, placement readiness or ERP data."}
    def adaptive_next(self,user):
        if user["role"]!="student":raise LearningError("Students only")
        with self.db() as db:
            rows=db.execute("SELECT question_id,correct FROM attempts WHERE student_id=? ORDER BY id",(user["id"],)).fetchall()
        latest={r["question_id"]:r["correct"] for r in rows}
        solved={r["question_id"] for r in rows if r["correct"]}
        completed={t["id"] for t in CATALOG["topics"] if all(q["id"] in solved for q in t["questions"])}
        candidates=[]
        for i,t in enumerate(CATALOG["topics"]):
            if not set(t["prerequisites"]).issubset(completed):continue
            score=(1+sum(latest.get(q["id"],0) for q in t["questions"]))/(2+len(t["questions"]))
            for j,q in enumerate(t["questions"]):
                # Wrong latest answer first, then unseen; already-correct questions are skipped.
                if latest.get(q["id"])==1:continue
                candidates.append((score,0 if q["id"] in latest else 1,i,j,t,q))
        if not candidates:return {"question":None,"reason":"No eligible unsolved question. Review topics manually.","scope":"Smoothed latest-answer mastery proxy, not validated psychometric ability."}
        score,kind,_,_,t,q=min(candidates,key=lambda a:a[:4])
        return {"question":{"id":q["id"],"prompt":q["prompt"],"options":q["options"]},"topic":t["title"],"topic_id":t["id"],"mastery":round(score,3),"reason":"Retry a recent error in an eligible low-mastery topic" if kind==0 else "Practice an unseen question in an eligible low-mastery topic","scope":"Smoothed latest-answer mastery proxy; prerequisite eligibility uses previously solved questions."}
    def submit(self,user,question_id,selected):
        if user["role"]!="student":raise LearningError("Only students submit answers")
        if question_id not in QUESTIONS or type(selected) is not int:raise LearningError("Unknown question or answer")
        _,q=QUESTIONS[question_id]
        if not 0<=selected<len(q["options"]):raise LearningError("Invalid option")
        correct=selected==q["correct"];xp=0;sid=user["id"];day=today()
        with self.db() as db:
            db.execute("BEGIN IMMEDIATE")
            if db.execute("SELECT count(*) FROM attempts WHERE student_id=? AND day=?",(sid,day)).fetchone()[0]>=300:raise LearningError("Daily demo attempt limit reached")
            db.execute("INSERT INTO attempts(student_id,question_id,selected,correct,day,created) VALUES(?,?,?,?,?,?)",(sid,question_id,selected,int(correct),day,int(time.time())))
            if correct:
                cur=db.execute("INSERT OR IGNORE INTO rewards VALUES(?,?,?,?)",(sid,"correct:"+question_id,15,day))
                if cur.rowcount:xp=15
        return {"correct":correct,"explanation":q["explanation"],"correct_option":q["correct"],"xp_awarded":xp}
    def review(self,user,student_id,message):
        if user["role"]!="teacher" or message not in FEEDBACK:raise LearningError("Only assigned teachers may submit a review from the demo options")
        with self.db() as db:
            db.execute("BEGIN IMMEDIATE")
            if not self.allowed(db,user,student_id):raise LearningError("Student not linked")
            if db.execute("SELECT count(*) FROM feedback WHERE student_id=? AND teacher_id=?",(student_id,user["id"])).fetchone()[0]>=100:raise LearningError("Review limit reached")
            db.execute("INSERT INTO feedback(student_id,teacher_id,message,created) VALUES(?,?,?,?)",(student_id,user["id"],message,int(time.time())))

    def projects(self,user,student_id):
        with self.db() as db:
            if not self.allowed(db,user,student_id):raise LearningError("Student not linked")
            return [dict(r) for r in db.execute("SELECT p.id,p.title,p.outcome,p.evidence,p.status,p.feedback,p.created,p.reviewed,u.username AS teacher FROM project_submissions p LEFT JOIN users u ON p.teacher_id=u.id WHERE p.student_id=? ORDER BY p.id DESC",(student_id,))]
    def submit_project(self,user,title,outcome,evidence):
        if user["role"]!="student":raise LearningError("Students only")
        title,outcome,evidence=title.strip(),outcome.strip(),evidence.strip()
        try:
            u=urlsplit(evidence)
            valid=u.scheme=="https" and bool(u.hostname) and not u.username and not u.password and not any(ch.isspace() for ch in evidence)
        except ValueError:valid=False
        if not (5<=len(title)<=100 and 20<=len(outcome)<=500 and 8<=len(evidence)<=300 and valid):raise LearningError("A title, meaningful outcome and public HTTPS evidence URL are required")
        with self.db() as db:
            db.execute("BEGIN IMMEDIATE")
            prior=db.execute("SELECT id,status FROM project_submissions WHERE student_id=? AND evidence=?",(user["id"],evidence)).fetchone()
            if prior:
                if prior["status"]!="revision":raise LearningError("Evidence already submitted")
                db.execute("UPDATE project_submissions SET title=?,outcome=?,status='pending',teacher_id=NULL,feedback=NULL,reviewed=NULL,created=? WHERE id=?",(title,outcome,int(time.time()),prior["id"]))
                return {"id":prior["id"],"status":"pending"}
            if db.execute("SELECT count(*) FROM project_submissions WHERE student_id=?",(user["id"],)).fetchone()[0]>=50:raise LearningError("Project limit reached")
            cur=db.execute("INSERT INTO project_submissions(student_id,title,outcome,evidence,status,created) VALUES(?,?,?,?,'pending',?)",(user["id"],title,outcome,evidence,int(time.time())))
            return {"id":cur.lastrowid,"status":"pending"}
    def review_project(self,user,project_id,decision,feedback):
        if user["role"]!="teacher":raise LearningError("Teachers only")
        feedback=feedback.strip()
        if decision not in ("reviewed","revision") or not 10<=len(feedback)<=500:raise LearningError("Choose a decision and provide specific feedback")
        with self.db() as db:
            db.execute("BEGIN IMMEDIATE")
            p=db.execute("SELECT student_id,status FROM project_submissions WHERE id=?",(project_id,)).fetchone()
            if not p or not self.allowed(db,user,p["student_id"]):raise LearningError("Project not linked")
            if p["status"]!="pending":raise LearningError("Only pending projects can be reviewed")
            db.execute("UPDATE project_submissions SET status=?,feedback=?,teacher_id=?,reviewed=? WHERE id=?",(decision,feedback,user["id"],int(time.time()),project_id))
            xp=0
            if decision=="reviewed":
                cur=db.execute("INSERT OR IGNORE INTO rewards VALUES(?,?,?,?)",(p["student_id"],"project:"+str(project_id),50,today()))
                if cur.rowcount:xp=50
            return {"status":decision,"xp_awarded":xp}

def public_catalog():
    return {"scope":CATALOG["scope"],"roadmap":CATALOG["roadmap"],"topics":[{**{k:v for k,v in t.items() if k!="questions"},"questions":[{k:v for k,v in q.items() if k not in ("correct","explanation")} for q in t["questions"]]} for t in CATALOG["topics"]]}
if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--db",default="local_data/learning-demo.sqlite")
    sub=p.add_subparsers(dest="command",required=True);sub.add_parser("seed")
    a=sub.add_parser("link");a.add_argument("viewer");a.add_argument("student");a.add_argument("--revoke",action="store_true")
    args=p.parse_args();s=LearningStore(args.db)
    if args.command=="seed":print(json.dumps({"fictional_demo_credentials":s.seed()},indent=2))
    else:s.operator_link(args.viewer,args.student,not args.revoke);print("Demo link updated")
