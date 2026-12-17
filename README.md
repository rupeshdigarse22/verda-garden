# Verda — AI Gardening Companion

Verda is a responsive TypeScript + React + Python FastAPI + Capacitor Android gardening application designed for beginners and experienced growers.

## Stack

- **Frontend:** React 19 + TypeScript + Vite (`React.lazy` code-split views) + PWA manifest/service worker
- **Backend:** Python 3.12 + FastAPI + Uvicorn + Pillow (`backend/`)
- **Android Packaging:** Capacitor Android (`android/`, `capacitor.config.ts`) + GitHub Actions APK release workflow (`.github/workflows/build-apk.yml`)
- **Persistence:** SQLite (`backend/verda.db`) or PostgreSQL via `DATABASE_URL` (`backend/schema.sql`), with automatic browser/on-device `localStorage` fallback

## Quick Start (Web + FastAPI)

From `C:\Users\Rupesh Digarse\.gemini\antigravity\scratch\verda-garden`:

```powershell
npm install
npm run dev:all
```

- **FastAPI API:** `http://127.0.0.1:8000`
- **Vite Frontend:** `http://127.0.0.1:5173` (also installable as a PWA in Chrome on Android)

## Building & Publishing the Ready-to-Use APK Link via GitHub

This project includes a GitHub Actions workflow at `.github/workflows/build-apk.yml` that builds `verda-garden.apk` on Linux runners and publishes a direct download release.

1. Create a public GitHub repository named `verda-garden` under `rupeshdigarse22`.
2. Push this folder to the `main` branch:
   ```powershell
   git init
   git branch -M main
   git add .
   git commit -m "Initial Verda gardening app with Capacitor Android"
   git remote add origin https://github.com/rupeshdigarse22/verda-garden.git
   git push -u origin main
   ```
3. Wait ~2–3 minutes for the **Build Android APK** workflow under the **Actions** tab to finish.
4. Once complete, your direct APK download link will be:
   `https://github.com/rupeshdigarse22/verda-garden/releases/latest/download/verda-garden.apk`

> Note: When running as a standalone phone APK without a hosted backend URL (`VITE_API_BASE_URL`), Verda automatically persists gardens, tasks, and notes on-device via `localStorage` and runs clearly labeled simulated AI vision, weather, and sensor demos.

## Optional Backend Environment Variables

Keep all private credentials strictly on the server in `backend/.env` (see [backend/.env.example](backend/.env.example))—never put private API keys in `VITE_*` client variables.

- `DATABASE_URL`: PostgreSQL connection string (`postgresql://user:pass@localhost:5432/verda`)
- `GEMINI_API_KEY`: Optional server-side Gemini API key for live AI Plant Doctor analysis
- `OPENWEATHER_API_KEY`: Optional server-side OpenWeatherMap key for live 5-day forecasts
