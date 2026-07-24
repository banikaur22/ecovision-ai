"""
EcoVision AI — FastAPI Backend
AI-Powered Smart Waste Management Platform
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from loguru import logger
import time

from app.core.config import settings
from app.core.database import engine, Base
from app.core.redis_client import redis_client

# Routers
from app.routers import (
    auth, complaints, ai_services, analytics,
    rewards, iot, challenges, social, ngo, admin
)
from app.websockets.iot_ws import router as ws_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / Shutdown lifecycle"""
    logger.info("🌿 EcoVision AI starting up...")

    # Create DB tables (skip if DB not available)
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("✅ Database tables created/verified")
    except Exception as e:
        logger.warning(f"⚠️  Database unavailable: {e} — running in demo mode")

    # Connect Redis (optional)
    try:
        await redis_client.connect()
    except Exception as e:
        logger.warning(f"⚠️  Redis unavailable: {e}")

    logger.info("✅ EcoVision AI ready!")
    yield

    # Cleanup
    try:
        await redis_client.disconnect()
    except Exception:
        pass
    try:
        await engine.dispose()
    except Exception:
        pass
    logger.info("👋 EcoVision AI shutting down")


app = FastAPI(
    title="EcoVision AI API",
    description="AI-Powered Smart Waste Management Platform — civic engagement",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

# ─── Middleware ───────────────────────────────────────────────────────────────
app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    response.headers["X-Process-Time"] = str(round(time.time() - start, 4))
    return response

@app.middleware("http")
async def log_requests(request: Request, call_next):
    logger.debug(f"{request.method} {request.url.path}")
    response = await call_next(request)
    return response


# ─── Routers ─────────────────────────────────────────────────────────────────
PREFIX = "/api/v1"

app.include_router(auth.router,        prefix=f"{PREFIX}/auth",       tags=["Authentication"])
app.include_router(complaints.router,  prefix=f"{PREFIX}/complaints",  tags=["Complaints"])
app.include_router(ai_services.router, prefix=f"{PREFIX}/ai",          tags=["AI Services"])
app.include_router(analytics.router,   prefix=f"{PREFIX}/analytics",   tags=["Analytics"])
app.include_router(rewards.router,     prefix=f"{PREFIX}/rewards",     tags=["Rewards"])
app.include_router(iot.router,         prefix=f"{PREFIX}/iot",         tags=["IoT"])
app.include_router(challenges.router,  prefix=f"{PREFIX}/challenges",  tags=["Challenges"])
app.include_router(social.router,      prefix=f"{PREFIX}/social",      tags=["Social"])
app.include_router(ngo.router,         prefix=f"{PREFIX}/ngo",         tags=["NGO"])
app.include_router(admin.router,       prefix=f"{PREFIX}/admin",       tags=["Admin"])

# WebSocket
app.include_router(ws_router, prefix="/ws", tags=["WebSocket"])


# ─── Health Check ─────────────────────────────────────────────────────────────
@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "EcoVision AI",
        "version": "1.0.0",
    }

@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "🌿 EcoVision AI — Smart Waste Management Platform",
        "docs": "/api/docs",
        "version": "1.0.0",
    }


# ─── Exception Handlers ───────────────────────────────────────────────────────
@app.exception_handler(404)
async def not_found(request: Request, exc):
    return JSONResponse(status_code=404, content={"detail": "Resource not found"})

@app.exception_handler(500)
async def server_error(request: Request, exc):
    logger.error(f"Server error: {exc}")
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})
