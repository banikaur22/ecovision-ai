from sqlalchemy import Column, String, Integer, Boolean, DateTime, Float, Enum, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum

from app.core.database import Base


class BinStatus(str, enum.Enum):
    normal   = "normal"
    warning  = "warning"
    critical = "critical"
    offline  = "offline"
    emptied  = "emptied"


class IoTBin(Base):
    __tablename__ = "iot_bins"

    id           = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    bin_code     = Column(String, unique=True, nullable=False)
    location     = Column(String, nullable=False)
    latitude     = Column(Float, nullable=False)
    longitude    = Column(Float, nullable=False)
    zone         = Column(String, nullable=True)
    city         = Column(String, nullable=True)

    capacity_l   = Column(Float, default=100.0)
    waste_type   = Column(String, default="mixed")
    bin_type     = Column(String, default="standard")

    fill_level   = Column(Float, default=0.0)
    fill_kg      = Column(Float, default=0.0)
    status       = Column(Enum(BinStatus), default=BinStatus.normal)
    battery      = Column(Float, default=100.0)
    temperature  = Column(Float, nullable=True)
    is_online    = Column(Boolean, default=True)

    predicted_overflow_at = Column(DateTime(timezone=True), nullable=True)
    overflow_probability  = Column(Float, default=0.0)

    last_emptied = Column(DateTime(timezone=True), nullable=True)
    last_updated = Column(DateTime(timezone=True), server_default=func.now())
    created_at   = Column(DateTime(timezone=True), server_default=func.now())

    history = relationship("IoTBinHistory", back_populates="bin", lazy="dynamic",
                           foreign_keys="IoTBinHistory.bin_id")
    alerts  = relationship("IoTAlert",      back_populates="bin", lazy="dynamic",
                           foreign_keys="IoTAlert.bin_id")


class IoTBinHistory(Base):
    __tablename__ = "iot_bin_history"

    id          = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    bin_id      = Column(String, ForeignKey("iot_bins.id"), nullable=False, index=True)
    fill_level  = Column(Float, nullable=False)
    fill_kg     = Column(Float, nullable=True)
    battery     = Column(Float, nullable=True)
    temperature = Column(Float, nullable=True)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())

    bin = relationship("IoTBin", back_populates="history", foreign_keys=[bin_id])


class IoTAlert(Base):
    __tablename__ = "iot_alerts"

    id          = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    bin_id      = Column(String, ForeignKey("iot_bins.id"), nullable=False, index=True)
    alert_type  = Column(String, nullable=False)
    message     = Column(String, nullable=False)
    severity    = Column(String, default="warning")
    is_resolved = Column(Boolean, default=False)
    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)

    bin = relationship("IoTBin", back_populates="alerts", foreign_keys=[bin_id])
