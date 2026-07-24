from sqlalchemy import Column, String, Integer, Boolean, DateTime, Enum, Float, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum

from app.core.database import Base


class UserRole(str, enum.Enum):
    citizen      = "citizen"
    ngo          = "ngo"
    municipality = "municipality"
    admin        = "admin"


class User(Base):
    __tablename__ = "users"

    id            = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    google_id     = Column(String, unique=True, nullable=False, index=True)
    email         = Column(String, unique=True, nullable=False, index=True)
    name          = Column(String, nullable=False)
    avatar        = Column(String, nullable=True)
    role          = Column(Enum(UserRole), default=UserRole.citizen, nullable=False)
    is_active     = Column(Boolean, default=True)
    is_verified   = Column(Boolean, default=False)

    # Location
    city          = Column(String, nullable=True)
    state         = Column(String, nullable=True)
    zone          = Column(String, nullable=True)
    latitude      = Column(Float, nullable=True)
    longitude     = Column(Float, nullable=True)

    # EcoPoints
    eco_points    = Column(Integer, default=0)
    eco_tier      = Column(String, default="Bronze")

    # Stats
    total_reports    = Column(Integer, default=0)
    verified_reports = Column(Integer, default=0)
    streak_days      = Column(Integer, default=0)
    last_active      = Column(DateTime(timezone=True), nullable=True)

    # Timestamps
    created_at    = Column(DateTime(timezone=True), server_default=func.now())
    updated_at    = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    complaints    = relationship("Complaint", back_populates="user", foreign_keys="Complaint.user_id", lazy="dynamic")
    eco_points_history = relationship("EcoPointTransaction", back_populates="user", lazy="dynamic")

    def __repr__(self):
        return f"<User {self.email} [{self.role}]>"

    @property
    def tier(self) -> str:
        if self.eco_points >= 10000: return "Diamond"
        if self.eco_points >= 5000:  return "Platinum"
        if self.eco_points >= 2000:  return "Gold"
        if self.eco_points >= 500:   return "Silver"
        return "Bronze"
