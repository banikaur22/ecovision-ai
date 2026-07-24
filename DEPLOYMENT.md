# EcoVision AI — Deployment Guide (Railway + Vercel)

## Architecture

```
Vercel (Frontend)  ──→  Railway Backend  ──→  Railway PostgreSQL
                                          └──→  Railway Redis
```

---

## Step 1 — Prerequisites

- [Railway account](https://railway.app) (free tier works)
- [Vercel account](https://vercel.com) (free tier works)
- [GitHub account](https://github.com) — push your project to a repo first
- API keys ready: Gemini AI, Google OAuth, Firebase, Google Maps

> **Push to GitHub first:**
> ```bash
> git add .
> git commit -m "prepare for deployment"
> git push origin main
> ```

---

## Step 2 — Deploy Backend on Railway

### 2a. Create a new Railway project

1. Go to [railway.app](https://railway.app) → **New Project**
2. Choose **Deploy from GitHub repo** → select your repo
3. Railway auto-detects the `backend/` folder — if not, set **Root Directory** to `backend`

### 2b. Add PostgreSQL

1. In your Railway project → **+ New** → **Database** → **PostgreSQL**
2. Railway automatically sets the `DATABASE_URL` environment variable for you

### 2c. Add Redis

1. **+ New** → **Database** → **Redis**
2. Railway automatically sets `REDIS_URL` for you

### 2d. Set environment variables

In your backend service → **Variables** tab, add these (copy from `backend/.env.example`):

| Variable | Value |
|---|---|
| `APP_ENV` | `production` |
| `FRONTEND_URL` | Your Vercel URL (set after Step 3, then update) |
| `CORS_ORIGINS` | `["https://your-app.vercel.app"]` |
| `JWT_SECRET` | A long random secret (32+ chars) |
| `GEMINI_API_KEY` | From [Google AI Studio](https://aistudio.google.com/app/apikey) |
| `GOOGLE_CLIENT_ID` | From [Google Cloud Console](https://console.cloud.google.com) |
| `GOOGLE_CLIENT_SECRET` | From Google Cloud Console |
| `GOOGLE_MAPS_API_KEY` | From Google Cloud Console |
| `FIREBASE_PROJECT_ID` | From Firebase console |
| `FIREBASE_CLIENT_EMAIL` | From Firebase service account JSON |
| `FIREBASE_PRIVATE_KEY` | From Firebase service account JSON |

> `DATABASE_URL` and `REDIS_URL` are injected automatically by Railway plugins — do **not** set them manually.

### 2e. Note your Railway URL

After deploy succeeds, go to **Settings → Domains** → copy the URL.
It looks like: `https://ecovision-backend.up.railway.app`

---

## Step 3 — Deploy Frontend on Vercel

### 3a. Import project

1. Go to [vercel.com](https://vercel.com) → **Add New → Project**
2. Import your GitHub repo
3. Set **Root Directory** to `frontend`
4. Framework preset: **Vite** (auto-detected)

### 3b. Set environment variables

In Vercel project → **Settings → Environment Variables**, add:

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://ecovision-ai-production.up.railway.app/api/v1` |
| `VITE_WS_URL` | `wss://ecovision-ai-production.up.railway.app` |
| `VITE_FIREBASE_API_KEY` | From Firebase console |
| `VITE_FIREBASE_AUTH_DOMAIN` | `your-project.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Your Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | `your-project.appspot.com` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | From Firebase console |
| `VITE_FIREBASE_APP_ID` | From Firebase console |
| `VITE_GOOGLE_MAPS_API_KEY` | From Google Cloud Console |

### 3c. Deploy

Click **Deploy**. Vercel runs `npm run build` and serves the `dist/` folder.

After deploy, copy your Vercel URL (e.g. `https://ecovision-ai.vercel.app`).

---

## Step 4 — Connect Frontend ↔ Backend

1. Go back to Railway backend service → **Variables**
2. Update `FRONTEND_URL` to your Vercel URL
3. Update `CORS_ORIGINS` to `["https://ecovision-ai.vercel.app"]`
4. Railway auto-redeploys on variable changes

---

## Step 5 — Configure Google OAuth redirect URIs

In [Google Cloud Console](https://console.cloud.google.com) → **APIs & Services → Credentials**:

- **Authorized JavaScript origins:** Add your Vercel URL
- **Authorized redirect URIs:** Add `https://ecovision-ai-production.up.railway.app/api/v1/auth/google/callback`

---

## Step 6 — Verify deployment

Check these URLs work:

| URL | Expected |
|---|---|
| `https://ecovision-ai-production.up.railway.app/health` | `{"status": "healthy"}` |
| `https://ecovision-ai-production.up.railway.app/api/docs` | Swagger UI |
| `https://eco-vision-ai-ombm-m8y2l5i5e-ridhi19r03-3871s-projects.vercel.app` | Landing page |

---

## Updating after code changes

- **Backend:** Push to `main` → Railway auto-redeploys
- **Frontend:** Push to `main` → Vercel auto-redeploys

---

## Troubleshooting

**CORS errors in browser**
→ Make sure `FRONTEND_URL` and `CORS_ORIGINS` on Railway exactly match your Vercel URL (no trailing slash, correct `https://`)

**Database connection errors**
→ Check that the Railway PostgreSQL plugin is linked to your backend service. `DATABASE_URL` should appear in Variables automatically.

**WebSocket not connecting**
→ Use `wss://` (not `ws://`) for the production `VITE_WS_URL` — Railway uses HTTPS/WSS by default.

**Firebase auth not working**
→ In Firebase Console → Authentication → Settings → Authorized domains, add your Vercel domain.

**Build fails on Railway**
→ Check that `backend/` is set as the root directory in Railway service settings.
