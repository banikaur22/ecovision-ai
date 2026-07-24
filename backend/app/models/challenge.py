from sqlalchemy import Column, String, Integer, Boolean, DateTime, Text, ForeignKey, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from app.core.database import Base


class Challenge(Base):
    __tablename__ = "challenges"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title        = Column(String, nullable=False)
    description  = Column(Text, nullable=True)
    category     = Column(String, nullable=True)  # cleanup, awareness, recycling
    points       = Column(Integer, default=100)
    target_count = Column(Integer, default=1)      # e.g. report 5 issues
    deadline     = Column(DateTime(timezone=True), nullable=True)
    image_url    = Column(String, nullable=True)
    is_active    = Column(Boolean, default=True)
    city         = Column(String, nullable=True)   # null = national
    created_by   = Column(String, ForeignKey("users.id"), nullable=True)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    participants = relationship("ChallengeParticipant", back_populates="challenge")
    submissions  = relationship("ChallengeSubmission", back_populates="challenge")


class ChallengeParticipant(Base):
    __tablename__ = "challenge_participants"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    challenge_id = Column(String, ForeignKey("challenges.id"), nullable=False)
    user_id      = Column(String, ForeignKey("users.id"), nullable=False)
    progress     = Column(Float, default=0.0)
    completed    = Column(Boolean, default=False)
    joined_at    = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)

    challenge    = relationship("Challenge", back_populates="participants")
    user         = relationship("User")


class ChallengeSubmission(Base):
    __tablename__ = "challenge_submissions"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    challenge_id = Column(String, ForeignKey("challenges.id"), nullable=False)
    user_id      = Column(String, ForeignKey("users.id"), nullable=False)
    media_url    = Column(String, nullable=True)
    description  = Column(Text, nullable=True)
    status       = Column(String, default="pending")  # pending, approved, rejected
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    challenge    = relationship("Challenge", back_populates="submissions")
    user         = relationship("User")
