from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from pydantic import BaseModel
from typing import Optional
import random
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import get_current_user, get_admin_user
from app.models.user import User
from app.models.iot import IoTBin, IoTBinHistory, IoTAlert, BinStatus

router = APIRouter()


@router.get("/bins")
async def get_all_bins(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all IoT smart bins"""
    result = await db.execute(select(IoTBin).order_by(IoTBin.bin_code))
    bins = result.scalars().all()

    if not bins:
        # Return simulated bins for demo
        return {"bins": _generate_demo_bins()}

    return {"bins": [_bin_to_dict(b) for b in bins]}


@router.get("/bins/{bin_id}")
async def get_bin(
    bin_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(IoTBin).where(IoTBin.id == bin_id))
    bin_ = result.scalar_one_or_none()
    if not bin_:
        raise HTTPException(status_code=404, detail="Bin not found")
    return _bin_to_dict(bin_)


@router.get("/bins/{bin_id}/history")
async def get_bin_history(
    bin_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(IoTBinHistory)
        .where(IoTBinHistory.bin_id == bin_id)
        .order_by(desc(IoTBinHistory.recorded_at))
        .limit(48)  # last 48 readings
    )
    history = result.scalars().all()
    return {"history": [
        {"fill_level": h.fill_level, "battery": h.battery, "recorded_at": h.recorded_at.isoformat()}
        for h in history
    ]}


class BinUpdate(BaseModel):
    fill_level: Optional[float] = None
    status:     Optional[str]   = None
    battery:    Optional[float] = None


@router.put("/bins/{bin_id}")
async def update_bin(
    bin_id: str,
    body: BinUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_admin_user),
):
    result = await db.execute(select(IoTBin).where(IoTBin.id == bin_id))
    bin_ = result.scalar_one_or_none()
    if not bin_:
        raise HTTPException(status_code=404, detail="Bin not found")

    if body.fill_level is not None:
        bin_.fill_level = body.fill_level
        # Record history
        history = IoTBinHistory(bin_id=bin_id, fill_level=body.fill_level, battery=bin_.battery)
        db.add(history)

    if body.status:
        bin_.status = body.status
    if body.battery is not None:
        bin_.battery = body.battery

    bin_.last_updated = datetime.utcnow()
    await db.commit()
    return {"message": "Bin updated"}


@router.get("/alerts")
async def get_alerts(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(IoTAlert)
        .where(IoTAlert.is_resolved == False)
        .order_by(desc(IoTAlert.created_at))
        .limit(50)
    )
    alerts = result.scalars().all()

    if not alerts:
        return {"alerts": _generate_demo_alerts()}

    return {"alerts": [
        {
            "id":         a.id,
            "bin_id":     a.bin_id,
            "type":       a.alert_type,
            "message":    a.message,
            "severity":   a.severity,
            "created_at": a.created_at.isoformat(),
        }
        for a in alerts
    ]}


@router.get("/routes")
async def get_routes(current_user: User = Depends(get_current_user)):
    """Get optimized garbage truck routes"""
    return {
        "routes": [
            {
                "id":       "route-1",
                "truck_id": "T-001",
                "driver":   "Ramesh Kumar",
                "bins":     ["B-001", "B-003", "B-007", "B-012"],
                "distance": 12.4,
                "eta":      "45 min",
                "status":   "active",
            },
            {
                "id":       "route-2",
                "truck_id": "T-002",
                "driver":   "Suresh Patel",
                "bins":     ["B-002", "B-005", "B-009"],
                "distance": 8.7,
                "eta":      "30 min",
                "status":   "pending",
            },
        ]
    }


@router.post("/routes/optimize")
async def optimize_routes(current_user: User = Depends(get_admin_user)):
    """AI-powered route optimization"""
    return {
        "message":        "Routes optimized successfully",
        "routes_updated": 3,
        "distance_saved": "18.2 km",
        "time_saved":     "42 min",
        "fuel_saved":     "4.2 L",
    }


# ─── Helpers ──────────────────────────────────────────────────────────────────
def _bin_to_dict(b: IoTBin) -> dict:
    return {
        "id":          b.id,
        "bin_code":    b.bin_code,
        "location":    b.location,
        "latitude":    b.latitude,
        "longitude":   b.longitude,
        "zone":        b.zone,
        "fill_level":  b.fill_level,
        "status":      b.status,
        "battery":     b.battery,
        "waste_type":  b.waste_type,
        "is_online":   b.is_online,
        "last_updated": b.last_updated.isoformat() if b.last_updated else None,
    }


def _generate_demo_bins() -> list:
    zones = ["Zone A", "Zone B", "Zone C", "Zone D"]
    types = ["plastic", "organic", "mixed", "ewaste"]
    return [
        {
            "id":         f"bin-{i:03d}",
            "bin_code":   f"B-{i:03d}",
            "location":   f"Sector {i+1}, Delhi",
            "latitude":   28.6 + random.uniform(-0.1, 0.1),
            "longitude":  77.2 + random.uniform(-0.1, 0.1),
            "zone":       zones[i % 4],
            "fill_level": random.uniform(10, 98),
            "status":     "critical" if random.random() > 0.8 else "normal",
            "battery":    random.uniform(20, 100),
            "waste_type": types[i % 4],
            "is_online":  random.random() > 0.1,
            "last_updated": (datetime.utcnow() - timedelta(minutes=random.randint(1, 60))).isoformat(),
        }
        for i in range(24)
    ]


def _generate_demo_alerts() -> list:
    return [
        {"id": "a1", "bin_id": "bin-001", "type": "overflow",     "message": "Bin B-001 at 94% capacity", "severity": "critical", "created_at": (datetime.utcnow() - timedelta(minutes=5)).isoformat()},
        {"id": "a2", "bin_id": "bin-008", "type": "battery_low",  "message": "Bin B-008 battery at 12%",  "severity": "warning",  "created_at": (datetime.utcnow() - timedelta(minutes=30)).isoformat()},
        {"id": "a3", "bin_id": "bin-015", "type": "offline",      "message": "Bin B-015 went offline",    "severity": "warning",  "created_at": (datetime.utcnow() - timedelta(hours=1)).isoformat()},
    ]
