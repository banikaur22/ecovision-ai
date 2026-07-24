from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id:               str
    email:            str
    name:             str
    avatar:           Optional[str] = None
    role:             str
    eco_points:       int = 0
    eco_tier:         Optional[str] = "Bronze"
    city:             Optional[str] = None
    state:            Optional[str] = None
    total_reports:    int = 0
    verified_reports: int = 0
    is_active:        bool = True
    created_at:       Optional[datetime] = None


class UserUpdate(BaseModel):
    name:      Optional[str] = None
    city:      Optional[str] = None
    state:     Optional[str] = None
    zone:      Optional[str] = None
    latitude:  Optional[float] = None
    longitude: Optional[float] = None
