from io import BytesIO
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from jinja2 import Template
import json


# ── DOCX Generation ──────────────────────────────────────────

def generate_docx(srs_content: dict) -> bytes:
    doc = Document()

    # --- Styles ---
    style = doc.styles["Normal"]
    font = style.font
    font.name = "Calibri"
    font.size = Pt(11)

    # --- Title ---
    title_para = doc.add_heading(srs_content.get("title", "SRS Document"), level=0)
    title_para.alignment = WD_ALIGN_PARAGRAPH.CENTER

    subtitle = doc.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = subtitle.add_run("Prepared by SRS.ai | IEEE 830-1998 Standard")
    run.italic = True
    run.font.size = Pt(10)
    run.font.color.rgb = RGBColor(100, 100, 100)

    doc.add_paragraph("─" * 60)

    # --- Metadata ---
    doc.add_paragraph(f"Version: {srs_content.get('version', '1.0')}")
    doc.add_paragraph(f"Date: {srs_content.get('date', 'N/A')}")
    doc.add_paragraph(f"Project Type: {srs_content.get('project_type', 'N/A')}")
    doc.add_paragraph()

    # --- Introduction ---
    intro = srs_content.get("introduction", {})
    if intro:
        doc.add_heading("1. Introduction", level=1)
        if intro.get("purpose"):
            doc.add_heading("1.1 Purpose", level=2)
            doc.add_paragraph(intro["purpose"])
        if intro.get("scope"):
            doc.add_heading("1.2 Scope", level=2)
            doc.add_paragraph(intro["scope"])
        if intro.get("definitions"):
            doc.add_heading("1.3 Definitions", level=2)
            for defn in intro["definitions"]:
                doc.add_paragraph(
                    f"• {defn.get('term', '')}: {defn.get('definition', '')}",
                )
        if intro.get("references"):
            doc.add_heading("1.4 References", level=2)
            for ref in intro["references"]:
                doc.add_paragraph(f"• {ref}")

    # --- Overall Description ---
    overall = srs_content.get("overall_description", {})
    if overall:
        doc.add_heading("2. Overall Description", level=1)
        if overall.get("product_perspective"):
            doc.add_heading("2.1 Product Perspective", level=2)
            doc.add_paragraph(overall["product_perspective"])
        if overall.get("product_functions"):
            doc.add_heading("2.2 Product Functions", level=2)
            for func in overall["product_functions"]:
                doc.add_paragraph(f"• {func}")
        if overall.get("user_characteristics"):
            doc.add_heading("2.3 User Characteristics", level=2)
            for uc in overall["user_characteristics"]:
                doc.add_paragraph(
                    f"• {uc.get('role', '')}: {uc.get('description', '')}",
                )
        if overall.get("constraints"):
            doc.add_heading("2.4 Constraints", level=2)
            for c in overall["constraints"]:
                doc.add_paragraph(f"• {c}")
        if overall.get("assumptions"):
            doc.add_heading("2.5 Assumptions", level=2)
            for a in overall["assumptions"]:
                doc.add_paragraph(f"• {a}")

    # --- Functional Requirements Table ---
    frs = srs_content.get("functional_requirements", [])
    if frs:
        doc.add_heading("3. Functional Requirements", level=1)
        table = doc.add_table(rows=1, cols=7)
        table.style = "Light Grid Accent 1"
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        headers = ["ID", "Name", "Description", "Priority", "User Type", "Input", "Output"]
        for i, header in enumerate(headers):
            cell = table.rows[0].cells[i]
            cell.text = header
            for paragraph in cell.paragraphs:
                for run in paragraph.runs:
                    run.bold = True
                    run.font.size = Pt(9)

        for fr in frs:
            row = table.add_row()
            row.cells[0].text = fr.get("id", "")
            row.cells[1].text = fr.get("name", "")
            row.cells[2].text = fr.get("description", "")
            row.cells[3].text = fr.get("priority", "")
            row.cells[4].text = fr.get("user_type", "")
            row.cells[5].text = fr.get("input", "")
            row.cells[6].text = fr.get("output", "")
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    for run in paragraph.runs:
                        run.font.size = Pt(8)

    # --- Non-Functional Requirements Table ---
    nfrs = srs_content.get("non_functional_requirements", [])
    if nfrs:
        doc.add_heading("4. Non-Functional Requirements", level=1)
        table = doc.add_table(rows=1, cols=5)
        table.style = "Light Grid Accent 1"
        table.alignment = WD_TABLE_ALIGNMENT.CENTER
        headers = ["ID", "Name", "Description", "Priority", "Constraint"]
        for i, header in enumerate(headers):
            cell = table.rows[0].cells[i]
            cell.text = header
            for paragraph in cell.paragraphs:
                for run in paragraph.runs:
                    run.bold = True
                    run.font.size = Pt(9)

        for nfr in nfrs:
            row = table.add_row()
            row.cells[0].text = nfr.get("id", "")
            row.cells[1].text = nfr.get("name", "")
            row.cells[2].text = nfr.get("description", "")
            row.cells[3].text = nfr.get("priority", "")
            row.cells[4].text = nfr.get("constraint", "")
            for cell in row.cells:
                for paragraph in cell.paragraphs:
                    for run in paragraph.runs:
                        run.font.size = Pt(8)

    # --- External Interfaces ---
    ext = srs_content.get("external_interfaces", {})
    if ext:
        doc.add_heading("5. External Interface Requirements", level=1)
        if ext.get("user_interface"):
            doc.add_heading("5.1 User Interface", level=2)
            doc.add_paragraph(ext["user_interface"])
        if ext.get("hardware_interface"):
            doc.add_heading("5.2 Hardware Interface", level=2)
            doc.add_paragraph(ext["hardware_interface"])
        if ext.get("software_interface"):
            doc.add_heading("5.3 Software Interface", level=2)
            doc.add_paragraph(ext["software_interface"])
        if ext.get("communication_interface"):
            doc.add_heading("5.4 Communication Interface", level=2)
            doc.add_paragraph(ext["communication_interface"])

    # --- System Models ---
    models = srs_content.get("system_models", {})
    if models:
        doc.add_heading("6. System Models", level=1)
        if models.get("use_cases"):
            doc.add_heading("6.1 Use Cases", level=2)
            for uc in models["use_cases"]:
                doc.add_paragraph(f"• {uc}")
        if models.get("data_flow"):
            doc.add_heading("6.2 Data Flow", level=2)
            doc.add_paragraph(models["data_flow"])

    buffer = BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    return buffer.getvalue()


# ── PDF Generation (HTML-based fallback) ─────────────────────

PDF_HTML_TEMPLATE = """
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @page { size: A4; margin: 2cm; }
  body { font-family: Georgia, serif; font-size: 12px; color: #222; line-height: 1.6; }
  .header { background: #1a237e; color: white; padding: 20px 30px; margin: -2cm -2cm 30px -2cm; }
  .header h1 { margin: 0; font-family: Arial, sans-serif; font-size: 24px; }
  .header p { margin: 5px 0 0; opacity: 0.8; font-size: 11px; }
  .brand { color: #b39ddb; font-weight: bold; }
  h2 { font-family: Arial, sans-serif; color: #1a237e; border-bottom: 2px solid #1a237e; padding-bottom: 5px; margin-top: 25px; }
  h3 { font-family: Arial, sans-serif; color: #303f9f; margin-top: 15px; }
  table { width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 10px; }
  th { background: #1a237e; color: white; padding: 8px 10px; text-align: left; font-family: Arial, sans-serif; }
  td { padding: 7px 10px; border-bottom: 1px solid #ddd; }
  tr:nth-child(even) td { background: #f5f5f5; }
  tr:nth-child(odd) td { background: white; }
  .meta { color: #666; font-size: 11px; margin-bottom: 20px; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: bold; }
  .badge-high { background: #ffcdd2; color: #c62828; }
  .badge-medium { background: #fff9c4; color: #f57f17; }
  .badge-low { background: #c8e6c9; color: #2e7d32; }
  ul { padding-left: 20px; }
  li { margin-bottom: 4px; }
</style>
</head>
<body>
  <div class="header">
    <h1>{{ title }}</h1>
    <p><span class="brand">SRS.ai</span> — IEEE 830-1998 Standard | Version {{ version }} | {{ date }}</p>
  </div>

  <p class="meta">Project Type: <strong>{{ project_type }}</strong></p>

  {% if introduction %}
  <h2>1. Introduction</h2>
  {% if introduction.purpose %}<h3>1.1 Purpose</h3><p>{{ introduction.purpose }}</p>{% endif %}
  {% if introduction.scope %}<h3>1.2 Scope</h3><p>{{ introduction.scope }}</p>{% endif %}
  {% if introduction.definitions %}
  <h3>1.3 Definitions</h3>
  <ul>{% for d in introduction.definitions %}<li><strong>{{ d.term }}:</strong> {{ d.definition }}</li>{% endfor %}</ul>
  {% endif %}
  {% if introduction.references %}
  <h3>1.4 References</h3>
  <ul>{% for r in introduction.references %}<li>{{ r }}</li>{% endfor %}</ul>
  {% endif %}
  {% endif %}

  {% if overall_description %}
  <h2>2. Overall Description</h2>
  {% if overall_description.product_perspective %}<h3>2.1 Product Perspective</h3><p>{{ overall_description.product_perspective }}</p>{% endif %}
  {% if overall_description.product_functions %}
  <h3>2.2 Product Functions</h3>
  <ul>{% for f in overall_description.product_functions %}<li>{{ f }}</li>{% endfor %}</ul>
  {% endif %}
  {% if overall_description.user_characteristics %}
  <h3>2.3 User Characteristics</h3>
  <ul>{% for u in overall_description.user_characteristics %}<li><strong>{{ u.role }}:</strong> {{ u.description }}</li>{% endfor %}</ul>
  {% endif %}
  {% if overall_description.constraints %}
  <h3>2.4 Constraints</h3>
  <ul>{% for c in overall_description.constraints %}<li>{{ c }}</li>{% endfor %}</ul>
  {% endif %}
  {% if overall_description.assumptions %}
  <h3>2.5 Assumptions</h3>
  <ul>{% for a in overall_description.assumptions %}<li>{{ a }}</li>{% endfor %}</ul>
  {% endif %}
  {% endif %}

  {% if functional_requirements %}
  <h2>3. Functional Requirements</h2>
  <table>
    <tr><th>ID</th><th>Name</th><th>Description</th><th>Priority</th><th>User Type</th><th>Input</th><th>Output</th></tr>
    {% for fr in functional_requirements %}
    <tr>
      <td>{{ fr.id }}</td><td>{{ fr.name }}</td><td>{{ fr.description }}</td>
      <td><span class="badge badge-{{ fr.priority|lower }}">{{ fr.priority }}</span></td>
      <td>{{ fr.user_type }}</td><td>{{ fr.input }}</td><td>{{ fr.output }}</td>
    </tr>
    {% endfor %}
  </table>
  {% endif %}

  {% if non_functional_requirements %}
  <h2>4. Non-Functional Requirements</h2>
  <table>
    <tr><th>ID</th><th>Name</th><th>Description</th><th>Priority</th><th>Constraint</th></tr>
    {% for nfr in non_functional_requirements %}
    <tr>
      <td>{{ nfr.id }}</td><td>{{ nfr.name }}</td><td>{{ nfr.description }}</td>
      <td><span class="badge badge-{{ nfr.priority|lower }}">{{ nfr.priority }}</span></td>
      <td>{{ nfr.constraint }}</td>
    </tr>
    {% endfor %}
  </table>
  {% endif %}

  {% if external_interfaces %}
  <h2>5. External Interface Requirements</h2>
  {% if external_interfaces.user_interface %}<h3>5.1 User Interface</h3><p>{{ external_interfaces.user_interface }}</p>{% endif %}
  {% if external_interfaces.hardware_interface %}<h3>5.2 Hardware Interface</h3><p>{{ external_interfaces.hardware_interface }}</p>{% endif %}
  {% if external_interfaces.software_interface %}<h3>5.3 Software Interface</h3><p>{{ external_interfaces.software_interface }}</p>{% endif %}
  {% if external_interfaces.communication_interface %}<h3>5.4 Communication Interface</h3><p>{{ external_interfaces.communication_interface }}</p>{% endif %}
  {% endif %}

  {% if system_models %}
  <h2>6. System Models</h2>
  {% if system_models.use_cases %}
  <h3>6.1 Use Cases</h3>
  <ul>{% for uc in system_models.use_cases %}<li>{{ uc }}</li>{% endfor %}</ul>
  {% endif %}
  {% if system_models.data_flow %}<h3>6.2 Data Flow</h3><p>{{ system_models.data_flow }}</p>{% endif %}
  {% endif %}
</body>
</html>
"""


def generate_pdf(srs_content: dict) -> bytes:
    """Generate PDF from SRS content using xhtml2pdf (pure Python, works on all platforms)."""
    template = Template(PDF_HTML_TEMPLATE)
    html_string = template.render(**srs_content)

    try:
        from xhtml2pdf import pisa
        result_buffer = BytesIO()
        pisa_status = pisa.CreatePDF(html_string, dest=result_buffer)
        if not pisa_status.err:
            result_buffer.seek(0)
            return result_buffer.getvalue()
    except Exception:
        pass

    # Fallback: try WeasyPrint
    try:
        from weasyprint import HTML
        pdf_bytes = HTML(string=html_string).write_pdf()
        return pdf_bytes
    except Exception:
        pass

    # Last resort: return styled HTML as bytes
    return html_string.encode("utf-8")


def get_pdf_content_type() -> str:
    """Return appropriate content type."""
    try:
        import xhtml2pdf
        return "application/pdf"
    except ImportError:
        pass
    try:
        import weasyprint
        return "application/pdf"
    except ImportError:
        return "text/html"


def get_pdf_extension() -> str:
    """Return appropriate file extension."""
    try:
        import xhtml2pdf
        return "pdf"
    except ImportError:
        pass
    try:
        import weasyprint
        return "pdf"
    except ImportError:
        return "html"
