# Smart Café – Ordering & Queue Management PWA

Full-stack Progressive Web Application built for IA730001 Advanced Application Development.

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, React Router v6 |
| Backend | Node.js + Express 4 |
| Database | MongoDB Atlas (Mongoose ODM) |
| Auth | JWT + bcryptjs |
| PWA | Service Worker + Web Push (VAPID) |
| Security | Helmet, express-mongo-sanitize, rate limiting |
| Logging | Winston |
| Testing | Jest + Supertest |

## Setup Instructions

### 1. MongoDB Atlas
1. Go to https://cloud.mongodb.com → create a free cluster
2. Create a database user
3. Get your connection string (MONGO_URI)
4. Whitelist your IP address

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET in .env
npx web-push generate-vapid-keys
# Paste keys into .env
node seed.js        # seeds menu items + staff account
npm run dev
```
Staff login: staff@smartcafe.com / Staff@1234

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

### 4. Run Tests
```bash
cd backend
npm test
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | None | Register new user |
| POST | /api/auth/login | None | Login, returns JWT |
| GET | /api/auth/me | JWT | Get current user |
| GET | /api/menu | None | Get all menu items |
| POST | /api/menu | Staff | Create menu item |
| PUT | /api/menu/:id | Staff | Update menu item |
| DELETE | /api/menu/:id | Staff | Delete menu item |
| POST | /api/orders | Customer | Place order |
| GET | /api/orders | Staff | Get all orders |
| GET | /api/orders/my | Customer | Get my orders |
| PATCH | /api/orders/:id | Staff | Update order status |
| DELETE | /api/orders/:id | Staff | Delete order |
| POST | /api/push/subscribe | JWT | Save push subscription |
| POST | /api/push/notify | Staff | Test push notification |

## GitHub
https://github.com/TannuTannuMalik/Smart-Cafe
