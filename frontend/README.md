# Frontend (React + TypeScript)

This is the customer/admin web app for Stride e-commerce.

## Responsibilities
- Customer shopping experience (browse, details, cart, wishlist, orders)
- Auth and profile flows
- Admin dashboard and management pages
- Chat assistant UI integration

## Stack
- React
- TypeScript
- Redux Toolkit

## Local Run (without Docker)
1. Create env file:
```bash
cp .env.example .env.local
```
2. Install dependencies:
```bash
npm install
```
3. Start app:
```bash
npm start
```

App URL: `http://localhost:3000`

## Environment Variables
See `frontend/.env.example`.

Required values:
- `REACT_APP_API_URL` (example: `http://localhost:5000/api/v1`)
- `REACT_APP_X_API_KEY`

## Build
```bash
npm run build
```

## Docker
This service is also started through root `docker-compose.yml`.
