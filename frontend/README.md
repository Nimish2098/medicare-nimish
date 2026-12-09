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
- **Pharmacist workspace** (Phase 8.5): prescription dispensing, sales history, receipt printing.

## Pharmacist Features (Phase 8.5)

The pharmacist workspace includes:

- **Prescription Dispensing** (`/dashboard/pharmacist/dispense`): Lookup prescriptions by ID, verify item availability and expiry, enter quantities, select payment method, complete sales with receipt printing.
- **Sales History** (`/dashboard/pharmacist/sales`): View paginated sales, filter by payment status, print receipts.
- **Receipt Management**: Shareable receipt component used by both patient and pharmacist roles with print functionality.

See [PHARMACIST_QUICK_REFERENCE.md](./PHARMACIST_QUICK_REFERENCE.md) for API contracts and component details.

## Documentation

- [PHARMACIST_PHASE_8_5_IMPLEMENTATION.md](./PHARMACIST_PHASE_8_5_IMPLEMENTATION.md) - Complete implementation details
- [PHARMACIST_QUICK_REFERENCE.md](./PHARMACIST_QUICK_REFERENCE.md) - Developer quick reference guide
- [FILE_STRUCTURE_GUIDE.md](./FILE_STRUCTURE_GUIDE.md) - File structure and routing map
- [DELIVERABLE_SUMMARY.md](./DELIVERABLE_SUMMARY.md) - Final deliverable summary and QA checklist

