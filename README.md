# 🏥 Medicare-Nimish

A fully functional hospital management system with role-based access, real appointment booking (no double-booking), prescriptions, pharmacy inventory, and admin analytics.

**Technology Stack:**
- **Frontend**: React 18.3.1 • TypeScript 5.7.2 • Vite 6.0.7 • Axios • React Router 7.18.7
- **Backend**: Spring Boot 4.2.0 • Java 21 • Spring Data JPA • Spring Security + JWT
- **Database**: PostgreSQL 17
- **DevOps**: Docker • Docker Compose

---

## 📸 Screenshots & Demo

> **[SCREENSHOT 1: Landing Page]** ← Add screenshot here
> 
> **[SCREENSHOT 2: Login Screen - All 4 Roles]** ← Add screenshot here
> 
> **[SCREENSHOT 3: Patient Dashboard]** ← Add screenshot here
> 
> **[SCREENSHOT 4: Doctor Appointment Booking]** ← Add screenshot here
> 
> **[SCREENSHOT 5: Admin Dashboard]** ← Add screenshot here
> 
> **[VIDEO DEMO]** ← Add 2-3 min walkthrough here

---

## ⚡ 10-Minute Setup

### Prerequisites
- Java 21+ ([Download](https://www.oracle.com/java/technologies/downloads/#java21))
- Node.js 18+ & npm ([Download](https://nodejs.org))
- PostgreSQL 17 (or Docker + Docker Compose)
- Git

### Step 1: Clone & Navigate (1 min)
```bash
git clone https://github.com/Nimish2098/medicare-nimish.git
cd medicap-nimish
```

### Step 2: Start Database (2 min)
**Option A: Docker (Recommended)**
```bash
cd backend
docker-compose up -d
```

**Option B: Local PostgreSQL**
```bash
# Create database and user
psql -U postgres
CREATE DATABASE medicare_db;
CREATE USER medicare_user WITH PASSWORD 'secure_password_123';
GRANT ALL PRIVILEGES ON DATABASE medicare_db TO medicare_user;
\q
```

### Step 3: Restore Database (1 min)
```bash
# Navigate to project root (medicap-nimish/)
cd medicap-nimish

# Restore from dump.sql
psql -h localhost -p 5433 -U app_user -d medicare_db < database/medicare_dump.sql
```

> **Note**: The database dump includes schema + demo data for all 4 roles. No need to run separately.

### Step 4: Setup Backend (3 min)
```bash
# Still in backend directory
cp .env.example .env

# Edit .env with your credentials (see section below)
# Then run:
./mvnw clean install
./mvnw spring-boot:run
```

Backend API available at: **`http://localhost:8080`**

API Docs (Swagger): **`http://localhost:8080/swagger-ui.html`**

### Step 5: Setup Frontend (2 min)
```bash
cd ../frontend
npm install
npm run dev
```

Frontend available at: **`http://localhost:5173`**

✅ **System is ready!** Login with credentials below.

---

## 🔐 Demo Logins (All 4 Roles)

| Role | Email | Password | Access |
|------|-------|----------|--------|
| **Admin** | `admin@medicare.com` | `AdminPassword123!` | Full system access, user management, analytics |
| **Doctor** | `doctor@medicare.com` | `DoctorPassword123!` | Patient list, prescriptions, appointments |
| **Patient** | `patient@medicare.com` | `PatientPassword123!` | Search doctors, book appointments, view prescriptions |
| **Pharmacist** | `pharmacist@medicare.com` | `PharmacistPassword123!` | Manage inventory, dispense prescriptions, sales tracking |

> Change these passwords immediately in production.

---

## 🔧 Environment Variables

Create `backend/.env` (copy from `.env.example`):

```bash
# PostgreSQL Configuration
POSTGRES_USER=medicare_user
POSTGRES_PASSWORD=secure_password_123
POSTGRES_DB=medicare_db
POSTGRES_PORT=5432

# Spring Boot Database
SPRING_DATASOURCE_URL=jdbc:postgresql://postgres:5432/medicare_db
SPRING_DATASOURCE_USERNAME=medicare_user
SPRING_DATASOURCE_PASSWORD=secure_password_123

# JWT Authentication
JWT_SECRET=your_super_secret_key_minimum_32_characters_long_here
JWT_EXPIRATION_MS=864000000

# Admin Bootstrap (auto-created on first run)
ADMIN_EMAIL=admin@medicare.com
ADMIN_PASSWORD=AdminPassword123!
```

---

## 📁 Folder Structure

```
medicap-nimish/
├── backend/                          # Spring Boot Application
│   ├── src/main/java/com/medicare/
│   │   ├── controller/               # REST API Controllers
│   │   ├── service/                  # Business Logic Layer
│   │   ├── repository/               # Database Access (JPA)
│   │   ├── model/                    # Entity Classes
│   │   ├── security/                 # JWT, Auth Config
│   │   ├── dto/                      # Data Transfer Objects
│   │   └── exception/                # Custom Exceptions
│   ├── src/main/resources/
│   │   └── application.properties    # Spring Config
│   ├── docker-compose.yaml           # PostgreSQL Container
│   ├── pom.xml                       # Maven Dependencies
│   └── mvnw / mvnw.cmd               # Maven Wrapper
│
├── frontend/                         # React + TypeScript App
│   ├── src/
│   │   ├── components/               # Reusable UI Components
│   │   ├── pages/                    # Full Page Components
│   │   ├── context/                  # React Context (Auth State)
│   │   ├── services/                 # API Calls, Business Logic
│   │   ├── utils/                    # Helper Functions
│   │   ├── types.ts                  # TypeScript Interfaces
│   │   ├── App.tsx                   # Root Component
│   │   └── main.tsx                  # App Entry Point
│   ├── package.json
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── eslint.config.js
│
└── README.md                         # This File
```

---

## ✨ Features

- ✅ **Role-Based Access Control**: 4 distinct roles (Admin, Doctor, Patient, Pharmacist)
- ✅ **Doctor Search & Filter**: Find doctors by specialty, availability
- ✅ **Live Appointment Booking**: Real-time scheduling with conflict prevention (no double-booking)
- ✅ **Digital Prescriptions**: Create, view, dispense prescriptions
- ✅ **Pharmacy Inventory**: Stock management, sales tracking, prescription fulfillment
- ✅ **Admin Dashboard**: User analytics, system metrics, management tools
- ✅ **JWT Authentication**: Secure token-based auth with configurable expiration
- ✅ **REST API**: Fully documented with Swagger/OpenAPI
- ✅ **PostgreSQL Database**: Persistent data storage with relationships
- ✅ **Docker Support**: One-command deployment with Docker Compose

---

## ⚠️ Limitations

- **Single Database Instance**: No replication or high availability
- **No Real Payment Gateway**: Demo only (no Stripe, PayPal integration)
- **Local File Storage**: Prescriptions/documents stored locally, not cloud
- **No Real SMS/Email**: Appointment notifications are mock
- **No Multi-Language Support**: English only
- **Limited Mobile Optimization**: Designed for desktop/tablet
- **No Audit Logging**: User actions not tracked for compliance

---

## 📊 Database

**Location**: `database/medicare_dump.sql` (mandatory dump file)

**Restore Commands**:

```bash
# Option 1: From project root using psql
psql -h localhost -p 5433 -U app_user -d medicare_db < database/medicare_dump.sql

# Option 2: If using different port/host, adjust as needed
psql -h your_host -p your_port -U your_user -d medicare_db < database/medicare_dump.sql
```

**What's Included**:
- ✅ Full schema (8 tables + enums)
- ✅ Indexes for performance
- ✅ Foreign key constraints
- ✅ Demo seed data (4 users, 1 doctor, 1 patient, 5 medicines)

**Files in `database/` folder**:
- `medicare_dump.sql` - **Complete dump (use this for restore)** - 17 KB
- `schema.sql` - DDL only (table definitions)
- `seed.sql` - Insert statements for demo data

**Verify Restore**:
```bash
psql -h localhost -p 5433 -U app_user -d medicare_db -c "SELECT COUNT(*) FROM users;"
# Should return: count = 4 (admin, doctor, patient, pharmacist)
```

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | Register new user |
| `/api/auth/login` | POST | Login & get JWT token |
| `/api/doctors` | GET | List all doctors |
| `/api/doctors/{id}` | GET | Get doctor details |
| `/api/appointments` | POST | Book appointment |
| `/api/appointments` | GET | List user appointments |
| `/api/prescriptions` | POST | Create prescription |
| `/api/prescriptions` | GET | List prescriptions |
| `/api/pharmacy/inventory` | GET | Get pharmacy stock |
| `/api/admin/users` | GET | List all users (Admin only) |

Full docs: `http://localhost:8080/swagger-ui.html`

---

## 🛠️ Common Commands

```bash
# Backend
cd backend
./mvnw clean install          # Build
./mvnw spring-boot:run        # Run
./mvnw test                   # Run tests
docker-compose down           # Stop database

# Frontend
cd frontend
npm install                   # Install dependencies
npm run dev                   # Start dev server
npm run build                 # Production build
npm run lint                  # Run linter
```

---

## 📝 Notes

- Database auto-initializes on first backend run (Hibernate: `ddl-auto=update`)
- Admin user auto-created from env variables on startup
- All timestamps in IST (Asia/Kolkata timezone)
- CORS configured for `http://localhost:5173` only