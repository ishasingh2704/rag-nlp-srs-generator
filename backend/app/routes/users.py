from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user, hash_password, verify_password
from app.models.models import User, Download
from app.schemas.schemas import UserProfileResponse, UpdateProfileRequest, ChangePasswordRequest

router = APIRouter()


@router.get("/profile", response_model=UserProfileResponse)
def get_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    total_downloads = 0
    for doc in current_user.srs_documents:
        total_downloads += db.query(Download).filter(Download.srs_id == doc.id).count()

    return UserProfileResponse(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        generation_count=current_user.generation_count or 0,
        total_downloads=total_downloads,
        created_at=current_user.created_at,
    )


@router.put("/profile")
def update_profile(
    req: UpdateProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.name = req.name
    db.commit()
    db.refresh(current_user)
    return {"detail": "Profile updated successfully", "name": current_user.name}


@router.put("/password")
def change_password(
    req: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(req.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )
    current_user.password_hash = hash_password(req.new_password)
    db.commit()
    return {"detail": "Password changed successfully"}
