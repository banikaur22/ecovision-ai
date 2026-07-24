from sqlalchemy import Column, String, Integer, Boolean, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid

from app.core.database import Base


class SocialPost(Base):
    __tablename__ = "social_posts"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id      = Column(String, ForeignKey("users.id"), nullable=False)
    content      = Column(Text, nullable=False)
    media_urls   = Column(JSON, nullable=True)
    post_type    = Column(String, default="awareness")  # awareness, cleanup, tip, achievement
    tags         = Column(JSON, nullable=True)
    likes_count  = Column(Integer, default=0)
    shares_count = Column(Integer, default=0)
    is_featured  = Column(Boolean, default=False)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    user         = relationship("User")
    likes        = relationship("SocialLike", back_populates="post", cascade="all, delete-orphan")
    comments     = relationship("SocialComment", back_populates="post", cascade="all, delete-orphan")


class SocialLike(Base):
    __tablename__ = "social_likes"

    id         = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    post_id    = Column(String, ForeignKey("social_posts.id"), nullable=False)
    user_id    = Column(String, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    post       = relationship("SocialPost", back_populates="likes")


class SocialComment(Base):
    __tablename__ = "social_comments"

    id         = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    post_id    = Column(String, ForeignKey("social_posts.id"), nullable=False)
    user_id    = Column(String, ForeignKey("users.id"), nullable=False)
    text       = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    post       = relationship("SocialPost", back_populates="comments")
    user       = relationship("User")
