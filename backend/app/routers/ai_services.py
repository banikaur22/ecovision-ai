"""
AI Services Router — YOLOv8, TensorFlow, Google Gemini
"""
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import io

from app.core.security import get_current_user
from app.models.user import User
from app.services.ai_service import (
    detect_waste_yolo,
    classify_waste_tf,
    generate_complaint_summary,
    chat_with_ecobot,
    detect_fake_complaint,
    predict_bin_overflow,
    generate_environmental_report,
)

router = APIRouter()


# ─── Waste Detection ──────────────────────────────────────────────────────────
@router.post("/detect")
async def detect_waste(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """YOLOv8 waste detection from uploaded image"""
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only images supported")

    contents = await file.read()
    result = await detect_waste_yolo(contents)
    return result


@router.post("/classify")
async def classify_waste(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """TensorFlow waste classification"""
    contents = await file.read()
    result = await classify_waste_tf(contents)
    return result


# ─── Gemini AI ────────────────────────────────────────────────────────────────
class SummaryRequest(BaseModel):
    title:       str
    description: str
    waste_type:  Optional[str] = None
    location:    Optional[str] = None
    severity:    Optional[str] = None


@router.post("/summary")
async def generate_summary(
    body: SummaryRequest,
    current_user: User = Depends(get_current_user),
):
    """Generate AI complaint summary using Gemini"""
    summary = await generate_complaint_summary(
        title=body.title,
        description=body.description,
        waste_type=body.waste_type,
        location=body.location,
        severity=body.severity,
    )
    return {"summary": summary}


class ChatMessage(BaseModel):
    role:    str  # user | assistant
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]


@router.post("/chat")
async def ecobot_chat(
    body: ChatRequest,
    current_user: User = Depends(get_current_user),
):
    """EcoBot AI chat using Gemini"""
    response = await chat_with_ecobot(
        messages=[{"role": m.role, "content": m.content} for m in body.messages]
    )
    return {"response": response}


# ─── Fake Detection ───────────────────────────────────────────────────────────
class FakeDetectRequest(BaseModel):
    complaint_id: str
    title:        str
    description:  str
    location:     Optional[dict] = None
    user_history: Optional[dict] = None


@router.post("/fake-detect")
async def fake_detection(
    body: FakeDetectRequest,
    current_user: User = Depends(get_current_user),
):
    """ML-based fake complaint detection"""
    result = await detect_fake_complaint(
        title=body.title,
        description=body.description,
        location=body.location,
        user_history=body.user_history,
    )
    return result


# ─── Predictive Analytics ─────────────────────────────────────────────────────
@router.get("/predict/overflow/{bin_id}")
async def predict_overflow(
    bin_id: str,
    current_user: User = Depends(get_current_user),
):
    """Predict bin overflow time using ML"""
    result = await predict_bin_overflow(bin_id)
    return result


# ─── Report Generation ────────────────────────────────────────────────────────
class ReportRequest(BaseModel):
    type:       str = "weekly"  # weekly, monthly, zone, insights
    zone:       Optional[str] = None
    date_range: Optional[str] = None


@router.post("/report")
async def generate_report(
    body: ReportRequest,
    current_user: User = Depends(get_current_user),
):
    """Generate AI environmental report using Gemini"""
    report = await generate_environmental_report(
        report_type=body.type,
        zone=body.zone,
        date_range=body.date_range,
    )
    return report


# ─── Voice to Text ────────────────────────────────────────────────────────────
@router.post("/voice")
async def voice_to_text(
    audio: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """Convert voice recording to text"""
    # In production: use Google Speech-to-Text API
    return {"transcript": "Voice transcription would appear here", "confidence": 0.95}
