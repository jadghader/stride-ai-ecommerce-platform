# Backend (FastAPI)

This service powers the Stride e-commerce API.

## Responsibilities
- Authentication and authorization
- Product, category, cart, wishlist, order APIs
- Admin endpoints
- AI assistant and product description generation

## Stack
- FastAPI
- SQLAlchemy
- MySQL (via `pymysql`)

## Local Run (without Docker)
1. Create env file:
```bash
cp .env.example .env
```
2. Install dependencies:
```bash
pip install -r requirements.txt
```
3. Start API:
```bash
cd app
uvicorn main:app --host 0.0.0.0 --port 5000 --reload
```

API docs: `http://localhost:5000/docs`

## API Endpoints Summary
Base prefix: `/api/v1`

- Auth: `/auth` (login, register, refresh, password reset/change, email verify)
- Users: `/users` (get profile, edit profile, delete account)
- Admin Users: `/admin/users` (create/edit/delete admin + customer management/search)
- Addresses: `/addresses` (list/get/create/edit/delete/set default)
- Admin Addresses: `/admin/addresses` (admin-managed address operations)
- Categories: `/category` (list/create/edit/delete)
- Products: `/products` (list/create/edit/delete/search, total count)
- Product Variants: `/product_variants` (list by product/create/edit/delete)
- Product Images: `/product/images` (list by product/create/edit/delete)
- Cart: `/cart` (list/add/update/remove/clear)
- Wishlist: `/wishlist` (list/add/remove)
- Orders: `/order` (create/list/get/update/delete/cancel/track)
- Chatbot: `/chatbot` (AI chat endpoint)

## Required Environment Variables
See `backend/.env.example`.

Important keys:
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `OPENAI_API_KEY`
- `SMTP_USER`, `SMTP_API_KEY`
- `X_API_KEY`
- `SECRET_KEY`, `REFRESH_SECRET_KEY`
- `FRONTEND_HOST`

## Docker
This service is also started through root `docker-compose.yml`.
