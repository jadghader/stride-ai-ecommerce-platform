# Stride - Full-Stack E-commerce Platform

Stride is a full-stack e-commerce application with:
- React + TypeScript frontend
- FastAPI backend
- MySQL database
- AI-powered shopping assistant (OpenAI)
- Dockerized local development setup

This repository is structured to demonstrate end-to-end product engineering: auth, catalog management, cart/wishlist, orders, admin flows, and API integration.

## License
All rights reserved. No reuse, copying, modification, or distribution is allowed without prior written permission. See `LICENSE`.

## Tech Stack
- Frontend: React, TypeScript, Redux Toolkit
- Backend: FastAPI, SQLAlchemy, Python
- Database: MySQL
- AI: OpenAI Responses API
- Infra: Docker Compose

## Project Structure
```text
.
|-- frontend/          # React app
|-- backend/           # FastAPI app
|-- database/          # MySQL image + init scripts
|-- docker-compose.yml # Full local stack
```

## Local Setup (Docker)
1. Copy the template:
```bash
cp .env.example .env
```
2. Update `.env` values (API keys/secrets).
3. Start services:
```bash
docker compose up --build
```
4. Open:
- Frontend: `http://localhost`
- Backend docs: `http://localhost:5000/docs`

## Environment Variables
Use these templates:
- Root stack: `.env.example`
- Backend only: `backend/.env.example`
- Frontend only: `frontend/.env.example`

Never commit real secrets into git history.

## Security Notes Before Public GitHub
If this project ever contained real keys in commits, do this before publishing:
1. Rotate all compromised credentials (OpenAI, email provider, DB password, API keys, JWT secrets).
2. Rewrite git history to remove leaked secrets.
3. Push cleaned history to a new public repository.

## Step 4 (Do This Alone): Free Deployment Guide
This is the practical zero-cost/low-cost setup for portfolio visibility.

### 4.1 Database (Supabase Free or Railway Free)
1. Create a managed MySQL/Postgres instance (Supabase uses Postgres; Railway supports MySQL/Postgres).
2. Import your schema from `database/init-scripts/create-tables.sql` (adapt syntax if provider is Postgres).
3. Copy the production DB connection values.

### 4.2 Backend (Render Free Web Service)
1. Push this repo to GitHub.
2. In Render: New `Web Service` -> connect your repo.
3. Root directory: `backend`
4. Build command:
```bash
pip install -r requirements.txt
```
5. Start command:
```bash
cd app && uvicorn main:app --host 0.0.0.0 --port $PORT
```
6. Add env vars in Render dashboard:
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `OPENAI_API_KEY`
- `SMTP_USER`, `SMTP_API_KEY`
- `X_API_KEY`
- `SECRET_KEY`, `REFRESH_SECRET_KEY`
- `FRONTEND_HOST` (your frontend URL)

### 4.3 Frontend (Vercel Hobby)
1. Import repo in Vercel.
2. Set root directory to `frontend`.
3. Add env vars:
- `REACT_APP_API_URL=https://<your-render-backend>/api/v1`
- `REACT_APP_X_API_KEY=<same as backend X_API_KEY>`
4. Deploy.

### 4.4 Connect Everything
1. Update backend CORS / allowed frontend host.
2. In backend env, set `FRONTEND_HOST` to the Vercel URL.
3. In frontend env, set API URL to Render backend URL.
4. Test these flows:
- Register/login
- Product listing and details
- Cart/wishlist
- Order creation
- Chat assistant endpoint
5. Add your deployed links to this README:
- Live Frontend URL
- Backend API Docs URL

## Screenshots

![Home Page](docs/screenshots/home-page.png)
![Product Details](docs/screenshots/product-details.png)
![Cart](docs/screenshots/cart.png)
![Admin Dashboard](docs/screenshots/admin-dashboard.png)
![Chat Assistant](docs/screenshots/chat-assistant.png)


