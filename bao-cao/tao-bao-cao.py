# -*- coding: utf-8 -*-
"""
Ghep bao cao Word tu cac chuong Markdown.

    python bao-cao/tao-bao-cao.py

- Trang bia lay nguyen tu BC_Nhom9.docx (moi thu truoc "MO DAU").
- Noi dung lay tu bao-cao/chuong/*.md theo thu tu ten file.
- Ket qua: bao-cao/BaoCao_Nhom03.docx (muc luc can cap nhat trong Word: F9,
  hoac chay bao-cao/cap-nhat-muc-luc.ps1).

Cu phap Markdown ho tro: # / ## / ### / ####, doan van, **dam**, *nghieng*,
`ma`, danh sach "- " (2 cap), bang pipe co dong "Bang x.y." ngay truoc,
hinh ![Hinh x.y. ...](duong/dan.png), khoi ma ```lang.
"""
import copy
import re
import sys
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from PIL import Image

GOC = Path(__file__).resolve().parent
NGUON_BIA = GOC.parent / "BC_Nhom9.docx"
import os
THU_MUC_CHUONG = Path(os.environ.get("BC_CHUONG", GOC / "chuong"))
DAU_RA = Path(os.environ.get("BC_DAU_RA", GOC / "BaoCao_Nhom03.docx"))

FONT = "Times New Roman"
CO_CHU = 13
RONG_TOI_DA = Cm(15.5)
CAO_TOI_DA = Cm(21.0)


# ---------------------------------------------------------------- tien ich XML
def dat_font(run, ten=FONT, co=None, dam=None, nghieng=None, mau=None):
    run.font.name = ten
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.insert(0, rfonts)
    for k in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rfonts.set(qn(k), ten)
    if co is not None:
        run.font.size = Pt(co)
    if dam is not None:
        run.bold = dam
    if nghieng is not None:
        run.italic = nghieng
    if mau is not None:
        run.font.color.rgb = mau


def them_truong(paragraph, lenh, hien_thi=""):
    """Chen field Word (TOC, PAGE...)."""
    def r_fld(loai):
        r = OxmlElement("w:r")
        f = OxmlElement("w:fldChar")
        f.set(qn("w:fldCharType"), loai)
        if loai == "begin":
            f.set(qn("w:dirty"), "true")
        r.append(f)
        return r

    p = paragraph._p
    p.append(r_fld("begin"))
    r = OxmlElement("w:r")
    t = OxmlElement("w:instrText")
    t.set(qn("xml:space"), "preserve")
    t.text = f" {lenh} "
    r.append(t)
    p.append(r)
    p.append(r_fld("separate"))
    r = OxmlElement("w:r")
    t = OxmlElement("w:t")
    t.text = hien_thi
    r.append(t)
    p.append(r)
    p.append(r_fld("end"))


def to_nen_o(cell, mau_hex):
    tcpr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), mau_hex)
    tcpr.append(shd)


def vien_bang(table):
    tblpr = table._tbl.tblPr
    borders = OxmlElement("w:tblBorders")
    for canh in ("top", "left", "bottom", "right", "insideH", "insideV"):
        e = OxmlElement(f"w:{canh}")
        e.set(qn("w:val"), "single")
        e.set(qn("w:sz"), "4")
        e.set(qn("w:space"), "0")
        e.set(qn("w:color"), "000000")
        borders.append(e)
    tblpr.append(borders)


def lap_tieu_de_bang(row):
    trpr = row._tr.get_or_add_trPr()
    e = OxmlElement("w:tblHeader")
    e.set(qn("w:val"), "true")
    trpr.append(e)


def khong_tach_dong(row):
    trpr = row._tr.get_or_add_trPr()
    e = OxmlElement("w:cantSplit")
    e.set(qn("w:val"), "true")
    trpr.append(e)


# ---------------------------------------------------------------- kieu chu
def cau_hinh_kieu(doc):
    st = doc.styles
    normal = st["Normal"]
    normal.font.name = FONT
    normal.font.size = Pt(CO_CHU)
    normal.element.rPr.rFonts.set(qn("w:eastAsia"), FONT)
    normal.element.rPr.rFonts.set(qn("w:cs"), FONT)
    pf = normal.paragraph_format
    pf.line_spacing = 1.5
    pf.space_before = Pt(0)
    pf.space_after = Pt(6)

    cap = {
        "Heading 1": (16, True, False, WD_ALIGN_PARAGRAPH.CENTER, 0, 18),
        "Heading 2": (14, True, False, WD_ALIGN_PARAGRAPH.LEFT, 12, 6),
        "Heading 3": (13, True, True, WD_ALIGN_PARAGRAPH.LEFT, 10, 4),
        "Heading 4": (13, True, True, WD_ALIGN_PARAGRAPH.LEFT, 6, 4),
    }
    for ten, (co, dam, nghieng, canh, truoc, sau) in cap.items():
        s = st[ten]
        s.font.name = FONT
        s.font.size = Pt(co)
        s.font.bold = dam
        s.font.italic = nghieng
        s.font.color.rgb = RGBColor(0, 0, 0)
        rpr = s.element.get_or_add_rPr()
        rf = rpr.find(qn("w:rFonts"))
        if rf is None:
            rf = OxmlElement("w:rFonts")
            rpr.insert(0, rf)
        for k in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
            rf.set(qn(k), FONT)
        for k in ("w:asciiTheme", "w:hAnsiTheme", "w:cstheme", "w:eastAsiaTheme"):
            if rf.get(qn(k)) is not None:
                del rf.attrib[qn(k)]
        p = s.paragraph_format
        p.alignment = canh
        p.space_before = Pt(truoc)
        p.space_after = Pt(sau)
        p.line_spacing = 1.3
        p.first_line_indent = Cm(0)
        p.keep_with_next = True

    from docx.enum.style import WD_STYLE_TYPE

    def kieu_moi(ten, nghieng=False, dam=False, canh=WD_ALIGN_PARAGRAPH.CENTER):
        if ten in [x.name for x in st]:
            return st[ten]
        s = st.add_style(ten, WD_STYLE_TYPE.PARAGRAPH)
        s.base_style = normal
        s.font.name = FONT
        s.font.size = Pt(12)
        s.font.italic = nghieng
        s.font.bold = dam
        s.paragraph_format.alignment = canh
        s.paragraph_format.first_line_indent = Cm(0)
        s.paragraph_format.space_before = Pt(4)
        s.paragraph_format.space_after = Pt(10)
        s.paragraph_format.line_spacing = 1.15
        return s

    kieu_moi("Chu thich hinh", nghieng=True)
    kieu_moi("Chu thich bang", nghieng=True)
    st["Chu thich bang"].paragraph_format.keep_with_next = True
    st["Chu thich bang"].paragraph_format.space_after = Pt(4)


# ---------------------------------------------------------------- noi dung inline
MAU_INLINE = re.compile(r"(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)")


def viet_inline(paragraph, text, co=None, dam_san=False):
    for phan in MAU_INLINE.split(text):
        if not phan:
            continue
        if phan.startswith("**") and phan.endswith("**"):
            r = paragraph.add_run(phan[2:-2])
            dat_font(r, co=co, dam=True)
        elif phan.startswith("`") and phan.endswith("`"):
            r = paragraph.add_run(phan[1:-1])
            dat_font(r, ten="Consolas", co=(co or CO_CHU) - 2)
        elif phan.startswith("*") and phan.endswith("*") and len(phan) > 2:
            r = paragraph.add_run(phan[1:-1])
            dat_font(r, co=co, nghieng=True, dam=dam_san or None)
        else:
            r = paragraph.add_run(phan)
            dat_font(r, co=co, dam=dam_san or None)


# ---------------------------------------------------------------- khoi noi dung
class BoGhep:
    def __init__(self, doc):
        self.doc = doc
        self.chuong_dau = True

    def tieu_de(self, cap, text):
        p = self.doc.add_paragraph(style=f"Heading {cap}")
        if cap == 1:
            p.paragraph_format.page_break_before = True
        viet_inline(p, text)
        return p

    def doan(self, text):
        p = self.doc.add_paragraph()
        p.paragraph_format.first_line_indent = Cm(1)
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        viet_inline(p, text)

    def muc_liet_ke(self, text, cap):
        p = self.doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        pf = p.paragraph_format
        pf.left_indent = Cm(1.0 + 0.75 * cap)
        pf.first_line_indent = Cm(-0.5)
        pf.space_after = Pt(3)
        m = re.match(r"^(\d+)\.\s+(.*)$", text)
        if m:
            dau, text = f"{m.group(1)}.", m.group(2)
            pf.first_line_indent = Cm(-0.6)
        else:
            dau = "-" if cap == 0 else "+"
        r = p.add_run(dau + " ")
        dat_font(r)
        viet_inline(p, text)

    def chu_thich(self, text, kieu):
        p = self.doc.add_paragraph(style=kieu)
        viet_inline(p, text)
        return p

    def hinh(self, chu, duong_dan):
        tep = (GOC / duong_dan).resolve()
        if not tep.exists():
            p = self.doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = p.add_run(f"[THIẾU ẢNH: {duong_dan}]")
            dat_font(r, dam=True, mau=RGBColor(0xC0, 0, 0))
            print(f"  ! thieu anh {duong_dan}", file=sys.stderr)
        else:
            with Image.open(tep) as im:
                w, h = im.size
            rong = RONG_TOI_DA
            if h / w * rong > CAO_TOI_DA:
                rong = int(CAO_TOI_DA * w / h)
            p = self.doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.first_line_indent = Cm(0)
            p.paragraph_format.keep_with_next = True
            p.paragraph_format.line_spacing = 1.0
            p.paragraph_format.space_before = Pt(6)
            p.add_run().add_picture(str(tep), width=rong)
        self.chu_thich(chu, "Chu thich hinh")

    def bang(self, dong):
        o = [[c.strip() for c in d.strip().strip("|").split("|")] for d in dong]
        tieu_de, du_lieu = o[0], [d for d in o[2:]]
        so_cot = len(tieu_de)
        t = self.doc.add_table(rows=1 + len(du_lieu), cols=so_cot)
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        vien_bang(t)
        for i, hang in enumerate([tieu_de] + du_lieu):
            hang = (hang + [""] * so_cot)[:so_cot]
            row = t.rows[i]
            khong_tach_dong(row)
            if i == 0:
                lap_tieu_de_bang(row)
            for j, gt in enumerate(hang):
                cell = row.cells[j]
                cell.text = ""
                p = cell.paragraphs[0]
                p.paragraph_format.first_line_indent = Cm(0)
                p.paragraph_format.line_spacing = 1.15
                p.paragraph_format.space_after = Pt(2)
                p.paragraph_format.space_before = Pt(2)
                if i == 0:
                    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    to_nen_o(cell, "E7E6E6")
                for k, dong_con in enumerate(gt.split("<br>")):
                    if k:
                        p = cell.add_paragraph()
                        p.paragraph_format.first_line_indent = Cm(0)
                        p.paragraph_format.line_spacing = 1.15
                        p.paragraph_format.space_after = Pt(2)
                    viet_inline(p, dong_con, co=12, dam_san=(i == 0))
        # khoang cach sau bang
        sau = self.doc.add_paragraph()
        sau.paragraph_format.space_after = Pt(0)
        sau.paragraph_format.line_spacing = 1.0

    def ma(self, dong):
        t = self.doc.add_table(rows=1, cols=1)
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        vien_bang(t)
        cell = t.rows[0].cells[0]
        to_nen_o(cell, "F4F4F4")
        cell.text = ""
        for k, d in enumerate(dong):
            p = cell.paragraphs[0] if k == 0 else cell.add_paragraph()
            pf = p.paragraph_format
            pf.first_line_indent = Cm(0)
            pf.line_spacing = 1.0
            pf.space_after = Pt(0)
            r = p.add_run(d.rstrip("\n") or " ")
            dat_font(r, ten="Consolas", co=9.5)
        sau = self.doc.add_paragraph()
        sau.paragraph_format.space_after = Pt(0)
        sau.paragraph_format.line_spacing = 1.0

    def ghep_markdown(self, noi_dung):
        dong = noi_dung.replace("\r\n", "\n").split("\n")
        i, n = 0, len(dong)
        doan_cho = []

        def xa_doan():
            if doan_cho:
                self.doan(" ".join(s.strip() for s in doan_cho))
                doan_cho.clear()

        while i < n:
            d = dong[i]
            s = d.strip()
            if not s:
                xa_doan()
                i += 1
                continue
            if s.startswith("```"):
                xa_doan()
                khoi = []
                i += 1
                while i < n and not dong[i].strip().startswith("```"):
                    khoi.append(dong[i])
                    i += 1
                self.ma(khoi)
                i += 1
                continue
            m = re.match(r"^(#{1,4})\s+(.*)$", s)
            if m:
                xa_doan()
                self.tieu_de(len(m.group(1)), m.group(2).strip())
                i += 1
                continue
            m = re.match(r"^!\[(.*?)\]\((.*?)\)$", s)
            if m:
                xa_doan()
                self.hinh(m.group(1).strip(), m.group(2).strip())
                i += 1
                continue
            if re.match(r"^Bảng\s+\d+\.\d+[.:]", s) and i + 1 < n and dong[i + 1].strip().startswith("|"):
                xa_doan()
                self.chu_thich(s, "Chu thich bang")
                i += 1
                continue
            if s.startswith("|"):
                xa_doan()
                khoi = []
                while i < n and dong[i].strip().startswith("|"):
                    khoi.append(dong[i])
                    i += 1
                self.bang(khoi)
                continue
            m = re.match(r"^(\s*)[-*]\s+(.*)$", d)
            if m:
                xa_doan()
                cap = 1 if len(m.group(1).replace("\t", "  ")) >= 2 else 0
                self.muc_liet_ke(m.group(2).strip(), cap)
                i += 1
                continue
            doan_cho.append(s)
            i += 1
        xa_doan()


# ---------------------------------------------------------------- ghep tai lieu
def cat_sau_bia(doc):
    """Giu lai moi thu truoc doan 'MO DAU' cua ban nhap; xoa phan con lai."""
    body = doc.element.body
    con = list(body)
    vi_tri = None
    for idx, el in enumerate(con):
        if el.tag == qn("w:p"):
            text = "".join(t.text or "" for t in el.iter(qn("w:t"))).strip()
            if text == "MỞ ĐẦU":
                vi_tri = idx
                break
    if vi_tri is None:
        raise SystemExit("Khong tim thay 'MỞ ĐẦU' trong ban nhap de tach trang bia")
    sect_cuoi = body.find(qn("w:sectPr"))
    for el in con[vi_tri:]:
        if el is not sect_cuoi:
            body.remove(el)


def chan_trang_so_trang(section):
    section.footer.is_linked_to_previous = False
    section.different_first_page_header_footer = False
    p = section.footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    them_truong(p, "PAGE", "1")
    for r in p.runs:
        dat_font(r, co=12)
    sectpr = section._sectPr
    for cu in sectpr.findall(qn("w:pgNumType")):
        sectpr.remove(cu)
    pg = OxmlElement("w:pgNumType")
    pg.set(qn("w:start"), "1")
    sectpr.append(pg)
    for cu in sectpr.findall(qn("w:pgBorders")):
        sectpr.remove(cu)
    for cu in sectpr.findall(qn("w:titlePg")):
        sectpr.remove(cu)


def trang_danh_muc(bo, tieu_de, lenh):
    p = bo.doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.page_break_before = True
    p.paragraph_format.space_after = Pt(12)
    r = p.add_run(tieu_de)
    dat_font(r, co=16, dam=True)
    q = bo.doc.add_paragraph()
    them_truong(q, lenh, "Nhấn chuột phải → Update Field (hoặc F9) để cập nhật.")


def chinh():
    doc = Document(str(NGUON_BIA))
    cat_sau_bia(doc)
    cau_hinh_kieu(doc)

    # Section noi dung: le nhu ban nhap (trai 3 cm, phai 2 cm), danh so trang tu 1
    sec = doc.sections[-1]
    sec.left_margin, sec.right_margin = Cm(3), Cm(2)
    sec.top_margin, sec.bottom_margin = Cm(2), Cm(2)
    chan_trang_so_trang(sec)

    bo = BoGhep(doc)

    # Loi cam on: nhom tu viet
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(12)
    dat_font(p.add_run("LỜI CẢM ƠN"), co=16, dam=True)
    p = doc.add_paragraph()
    p.paragraph_format.first_line_indent = Cm(1)
    dat_font(p.add_run("[Nhóm tự viết lời cảm ơn gửi thầy hướng dẫn và nhà trường.]"),
             nghieng=True, mau=RGBColor(0xC0, 0, 0))

    trang_danh_muc(bo, "MỤC LỤC", 'TOC \\o "1-3" \\h \\z \\u')
    trang_danh_muc(bo, "DANH MỤC HÌNH ẢNH", 'TOC \\h \\z \\t "Chu thich hinh,1"')
    trang_danh_muc(bo, "DANH MỤC BẢNG BIỂU", 'TOC \\h \\z \\t "Chu thich bang,1"')

    tep_chuong = sorted(THU_MUC_CHUONG.glob("*.md"))
    if not tep_chuong:
        raise SystemExit("Chua co chuong nao trong bao-cao/chuong/")
    for tep in tep_chuong:
        print("ghep", tep.name)
        bo.ghep_markdown(tep.read_text(encoding="utf-8"))

    doc.save(str(DAU_RA))
    print("Da ghi", DAU_RA)


if __name__ == "__main__":
    chinh()
