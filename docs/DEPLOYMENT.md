# Deployment Guide (Netlify + Render/Railway + Supabase)

## 1. Frontend Deployment on Netlify (Recommended)
The repository includes a root [netlify.toml](../netlify.toml) preconfigured for the Next.js frontend:
- `base = "frontend"`
- `command = "npm run build"`
- `publish = ".next"`
- `package = "@netlify/plugin-nextjs"`

### Steps:
1. Push your repository to GitHub.
2. Log in to **Netlify** → **Add new site** → **Import an existing project**.
3. Select your GitHub repository (`EnterpriseIQ`). Netlify automatically reads `netlify.toml`.
4. Under **Site configuration → Environment variables**, add:
   - `NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com`
5. Click **Deploy site**.

---

## 2. Backend Deployment (Render or Railway)
Because the FastAPI backend runs full ML workloads (`xgboost`, `scikit-learn`, `pandas`, `numpy`), deploy `backend/` on Render or Railway (a [render.yaml](../render.yaml) blueprint is included at the repository root):

1. Create a new **Web Service** on Render (or Railway) pointing to `backend/`.
2. **Build Command**: `pip install -r requirements.txt`
3. **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. **Environment Variables**:
   - `SECRET_KEY=<strong-random-secret>`
   - `DEMO_MODE=true`
   - `LLM_API_KEY=<optional-openai-compatible-key>`
   - `SUPABASE_URL=<optional-supabase-url>`
   - `SUPABASE_KEY=<optional-supabase-service-key>`

---

## 3. Database Deployment (Supabase / PostgreSQL)
1. Create a Supabase project.
2. Run [DATABASE_SCHEMA.sql](DATABASE_SCHEMA.sql) in the Supabase SQL Editor.
