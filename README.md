# 🛡️ Smart Tourist Safety Monitoring System v2.0

A full-stack production-ready application — React + Node.js + MongoDB + JWT Auth.

## 🗂️ Project Structure

```
tourist-safety-system/
├── frontend/          # React 18 + Tailwind CSS + Axios
│   └── src/
│       ├── components/    # NavBar, AlertCard, Heatmap, TouristModal, Shared
│       ├── context/       # AuthContext (JWT)
│       ├── pages/         # Landing, Login, Register, Dashboard, Alerts, Incidents
│       ├── services/      # api.js (Axios client)
│       └── store/         # TouristStore (React Context)
└── backend/           # Node.js + Express + MongoDB + Mongoose
    ├── models/        # User, Tourist, Alert, IncidentReport
    ├── controllers/   # auth, tourist, alert, incident, stats
    ├── routes/        # auth, tourists, alerts, incidents, stats
    └── middleware/    # auth (JWT), upload (Multer)
```

## ⚡ Quick Start

### Prerequisites
- Node.js v16+
- MongoDB running locally (`mongod`) or MongoDB Atlas URI

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env          # Edit MONGODB_URI and JWT_SECRET
npm run dev                   # Starts on http://localhost:5000
```

On first run, the database is **automatically seeded** with 6 tourists, 5 alerts, and 1 incident report.

**Default admin credentials:**
```
Email:    admin@safetour.gov.in
Password: Admin@123
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start                     # Starts on http://localhost:3000
```

---

## 🔌 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register user |
| POST | `/api/auth/login` | — | Login → JWT |
| GET | `/api/auth/me` | JWT | Get current user |
| GET | `/api/auth/users` | Admin | All users |
| PUT | `/api/auth/users/:id` | Admin | Update user |
| DELETE | `/api/auth/users/:id` | Admin | Delete user |
| GET | `/api/tourists` | — | List tourists |
| POST | `/api/tourists/register` | Optional | Register tourist |
| PUT | `/api/tourists/:id` | JWT | Update tourist |
| DELETE | `/api/tourists/:id` | JWT | Delete tourist |
| GET | `/api/alerts` | — | List active alerts |
| POST | `/api/alerts` | Optional | Create alert |
| PUT | `/api/alerts/:id/resolve` | JWT | Resolve alert |
| PUT | `/api/alerts/:id/assign` | JWT | Assign unit |
| DELETE | `/api/alerts/:id` | JWT | Delete alert |
| GET | `/api/incidents` | — | List reports |
| POST | `/api/incidents` | Optional | Create report |
| PUT | `/api/incidents/:id` | JWT | Update report |
| DELETE | `/api/incidents/:id` | JWT | Delete report |
| GET | `/api/stats` | — | Dashboard stats |

---

## ✅ Features

- 🔐 **JWT Authentication** — Login, register, role-based access (admin/authority/tourist)
- 🗄️ **MongoDB + Mongoose** — Full CRUD for tourists, alerts, incidents, users
- 📊 **Live Dashboard** — Stats from DB, updates on every register/resolve action  
- 🗺️ **Live Heatmap** — SVG map with animated tourist pins, click-to-profile
- 👤 **Tourist Profiles** — Full modal with ID card, GPS coords, status update, delete
- ⚠️ **Alert Management** — Resolve removes from view, assign dispatches units, delete from DB
- 📋 **Incident Reports** — Full CRUD with status tracking and tourist linking
- 🌱 **Auto Seed** — DB populated with realistic data on first run
- ⚡ **Offline Fallback** — App works without backend using local React state
- 📤 **File Upload** — ID proof and attachments via Multer

---

## 🚀 Production Deployment

1. Set `NODE_ENV=production` and a strong `JWT_SECRET` in backend `.env`
2. Use MongoDB Atlas: `MONGODB_URI=mongodb+srv://...`
3. Build frontend: `cd frontend && npm run build`
4. Serve `build/` folder via nginx or Express static middleware
