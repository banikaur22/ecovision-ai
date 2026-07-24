from sqlalchemy import Column, String, Integer, Boolean, DateTime, Enum, Float, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum

from app.core.database import Base


class WasteType(str, enum.Enum):
    plastic   = "plastic"
    organic   = "organic"
    hazardous = "hazardous"
    ewaste    = "ewaste"
    mixed     = "mixed"
    unknown   = "unknown"


class ComplaintStatus(str, enum.Enum):
    pending     = "pending"
    verified    = "verified"
    inprogress  = "inprogress"
    resolved    = "resolved"
    rejected    = "rejected"
    critical    = "critical"


class SeverityLevel(str, enum.Enum):
    low      = "low"
    medium   = "medium"
    high     = "high"
    critical = "critical"


class Complaint(Base):
    __tablename__ = "complaints"

    id          = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id     = Column(String, ForeignKey("users.id"), nullable=False, index=True)

    # Content
    title       = Column(String(500), nullable=False)
    description = Column(Text, nullable=False)
    waste_type  = Column(Enum(WasteType), default=WasteType.unknown)
    severity    = Column(Enum(SeverityLevel), default=SeverityLevel.medium)
    status      = Column(Enum(ComplaintStatus), default=ComplaintStatus.pending, index=True)

    # Location
    latitude    = Column(Float, nullable=True)
    longitude   = Column(Float, nullable=True)
    address     = Column(String(1000), nullable=True)
    zone        = Column(String, nullable=True)
    city        = Column(String, nullable=True)
    state       = Column(String, nullable=True)

    # AI Analysis
    ai_confidence    = Column(Float, nullable=True)
    ai_summary       = Column(Text, nullable=True)
    ai_objects       = Column(JSON, nullable=True)   # detected objects list
    is_fake          = Column(Boolean, default=False)
    fake_confidence  = Column(Float, nullable=True)

    # Engagement
    upvotes          = Column(Integer, default=0)
    views            = Column(Integer, default=0)
    eco_points_awarded = Column(Integer, default=0)

    # Admin
    assigned_to      = Column(String, ForeignKey("users.id"), nullable=True)
    resolution_notes = Column(Text, nullable=True)
    resolved_at      = Column(DateTime(timezone=True), nullable=True)

    # Timestamps
    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    updated_at  = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user        = relationship("User", back_populates="complaints", foreign_keys=[user_id])
    media       = relationship("ComplaintMedia", back_populates="complaint", cascade="all, delete-orphan")
    comments    = relationship("ComplaintComment", back_populates="complaint", cascade="all, delete-orphan")
    upvote_records = relationship("ComplaintUpvote", back_populates="complaint", cascade="all, delete-orphan")


class ComplaintMedia(Base):
    __tablename__ = "complaint_media"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    complaint_id = Column(String, ForeignKey("complaints.id"), nullable=False)
    url          = Column(String, nullable=False)
    thumbnail    = Column(String, nullable=True)
    media_type   = Column(String, default="image")  # image | video
    is_before    = Column(Boolean, default=True)     # before/after
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    complaint    = relationship("Complaint", back_populates="media")


class ComplaintComment(Base):
    __tablename__ = "complaint_comments"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    complaint_id = Column(String, ForeignKey("complaints.id"), nullable=False)
    user_id      = Column(String, ForeignKey("users.id"), nullable=False)
    text         = Column(Text, nullable=False)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    complaint    = relationship("Complaint", back_populates="comments")
    user         = relationship("User")


class ComplaintUpvote(Base):
    __tablename__ = "complaint_upvotes"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    complaint_id = Column(String, ForeignKey("complaints.id"), nullable=False)
    user_id      = Column(String, ForeignKey("users.id"), nullable=False)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    complaint    = relationship("Complaint", back_populates="upvote_records")
