from __future__ import annotations

import html
import re
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    ListFlowable,
    ListItem,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
)


ROOT = Path(__file__).resolve().parents[1]
SOURCE_MD = ROOT / "docs" / "final_project_writeup.md"
OUT_PDF = ROOT / "docs" / "Yatin_Bhupatiraju_Final_Project_Writeup.pdf"


def convert_links(text: str) -> str:
    escaped = html.escape(text)
    return re.sub(
        r"\[([^\]]+)\]\(([^)]+)\)",
        lambda m: f'<link href="{html.escape(m.group(2), quote=True)}" color="blue">{m.group(1)}</link>',
        escaped,
    )


def parse_markdown(markdown: str, styles: dict[str, ParagraphStyle]):
    story = []
    paragraph_lines: list[str] = []
    bullet_lines: list[str] = []

    def flush_paragraph():
        nonlocal paragraph_lines
        if paragraph_lines:
            story.append(Paragraph(convert_links(" ".join(paragraph_lines)), styles["Body"]))
            story.append(Spacer(1, 0.08 * inch))
            paragraph_lines = []

    def flush_bullets():
        nonlocal bullet_lines
        if bullet_lines:
            items = [
                ListItem(Paragraph(convert_links(line), styles["Body"]), leftIndent=12)
                for line in bullet_lines
            ]
            story.append(
                ListFlowable(
                    items,
                    bulletType="bullet",
                    leftIndent=18,
                    bulletFontName="Helvetica",
                    bulletFontSize=8,
                )
            )
            story.append(Spacer(1, 0.08 * inch))
            bullet_lines = []

    for raw_line in markdown.splitlines():
        line = raw_line.rstrip()
        if not line:
            flush_paragraph()
            flush_bullets()
            continue
        if line.startswith("# "):
            flush_paragraph()
            flush_bullets()
            story.append(Paragraph(convert_links(line[2:]), styles["Title"]))
            story.append(Spacer(1, 0.12 * inch))
        elif line.startswith("## "):
            flush_paragraph()
            flush_bullets()
            story.append(Spacer(1, 0.06 * inch))
            story.append(Paragraph(convert_links(line[3:]), styles["Heading2"]))
        elif line.startswith("- "):
            flush_paragraph()
            bullet_lines.append(line[2:])
        else:
            flush_bullets()
            paragraph_lines.append(line)

    flush_paragraph()
    flush_bullets()
    return story


def main() -> None:
    base = getSampleStyleSheet()
    styles = {
        "Title": ParagraphStyle(
            "ProjectTitle",
            parent=base["Title"],
            fontName="Helvetica-Bold",
            fontSize=20,
            leading=24,
            textColor=colors.HexColor("#1d2433"),
            spaceAfter=6,
        ),
        "Heading2": ParagraphStyle(
            "Heading2",
            parent=base["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=13,
            leading=16,
            textColor=colors.HexColor("#1f5f78"),
            spaceBefore=8,
            spaceAfter=5,
        ),
        "Body": ParagraphStyle(
            "Body",
            parent=base["BodyText"],
            fontName="Helvetica",
            fontSize=9.8,
            leading=14,
            textColor=colors.HexColor("#232b3a"),
            spaceAfter=2,
        ),
    }

    doc = SimpleDocTemplate(
        str(OUT_PDF),
        pagesize=letter,
        rightMargin=0.72 * inch,
        leftMargin=0.72 * inch,
        topMargin=0.65 * inch,
        bottomMargin=0.65 * inch,
        title="CSCE 567 Final Visualization Project Writeup",
        author="Yatin Bhupatiraju",
    )

    story = parse_markdown(SOURCE_MD.read_text(encoding="utf-8"), styles)
    doc.build(story)
    print(f"Wrote {OUT_PDF.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
