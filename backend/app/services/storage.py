import uuid
import os
from fastapi import UploadFile
from loguru import logger
from app.core.config import settings


async def upload_file(file: UploadFile, folder: str = "uploads") -> str:
    """Upload file to S3 or local storage"""
    try:
        if settings.AWS_ACCESS_KEY_ID:
            return await _upload_to_s3(file, folder)
        else:
            return await _save_locally(file, folder)
    except Exception as e:
        logger.error(f"File upload error: {e}")
        return f"/static/placeholder.jpg"


async def _upload_to_s3(file: UploadFile, folder: str) -> str:
    import boto3
    s3 = boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=settings.AWS_REGION,
    )
    ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    key = f"{folder}/{uuid.uuid4()}.{ext}"
    contents = await file.read()
    s3.put_object(
        Bucket=settings.AWS_S3_BUCKET,
        Key=key,
        Body=contents,
        ContentType=file.content_type,
    )
    return f"https://{settings.AWS_S3_BUCKET}.s3.{settings.AWS_REGION}.amazonaws.com/{key}"


async def _save_locally(file: UploadFile, folder: str) -> str:
    os.makedirs(f"static/{folder}", exist_ok=True)
    ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    filename = f"{uuid.uuid4()}.{ext}"
    path = f"static/{folder}/{filename}"
    contents = await file.read()
    with open(path, "wb") as f:
        f.write(contents)
    return f"/static/{folder}/{filename}"
