from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import Optional

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.challenge import Challenge, ChallengeParticipant, ChallengeSubmission

router = APIRouter()


@router.get("")
async def get_challenges(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(Challenge).where(Challenge.is_active == True).order_by(desc(Challenge.created_at))
    )
    challenges = result.scalars().all()

    if not challenges:
        return {"challenges": _demo_challenges()}

    return {"challenges": [
        {
            "id":          c.id,
            "title":       c.title,
            "description": c.description,
            "category":    c.category,
            "points":      c.points,
            "deadline":    c.deadline.isoformat() if c.deadline else None,
            "image_url":   c.image_url,
        }
        for c in challenges
    ]}


@router.get("/my-progress")
async def my_progress(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(ChallengeParticipant).where(ChallengeParticipant.user_id == current_user.id)
    )
    participants = result.scalars().all()
    return {"progress": [
        {"challenge_id": p.challenge_id, "progress": p.progress, "completed": p.completed}
        for p in participants
    ]}


@router.get("/{challenge_id}")
async def get_challenge(
    challenge_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single challenge by ID"""
    result = await db.execute(select(Challenge).where(Challenge.id == challenge_id))
    challenge = result.scalar_one_or_none()
    if not challenge:
        # Fall back to demo data
        demo = next((c for c in _demo_challenges() if c["id"] == challenge_id), None)
        if demo:
            return demo
        raise HTTPException(status_code=404, detail="Challenge not found")
    return {
        "id":          challenge.id,
        "title":       challenge.title,
        "description": challenge.description,
        "category":    challenge.category,
        "points":      challenge.points,
        "deadline":    challenge.deadline.isoformat() if challenge.deadline else None,
        "image_url":   challenge.image_url,
        "target_count": challenge.target_count,
    }


@router.post("/{challenge_id}/join")
async def join_challenge(
    challenge_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Check if already joined
    result = await db.execute(
        select(ChallengeParticipant).where(
            ChallengeParticipant.challenge_id == challenge_id,
            ChallengeParticipant.user_id == current_user.id,
        )
    )
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Already joined")

    participant = ChallengeParticipant(challenge_id=challenge_id, user_id=current_user.id)
    db.add(participant)
    await db.commit()
    return {"message": "Joined challenge successfully!"}


@router.post("/{challenge_id}/submit")
async def submit_challenge(
    challenge_id: str,
    description: str = Form(""),
    file: Optional[UploadFile] = File(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    submission = ChallengeSubmission(
        challenge_id=challenge_id,
        user_id=current_user.id,
        description=description,
    )
    db.add(submission)
    await db.commit()
    return {"message": "Submission received! Pending review."}


def _demo_challenges():
    from datetime import datetime, timedelta
    return [
        {"id": "c1", "title": "Clean Street Hero",    "description": "Report 5 garbage issues in your area", "category": "cleanup",   "points": 200, "deadline": (datetime.utcnow() + timedelta(days=3)).isoformat(),  "progress": 60, "joined": True},
        {"id": "c2", "title": "Plastic Free Zone",    "description": "Report 3 plastic waste incidents",     "category": "recycling", "points": 150, "deadline": (datetime.utcnow() + timedelta(days=5)).isoformat(),  "progress": 30, "joined": False},
        {"id": "c3", "title": "E-Waste Warrior",      "description": "Identify and report e-waste dumping",  "category": "ewaste",    "points": 300, "deadline": (datetime.utcnow() + timedelta(days=7)).isoformat(),  "progress": 0,  "joined": False},
        {"id": "c4", "title": "Green Ambassador",     "description": "Share 3 eco-awareness posts",          "category": "awareness", "points": 100, "deadline": (datetime.utcnow() + timedelta(days=10)).isoformat(), "progress": 0,  "joined": False},
        {"id": "c5", "title": "Hazard Hunter",        "description": "Report hazardous waste in your city",  "category": "hazardous", "points": 400, "deadline": (datetime.utcnow() + timedelta(days=14)).isoformat(), "progress": 0,  "joined": False},
    ]
