import tempfile
import unittest
from pathlib import Path
from .collaboration_store import Store,StoreError

class StoreTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.path=Path(self.tmp.name)/"demo.sqlite"
        self.s=Store(self.path)
        self.s.register("sample_user","test-password-long")
        self.s.register("other_user","other-password-long")
        self.a=self.s.account(self.s.login("sample_user","test-password-long")["token"])
        self.b=self.s.account(self.s.login("other_user","other-password-long")["token"])
    def test_persistence_and_matching(self):
        self.s.publish(self.a["id"],"Research prototype",["python"],["design"],True)
        reopened=Store(self.path)
        rows=reopened.projects(self.b["id"],["design"],["python"])
        self.assertEqual(rows[0]["match_count"],2)
        self.assertNotIn("username",rows[0])
        self.assertFalse(rows[0]["mine"])
    def test_consent_and_owner(self):
        with self.assertRaises(StoreError):self.s.publish(self.a["id"],"Project title",["python"],["design"],False)
        p=self.s.publish(self.a["id"],"Project title",["python"],["design"],True)
        with self.assertRaises(StoreError):self.s.remove(self.b["id"],p["id"])
        self.s.remove(self.a["id"],p["id"])
        self.assertEqual(self.s.projects(self.a["id"]),[])
    def test_delete_account(self):
        self.s.publish(self.a["id"],"Project title",["python"],["design"],True)
        self.s.delete_account(self.a["id"])
        self.assertEqual(self.s.projects(self.b["id"]),[])
        with self.assertRaises(StoreError):self.s.login("sample_user","test-password-long")
    def test_login_logout(self):
        with self.assertRaises(StoreError):self.s.login("sample_user","bad-password")
        token=self.s.login("sample_user","test-password-long")["token"]
        self.s.logout(token)
        with self.assertRaises(StoreError):self.s.account(token)
