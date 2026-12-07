import tempfile, unittest
from pathlib import Path
from .learning_store import LearningStore,LearningError,public_catalog,QUESTIONS,TOPICS
class LearningTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp=tempfile.TemporaryDirectory()
        cls.db=LearningStore(Path(cls.tmp.name)/"test.sqlite")
        passwords=cls.db.seed()
        cls.users={name:cls.db.account(cls.db.login(name,password)["token"]) for name,password in passwords.items()}
    @classmethod
    def tearDownClass(cls):cls.tmp.cleanup()
    def test_catalog(self):
        c=public_catalog()
        self.assertEqual(len(c["topics"]),15)
        self.assertEqual(len(QUESTIONS),30)
        self.assertTrue(all(t.get("exercise") for t in c["topics"]))
        for t in c["topics"]:
            self.assertTrue(set(t["prerequisites"]).issubset(TOPICS))
            for q in t["questions"]:self.assertNotIn("correct",q);self.assertNotIn("explanation",q)
    def test_access(self):
        a=self.users["student_demo"];b=self.users["student_other"];p=self.users["parent_demo"];t=self.users["teacher_demo"]
        for viewer in (p,t):
            self.assertEqual([x["id"] for x in self.db.students(viewer)],[a["id"]])
            with self.assertRaises(LearningError):self.db.progress(viewer,b["id"])
        with self.assertRaises(LearningError):self.db.progress(a,b["id"])
        with self.assertRaises(LearningError):self.db.submit(p,"logic-1",2)
    def test_reward_idempotent(self):
        s=self.users["student_demo"]
        self.assertEqual(self.db.submit(s,"logic-1",0)["xp_awarded"],0)
        self.assertEqual(self.db.submit(s,"logic-1",2)["xp_awarded"],15)
        self.assertEqual(self.db.submit(s,"logic-1",2)["xp_awarded"],0)
        x=self.db.progress(self.users["parent_demo"],s["id"])
        self.assertEqual(x["xp"],15);self.assertEqual(x["unique_solved"],1)
        self.assertEqual(x["attempts"],3)
        self.assertIn("First correct answer",x["badges"])
    def test_teacher_feedback(self):
        s=self.users["student_demo"];t=self.users["teacher_demo"];b=self.users["student_other"]
        self.db.review(t,s["id"],"Review fundamentals")
        self.assertEqual(self.db.progress(s,s["id"])["feedback"][0]["message"],"Review fundamentals")
        with self.assertRaises(LearningError):self.db.review(t,b["id"],"Review fundamentals")
        with self.assertRaises(LearningError):self.db.review(self.users["parent_demo"],s["id"],"Review fundamentals")
    def test_revocation(self):
        s=self.users["student_other"];p=self.users["parent_demo"]
        self.db.operator_link("parent_demo","student_other",True)
        self.assertTrue(self.db.progress(p,s["id"]))
        self.db.revoke(s,p["id"])
        with self.assertRaises(LearningError):self.db.progress(p,s["id"])
    def test_recommendation(self):
        s=self.users["student_other"]
        self.assertEqual(self.db.progress(s,s["id"])["recommended"][0]["id"],"logic")
