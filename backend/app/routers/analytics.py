from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, and_, case
from typing import Optional
from datetime import datetime, timedelta
import json

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.redis_client import redis_client
from app.models.user import User
from app.models.complaint import Complaint, ComplaintStatus
from app.models.iot import IoTBin

router = APIRouter()


@router.get("/dashboard")
async def get_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Main dashboard analytics"""
    cache_key = "analytics:dashboard"
    cached = await redis_client.get(cache_key)
    if cached:
        return json.loads(cached)

    today = datetime.utcnow().date()

    # Total complaints
    total_result = await db.execute(select(func.count(Complaint.id)))
    total = total_result.scalar() or 0

    # Resolved today
    resolved_today_result = await db.execute(
        select(func.count(Complaint.id)).where(
            and_(
                Complaint.status == ComplaintStatus.resolved,
                func.date(Complaint.resolved_at) == today,
            )
        )
    )
    resolved_today = resolved_today_result.scalar() or 0

    # Pending
    pending_result = await db.execute(
        select(func.count(Complaint.id)).where(Complaint.status == ComplaintStatus.pending)
    )
    pending = pending_result.scalar() or 0

    # Reports today
    reports_today_result = await db.execute(
        select(func.count(Complaint.id)).where(func.date(Complaint.created_at) == today)
    )
    reports_today = reports_today_result.scalar() or 0

    # Active bins
    bins_result = await db.execute(select(func.count(IoTBin.id)).where(IoTBin.is_online == True))
    active_bins = bins_result.scalar() or 0

    data = {
        "total_complaints":   total,
        "resolved_today":     resolved_today,
        "pending":            pending,
        "reports_today":      reports_today,
        "active_bins":        active_bins,
        "trucks_deployed":    12,
        "active_citizens":    2847,
        "waste_collected_kg": 4520,
        "co2_reduced_kg":     1840,
        "bins_emptied":       34,
        "critical_zones":     3,
    }

    await redis_client.set(cache_key, json.dumps(data), ex=60)
    return data


@router.get("/trends")
async def get_trends(
    range: str = Query("14d"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Complaint trends over time"""
    days = int(range.replace("d", ""))
    start_date = datetime.utcnow() - timedelta(days=days)

    result = await db.execute(
        select(
            func.date(Complaint.created_at).label("date"),
            func.count(Complaint.id).label("reported"),
            func.sum(case((Complaint.status == ComplaintStatus.resolved, 1), else_=0)).label("resolved"),
            func.sum(case((Complaint.severity == "critical",             1), else_=0)).label("critical"),
        )
        .where(Complaint.created_at >= start_date)
        .group_by(func.date(Complaint.created_at))
        .order_by("date")
    )
    rows = result.all()

    data = [
        {
            "date":     str(r.date),
            "reported": r.reported or 0,
            "resolved": r.resolved or 0,
            "critical": r.critical or 0,
        }
        for r in rows
    ]
    return {"data": data}


@router.get("/heatmap")
async def get_heatmap(
    waste_type: Optional[str] = Query(None),
    status:     Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Heatmap data for Google Maps"""
    query = select(
        Complaint.latitude,
        Complaint.longitude,
        Complaint.waste_type,
        Complaint.severity,
        func.count(Complaint.id).label("count"),
    ).where(Complaint.latitude.isnot(None))

    if waste_type:
        query = query.where(Complaint.waste_type == waste_type)
    if status:
        query = query.where(Complaint.status == status)

    query = query.group_by(
        Complaint.latitude, Complaint.longitude, Complaint.waste_type, Complaint.severity
    ).limit(500)

    result = await db.execute(query)
    rows = result.all()

    return {
        "points": [
            {
                "lat":        r.latitude,
                "lng":        r.longitude,
                "waste_type": r.waste_type,
                "severity":   r.severity,
                "count":      r.count,
                "weight":     min(r.count / 20, 1.0),
            }
            for r in rows
        ]
    }


@router.get("/city-stats")
async def get_city_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """City-level statistics"""
    result = await db.execute(
        select(
            Complaint.city,
            func.count(Complaint.id).label("total"),
            func.sum(case((Complaint.status == ComplaintStatus.resolved, 1), else_=0)).label("resolved"),
        )
        .where(Complaint.city.isnot(None))
        .group_by(Complaint.city)
        .order_by(desc("total"))
        .limit(20)
    )
    rows = result.all()
    return {
        "cities": [
            {"city": r.city, "total": r.total, "resolved": r.resolved or 0}
            for r in rows
        ]
    }


@router.get("/impact")
async def get_impact_metrics(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Environmental impact metrics"""
    resolved_result = await db.execute(
        select(func.count(Complaint.id)).where(Complaint.status == ComplaintStatus.resolved)
    )
    resolved = resolved_result.scalar() or 0

    # Estimated impact calculations
    waste_kg    = resolved * 15       # avg 15kg per complaint
    co2_kg      = waste_kg * 0.39     # CO2 equivalent
    trees       = int(co2_kg / 20)    # trees equivalent
    water_l     = resolved * 22       # water saved

    return {
        "waste_removed_kg":      waste_kg,
        "co2_reduced_kg":        round(co2_kg, 1),
        "trees_equivalent":      trees,
        "water_saved_l":         water_l,
        "complaints_resolved":   resolved,
        "cleanup_events":        34,
    }


@router.get("/zones/{zone}")
async def get_zone_analysis(
    zone: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Detailed zone analysis"""
    result = await db.execute(
        select(
            func.count(Complaint.id).label("total"),
            func.sum(case((Complaint.status == ComplaintStatus.resolved,  1), else_=0)).label("resolved"),
            func.sum(case((Complaint.severity == "critical",              1), else_=0)).label("critical"),
        ).where(Complaint.zone == zone)
    )
    row = result.one()
    return {
        "zone":       zone,
        "total":      row.total or 0,
        "resolved":   row.resolved or 0,
        "critical":   row.critical or 0,
        "rate":       round((row.resolved or 0) / (row.total or 1) * 100, 1),
    }
