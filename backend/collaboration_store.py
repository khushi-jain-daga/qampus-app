"""Local-only opt-in collaboration prototype. Not university SSO or production auth."""
import hashlib
import hmac
import os
import re
import secrets
import sqlite3
import time
from contextlib import contextmanager
from pathlib import Path

SKILLS=("python","javascript","sql","react","design","writing","research","robotics","business","presentation","electronics","data analysis","machine learning","testing","git","marketing")
ITERATIONS=600000
SESSION_SECONDS=3600
MAX_ACCOUNTS=200
MAX_PROJECTS_PER_ACCOUNT=10

class StoreError(ValueError): pass

class Store:
    def __init__(self,path):
        self.path=Path(path)
        self.path.parent.mkdir(parents=True,exist_ok=True)
        with self.db() as db:
            db.executescript("""
            CREATE TABLE IF NOT EXISTS accounts(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, password_hash TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
            CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY, owner INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, title TEXT NOT NULL, offered TEXT NOT NULL, needed TEXT NOT NULL, created INTEGER NOT NULL);
            CREATE INDEX IF NOT EXISTS projects_owner ON projects(owner);
            """)
    @contextmanager
    def db(self):
        db=sqlite3.connect(self.path,timeout=5)
        db.row_factory=sqlite3.Row
        db.execute("PRAGMA foreign_keys=ON")
        try:
            with db:yield db
        finally:db.close()
    @staticmethod
    def password_hash(password,salt):
        return hashlib.pbkdf2_hmac("sha256",password.encode("utf-8"),bytes.fromhex(salt),ITERATIONS).hex()
    @staticmethod
    def token_hash(token):
        return hashlib.sha256(token.encode()).hexdigest()
    def register(self,username,password):
        name=username.strip().lower()
        if not re.fullmatch(r"[a-z][a-z0-9_]{2,29}",name):
            raise StoreError("Use a 3–30 character pseudonym, not a student ID or email.")
        if not 12<=len(password)<=128:raise StoreError("Use a password of 12–128 characters.")
        salt=secrets.token_hex(16)
        digest=self.password_hash(password,salt)
        with self.db() as db:
            db.execute("BEGIN IMMEDIATE")
            if db.execute("SELECT COUNT(*) FROM accounts").fetchone()[0]>=MAX_ACCOUNTS:
                raise StoreError("Local demo account limit reached.")
            try:db.execute("INSERT INTO accounts(username,salt,password_hash) VALUES(?,?,?)",(name,salt,digest))
            except sqlite3.IntegrityError as exc:raise StoreError("Username unavailable.") from exc
        return {"username":name}
    def login(self,username,password):
        if len(password)>128:raise StoreError("Invalid credentials.")
        with self.db() as db:
            row=db.execute("SELECT * FROM accounts WHERE username=?",(username.strip().lower(),)).fetchone()
            # Perform the KDF even for unknown accounts.
            digest=self.password_hash(password,row["salt"] if row else "0"*32)
            if not row or not hmac.compare_digest(digest,row["password_hash"]):
                raise StoreError("Invalid credentials.")
            token=secrets.token_urlsafe(32)
            now=int(time.time())
            db.execute("DELETE FROM sessions WHERE expires<=?",(now,))
            db.execute("DELETE FROM sessions WHERE account_id=?",(row["id"],))
            db.execute("INSERT INTO sessions VALUES(?,?,?)",(self.token_hash(token),row["id"],now+SESSION_SECONDS))
            return {"token":token,"expires_in":SESSION_SECONDS,"username":row["username"]}
    def account(self,token):
        if not token or len(token)>128:raise StoreError("Authentication required.")
        with self.db() as db:
            row=db.execute("SELECT a.id,a.username FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.expires>?",(self.token_hash(token),int(time.time()))).fetchone()
        if not row:raise StoreError("Authentication required.")
        return dict(row)
    def logout(self,token):
        with self.db() as db:db.execute("DELETE FROM sessions WHERE token_hash=?",(self.token_hash(token),))
    def delete_account(self,owner):
        with self.db() as db:db.execute("DELETE FROM accounts WHERE id=?",(owner,))
    @staticmethod
    def clean_skills(values):
        tags={v.strip().casefold() for v in values}
        if not tags or not tags.issubset(SKILLS):raise StoreError("Select skills from the supplied catalogue.")
        return sorted(tags)
    def publish(self,owner,title,offered,needed,consent):
        if consent is not True:raise StoreError("Opt-in required.")
        title=title.strip()
        if not 5<=len(title)<=100 or not re.fullmatch(r"[A-Za-z][A-Za-z0-9 &/().,_-]*",title) or re.search(r"\d{5,}|https?|www\.",title,re.I):
            raise StoreError("Use a short project title without contact details or identifiers.")
        offered=self.clean_skills(offered);needed=self.clean_skills(needed)
        with self.db() as db:
            db.execute("BEGIN IMMEDIATE")
            if db.execute("SELECT COUNT(*) FROM projects WHERE owner=?",(owner,)).fetchone()[0]>=MAX_PROJECTS_PER_ACCOUNT:
                raise StoreError("Project limit reached.")
            cur=db.execute("INSERT INTO projects(owner,title,offered,needed,created) VALUES(?,?,?,?,?)",(owner,title,",".join(offered),",".join(needed),int(time.time())))
            return {"id":cur.lastrowid}
    def projects(self,owner,offered=(),needed=()):
        have=set(self.clean_skills(offered)) if offered else set()
        want=set(self.clean_skills(needed)) if needed else set()
        with self.db() as db:
            rows=db.execute("SELECT id,owner,title,offered,needed FROM projects ORDER BY id DESC LIMIT 200").fetchall()
        result=[]
        for row in rows:
            provides=set(row["offered"].split(","));requires=set(row["needed"].split(","))
            result.append({"id":row["id"],"title":row["title"],"offered":sorted(provides),"needed":sorted(requires),"mine":row["owner"]==owner,"match_count":len(have&requires)+len(want&provides)})
        return sorted(result,key=lambda p:(-p["match_count"],-p["id"]))
    def remove(self,owner,project_id):
        with self.db() as db:
            if db.execute("DELETE FROM projects WHERE id=? AND owner=?",(project_id,owner)).rowcount!=1:
                raise StoreError("Project not found or not yours.")
