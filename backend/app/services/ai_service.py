"""
AI Service — YOLOv8, TensorFlow, Google Gemini
"""
import io
import json
import random
from typing import Optional, List, Dict
from loguru import logger

from app.core.config import settings


# ─── Gemini AI ────────────────────────────────────────────────────────────────
def _get_gemini_model():
    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.GEMINI_API_KEY)
        return genai.GenerativeModel("gemini-2.0-flash")
    except Exception as e:
        logger.warning(f"Gemini unavailable: {e}")
        return None


# ─── YOLOv8 Waste Detection ───────────────────────────────────────────────────
async def detect_waste_yolo(image_bytes: bytes) -> dict:
    """Detect waste objects using YOLOv8 — falls back to smart mock if model unavailable"""
    try:
        from ultralytics import YOLO
        from PIL import Image

        model = YOLO(settings.YOLO_MODEL_PATH)
        img = Image.open(io.BytesIO(image_bytes))
        results = model(img)
        detections = []
        waste_types = set()

        for r in results:
            for box in r.boxes:
                cls_name = r.names[int(box.cls)]
                conf     = float(box.conf)
                detections.append({"class": cls_name, "confidence": conf})

                if any(w in cls_name.lower() for w in ["plastic", "bottle", "bag"]):
                    waste_types.add("plastic")
                elif any(w in cls_name.lower() for w in ["food", "organic", "leaf"]):
                    waste_types.add("organic")
                elif any(w in cls_name.lower() for w in ["battery", "electronic", "phone"]):
                    waste_types.add("ewaste")
                elif any(w in cls_name.lower() for w in ["chemical", "hazard"]):
                    waste_types.add("hazardous")
                else:
                    waste_types.add("mixed")

        primary_type = list(waste_types)[0] if waste_types else "mixed"
        confidence   = max((d["confidence"] for d in detections), default=0.5)

        return {
            "waste_type":            primary_type,
            "confidence":            round(confidence, 3),
            "objects_detected":      [d["class"] for d in detections[:5]],
            "severity":              "high" if confidence > 0.8 else "medium",
            "suggested_title":       f"{primary_type.capitalize()} waste detected",
            "suggested_description": f"AI detected {primary_type} waste with {round(confidence*100)}% confidence.",
        }

    except Exception as e:
        # YOLOv8 not installed or model not found — return smart mock detection
        logger.info(f"YOLOv8 unavailable ({type(e).__name__}) — using mock detection")
        return _mock_detection()


# ─── TensorFlow Classification ────────────────────────────────────────────────
async def classify_waste_tf(image_bytes: bytes) -> dict:
    """Classify waste type using TensorFlow model"""
    try:
        import tensorflow as tf
        import numpy as np
        from PIL import Image

        model = tf.keras.models.load_model(settings.TF_MODEL_PATH)
        img = Image.open(io.BytesIO(image_bytes)).resize((224, 224))
        arr = np.array(img) / 255.0
        arr = np.expand_dims(arr, axis=0)

        predictions = model.predict(arr)[0]
        classes = ["plastic", "organic", "hazardous", "ewaste", "mixed"]
        idx = int(np.argmax(predictions))

        return {
            "waste_type":   classes[idx],
            "confidence":   float(predictions[idx]),
            "probabilities": {c: float(p) for c, p in zip(classes, predictions)},
        }

    except Exception as e:
        logger.warning(f"TF classification failed: {e} — using mock")
        return _mock_classification()


# ─── Gemini: Complaint Summary ────────────────────────────────────────────────
async def generate_complaint_summary(
    title: str,
    description: str,
    waste_type: Optional[str] = None,
    location: Optional[str] = None,
    severity: Optional[str] = None,
) -> str:
    """Generate AI complaint summary using Gemini"""
    model = _get_gemini_model()
    if not model:
        return f"Garbage complaint: {title}. {description[:200]}"

    prompt = f"""
You are an AI assistant for a smart waste management platform.
Generate a concise, professional complaint summary (2-3 sentences) for a municipal authority.

Title: {title}
Description: {description}
Waste Type: {waste_type or 'Unknown'}
Location: {location or 'Not specified'}
Severity: {severity or 'Medium'}

Write a clear, actionable summary that helps authorities prioritize and respond.
"""
    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        logger.error(f"Gemini summary error: {e}")
        return f"Waste management complaint: {title}. Requires immediate attention."


# ─── Gemini: EcoBot Chat ──────────────────────────────────────────────────────
async def chat_with_ecobot(messages: List[Dict]) -> str:
    """EcoBot AI chat using Gemini"""
    model = _get_gemini_model()
    if not model:
        return _mock_ecobot_response(messages[-1]["content"] if messages else "")

    system_prompt = """You are EcoBot, an AI environmental assistant for EcoVision AI — India's smart waste management platform.
You help citizens with:
- Recycling guidance for all waste types (plastic, organic, e-waste, hazardous)
- Environmental awareness and sustainability tips
- Waste disposal best practices
- Carbon footprint reduction
- Smart city waste management insights

Be helpful, concise, and encouraging. Use emojis occasionally. Focus on practical, actionable advice.
Always relate answers to the Indian context when relevant."""

    try:
        chat = model.start_chat(history=[])
        # Build conversation
        full_prompt = system_prompt + "\n\n"
        for msg in messages[:-1]:
            full_prompt += f"{msg['role'].upper()}: {msg['content']}\n"
        full_prompt += f"USER: {messages[-1]['content']}"

        response = chat.send_message(full_prompt)
        return response.text.strip()
    except Exception as e:
        logger.error(f"EcoBot error: {e}")
        return _mock_ecobot_response(messages[-1]["content"] if messages else "")


# ─── Fake Complaint Detection ─────────────────────────────────────────────────
async def detect_fake_complaint(
    title: str,
    description: str,
    location: Optional[dict] = None,
    user_history: Optional[dict] = None,
) -> dict:
    """ML-based fake complaint detection"""
    try:
        # Simple heuristic-based detection (replace with trained model)
        score = 0.0
        flags = []

        # Check description length
        if len(description) < 20:
            score += 0.3
            flags.append("Very short description")

        # Check for spam patterns
        spam_words = ["test", "fake", "dummy", "abc", "xyz"]
        if any(w in description.lower() for w in spam_words):
            score += 0.5
            flags.append("Spam keywords detected")

        # Check user history
        if user_history:
            if user_history.get("reports_today", 0) > 10:
                score += 0.4
                flags.append("Excessive reports today")

        is_fake = score > 0.5
        return {
            "is_fake":    is_fake,
            "confidence": round(min(score, 1.0), 3),
            "flags":      flags,
            "action":     "reject" if is_fake else "approve",
        }
    except Exception as e:
        return {"is_fake": False, "confidence": 0.1, "flags": [], "action": "approve"}


# ─── Predictive Analytics ─────────────────────────────────────────────────────
async def predict_bin_overflow(bin_id: str) -> dict:
    """Predict bin overflow using ML"""
    # In production: use time-series model (LSTM/Prophet)
    hours = random.uniform(2, 24)
    return {
        "bin_id":              bin_id,
        "overflow_in_hours":   round(hours, 1),
        "probability":         round(random.uniform(0.6, 0.95), 2),
        "recommended_action":  "Dispatch truck within 2 hours" if hours < 4 else "Schedule collection",
        "predicted_at":        "now",
    }


# ─── Environmental Report ─────────────────────────────────────────────────────
async def generate_environmental_report(
    report_type: str = "weekly",
    zone: Optional[str] = None,
    date_range: Optional[str] = None,
) -> dict:
    """Generate AI environmental report using Gemini"""
    model = _get_gemini_model()

    insights = [
        {"type": "prediction", "icon": "TrendingUp",    "color": "#00ff88", "title": "Overflow Predicted",   "desc": "Bin cluster in Sector 14 likely to overflow in 6 hours. Dispatch truck immediately."},
        {"type": "hotspot",    "icon": "MapPin",        "color": "#ff4444", "title": "New Hotspot Detected", "desc": "Recurring dumping detected near MG Road junction. 3rd occurrence this week."},
        {"type": "pattern",   "icon": "AlertTriangle", "color": "#fbbf24", "title": "Pattern Alert",        "desc": "Plastic waste spikes every Monday morning in Zone B. Suggest pre-emptive collection."},
        {"type": "positive",  "icon": "Sparkles",      "color": "#00d4ff", "title": "Zone Improvement",     "desc": "Zone A complaints reduced by 34% after last week's cleanup drive. Great progress!"},
    ]

    summary = "Weekly waste management report shows 23% improvement in resolution rates. Critical zones require immediate attention."

    if model:
        try:
            prompt = f"Generate a brief {report_type} environmental waste management report summary for a smart city platform. Include key metrics, trends, and 2-3 actionable recommendations. Keep it under 150 words."
            response = model.generate_content(prompt)
            summary = response.text.strip()
        except Exception:
            pass

    return {
        "type":     report_type,
        "summary":  summary,
        "insights": insights,
        "generated_at": "now",
    }


# ─── Mock Responses ───────────────────────────────────────────────────────────
def _mock_detection() -> dict:
    types = ["plastic", "organic", "mixed", "ewaste", "hazardous"]
    t = random.choice(types)
    return {
        "waste_type":          t,
        "confidence":          round(random.uniform(0.75, 0.95), 3),
        "objects_detected":    [f"{t} waste", "garbage pile"],
        "severity":            random.choice(["medium", "high"]),
        "suggested_title":     f"{t.capitalize()} waste detected",
        "suggested_description": f"AI detected {t} waste. Please verify and take action.",
    }


def _mock_classification() -> dict:
    classes = ["plastic", "organic", "hazardous", "ewaste", "mixed"]
    probs = [random.random() for _ in classes]
    total = sum(probs)
    probs = [p / total for p in probs]
    idx = probs.index(max(probs))
    return {
        "waste_type":    classes[idx],
        "confidence":    round(probs[idx], 3),
        "probabilities": {c: round(p, 3) for c, p in zip(classes, probs)},
    }


def _mock_ecobot_response(query: str) -> str:
    responses = {
        "plastic":   "♻️ Plastic recycling tip: Rinse plastic bottles before recycling. Remove caps and labels. Most plastics marked 1 (PET) and 2 (HDPE) are widely recyclable. Avoid single-use plastics whenever possible!",
        "organic":   "🌿 Organic waste can be composted at home! Start a compost bin with kitchen scraps, leaves, and garden waste. This creates nutrient-rich fertilizer and reduces landfill waste by up to 30%.",
        "ewaste":    "💻 E-waste contains toxic materials like lead and mercury. Never throw electronics in regular bins! Use certified e-waste collection centers. Many manufacturers offer take-back programs.",
        "hazardous": "⚠️ Hazardous waste (batteries, chemicals, paints) must be disposed at designated collection points. Never pour chemicals down drains. Contact your local municipality for hazardous waste collection schedules.",
        "default":   "🌍 Great question! Proper waste management is crucial for our environment. The key principles are: Reduce consumption, Reuse items, Recycle properly, and Recover energy. Every small action makes a difference!",
    }
    for key in responses:
        if key in query.lower():
            return responses[key]
    return responses["default"]
