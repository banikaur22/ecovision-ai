from pydantic_settings import BaseSettings
from typing import List
import json
import os


class Settings(BaseSettings):
    # App
    APP_ENV:      str = "development"
    APP_PORT:     int = 8000
    FRONTEND_URL: str = "https://eco-vision-ai-ombm-m8y2l5i5e-ridhi19r03-3871s-projects.vercel.app"

    # CORS — set CORS_ORIGINS as a JSON array string in env, e.g.:
    # CORS_ORIGINS=["https://your-app.vercel.app","https://custom-domain.com"]
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "https://eco-vision-ai-ombm-2in7gn6wa-ridhi19r03-3871s-projects.vercel.app",
        "https://eco-vision-ai-ombm-m8y2l5i5e-ridhi19r03-3871s-projects.vercel.app",
        "https://ecovision-ai.vercel.app",
    ]

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://ecovision:password@localhost:5432/ecovision_db"

    # Redis
    REDIS_URL: str = "redis://localhost:6379"

    # JWT
    JWT_SECRET:         str = "ecovision-super-secret-jwt-key-2024-sih-winning"
    JWT_ALGORITHM:      str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440  # 24 hours

    # Google
    GOOGLE_CLIENT_ID:     str = ""
    GOOGLE_CLIENT_SECRET: str = ""

    # Gemini AI
    GEMINI_API_KEY: str = ""

    # Google Maps
    GOOGLE_MAPS_API_KEY: str = ""

    # Firebase
    FIREBASE_PROJECT_ID:   str = "ecovision-ai-7e2c7"
    FIREBASE_PRIVATE_KEY:  str = ""
    FIREBASE_CLIENT_EMAIL: str = ""

    # AWS S3
    AWS_ACCESS_KEY_ID:     str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_S3_BUCKET:         str = "ecovision-media"
    AWS_REGION:            str = "ap-south-1"

    # ML Models
    YOLO_MODEL_PATH: str = "./ml/models/yolov8_waste.pt"
    TF_MODEL_PATH:   str = "./ml/models/waste_classifier.h5"

    # EcoPoints
    POINTS_REPORT_VERIFIED:  int = 50
    POINTS_BEFORE_AFTER:     int = 100
    POINTS_CHALLENGE:        int = 200
    POINTS_FIRST_REPORT:     int = 25
    REWARD_REVIEW_DAYS:      int = 5

    class Config:
        env_file = ".env"
        case_sensitive = True

    def model_post_init(self, __context):
        # Parse CORS_ORIGINS if it's a JSON string (e.g. from Railway env var)
        if isinstance(self.CORS_ORIGINS, str):
            try:
                object.__setattr__(self, 'CORS_ORIGINS', json.loads(self.CORS_ORIGINS))
            except Exception:
                object.__setattr__(self, 'CORS_ORIGINS', [self.CORS_ORIGINS])

        # Also append FRONTEND_URL to CORS_ORIGINS automatically if not already present
        origins = list(self.CORS_ORIGINS)
        if self.FRONTEND_URL and self.FRONTEND_URL not in origins:
            origins.append(self.FRONTEND_URL)
        object.__setattr__(self, 'CORS_ORIGINS', origins)


settings = Settings()
