from sqlalchemy import Column, String, Integer, Text, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
from app.core.database import Base


def generate_uuid():
    return str(uuid.uuid4())


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    generation_count = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    srs_documents = relationship(
        "SRSDocument", back_populates="user", cascade="all, delete"
    )


class SRSDocument(Base):
    __tablename__ = "srs_documents"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    project_type = Column(String(100), default="Web Application")
    generated_content = Column(JSON, nullable=False)
    quality_score = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    user = relationship("User", back_populates="srs_documents")
    downloads = relationship(
        "Download", back_populates="srs_document", cascade="all, delete"
    )


class Download(Base):
    __tablename__ = "downloads"

    id = Column(String, primary_key=True, default=generate_uuid)
    srs_id = Column(String, ForeignKey("srs_documents.id"), nullable=False)
    format = Column(String(10), nullable=False)
    downloaded_at = Column(DateTime(timezone=True), server_default=func.now())

    srs_document = relationship("SRSDocument", back_populates="downloads")
