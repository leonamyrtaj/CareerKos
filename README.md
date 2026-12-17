# CareerKos

CareerKos is a web platform that helps students and young professionals in Kosovo discover **internships, jobs, trainings, scholarships, and volunteer opportunities** in one place.

The project is built as a full-stack MVP with a React frontend, an Express REST API, and a SQLite database.

## Features

- Browse opportunities with search and filters (type, location, keyword)
- Opportunity details page
- Student accounts: save opportunities, apply, and track application status
- Employer accounts: post, edit, and delete opportunities; review applicants
- Admin account: manage and moderate all opportunities
- Seeded demo data and demo admin user
- Localized UI (Albanian) with Kosovo-focused categories

## Tech stack

- **Frontend:** React + Vite + React Router
- **Backend:** Node.js + Express
- **Database:** SQLite (via Node's built-in `node:sqlite`)
- **Auth:** JWT + bcrypt password hashing

## Project structure

```text
CareerKos/
  backend/    # Express API + SQLite database
  frontend/   # React (Vite) client
```

## Getting started

### Prerequisites
- Node.js 22+ (recommended; uses the built-in `node:sqlite` module)
- npm

### 1. Install backend dependencies
```bash
cd CareerKos/backend
npm install
```

### 2. Install frontend dependencies
```bash
cd CareerKos/frontend
npm install
```

### 3. Configure backend environment
Create `CareerKos/backend/.env` (an example is already included):
```env
PORT=5000
JWT_SECRET=change_this_to_a_long_random_secret
```

### 4. Run the backend
```bash
cd CareerKos/backend
npm run dev
```
API runs at `http://localhost:5000`.

### 5. Run the frontend
```bash
cd CareerKos/frontend
npm run dev
```
App runs at `http://localhost:5173`.

The Vite dev server proxies `/api` requests to the backend.

## Demo accounts

- **Admin:** `admin@careerkos.com` / `admin123`

You can also register a new **student** or **employer** account from the UI.

## API overview

- `POST /api/auth/register` – register (student/employer)
- `POST /api/auth/login` – login
- `GET /api/auth/me` – current user
- `GET /api/opportunities` – list/filter opportunities
- `GET /api/opportunities/:id` – opportunity details
- `POST /api/opportunities` – create (employer/admin)
- `PUT /api/opportunities/:id` – update (owner/admin)
- `DELETE /api/opportunities/:id` – delete (owner/admin)
- `GET /api/saved` / `POST /api/saved/:id` / `DELETE /api/saved/:id` – saved opportunities (student)
- `POST /api/applications` – apply (student)
- `GET /api/applications/mine` – my applications (student)

## Notes / next improvements

- Add stronger moderation/verification for employers
- Add email notifications and deadline reminders
- Add richer profiles/CV upload
- Add pagination and admin analytics
- Move to PostgreSQL for production deployment

## License

MIT (add a LICENSE file if you plan to open-source it).
