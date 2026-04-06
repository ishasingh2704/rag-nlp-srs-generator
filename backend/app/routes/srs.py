from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, SRSDocument
from app.schemas.schemas import SRSGenerateRequest, SRSGenerateResponse
from app.services.ai_service import generate_srs

router = APIRouter()


@router.post("/generate", response_model=SRSGenerateResponse)
async def generate(
    req: SRSGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        result = await generate_srs(req.title, req.description)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"AI generation failed: {str(e)}",
        )

    doc = SRSDocument(
        user_id=current_user.id,
        title=req.title,
        description=req.description,
        project_type=result["content"].get("project_type", "Web Application"),
        generated_content=result["content"],
        quality_score=result["quality_score"],
    )
    db.add(doc)

    current_user.generation_count = (current_user.generation_count or 0) + 1
    db.commit()
    db.refresh(doc)

    return SRSGenerateResponse(
        id=doc.id,
        content=result["content"],
        quality_score=result["quality_score"],
        project_type=doc.project_type,
        entities=result["entities"],
    )


@router.get("/{srs_id}")
def get_srs(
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
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )
    return {
        "id": doc.id,
        "title": doc.title,
        "description": doc.description,
        "project_type": doc.project_type,
        "generated_content": doc.generated_content,
        "quality_score": doc.quality_score,
        "created_at": doc.created_at,
        "updated_at": doc.updated_at,
    }


@router.delete("/{srs_id}")
def delete_srs(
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
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found",
        )
    db.delete(doc)
    db.commit()
    return {"detail": "Document deleted successfully"}
