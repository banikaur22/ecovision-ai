#!/bin/sh
PORT="${PORT:-8000}"
echo "Starting EcoVision AI on port $PORT"
exec uvicorn main:app --host 0.0.0.0 --port "$PORT"
