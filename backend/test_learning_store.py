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

class ProjectWorkflowTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.db=LearningStore(Path(self.tmp.name)/"projects.sqlite")
        credentials=self.db.seed()
        self.users={name:self.db.account(self.db.login(name,password)["token"]) for name,password in credentials.items()}
        self.student=self.users["student_demo"]
        self.other=self.users["student_other"]
        self.parent=self.users["parent_demo"]
        self.teacher=self.users["teacher_demo"]
    def submit(self):
        return self.db.submit_project(self.student,"Campus scheduling prototype","Built a timetable search and tested its sample cases.","https://example.org/project-demo")
    def test_revision_review_reward_and_parent_visibility(self):
        result=self.submit();pid=result["id"]
        self.assertEqual(self.db.projects(self.parent,self.student["id"])[0]["status"],"pending")
        self.assertEqual(self.db.progress(self.student,self.student["id"])["xp"],0)
        self.assertEqual(self.db.review_project(self.teacher,pid,"revision","Add examples and explain limitations.")["xp_awarded"],0)
        self.assertEqual(self.db.projects(self.student,self.student["id"])[0]["feedback"],"Add examples and explain limitations.")
        self.assertEqual(self.db.submit_project(self.student,"Campus scheduling prototype","Added examples and documented the limits of the dataset.","https://example.org/project-demo")["id"],pid)
        self.assertEqual(self.db.review_project(self.teacher,pid,"reviewed","Examples and limitations are now clearly explained.")["xp_awarded"],50)
        self.assertEqual(self.db.projects(self.parent,self.student["id"])[0]["status"],"reviewed")
        self.assertEqual(self.db.progress(self.parent,self.student["id"])["xp"],50)
        with self.assertRaises(LearningError):self.db.review_project(self.teacher,pid,"reviewed","Do not award XP twice.")
        self.assertEqual(self.db.progress(self.student,self.student["id"])["xp"],50)
    def test_project_authorization_and_validation(self):
        pid=self.submit()["id"]
        with self.assertRaises(LearningError):self.submit()
        with self.assertRaises(LearningError):self.db.projects(self.parent,self.other["id"])
        with self.assertRaises(LearningError):self.db.projects(self.other,self.student["id"])
        with self.assertRaises(LearningError):self.db.review_project(self.parent,pid,"reviewed","Parents cannot approve work.")
        other=self.db.submit_project(self.other,"Another prototype","An original project for the unlinked demo student.","https://example.org/other-project")
        with self.assertRaises(LearningError):self.db.review_project(self.teacher,other["id"],"reviewed","Unassigned student project.")
        with self.assertRaises(LearningError):self.db.submit_project(self.parent,"Invalid role","A parent may not submit student work.","https://example.org/invalid")
        with self.assertRaises(LearningError):self.db.submit_project(self.student,"Invalid link","A project must provide a valid public evidence link.","javascript:alert(1)")
        self.db.revoke(self.student,self.parent["id"])
        with self.assertRaises(LearningError):self.db.projects(self.parent,self.student["id"])
