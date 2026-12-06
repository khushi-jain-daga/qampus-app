from datetime import date, time
import unittest
from .academic_decision import decide
from .room_engine import room_status

class AcademicDecisionTests(unittest.TestCase):
    def test_scoped_revision(self):
        r = decide("project deadline", "CSE", 7)
        self.assertEqual(r["action"], "answer")
        self.assertEqual([n["id"] for n in r["sources"]], ["DEMO-02"])
    def test_missing_branch(self):
        self.assertEqual(decide("project deadline", None, 7)["action"], "clarify")
    def test_common_deadline(self):
        self.assertEqual(decide("internship deadline", None, 7)["action"], "answer")
    def test_conflict(self):
        self.assertEqual(decide("scholarship deadline", "CSE", 7)["action"], "abstain")
    def test_unknown(self):
        self.assertEqual(decide("library opening time", "CSE", 7)["action"], "abstain")
    def test_expiry(self):
        self.assertEqual(decide("registration deadline", "CSE", 7)["action"], "abstain")
    def test_future_revision(self):
        r = decide("project deadline", "CSE", 7, date(2026,12,11))
        self.assertEqual([n["id"] for n in r["sources"]], ["DEMO-08"])
    def test_other_branch(self):
        self.assertEqual(decide("project deadline", "OTHER", 7)["sources"][0]["id"], "DEMO-01")
    def test_missing_semester(self):
        self.assertEqual(decide("project deadline", "CSE")["action"], "clarify")
    def test_room_boundary(self):
        rows = [{"room":"KAB 301","day":"Monday","time":"8:50-9:40","subject":"Lab"}]
        self.assertEqual(room_status(rows,"KAB 301","Monday",time(9,0))["current_status"],"BUSY")
        self.assertEqual(room_status(rows,"KAB 301","Monday",time(9,40))["current_status"],"UNSCHEDULED")
        self.assertEqual(room_status(rows,"KAB 302","Monday",time(9,0))["current_status"],"UNKNOWN")
    def test_no_timetable(self):
        self.assertEqual(room_status([], "KAB 301")["current_status"], "UNKNOWN")
