# SamadhanSetu — Full Project (SIH26043)

    SamadhanSetu/
    ├── client/       React + Vite + Tailwind  (public site, citizen, university, industry, admin)
    ├── backend/      Node.js + Express + MongoDB (Mongoose) + JWT
    └── ai-service/   Python FastAPI (categorize, duplicate detection, university matching)

## Run (3 terminals)
1. MongoDB: run it locally, or put a MongoDB Atlas URI in `backend/.env` (MONGO_URI).
2. AI service
       cd ai-service && pip install -r requirements.txt && uvicorn main:app --port 8000
3. Backend
       cd backend && npm install && npm run seed && npm run dev      # http://localhost:5000/api/health
4. Client
       cd client && npm install && npm run dev                        # http://localhost:5173

(The backend still works if the AI service is down: it falls back to default category/priority.)

## Demo logins (after `npm run seed`, password `Demo@123`)
citizen@demo.com • uni@demo.com • industry@demo.com • admin@samadhansetu.in

## End-to-end flow to demo
1. Citizen: Report a Problem (photo, location) → AI shows category + priority, warns on duplicates.
2. Admin: Dashboard → Verification Queue → "Verify & Assign" (AI routes to a university department).
3. University: Assigned Challenges → Accept → Team Management → Proposals (submit).
4. Industry: Open Proposals → View & Support (Fund / Mentor / Equipment / Pilot) → project is created.
5. University: Project Tracking → click milestones to advance. Citizen sees the live status timeline.

## API (all under /api)
auth: POST /auth/register, /auth/login, GET /auth/me • problems: POST/GET /problems, GET /problems/public, /problems/:id,
POST /problems/:id/join, PATCH /problems/:id/verify (admin), POST /problems/:id/accept (university) •
teams: GET/POST /teams, PATCH /teams/:id/members • proposals: GET/POST /proposals, POST /proposals/:id/support (industry) •
projects: GET /projects, PATCH /projects/:id/milestones/:idx • analytics: GET /analytics/overview

## Not built yet (from the blueprint)
Notifications (email/SMS/in-app), audit-log collection, messages/billing, full-text search, offline PWA mode,
Docker + CI/CD, automated tests, cloud file storage (photos are stored as base64 in MongoDB for the demo).
