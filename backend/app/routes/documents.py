from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, SRSDocument
from app.schemas.schemas import SRSDocumentListItem
from typing import List

router = APIRouter()


@router.get("/", response_model=List[SRSDocumentListItem])
def get_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    docs = (
        db.query(SRSDocument)
        .filter(SRSDocument.user_id == current_user.id)
        .order_by(SRSDocument.created_at.desc())
        .all()
    )
    return docs
