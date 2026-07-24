from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime


class ComplaintResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id:                  str
    user_id:             str
    title:               str
    description:         str
    waste_type:          str
    severity:            str
    status:              str
    latitude:            Optional[float] = None
    longitude:           Optional[float] = None
    address:             Optional[str] = None
    zone:                Optional[str] = None
    city:                Optional[str] = None
    ai_confidence:       Optional[float] = None
    ai_summary:          Optional[str] = None
    is_fake:             bool = False
    upvotes:             int = 0
    views:               int = 0
    eco_points_awarded:  int = 0
    resolution_notes:    Optional[str] = None
    resolved_at:         Optional[datetime] = None
    created_at:          Optional[datetime] = None
    updated_at:          Optional[datetime] = None


class ComplaintCreate(BaseModel):
    title:       str
    description: str
    waste_type:  str = "unknown"
    severity:    str = "medium"
    latitude:    Optional[float] = None
    longitude:   Optional[float] = None
    address:     Optional[str] = None


class ComplaintUpdate(BaseModel):
    status:           Optional[str] = None
    resolution_notes: Optional[str] = None
    assigned_to:      Optional[str] = None
    severity:         Optional[str] = None


class ComplaintListResponse(BaseModel):
    complaints: List[ComplaintResponse]
    total:      int
    page:       int
    limit:      int
