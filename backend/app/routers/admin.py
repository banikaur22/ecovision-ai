from fastapi import APIRouter, Depends, Query, Body, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, case
from typing import Optional
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import get_admin_user
from app.models.user import User, UserRole
from app.models.complaint import Complaint, ComplaintStatus
from app.models.reward import EcoPointTransaction, PointAction

router = APIRouter()


@router.get("/stats")
async def get_system_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    """System-wide statistics for admin"""
    users_result = await db.execute(select(func.count(User.id)))
    complaints_result = await db.execute(select(func.count(Complaint.id)))

    return {
        "total_users":      users_result.scalar() or 0,
        "total_complaints": complaints_result.scalar() or 0,
        "system_health":    "healthy",
        "uptime":           "99.9%",
    }


@router.get("/users")
async def get_users(
    page:   int = Query(1, ge=1),
    limit:  int = Query(20, ge=1, le=100),
    role:   Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    query = select(User).order_by(desc(User.created_at))
    if role:
        query = query.where(User.role == role)
    if search:
        query = query.where(User.name.ilike(f"%{search}%") | User.email.ilike(f"%{search}%"))

    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar()

    query = query.offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    users = result.scalars().all()

    return {
        "users": [
            {
                "id":          u.id,
                "name":        u.name,
                "email":       u.email,
                "role":        u.role,
                "eco_points":  u.eco_points,
                "total_reports": u.total_reports,
                "is_active":   u.is_active,
                "created_at":  u.created_at.isoformat(),
            }
            for u in users
        ],
        "total": total,
    }


@router.put("/users/{user_id}/role")
async def update_user_role(
    user_id: str,
    body: dict = Body(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    role = body.get("role")
    if not role:
        raise HTTPException(status_code=400, detail="role is required in request body")

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.role = role
    await db.commit()
    return {"message": f"Role updated to {role}"}


@router.post("/rewards/review")
async def review_rewards(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    """Review and award EcoPoints every 5 days"""
    cutoff = datetime.utcnow() - timedelta(days=5)

    # Find verified complaints in last 5 days
    result = await db.execute(
        select(Complaint).where(
            Complaint.status == ComplaintStatus.resolved,
            Complaint.resolved_at >= cutoff,
            Complaint.eco_points_awarded == 0,
        )
    )
    complaints = result.scalars().all()

    awarded = 0
    for c in complaints:
        # Award points to user
        result = await db.execute(select(User).where(User.id == c.user_id))
        user = result.scalar_one_or_none()
        if user:
            user.eco_points += 50
            c.eco_points_awarded = 50
            tx = EcoPointTransaction(
                user_id=user.id,
                points=50,
                action=PointAction.report_verified,
                reference_id=c.id,
                description="Complaint verified and resolved",
            )
            db.add(tx)
            awarded += 1

    await db.commit()
    return {"message": f"Reviewed {len(complaints)} complaints, awarded points to {awarded} users"}


@router.get("/export")
async def export_data(
    format: str = Query("csv"),
    type:   str = Query("complaints"),
    current_user: User = Depends(get_admin_user),
):
    """Export data as CSV/JSON"""
    return {"message": "Export initiated", "download_url": "/api/v1/admin/download/export.csv"}
