import unittest,tempfile
from pathlib import Path
from fastapi.testclient import TestClient
from .main import app
from .learning_store import LearningStore,LearningError,QUESTIONS

class IntelligenceTests(unittest.TestCase):
    def setUp(self): self.client=TestClient(app)
    def test_gap_uses_unique_known_milestones(self):
        r=self.client.post("/api/intelligence/skill-gap",json={"track":"Software","completed":["skill:python:0","skill:python:0","skill:python:999","unknown"]})
        self.assertEqual(r.status_code,200)
        data=r.json()
        self.assertEqual(data["completed"],1)
        self.assertEqual(data["total"],20)
        self.assertEqual(data["skills"][0]["completed"],1)
        self.assertEqual(data["next_skill"],"python")
        self.assertEqual(self.client.post("/api/intelligence/skill-gap",json={"track":"unknown","completed":[]}).status_code,422)
    def test_timetable_feasible_and_infeasible(self):
        a={"id":"a","teacher":"T","group":"G","slot":"1","room":"R","allowed_slots":["1","2"],"allowed_rooms":["R"]}
        b={**a,"id":"b"}
        response=self.client.post("/api/intelligence/timetable",json={"sessions":[a,b]})
        self.assertEqual(response.status_code,200)
        x=response.json()
        self.assertEqual(x["status"],"feasible")
        self.assertEqual(set(x["conflicts"][0]["resources"]),{"teacher","group","room"})
        self.assertEqual(x["remaining_conflicts"],[])
        self.assertEqual({s["slot"] for s in x["allocation"]},{"1","2"})
        a["allowed_slots"]=["1"];b["allowed_slots"]=["1"]
        self.assertEqual(self.client.post("/api/intelligence/timetable",json={"sessions":[a,b]}).json()["status"],"infeasible")
        self.assertEqual(self.client.post("/api/intelligence/timetable",json={"sessions":[a,a]}).status_code,422)
    def test_path_and_disconnection(self):
        data={"start":"entrance","end":"lib"}
        x=self.client.post("/api/intelligence/campus-path",json=data).json()
        self.assertEqual(x["status"],"found")
        self.assertEqual([n["id"] for n in x["path"]],["entrance","lawn","nyb","lib"])
        self.assertGreater(x["cost"],0)
        data["blocked"]=["lawn","vib"]
        self.assertEqual(self.client.post("/api/intelligence/campus-path",json=data).json()["status"],"unreachable")
        self.assertEqual(self.client.post("/api/intelligence/campus-path",json={"start":"unknown","end":"lib"}).status_code,422)
    def test_system_live_metrics_and_graph_projection(self):
        self.client.get("/api/health")
        x=self.client.get("/api/intelligence/system").json()
        self.assertGreaterEqual(x["requests"],1)
        row=next(r for r in x["routes"] if r["route"]=="/api/health")
        self.assertGreaterEqual(row["requests"],1)
        self.assertGreaterEqual(row["mean_ms"],0)
        self.assertEqual(x["database"]["integrity"],"ok")
        self.assertEqual(x["database"]["foreign_key_violations"],0)
    def test_adaptive_auth_and_recorded_feedback(self):
        self.assertIn(self.client.get("/api/learn/adaptive-next").status_code,(401,403))
        with tempfile.TemporaryDirectory() as tmp:
            db=LearningStore(Path(tmp)/"learning.sqlite")
            passwords=db.seed()
            student=db.account(db.login("student_demo",passwords["student_demo"])["token"])
            parent=db.account(db.login("parent_demo",passwords["parent_demo"])["token"])
            q=db.adaptive_next(student)["question"]
            self.assertNotIn("correct",q)
            correct=QUESTIONS[q["id"]][1]["correct"]
            db.submit(student,q["id"],(correct+1)%len(q["options"]))
            self.assertEqual(db.adaptive_next(student)["question"]["id"],q["id"])
            db.submit(student,q["id"],correct)
            self.assertNotEqual(db.adaptive_next(student)["question"]["id"],q["id"])
            with self.assertRaises(LearningError):db.adaptive_next(parent)
