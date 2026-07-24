"""
WebSocket endpoint for real-time IoT bin updates
"""
import asyncio
import json
import random
from datetime import datetime
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from loguru import logger

router = APIRouter()

# Connected clients
connected_clients: set[WebSocket] = set()


@router.websocket("/iot")
async def iot_websocket(websocket: WebSocket, token: str = Query(None)):
    """WebSocket for real-time IoT bin data"""
    await websocket.accept()
    connected_clients.add(websocket)
    logger.info(f"IoT WebSocket connected. Total: {len(connected_clients)}")

    try:
        # Send initial bin data
        await websocket.send_json({
            "type": "connected",
            "message": "Connected to EcoVision IoT network",
            "timestamp": datetime.utcnow().isoformat(),
        })

        # Start sending simulated IoT data
        while True:
            # Simulate bin updates every 10 seconds
            await asyncio.sleep(10)

            # Generate simulated bin data
            bins = _generate_bin_updates()
            await websocket.send_json({
                "type":      "bin_update",
                "bins":      bins,
                "timestamp": datetime.utcnow().isoformat(),
            })

            # Occasionally send alerts
            if random.random() > 0.7:
                alert = _generate_alert()
                await websocket.send_json({
                    "type":      "alert",
                    "alert":     alert,
                    "timestamp": datetime.utcnow().isoformat(),
                })

    except WebSocketDisconnect:
        connected_clients.discard(websocket)
        logger.info(f"IoT WebSocket disconnected. Total: {len(connected_clients)}")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        connected_clients.discard(websocket)


async def broadcast_to_all(message: dict):
    """Broadcast message to all connected clients"""
    disconnected = set()
    for client in connected_clients:
        try:
            await client.send_json(message)
        except Exception:
            disconnected.add(client)
    connected_clients -= disconnected


def _generate_bin_updates() -> list:
    zones = ["Zone A", "Zone B", "Zone C", "Zone D"]
    types = ["plastic", "organic", "mixed", "ewaste"]
    return [
        {
            "id":         f"bin-{i:03d}",
            "bin_code":   f"B-{i:03d}",
            "location":   f"Sector {i+1}",
            "zone":       zones[i % 4],
            "fill_level": round(random.uniform(10, 98), 1),
            "battery":    round(random.uniform(20, 100), 1),
            "waste_type": types[i % 4],
            "is_online":  random.random() > 0.05,
            "status":     "critical" if random.random() > 0.85 else "normal",
        }
        for i in range(24)
    ]


def _generate_alert() -> dict:
    alerts = [
        {"type": "overflow",    "message": f"Bin B-{random.randint(1,24):03d} at {random.randint(85,99)}% capacity", "severity": "critical"},
        {"type": "battery_low", "message": f"Bin B-{random.randint(1,24):03d} battery at {random.randint(5,20)}%",   "severity": "warning"},
        {"type": "offline",     "message": f"Bin B-{random.randint(1,24):03d} went offline",                          "severity": "warning"},
    ]
    alert = random.choice(alerts)
    return {
        "id":        f"alert-{random.randint(1000,9999)}",
        "source":    "IoT",
        "read":      False,
        "timestamp": datetime.utcnow().isoformat(),
        **alert,
    }
