from sqlalchemy import Column, String, Integer, Boolean, DateTime, Text, ForeignKey, Float, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from app.core.database import Base


class NGO(Base):
    __tablename__ = "ngos"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name         = Column(String, nullable=False)
    description  = Column(Text, nullable=True)
    logo_url     = Column(String, nullable=True)
    website      = Column(String, nullable=True)
    email        = Column(String, nullable=True)
    phone        = Column(String, nullable=True)
    city         = Column(String, nullable=True)
    state        = Column(String, nullable=True)
    category     = Column(String, nullable=True)  # recycling, cleanup, awareness
    is_verified  = Column(Boolean, default=False)
    rating       = Column(Float, default=0.0)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    events       = relationship("NGOEvent", back_populates="ngo")


class NGOEvent(Base):
    __tablename__ = "ngo_events"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    ngo_id       = Column(String, ForeignKey("ngos.id"), nullable=False)
    title        = Column(String, nullable=False)
    description  = Column(Text, nullable=True)
    event_type   = Column(String, default="cleanup")
    latitude     = Column(Float, nullable=True)
    longitude    = Column(Float, nullable=True)
    address      = Column(String, nullable=True)
    event_date   = Column(DateTime(timezone=True), nullable=False)
    max_participants = Column(Integer, default=50)
    points_reward    = Column(Integer, default=100)
    is_active    = Column(Boolean, default=True)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    ngo          = relationship("NGO", back_populates="events")
    participants = relationship("NGOEventParticipant", back_populates="event")


class NGOEventParticipant(Base):
    __tablename__ = "ngo_event_participants"

    id         = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    event_id   = Column(String, ForeignKey("ngo_events.id"), nullable=False)
    user_id    = Column(String, ForeignKey("users.id"), nullable=False)
    joined_at  = Column(DateTime(timezone=True), server_default=func.now())
    attended   = Column(Boolean, default=False)

    event      = relationship("NGOEvent", back_populates="participants")
    user       = relationship("User")
