# TaskManager

React + Express + MongoDB loyihasi (Vazifalar boshqaruv tizimi).

## Tuzilma

```
├── frontend/   — React (Vite) + Tailwind CSS
└── backend/    — Node.js + Express + MongoDB
```

## Talablar

- Node.js 18+
- MongoDB (local yoki Atlas)

## O'rnatish va ishga tushirish

### Backend

```bash
cd backend
npm install
cp .env.example .env   # MongoDB URI va JWT_SECRET ni sozlang
npm run dev
```

Server: `http://localhost:5000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Ilova: `http://localhost:5173`

## API Endpointlar

| Method | Endpoint | Tavsif |
|--------|----------|--------|
| POST | `/api/auth/register` | Ro'yxatdan o'tish |
| POST | `/api/auth/login` | Tizimga kirish |
| GET | `/api/projects` | Loyihalar (pagination) |
| GET | `/api/projects/:id` | Bitta loyiha |
| POST | `/api/projects` | Loyiha yaratish (auth) |
| PUT | `/api/projects/:id` | Loyihani yangilash (auth) |
| DELETE | `/api/projects/:id` | Loyihani o'chirish (auth) |
| GET | `/api/tasks` | Vazifalar (pagination) |
| GET | `/api/tasks/:id` | Bitta vazifa |
| POST | `/api/tasks` | Vazifa yaratish (auth) |
| PUT | `/api/tasks/:id` | Vazifani yangilash (auth) |
| DELETE | `/api/tasks/:id` | Vazifani o'chirish (auth) |

## Modellar

- **User** — foydalanuvchi (auth)
- **Project** — loyiha
- **Task** — vazifa
