from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.user import User
from app.models.reward import EcoPointTransaction, PointAction

# Map plain-string action names to PointAction enum members
_ACTION_MAP: dict[str, PointAction] = {
    "report_verified":    PointAction.report_verified,
    "before_after":       PointAction.before_after,
    "challenge_complete": PointAction.challenge_complete,
    "first_report":       PointAction.first_report,
    "streak_bonus":       PointAction.streak_bonus,
    "referral":           PointAction.referral,
    "admin_bonus":        PointAction.admin_bonus,
    "penalty":            PointAction.penalty,
}


async def award_points(
    db: AsyncSession,
    user_id: str,
    action: str,
    reference_id: str,
    points: int,
    description: str = None,
) -> None:
    """Award EcoPoints to a user"""
    # Resolve action string to enum — fall back to admin_bonus if unknown
    point_action: PointAction = _ACTION_MAP.get(action, PointAction.admin_bonus)

    # Update user points
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        return

    user.eco_points += points
    user.eco_tier = user.tier  # Update tier

    # Log transaction
    tx = EcoPointTransaction(
        user_id=user_id,
        points=points,
        action=point_action,
        reference_id=reference_id,
        description=description or f"Earned {points} points for {action}",
    )
    db.add(tx)
    await db.commit()
