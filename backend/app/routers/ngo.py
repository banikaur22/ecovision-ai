from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.ngo import NGO, NGOEvent, NGOEventParticipant

router = APIRouter()


@router.get("")
async def get_ngos(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(NGO).where(NGO.is_verified == True))
    ngos = result.scalars().all()
    if not ngos:
        return {"ngos": _demo_ngos()}
    return {"ngos": [{"id": n.id, "name": n.name, "description": n.description, "city": n.city, "category": n.category} for n in ngos]}


@router.get("/{ngo_id}")
async def get_ngo(
    ngo_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a single NGO by ID"""
    result = await db.execute(select(NGO).where(NGO.id == ngo_id))
    ngo = result.scalar_one_or_none()
    if not ngo:
        # Return demo data if not found in DB
        demo = next((n for n in _demo_ngos() if n["id"] == ngo_id), None)
        if demo:
            return demo
        raise HTTPException(status_code=404, detail="NGO not found")
    return {
        "id":          ngo.id,
        "name":        ngo.name,
        "description": ngo.description,
        "city":        ngo.city,
        "category":    ngo.category,
        "website":     ngo.website,
        "email":       ngo.email,
        "rating":      ngo.rating,
    }


@router.post("/{ngo_id}/collaborate")
async def collaborate_with_ngo(
    ngo_id: str,
    body: dict = Body(default={}),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Express interest in collaborating with an NGO"""
    result = await db.execute(select(NGO).where(NGO.id == ngo_id))
    ngo = result.scalar_one_or_none()
    ngo_name = ngo.name if ngo else ngo_id
    # In production: create a CollaborationRequest record and notify the NGO
    return {
        "message":  f"Collaboration request sent to {ngo_name}!",
        "ngo_id":   ngo_id,
        "user_id":  current_user.id,
        "message_text": body.get("message", ""),
    }


@router.get("/events")
async def get_events(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(NGOEvent).where(NGOEvent.is_active == True))
    events = result.scalars().all()
    if not events:
        return {"events": _demo_events()}
    return {"events": [{"id": e.id, "title": e.title, "address": e.address, "event_date": e.event_date.isoformat(), "points_reward": e.points_reward} for e in events]}


@router.post("/events/{event_id}/join")
async def join_event(
    event_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    participant = NGOEventParticipant(event_id=event_id, user_id=current_user.id)
    db.add(participant)
    await db.commit()
    return {"message": "Joined event! See you there 🌿"}


def _demo_ngos():
    return [
        {"id": "n1", "name": "Green Earth Foundation", "description": "Promoting sustainable waste management across India", "city": "Delhi",     "category": "cleanup",   "rating": 4.8},
        {"id": "n2", "name": "Recycle India",           "description": "E-waste collection and responsible recycling",       "city": "Bangalore", "category": "recycling", "rating": 4.6},
        {"id": "n3", "name": "Clean Mumbai Initiative", "description": "Community-driven cleanup drives in Mumbai",          "city": "Mumbai",    "category": "cleanup",   "rating": 4.7},
    ]


def _demo_events():
    from datetime import datetime, timedelta
    return [
        {"id": "e1", "title": "Mega Cleanup Drive — Connaught Place", "address": "Connaught Place, Delhi", "event_date": (datetime.utcnow() + timedelta(days=3)).isoformat(), "points_reward": 200, "ngo": "Green Earth Foundation"},
        {"id": "e2", "title": "E-Waste Collection Camp",              "address": "Koramangala, Bangalore", "event_date": (datetime.utcnow() + timedelta(days=7)).isoformat(), "points_reward": 150, "ngo": "Recycle India"},
    ]
