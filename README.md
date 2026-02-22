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

## Screenshots

### Customer Experience
![Home Hero](docs/screenshots/home-hero-light.jpg)
![Category Browsing](docs/screenshots/categories-page.jpg)
![Product Details](docs/screenshots/product-details-page.png)
![Cart With Items](docs/screenshots/cart-with-items.png)
![Order Details](docs/screenshots/order-details-page.png)

### Admin Experience
![Admin Dashboard](docs/screenshots/admin-dashboard-overview.png)
![Admin Products](docs/screenshots/admin-products-page.png)
![Admin Orders](docs/screenshots/admin-orders-page.png)

### AI Assistant
![Chatbot Widget](docs/screenshots/chatbot-widget-open.jpg)

## Architecture Diagram
![System Architecture](docs/architecture/system-architecture.png)
