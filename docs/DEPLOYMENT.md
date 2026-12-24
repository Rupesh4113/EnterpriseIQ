# Deployment Guide

## 1. Frontend Deployment (Vercel)
1. Push repository to GitHub.
2. Import the `frontend/` directory in Vercel.
3. Set Environment Variable:
   - `NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com`
4. Deploy (`npm run build`).

## 2. Backend Deployment (Render or Railway)
1. Create a new Web Service pointing to `backend/`.
2. Build Command: `pip install -r requirements.txt`
3. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Set Environment Variables:
   - `SECRET_KEY=<strong-random-secret>`
   - `DEMO_MODE=true`
   - `LLM_API_KEY=<optional-openai-compatible-key>`
   - `SUPABASE_URL=<optional-supabase-url>`
   - `SUPABASE_KEY=<optional-supabase-service-key>`

## 3. Database Deployment (Supabase / PostgreSQL)
1. Create a Supabase project.
2. Run `docs/DATABASE_SCHEMA.sql` in the Supabase SQL Editor.
