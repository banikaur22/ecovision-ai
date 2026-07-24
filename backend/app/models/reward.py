from sqlalchemy import Column, String, Integer, Boolean, DateTime, Enum, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum

from app.core.database import Base


class PointAction(str, enum.Enum):
    report_verified   = "report_verified"
    before_after      = "before_after"
    challenge_complete = "challenge_complete"
    first_report      = "first_report"
    streak_bonus      = "streak_bonus"
    referral          = "referral"
    admin_bonus       = "admin_bonus"
    penalty           = "penalty"


class EcoPointTransaction(Base):
    __tablename__ = "eco_point_transactions"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id      = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    points       = Column(Integer, nullable=False)  # positive = earned, negative = spent
    action       = Column(Enum(PointAction), nullable=False)
    reference_id = Column(String, nullable=True)    # complaint_id, challenge_id, etc.
    description  = Column(String, nullable=True)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    user         = relationship("User", back_populates="eco_points_history")


class Reward(Base):
    __tablename__ = "rewards"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title        = Column(String, nullable=False)
    description  = Column(Text, nullable=True)
    points_cost  = Column(Integer, nullable=False)
    category     = Column(String, nullable=True)  # voucher, certificate, cash
    image_url    = Column(String, nullable=True)
    stock        = Column(Integer, default=-1)     # -1 = unlimited
    is_active    = Column(Boolean, default=True)
    sponsor      = Column(String, nullable=True)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    claims       = relationship("RewardClaim", back_populates="reward")


class RewardClaim(Base):
    __tablename__ = "reward_claims"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id      = Column(String, ForeignKey("users.id"), nullable=False)
    reward_id    = Column(String, ForeignKey("rewards.id"), nullable=False)
    status       = Column(String, default="pending")  # pending, approved, delivered
    claimed_at   = Column(DateTime(timezone=True), server_default=func.now())
    delivered_at = Column(DateTime(timezone=True), nullable=True)

    user         = relationship("User")
    reward       = relationship("Reward", back_populates="claims")
