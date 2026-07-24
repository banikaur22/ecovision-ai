# 🌿 EcoVision AI — Smart Waste Management Platform

> AI-Powered Civic Engagement Platform for Smart City Waste Management  
> Built for **Smart India Hackathon (SIH) 2024**

![EcoVision AI](https://img.shields.io/badge/EcoVision-AI-00ff88?style=for-the-badge&logo=leaf)
![FastAPI](https://img.shields.io/badge/FastAPI-0.139-009688?style=for-the-badge&logo=fastapi)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-316192?style=for-the-badge&logo=postgresql)

---

## 📌 Overview

EcoVision AI is a full-stack smart waste management platform that empowers citizens to report garbage issues, enables municipalities to manage complaints efficiently, and uses AI/ML to automate waste detection, predict bin overflow, and generate environmental insights.

The platform bridges the gap between citizens, NGOs, and municipal authorities through gamification, real-time IoT monitoring, and AI-powered decision making.

---

## ✨ Features

### 🤖 AI & Machine Learning
- **YOLOv8 Waste Detection** — Automatically detects and classifies waste type from uploaded images (plastic, organic, hazardous, e-waste, mixed)
- **TensorFlow Image Classifier** — Secondary waste classification model with confidence scoring
- **Google Gemini AI Integration** — Generates professional complaint summaries for authorities, powers the EcoBot chatbot, and creates environmental reports
- **Fake Complaint Detection** — ML-based heuristic model that flags suspicious or spam complaints
- **Bin Overflow Prediction** — Predictive analytics to forecast when IoT bins will overflow, enabling proactive collection
- **AI-Generated Reports** — Weekly/monthly environmental impact reports with insights and recommendations

### 🗺️ Complaint Management System
- **Multi-step Complaint Filing** — 4-step guided flow: media upload → details → location → review
- **AI Auto-fill** — Waste type, severity, title and description auto-populated from image analysis
- **Voice Input** — Web Speech API integration for hands-free complaint description
- **Media Upload** — Supports up to 5 images/videos per complaint (up to 50MB each)
- **Location Picker** — Interactive Leaflet map with click-to-pin and GPS auto-detect
- **Complaint Tracking** — Full status history: Pending → Verified → In Progress → Resolved
- **Upvoting System** — Citizens can upvote complaints to prioritize community issues
- **Comment Threads** — Discussion on individual complaints
- **Admin Management** — Filter, search, bulk status update, and resolve/reject complaints

### 🏆 EcoPoints & Gamification
- **Points Earning** — Earn points for verified reports (+50), before/after uploads (+100), challenges (+200), first report (+25), streaks
- **Tier System** — Bronze → Silver → Gold → Platinum → Diamond based on cumulative points
- **Leaderboard** — Global rankings by citizens, colonies, and campuses
- **Reward Redemption** — Claim vouchers, certificates, and real-world rewards with earned points
- **Points History** — Full transaction log of earned and spent points
- **Admin Review** — Automated 5-day review cycle to award points for resolved complaints

### 📡 Real-Time IoT Bin Monitoring
- **Live Bin Dashboard** — 24 smart bins with real-time fill level, battery, status, and location
- **WebSocket Updates** — Live push notifications for bin status changes and critical alerts
- **Alert System** — Overflow warnings, battery low alerts, offline bin detection
- **Bin History** — 48-reading historical fill level trends per bin
- **Route Optimization** — AI-powered garbage truck route planning to minimize distance and fuel
- **Zone Analysis** — Per-zone complaint density and resolution rate tracking

### 🗺️ City Heatmap
- **Interactive Leaflet Map** — Visual hotspot display of garbage complaint density across the city
- **Layer Modes** — Toggle between heatmap, markers, and route views
- **Waste Type Filtering** — Filter heatmap by plastic, organic, hazardous, e-waste
- **Severity Color Coding** — Critical (red), high (orange), low (green) hotspot indicators
- **Real-time Refresh** — Live data updates from the complaint database

### 📊 Analytics Dashboard
- **Live KPI Cards** — Total complaints, resolved today, pending review, active IoT bins, trucks deployed, citizens active
- **Waste Trend Charts** — 7/14/30-day complaint and resolution trend line charts (Recharts)
- **Waste Type Donut** — Distribution of complaint types across the city
- **Zone Heat Table** — Ranked zones by complaint volume and resolution rate
- **City Stats** — Per-city complaint totals and resolution rates
- **Environmental Impact** — CO₂ reduction, waste removed (kg), trees equivalent, water saved
- **15-second Auto Refresh** — Dashboard stats update automatically

### 🤖 EcoBot AI Assistant
- **Google Gemini Powered** — Conversational AI trained on waste management and sustainability
- **Context-Aware Chat** — Maintains conversation history for multi-turn dialogue
- **Quick Suggestions** — Pre-built prompts for common recycling and disposal questions
- **Voice Input** — Speak queries directly to EcoBot
- **Markdown Rendering** — Formatted responses with bold, italic, and line breaks
- **Copy to Clipboard** — One-click copy of any response
- **New Chat Reset** — Start fresh conversations without page reload

### 🌱 Social Feed
- **Community Posts** — Citizens share cleanup stories, awareness tips, and achievements
- **Post Types** — Awareness, cleanup, and tip post categories
- **Like System** — Like and engage with community posts
- **Share Posts** — Share post links to clipboard
- **Comment System** — Add comments to any post
- **Create Post** — Modal form to publish text posts with optional media

### 🎯 Community Challenges
- **Active Challenges** — Time-limited challenges with point rewards (e.g., "Report 5 issues", "Plastic Free Zone")
- **Challenge Categories** — Cleanup, recycling, e-waste, awareness, hazardous
- **Progress Tracking** — Visual progress bar per joined challenge
- **Submission System** — Submit proof with description and optional media upload
- **Deadline Countdown** — Days remaining displayed on each challenge card

### 🏢 NGO Portal
- **NGO Directory** — Browse verified NGOs with city, category, and rating info
- **Collaboration Requests** — Express interest in partnering with specific NGOs
- **Cleanup Events** — Browse and join upcoming NGO-organized cleanup drives
- **Event Details** — Location, date, points reward per event

### 👤 User Profiles & Authentication
- **Google OAuth Login** — Firebase-powered Google Sign-In
- **Demo Mode** — Full app access without a backend (citizen and admin demo accounts)
- **Profile Management** — Edit name, city, state; view EcoPoints, tier, and report stats
- **Role System** — Citizen, NGO, Municipality, Admin roles with route guards
- **JWT Authentication** — Secure token-based API access with 24-hour expiry
- **Persistent Sessions** — Zustand + localStorage session persistence

### 🛡️ Admin Panel
- **Municipality Dashboard** — Full analytics overview with AI insights and IoT alerts
- **Complaint Management** — Table view with search, filter by status/type, inline resolve/reject
- **User Management** — Browse all users, view roles and activity, update roles
- **Route Optimization** — AI route planning with distance, time, and fuel savings
- **IoT Bins Grid** — Visual grid of all smart bins with live status
- **Reports Generator** — AI-generated weekly/monthly environmental reports
- **Data Export** — Export complaints and analytics as CSV/JSON
- **Rewards Review** — Trigger 5-day review cycle to distribute EcoPoints

---

## 🏗️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 + Vite | UI framework and build tool |
| Tailwind CSS | Utility-first styling |
| Framer Motion | Page transitions and animations |
| React Query (TanStack) | Server state, caching, mutations |
| Zustand | Global client state (auth, IoT) |
| Leaflet + React-Leaflet | Interactive maps |
| Recharts | Analytics charts |
| React Dropzone | Drag-and-drop file upload |
| React Hot Toast | Notification toasts |
| date-fns | Date formatting |
| Axios | HTTP client with interceptors |
| Firebase | Google Auth |

### Backend
| Technology | Purpose |
|---|---|
| FastAPI | Async Python web framework |
| SQLAlchemy 2.0 (async) | ORM with async PostgreSQL |
| asyncpg | Async PostgreSQL driver |
| Alembic | Database migrations |
| Pydantic v2 | Request/response validation |
| python-jose | JWT token creation/verification |
| Redis | API response caching |
| Google Generative AI | Gemini 2.0 Flash integration |
| Firebase Admin | Server-side auth verification |
| AWS S3 / Local Storage | Media file storage |
| Loguru | Structured logging |
| Uvicorn | ASGI server |

### Infrastructure
| Technology | Purpose |
|---|---|
| PostgreSQL 15 | Primary database |
| Redis 7 | Caching layer |
| Docker + Docker Compose | Container orchestration |
| Nginx | Reverse proxy and static serving |
| Render | Backend deployment |
| Vercel | Frontend deployment |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- Python 3.11+
- PostgreSQL 15
- Redis 7

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/ecovision-ai.git
cd ecovision-ai
```

### 2. Backend Setup
```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Copy environment variables
cp .env.example .env
# Edit .env with your database URL, JWT secret, Gemini API key, etc.

# Start the server
uvicorn main:app --reload --port 8000
```

Backend runs at: **http://localhost:8000**  
API Docs: **http://localhost:8000/api/docs**

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Set VITE_API_URL=http://localhost:8000/api/v1

# Start dev server
npm run dev
```

Frontend runs at: **http://localhost:5173**

### 4. Docker (Full Stack)
```bash
# From project root
docker-compose up --build
```

---

## 🔑 Environment Variables

### Backend (`.env`)
```env
APP_ENV=development
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/ecovision_db
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
GOOGLE_CLIENT_ID=your-google-client-id
GEMINI_API_KEY=your-gemini-api-key
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY=your-firebase-private-key
FIREBASE_CLIENT_EMAIL=your-firebase-client-email
AWS_ACCESS_KEY_ID=your-aws-key          # Optional, uses local storage if empty
AWS_SECRET_ACCESS_KEY=your-aws-secret  # Optional
AWS_S3_BUCKET=ecovision-media          # Optional
```

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
VITE_GOOGLE_MAPS_API_KEY=your-maps-key   # Optional
```

---

## 📁 Project Structure

```
ecovision-ai/
├── frontend/                    # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/           # Admin-specific components
│   │   │   ├── auth/            # ProtectedRoute, RoleGuard
│   │   │   ├── charts/          # WasteTrendChart, WasteTypeDonut
│   │   │   ├── layout/          # Sidebar, TopBar
│   │   │   ├── maps/            # HeatmapView, LocationPicker
│   │   │   └── ui/              # GlassCard, StatCard, StatusBadge, etc.
│   │   ├── layouts/             # DashboardLayout, AuthLayout
│   │   ├── lib/                 # api.js, firebase.js
│   │   ├── pages/
│   │   │   ├── admin/           # Dashboard, ComplaintMgmt, Analytics, etc.
│   │   │   ├── auth/            # LoginPage
│   │   │   ├── citizen/         # Dashboard, Report, EcoPoints, etc.
│   │   │   └── shared/          # ComplaintDetail, HeatmapPage, Profile
│   │   ├── store/               # authStore, iotStore
│   │   └── hooks/               # useWebSocket
│   └── package.json
│
├── backend/                     # FastAPI backend
│   ├── app/
│   │   ├── core/                # config, database, security, redis
│   │   ├── models/              # SQLAlchemy models
│   │   ├── routers/             # API route handlers
│   │   ├── schemas/             # Pydantic schemas
│   │   ├── services/            # ai_service, points_service, storage
│   │   └── websockets/          # IoT WebSocket handler
│   ├── main.py                  # FastAPI app entry point
│   ├── requirements.txt
│   └── Dockerfile
│
├── database/
│   └── init.sql                 # Database initialization script
├── docker/
│   └── nginx.conf               # Nginx configuration
├── docker-compose.yml
└── README.md
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/google` | Google OAuth login |
| GET | `/api/v1/auth/me` | Get current user |
| PUT | `/api/v1/auth/me` | Update profile |

### Complaints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/complaints` | File new complaint |
| GET | `/api/v1/complaints` | List all complaints |
| GET | `/api/v1/complaints/mine` | My complaints |
| GET | `/api/v1/complaints/stats` | Complaint statistics |
| GET | `/api/v1/complaints/hotspots` | Heatmap data |
| GET | `/api/v1/complaints/{id}` | Get complaint |
| PUT | `/api/v1/complaints/{id}` | Update complaint |
| DELETE | `/api/v1/complaints/{id}` | Delete complaint |
| POST | `/api/v1/complaints/{id}/upvote` | Upvote complaint |
| POST | `/api/v1/complaints/{id}/comments` | Add comment |

### AI Services
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/ai/detect` | YOLOv8 waste detection |
| POST | `/api/v1/ai/classify` | TF waste classification |
| POST | `/api/v1/ai/summary` | Generate complaint summary |
| POST | `/api/v1/ai/chat` | EcoBot chat |
| POST | `/api/v1/ai/fake-detect` | Fake complaint detection |
| GET | `/api/v1/ai/predict/overflow/{bin_id}` | Bin overflow prediction |
| POST | `/api/v1/ai/report` | Generate AI report |

### Rewards & Leaderboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/rewards/points` | My EcoPoints |
| GET | `/api/v1/rewards/history` | Points history |
| GET | `/api/v1/rewards/leaderboard/{type}` | Leaderboard |
| GET | `/api/v1/rewards/available` | Available rewards |
| POST | `/api/v1/rewards/claim/{id}` | Claim reward |

---

## 🎮 Demo Accounts

The app runs in **demo mode** without a backend — all features are accessible with mock data.

| Role | Action |
|------|--------|
| Citizen | Click **"Try Demo"** on the login page |
| Municipality Admin | Click **"Admin Demo"** on the login page |

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- **Smart India Hackathon 2024** — Problem statement and inspiration
- **Google Gemini** — AI-powered summaries and EcoBot
- **OpenStreetMap + Leaflet** — Interactive maps
- **YOLOv8 (Ultralytics)** — Object detection model framework
- **Vercel & Render** — Deployment platforms

---

<div align="center">
  <strong>Built with ❤️ for a cleaner India 🇮🇳</strong><br/>
  <sub>EcoVision AI — Smart India Hackathon 2024</sub>
</div>
