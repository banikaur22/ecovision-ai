from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests

from app.core.database import get_db
from app.core.security import create_access_token, get_current_user
from app.core.config import settings
from app.models.user import User, UserRole
from app.schemas.user import UserResponse, UserUpdate

router = APIRouter()


class GoogleLoginRequest(BaseModel):
    id_token: str


class LoginResponse(BaseModel):
    access_token: str
    token_type:   str = "bearer"
    user:         UserResponse


@router.post("/google", response_model=LoginResponse)
async def google_login(body: GoogleLoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate with Google OAuth ID token"""
    try:
        # Verify Google ID token
        idinfo = id_token.verify_oauth2_token(
            body.id_token,
            google_requests.Request(),
            settings.GOOGLE_CLIENT_ID,
        )
    except ValueError as e:
        # In development, allow mock tokens
        if settings.APP_ENV == "development" and body.id_token.startswith("mock_"):
            idinfo = {
                "sub":     body.id_token.replace("mock_", ""),
                "email":   f"demo@ecovision.ai",
                "name":    "Demo User",
                "picture": "https://api.dicebear.com/7.x/avataaars/svg?seed=demo",
            }
        else:
            raise HTTPException(status_code=401, detail=f"Invalid Google token: {e}")

    google_id = idinfo["sub"]
    email     = idinfo.get("email", "")
    name      = idinfo.get("name", "")
    avatar    = idinfo.get("picture", "")

    # Find or create user
    result = await db.execute(select(User).where(User.google_id == google_id))
    user   = result.scalar_one_or_none()

    if not user:
        # Check if admin email
        role = UserRole.admin if email in ["admin@ecovision.ai"] else UserRole.citizen
        user = User(
            google_id=google_id,
            email=email,
            name=name,
            avatar=avatar,
            role=role,
        )
        db.add(user)
        await db.commit()
        await db.refresh(user)

    # Create JWT
    token = create_access_token({"sub": user.id, "role": user.role})

    return LoginResponse(
        access_token=token,
        user=UserResponse.model_validate(user),
    )


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)


@router.put("/me", response_model=UserResponse)
async def update_me(
    body: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(current_user, field, value)
    await db.commit()
    await db.refresh(current_user)
    return UserResponse.model_validate(current_user)
