# Portfolio v3

Full-stack portfolio project built with:

- **Frontend:** React, Vite, Tailwind CSS, GSAP (`ScrollTrigger`, `@gsap/react`), Lenis
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Authentication & Security:** JWT (`httpOnly` cookies + Bearer token support), `bcrypt`, Helmet, CORS, rate limiting

## Structure

- `client/` — React + Vite + Tailwind + GSAP + Lenis frontend
- `server/` — Express + Mongoose + JWT + bcrypt REST API

## Getting Started

1. **Install dependencies** (already installed if setup completed):
   ```bash
   npm run install:all
   ```

2. **Configure environment variables:**
   - Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and a strong `JWT_SECRET`.
   - (Optional) Copy `client/.env.example` to `client/.env` if deploying frontend and backend on separate origins.

3. **Seed starter portfolio projects (optional):**
   ```bash
   npm run seed
   ```

4. **Run both frontend and backend in development:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`
   - Admin dashboard: `http://localhost:5173/admin` (the first registered account automatically receives the `admin` role)

## API Endpoints

- `GET /api/health` — API & MongoDB connection health
- `GET /api/auth/status` — Check whether an initial admin user exists
- `POST /api/auth/register` — Register initial admin user
- `POST /api/auth/login` — Authenticate and receive JWT cookie/token
- `POST /api/auth/logout` — Clear auth cookie
- `GET /api/auth/me` — Get current authenticated user
- `GET /api/projects` — List projects (`?featured=true` optional)
- `GET /api/projects/:slug` — Get project by slug
- `POST /api/projects` — Create project (admin)
- `PATCH /api/projects/:id` — Update project (admin)
- `DELETE /api/projects/:id` — Delete project (admin)
- `POST /api/contact` — Submit contact message (public)
- `GET /api/contact` — List contact messages (admin)
- `PATCH /api/contact/:id` — Update message read status (admin)
- `DELETE /api/contact/:id` — Delete message (admin)
