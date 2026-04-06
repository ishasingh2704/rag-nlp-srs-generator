from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from io import BytesIO
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, SRSDocument, Download
from app.services.export_service import generate_docx, generate_pdf, get_pdf_content_type, get_pdf_extension

router = APIRouter()


@router.get("/{srs_id}/docx")
def export_docx(
    srs_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = (
        db.query(SRSDocument)
        .filter(SRSDocument.id == srs_id, SRSDocument.user_id == current_user.id)
        .first()
    )
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Document not found"
        )

    docx_bytes = generate_docx(doc.generated_content)

    # Record the download
    download = Download(srs_id=srs_id, format="docx")
    db.add(download)
    db.commit()

    filename = f"SRS_{doc.title.replace(' ', '_')}.docx"
    return StreamingResponse(
        BytesIO(docx_bytes),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/{srs_id}/pdf")
def export_pdf(
    srs_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = (
        db.query(SRSDocument)
        .filter(SRSDocument.id == srs_id, SRSDocument.user_id == current_user.id)
        .first()
    )
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Document not found"
        )

    pdf_bytes = generate_pdf(doc.generated_content)

    # Record the download
    ext = get_pdf_extension()
    download = Download(srs_id=srs_id, format=ext)
    db.add(download)
    db.commit()

    content_type = get_pdf_content_type()
    filename = f"SRS_{doc.title.replace(' ', '_')}.{ext}"
    return StreamingResponse(
        BytesIO(pdf_bytes),
        media_type=content_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
