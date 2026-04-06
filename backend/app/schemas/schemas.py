from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime


# ── Auth Schemas ──────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    generation_count: int
    created_at: datetime

    class Config:
        from_attributes = True


# ── SRS Schemas ───────────────────────────────────────────────

class SRSGenerateRequest(BaseModel):
    title: str
    description: str


class SRSGenerateResponse(BaseModel):
    id: str
    content: Any
    quality_score: int
    project_type: str
    entities: dict


class SRSDocumentResponse(BaseModel):
    id: str
    title: str
    description: str
    project_type: str
    generated_content: Any
    quality_score: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class SRSDocumentListItem(BaseModel):
    id: str
    title: str
    project_type: str
    quality_score: int
    created_at: datetime

    class Config:
        from_attributes = True


# ── User Schemas ──────────────────────────────────────────────

class UserProfileResponse(BaseModel):
    id: str
    name: str
    email: str
    generation_count: int
    total_downloads: int
    created_at: datetime


class UpdateProfileRequest(BaseModel):
    name: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
