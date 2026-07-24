FROM python:3.11-slim

WORKDIR /app

# System dependencies
RUN apt-get update && apt-get install -y \
    libpq-dev gcc g++ \
    && rm -rf /var/lib/apt/lists/*

# Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app
COPY . .

# Make startup script executable
RUN chmod +x /app/start.sh

# Create static directory
RUN mkdir -p static/uploads

EXPOSE 8000

CMD ["/bin/sh", "/app/start.sh"]
