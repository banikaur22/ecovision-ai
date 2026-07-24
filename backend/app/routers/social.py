from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import Optional

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.social import SocialPost, SocialLike, SocialComment

router = APIRouter()


@router.get("/feed")
async def get_feed(
    page:  int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(SocialPost)
        .order_by(desc(SocialPost.created_at))
        .offset((page - 1) * limit)
        .limit(limit)
    )
    posts = result.scalars().all()

    if not posts:
        return {"posts": _demo_feed()}

    return {"posts": [
        {
            "id":           p.id,
            "user_id":      p.user_id,
            "content":      p.content,
            "media_urls":   p.media_urls,
            "post_type":    p.post_type,
            "likes_count":  p.likes_count,
            "shares_count": p.shares_count,
            "created_at":   p.created_at.isoformat(),
        }
        for p in posts
    ]}


@router.post("/posts")
async def create_post(
    content:   str = Form(...),
    post_type: str = Form("awareness"),
    file: Optional[UploadFile] = File(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    post = SocialPost(
        user_id=current_user.id,
        content=content,
        post_type=post_type,
    )
    db.add(post)
    await db.commit()
    return {"message": "Post created!", "id": post.id}


@router.post("/posts/{post_id}/like")
async def like_post(
    post_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    like = SocialLike(post_id=post_id, user_id=current_user.id)
    db.add(like)

    result = await db.execute(select(SocialPost).where(SocialPost.id == post_id))
    post = result.scalar_one_or_none()
    if post:
        post.likes_count += 1

    await db.commit()
    return {"message": "Liked!"}


@router.post("/posts/{post_id}/comments")
async def comment_post(
    post_id: str,
    body: dict = Body(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add a comment to a social post"""
    text = body.get("text", "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Comment text is required")

    comment = SocialComment(
        post_id=post_id,
        user_id=current_user.id,
        text=text,
    )
    db.add(comment)
    await db.commit()
    return {"message": "Comment added", "id": comment.id}


@router.post("/posts/{post_id}/share")
async def share_post(
    post_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Increment the share count for a social post"""
    result = await db.execute(select(SocialPost).where(SocialPost.id == post_id))
    post = result.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    post.shares_count += 1
    await db.commit()
    return {"message": "Shared!", "shares_count": post.shares_count}


def _demo_feed():
    from datetime import datetime, timedelta
    return [
        {"id": "p1", "user": {"name": "Priya Sharma", "avatar": None}, "content": "Just cleaned up the park near my house! 🌿 Collected 5kg of plastic waste. Every action counts! #EcoVision #CleanIndia", "post_type": "cleanup", "likes_count": 47, "shares_count": 12, "created_at": (datetime.utcnow() - timedelta(hours=2)).isoformat()},
        {"id": "p2", "user": {"name": "Rahul Verma",  "avatar": None}, "content": "Did you know? 1 plastic bottle takes 450 years to decompose! Please segregate your waste. ♻️ #WasteAwareness", "post_type": "awareness", "likes_count": 89, "shares_count": 34, "created_at": (datetime.utcnow() - timedelta(hours=5)).isoformat()},
        {"id": "p3", "user": {"name": "Anita Patel",  "avatar": None}, "content": "Spotted illegal e-waste dumping near Sector 12. Reported via EcoVision AI. Government action needed! 🚨", "post_type": "awareness", "likes_count": 156, "shares_count": 67, "created_at": (datetime.utcnow() - timedelta(hours=8)).isoformat()},
    ]
