import redis.asyncio as aioredis
from app.core.config import settings
from loguru import logger


class RedisClient:
    def __init__(self):
        self.client = None

    async def connect(self):
        try:
            self.client = aioredis.from_url(
                settings.REDIS_URL,
                encoding="utf-8",
                decode_responses=True,
            )
            await self.client.ping()
            logger.info("✅ Redis connected")
        except Exception as e:
            logger.warning(f"⚠️ Redis unavailable: {e} — running without cache")
            self.client = None

    async def disconnect(self):
        if self.client:
            await self.client.close()

    async def get(self, key: str):
        if not self.client:
            return None
        try:
            return await self.client.get(key)
        except Exception:
            return None

    async def set(self, key: str, value: str, ex: int = 300):
        if not self.client:
            return
        try:
            await self.client.set(key, value, ex=ex)
        except Exception:
            pass

    async def delete(self, key: str):
        if not self.client:
            return
        try:
            await self.client.delete(key)
        except Exception:
            pass

    async def publish(self, channel: str, message: str):
        if not self.client:
            return
        try:
            await self.client.publish(channel, message)
        except Exception:
            pass


redis_client = RedisClient()
