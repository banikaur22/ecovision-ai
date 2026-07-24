from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from typing import Optional

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.reward import EcoPointTransaction, PointAction, Reward, RewardClaim

router = APIRouter()


@router.get("/points")
async def get_my_points(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get current user's EcoPoints summary"""
    # Calculate rank
    rank_result = await db.execute(
        select(func.count(User.id)).where(User.eco_points > current_user.eco_points)
    )
    rank = (rank_result.scalar() or 0) + 1

    total_users_result = await db.execute(select(func.count(User.id)))
    total_users = total_users_result.scalar() or 1
    percentile = round((1 - rank / total_users) * 100, 1)

    # Next tier threshold
    tier_thresholds = {"Bronze": 500, "Silver": 2000, "Gold": 5000, "Platinum": 10000, "Diamond": 99999}
    next_tier = tier_thresholds.get(current_user.tier, 500)

    return {
        "total":      current_user.eco_points,
        "rank":       rank,
        "percentile": percentile,
        "tier":       current_user.tier,
        "next_tier":  next_tier,
        "recent": [
            {"action": "Complaint verified", "pts": 50,  "time": "2h ago"},
            {"action": "Challenge completed", "pts": 200, "time": "1d ago"},
            {"action": "Before/After upload", "pts": 100, "time": "2d ago"},
        ],
    }


@router.get("/history")
async def get_points_history(
    page:  int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get EcoPoints transaction history"""
    result = await db.execute(
        select(EcoPointTransaction)
        .where(EcoPointTransaction.user_id == current_user.id)
        .order_by(desc(EcoPointTransaction.created_at))
        .offset((page - 1) * limit)
        .limit(limit)
    )
    transactions = result.scalars().all()
    return {"transactions": [
        {
            "id":          t.id,
            "points":      t.points,
            "action":      t.action,
            "description": t.description,
            "created_at":  t.created_at.isoformat(),
        }
        for t in transactions
    ]}


@router.get("/leaderboard/{type}")
async def get_leaderboard(
    type: str,  # users | colonies | campuses
    limit: int = Query(50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get leaderboard rankings"""
    if type == "users":
        result = await db.execute(
            select(User)
            .where(User.is_active == True)
            .order_by(desc(User.eco_points))
            .limit(limit)
        )
        users = result.scalars().all()

        # My rank
        rank_result = await db.execute(
            select(func.count(User.id)).where(User.eco_points > current_user.eco_points)
        )
        my_rank = (rank_result.scalar() or 0) + 1

        return {
            "entries": [
                {
                    "id":            u.id,
                    "name":          u.name,
                    "avatar":        u.avatar,
                    "points":        u.eco_points,
                    "city":          u.city or "India",
                    "reports_count": u.total_reports,
                    "tier":          u.tier,
                }
                for u in users
            ],
            "my_rank": {
                "rank":       my_rank,
                "points":     current_user.eco_points,
                "percentile": 85,
            },
        }

    # For colonies/campuses — return mock data
    return {
        "entries": [
            {"id": str(i), "name": f"{'Colony' if type == 'colonies' else 'Campus'} {i+1}",
             "points": 5000 - i * 200, "city": "Delhi", "reports_count": 50 - i * 3}
            for i in range(20)
        ],
        "my_rank": None,
    }


@router.get("/available")
async def get_available_rewards(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get available rewards"""
    result = await db.execute(
        select(Reward).where(Reward.is_active == True).order_by(Reward.points_cost)
    )
    rewards = result.scalars().all()
    return {"rewards": [
        {
            "id":          r.id,
            "title":       r.title,
            "description": r.description,
            "points_cost": r.points_cost,
            "category":    r.category,
            "image_url":   r.image_url,
            "can_claim":   current_user.eco_points >= r.points_cost,
        }
        for r in rewards
    ]}


@router.post("/claim/{reward_id}")
async def claim_reward(
    reward_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Claim a reward with EcoPoints"""
    result = await db.execute(select(Reward).where(Reward.id == reward_id))
    reward = result.scalar_one_or_none()
    if not reward:
        raise HTTPException(status_code=404, detail="Reward not found")
    if current_user.eco_points < reward.points_cost:
        raise HTTPException(status_code=400, detail="Insufficient EcoPoints")

    # Deduct points
    current_user.eco_points -= reward.points_cost

    # Create claim
    claim = RewardClaim(user_id=current_user.id, reward_id=reward_id)
    db.add(claim)

    # Log transaction
    tx = EcoPointTransaction(
        user_id=current_user.id,
        points=-reward.points_cost,
        action=PointAction.penalty,
        description=f"Claimed reward: {reward.title}",
        reference_id=reward_id,
    )
    db.add(tx)

    await db.commit()
    return {"message": "Reward claimed successfully!", "claim_id": claim.id}
