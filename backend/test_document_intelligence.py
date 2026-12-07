import unittest, io, zipfile, base64
from .document_intelligence import read_docx, check_report, analyze_notice

def fixture(text, margins=2160, width=11906):
    p=lambda s: "<w:p><w:r><w:t>"+s+"</w:t></w:r></w:p>"
    xml='<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+''.join(p(x) for x in text)+f'<w:sectPr><w:pgSz w:w="{width}" w:h="16838"/><w:pgMar w:left="{margins}" w:right="1440" w:top="1440" w:bottom="1440"/></w:sectPr></w:body></w:document>'
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,"w") as z:z.writestr("word/document.xml",xml)
    return base64.b64encode(buf.getvalue()).decode()

class DocTests(unittest.TestCase):
    def test_correct_geometry(self):
        d=check_report(read_docx(fixture(["Abstract","word "*160,"Keywords: test","CHAPTER 1: INTRODUCTION"])))
        c={x["rule"]:x["status"] for x in d["checks"]}
        self.assertEqual(c["A4 portrait page size"],"pass")
        self.assertEqual(c["Margins: left 1.5 inch; other sides 1 inch"],"pass")
        self.assertEqual(c["Abstract length (150–200 words)"],"pass")
        self.assertEqual(c["Introduction heading"],"pass")
        self.assertEqual(c["Body font Times New Roman 12 pt"],"review")
    def test_wrong_geometry(self):
        d=check_report(read_docx(fixture(["Abstract","Too short"],1440,12240)))
        self.assertEqual(d["summary"]["flag"],3)
    def test_invalid(self):
        with self.assertRaises(ValueError):read_docx("invalid!")
    def test_unknown_heading(self):
        d=check_report(read_docx(fixture(["Other content"])))
        self.assertEqual(next(x["status"] for x in d["checks"] if x["rule"]=="Declaration heading"),"review")
    def test_notice(self):
        d=analyze_notice("Viva on 9 December 2026.\nBring ID card.\nUpload report.","faculty")
        self.assertEqual(d["dates"][0]["value"],"9 December 2026")
        self.assertEqual(len(d["tasks"]),2)
        self.assertEqual(d["tasks"][0]["evidence"],"Bring ID card.")
    def test_role(self):
        with self.assertRaises(ValueError):analyze_notice("Submit report","admin")
    def test_no_invented_dates(self):
        self.assertEqual(analyze_notice("Submit report soon.","student")["dates"],[])
    def test_duplicate_abstract_review(self):
        d=check_report(read_docx(fixture(["Abstract","word "*160,"Abstract","word"])))
        self.assertEqual(next(x["status"] for x in d["checks"] if x["rule"].startswith("Abstract length")),"review")
