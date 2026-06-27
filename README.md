# Inkwell — Blog Application

Full-stack blog platform built with React, Express, and MongoDB.

## Tech Stack

**Client** — React 18, React Router 6, Axios, react-hot-toast, date-fns, Vite  
**Server** — Node.js, Express, MongoDB/Mongoose, JWT auth, Helmet, rate-limiting

## Project Structure

```
blog-app/
├── client/          # React frontend (Vite)
│   └── src/
│       ├── components/   # Navbar, PostCard
│       ├── hooks/        # useAuth context
│       ├── pages/        # Home, PostDetail, Editor, Dashboard, Auth, NotFound
│       ├── styles/       # global.css
│       └── utils/        # axios instance
└── server/          # Express API
    ├── config/       # MongoDB connection
    ├── controllers/  # auth, posts
    ├── middleware/   # auth guard, error handler
    ├── models/       # User, Post
    └── routes/       # /api/auth, /api/posts
```

## Getting Started

### 1. Clone & install

```bash
git clone <repo>
cd blog-app
npm install          # installs concurrently at root
npm run install:all  # installs client & server deps
```

### 2. Configure environment

```bash
# server/.env
cp server/.env.example server/.env
# Fill in MONGO_URI and JWT_SECRET

# client/.env (optional — proxy is already configured in vite.config.js)
cp client/.env.example client/.env
```

### 3. Run locally

```bash
npm run dev          # starts both client (5173) and server (5000)
# or separately:
npm run dev:server
npm run dev:client
```

### 4. Build for production

```bash
npm run build        # builds client to client/dist/
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/register | — | Register |
| POST | /api/auth/login | — | Login |
| GET | /api/auth/me | ✓ | Get profile |
| PATCH | /api/auth/me | ✓ | Update profile |
| GET | /api/posts | — | List posts (paginated, searchable) |
| GET | /api/posts/mine | ✓ | Current user's posts |
| GET | /api/posts/:slug | — | Single post |
| POST | /api/posts | ✓ | Create post |
| PUT | /api/posts/:id | ✓ | Update post (author only) |
| DELETE | /api/posts/:id | ✓ | Delete post (author only) |
