from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.core.database import get_db
from app.models.user import User, UserRole

security = HTTPBearer()

# Demo token issued by the frontend when no real backend auth is available
DEMO_TOKEN       = "demo_jwt_token_ecovision_2024"
DEMO_ADMIN_TOKEN = "demo_admin_token_ecovision_2024"
DEMO_USER_ID      = "demo-user-001"
DEMO_ADMIN_ID     = "demo-admin-001"


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=settings.JWT_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )


async def _get_or_create_demo_user(db: AsyncSession, user_id: str) -> User:
    """Fetch the demo user from DB, creating it on first use."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if user:
        return user

    # Create the demo user in the database the first time
    is_admin = user_id == DEMO_ADMIN_ID
    user = User(
        id=user_id,
        google_id=user_id,          # reuse id as google_id for demo
        email="admin@ecovision.ai" if is_admin else "demo@ecovision.ai",
        name="Municipality Admin"   if is_admin else "Demo Citizen",
        avatar=f"https://api.dicebear.com/7.x/avataaars/svg?seed={user_id}",
        role=UserRole.municipality  if is_admin else UserRole.citizen,
        eco_points=500              if is_admin else 1250,
        eco_tier="Silver",
        city="Delhi",
        state="Delhi",
        total_reports=0,
        verified_reports=0,
        is_active=True,
        is_verified=True,
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    token = credentials.credentials

    # ── Demo mode: accept the well-known demo token ───────────────────────────
    if token == DEMO_TOKEN:
        return await _get_or_create_demo_user(db, DEMO_USER_ID)
    if token == DEMO_ADMIN_TOKEN:
        return await _get_or_create_demo_user(db, DEMO_ADMIN_ID)

    # ── Real JWT ──────────────────────────────────────────────────────────────
    payload = decode_token(token)
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="Account deactivated")
    return user


async def get_admin_user(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in ("admin", "municipality"):
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user


async def get_ngo_or_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role not in ("admin", "municipality", "ngo"):
        raise HTTPException(status_code=403, detail="NGO or Admin access required")
    return current_user
