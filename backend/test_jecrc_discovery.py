import unittest
from .jecrc_discovery import normalize, Links, diff

class DiscoveryTests(unittest.TestCase):
    def test_allowed(self):
        self.assertEqual(normalize("/fee/#table"),"https://jecrcuniversity.edu.in/fee/")
        self.assertTrue(normalize("/wp-content/uploads/example.pdf").endswith(".pdf"))
    def test_outside(self):
        for url in ("http://jecrcuniversity.edu.in/","https://evil.test/","https://jecrcuniversity.edu.in.evil.test/","https://user@jecrcuniversity.edu.in/","https://sws.jecrcuniversity.edu.in/"):
            self.assertIsNone(normalize(url))
    def test_restricted(self):
        for url in ("/wp-admin/","/student-record/","/payment/","/fee/?student=1","/wp-content/uploads/student-list.pdf","/wp-content/uploads/image.jpg","/%6cogin/"):
            self.assertIsNone(normalize(url))
    def test_links(self):
        parser=Links();parser.feed('<a href="/fee/">fees</a><script>abc</script><a href="/fee/">dup</a>')
        self.assertEqual(parser.urls,["/fee/","/fee/"])
    def test_diff(self):
        old={"records":[{"url":"a","sha256":"1"},{"url":"b","sha256":"2"}]}
        new={"records":[{"url":"a","sha256":"3"},{"url":"c"}]}
        self.assertEqual(diff(old,new),{"new_urls":["c"],"changed_html":["a"],"not_seen_this_run":["b"]})
