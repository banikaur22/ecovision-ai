from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query, Body
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, desc, case
from typing import Optional, List
from pydantic import BaseModel
import json

from app.core.database import get_db
from app.core.security import get_current_user, get_admin_user
from app.models.user import User
from app.models.complaint import Complaint, ComplaintMedia, ComplaintComment, ComplaintUpvote, ComplaintStatus
from app.schemas.complaint import ComplaintCreate, ComplaintResponse, ComplaintListResponse, ComplaintUpdate
from app.services.storage import upload_file
from app.services.ai_service import detect_waste_yolo as analyze_complaint_image
from app.services.points_service import award_points

router = APIRouter()


@router.post("", response_model=ComplaintResponse)
async def create_complaint(
    title:       str = Form(...),
    description: str = Form(...),
    waste_type:  str = Form("unknown"),
    severity:    str = Form("medium"),
    location:    Optional[str] = Form(None),
    address:     Optional[str] = Form(None),
    files:       List[UploadFile] = File(default=[]),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new garbage complaint with optional media"""
    # Parse location
    lat, lng = None, None
    if location:
        try:
            loc = json.loads(location)
            lat = loc.get("lat")
            lng = loc.get("lng")
        except Exception:
            pass

    # Create complaint
    complaint = Complaint(
        user_id=current_user.id,
        title=title,
        description=description,
        waste_type=waste_type,
        severity=severity,
        latitude=lat,
        longitude=lng,
        address=address,
        city=current_user.city,
        zone=current_user.zone,
    )
    db.add(complaint)
    await db.flush()

    # Upload media files
    for f in files[:5]:  # max 5 files
        url = await upload_file(f, folder=f"complaints/{complaint.id}")
        media = ComplaintMedia(
            complaint_id=complaint.id,
            url=url,
            media_type="video" if f.content_type.startswith("video") else "image",
        )
        db.add(media)

    # Update user stats
    current_user.total_reports += 1

    await db.commit()
    await db.refresh(complaint)

    return ComplaintResponse.model_validate(complaint)


@router.get("", response_model=ComplaintListResponse)
async def list_complaints(
    status:   Optional[str] = Query(None),
    type:     Optional[str] = Query(None),
    zone:     Optional[str] = Query(None),
    city:     Optional[str] = Query(None),
    page:     int = Query(1, ge=1),
    limit:    int = Query(20, ge=1, le=100),
    search:   Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all complaints with filters"""
    query = select(Complaint).order_by(desc(Complaint.created_at))

    if status and status != "all":
        query = query.where(Complaint.status == status)
    if type and type != "all":
        query = query.where(Complaint.waste_type == type)
    if zone:
        query = query.where(Complaint.zone == zone)
    if city:
        query = query.where(Complaint.city == city)
    if search:
        query = query.where(
            or_(Complaint.title.ilike(f"%{search}%"), Complaint.description.ilike(f"%{search}%"))
        )

    # Count
    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar()

    # Paginate
    query = query.offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    complaints = result.scalars().all()

    return ComplaintListResponse(
        complaints=[ComplaintResponse.model_validate(c) for c in complaints],
        total=total,
        page=page,
        limit=limit,
    )


@router.get("/mine", response_model=ComplaintListResponse)
async def my_complaints(
    status: Optional[str] = Query(None),
    page:   int = Query(1, ge=1),
    limit:  int = Query(10, ge=1, le=50),
    search: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get current user's complaints"""
    query = select(Complaint).where(Complaint.user_id == current_user.id).order_by(desc(Complaint.created_at))

    if status and status != "all":
        query = query.where(Complaint.status == status)
    if search:
        query = query.where(Complaint.title.ilike(f"%{search}%"))

    count_result = await db.execute(select(func.count()).select_from(query.subquery()))
    total = count_result.scalar()

    query = query.offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    complaints = result.scalars().all()

    return ComplaintListResponse(
        complaints=[ComplaintResponse.model_validate(c) for c in complaints],
        total=total,
        page=page,
        limit=limit,
    )


@router.get("/stats")
async def complaint_stats(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get complaint statistics for current user"""
    result = await db.execute(
        select(
            func.count(Complaint.id).label("total"),
            func.sum(case((Complaint.status == ComplaintStatus.resolved,  1), else_=0)).label("resolved"),
            func.sum(case((Complaint.status == ComplaintStatus.pending,   1), else_=0)).label("pending"),
            func.sum(case((Complaint.status == ComplaintStatus.inprogress, 1), else_=0)).label("inprogress"),
        ).where(Complaint.user_id == current_user.id)
    )
    row = result.one()
    total    = row.total or 0
    resolved = row.resolved or 0
    return {
        "total":           total,
        "resolved":        resolved,
        "pending":         row.pending or 0,
        "inprogress":      row.inprogress or 0,
        "resolution_rate": round((resolved / total * 100) if total > 0 else 0, 1),
    }


@router.get("/hotspots")
async def get_hotspots(db: AsyncSession = Depends(get_db)):
    """Get garbage hotspot data for heatmap"""
    result = await db.execute(
        select(
            Complaint.latitude,
            Complaint.longitude,
            Complaint.zone,
            func.count(Complaint.id).label("count"),
        )
        .where(Complaint.latitude.isnot(None))
        .group_by(Complaint.latitude, Complaint.longitude, Complaint.zone)
        .order_by(desc("count"))
        .limit(200)
    )
    rows = result.all()
    hotspots = [
        {
            "lat":    r.latitude,
            "lng":    r.longitude,
            "zone":   r.zone,
            "count":  r.count,
            "weight": min(r.count / 50, 1.0),
        }
        for r in rows
    ]
    return {"hotspots": hotspots}


@router.get("/{complaint_id}", response_model=ComplaintResponse)
async def get_complaint(
    complaint_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    complaint.views += 1
    await db.commit()
    return ComplaintResponse.model_validate(complaint)


@router.put("/{complaint_id}", response_model=ComplaintResponse)
async def update_complaint(
    complaint_id: str,
    body: ComplaintUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    # Only owner or admin can update
    if complaint.user_id != current_user.id and current_user.role not in ("admin", "municipality"):
        raise HTTPException(status_code=403, detail="Not authorized")

    # Award points if resolving
    if body.status == "resolved" and complaint.status != "resolved":
        await award_points(db, complaint.user_id, "report_verified", complaint.id, 50)
        complaint.eco_points_awarded = 50

    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(complaint, field, value)

    await db.commit()
    await db.refresh(complaint)
    return ComplaintResponse.model_validate(complaint)


@router.post("/{complaint_id}/upvote")
async def upvote_complaint(
    complaint_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Check if already upvoted
    result = await db.execute(
        select(ComplaintUpvote).where(
            and_(ComplaintUpvote.complaint_id == complaint_id, ComplaintUpvote.user_id == current_user.id)
        )
    )
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=400, detail="Already upvoted")

    upvote = ComplaintUpvote(complaint_id=complaint_id, user_id=current_user.id)
    db.add(upvote)

    # Increment count
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if complaint:
        complaint.upvotes += 1

    await db.commit()
    return {"message": "Upvoted successfully"}


@router.post("/{complaint_id}/comments")
async def add_comment(
    complaint_id: str,
    body: dict = Body(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    text = body.get("text", "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Comment text is required")
    comment = ComplaintComment(
        complaint_id=complaint_id,
        user_id=current_user.id,
        text=text,
    )
    db.add(comment)
    await db.commit()
    return {"message": "Comment added", "id": comment.id}


@router.delete("/{complaint_id}", status_code=204)
async def delete_complaint(
    complaint_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a complaint — only the owner or admin may do this"""
    result = await db.execute(select(Complaint).where(Complaint.id == complaint_id))
    complaint = result.scalar_one_or_none()
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    if complaint.user_id != current_user.id and current_user.role not in ("admin", "municipality"):
        raise HTTPException(status_code=403, detail="Not authorized")

    await db.delete(complaint)
    await db.commit()
