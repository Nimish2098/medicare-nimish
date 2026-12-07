# MediCare frontend

React, TypeScript, and Vite application for MediCare. The landing and sign-in
screens follow the provided editorial cobalt/alabaster references.

## Run locally

```powershell
npm install
npm run dev
```

By default, Vite proxies `/api/*` to `http://localhost:8080`, avoiding browser
CORS configuration during local development. Set `VITE_API_BASE_URL` when the
API is hosted elsewhere.

## API-backed areas

- Authentication, session restore, account details, and password changes.
- Patient doctor search, doctor profiles, available slots, booking, and
  appointment lists.
- Doctor queue, status updates, and patient list.
- Admin service health and doctor-management API methods.

The current API does not expose pharmacy, prescription, inventory, analytics, or
user-administration endpoints. Those areas are shown as Coming Soon rather than
filled with example records.
