import csv
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Table,
    TableStyle,
    Paragraph,
    Spacer,
)

BASE_DIR = Path(__file__).resolve().parent
CSV_FILE = BASE_DIR / "students.csv"
PDF_FILE = BASE_DIR / "students_report.pdf"

HEADERS = [
    "Student_ID",
    "Name",
    "Roll",
    "Semester",
    "Shift",
    "Department",
    "Date of Birth",
    "Phone No.",
]

# Demo records only. Replace them with records you are authorized to use.
STUDENTS = [
    ["201", "Arafat", "1301", "3rd", "Morning", "CST", "2004-02-12", "01XXXXXXXXX"],
    ["202", "Nusrat", "1302", "3rd", "Morning", "CST", "2003-09-21", "01XXXXXXXXX"],
    ["203", "Sakib", "1303", "3rd", "Evening", "CST", "2004-05-16", "01XXXXXXXXX"],
    ["204", "Mim", "1304", "3rd", "Morning", "CST", "2003-12-08", "01XXXXXXXXX"],
]


def save_students_to_csv(filename=CSV_FILE):
    """Write the demo student records to a CSV file."""
    with open(filename, mode="w", newline="", encoding="utf-8-sig") as file:
        writer = csv.writer(file)
        writer.writerow(HEADERS)
        writer.writerows(STUDENTS)

    print(f"CSV file created successfully: {filename}")


def generate_pdf_from_csv(csv_file=CSV_FILE, pdf_file=PDF_FILE):
    """Read student records from CSV and generate a formatted PDF report."""
    with open(csv_file, mode="r", newline="", encoding="utf-8-sig") as file:
        reader = csv.reader(file)
        data = list(reader)

    if not data:
        raise ValueError("The CSV file is empty.")

    if len(data) == 1:
        print("The CSV file contains a header but no student records.")

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "ReportTitle",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=17,
        leading=21,
        textColor=colors.HexColor("#17365D"),
        alignment=1,
        spaceAfter=5,
    )
    subtitle_style = ParagraphStyle(
        "ReportSubtitle",
        parent=styles["Normal"],
        fontSize=9,
        textColor=colors.HexColor("#526174"),
        alignment=1,
        spaceAfter=12,
    )

    # Landscape orientation gives the eight columns more room.
    pdf = SimpleDocTemplate(
        str(pdf_file),
        pagesize=landscape(A4),
        rightMargin=10 * mm,
        leftMargin=10 * mm,
        topMargin=12 * mm,
        bottomMargin=12 * mm,
        title="Student Records Report",
        author="Student Report Generator",
    )

    table = Table(
        data,
        repeatRows=1,
        colWidths=[20 * mm, 32 * mm, 18 * mm, 22 * mm,
                   25 * mm, 27 * mm, 35 * mm, 34 * mm],
    )

    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#17365D")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 8),
        ("FONTSIZE", (0, 1), (-1, -1), 8),
        ("LEADING", (0, 0), (-1, -1), 10),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1),
         [colors.white, colors.HexColor("#EAF0F7")]),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#AAB7C4")),
    ]))

    story = [
        Paragraph("Student Records Report", title_style),
        Paragraph(f"Total student records: {max(len(data) - 1, 0)}", subtitle_style),
        Spacer(1, 3 * mm),
        table,
    ]

    pdf.build(story)
    print(f"PDF report generated successfully: {pdf_file}")


if __name__ == "__main__":
    save_students_to_csv()
    generate_pdf_from_csv()
