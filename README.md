# PHC Digital Healthcare Management System

A full-stack course project for a Primary Health Centre (PHC). It combines public health information with role-based patient, doctor/staff, and administrator workflows.

## Architecture

```
React single-page app  ->  Spring Boot REST API  ->  Cloud MySQL
        frontend/              backend/             (Railway, Aiven, etc.)
```

The frontend never connects to the database directly. Spring Boot owns validation, authentication, business rules, and database access through JPA/Hibernate.

## Development plan

1. **Foundation (complete):** project structure, cloud-MySQL configuration, security boundary, public PHC API, and public landing page.
2. **Identity (complete):** patient registration/login, JWT authentication, and roles (`PATIENT`, `STAFF`, `DOCTOR`, `ADMIN`).
3. **Care workflows (in progress):** patients can request appointments; staff, doctors, and administrators can confirm or cancel them. Doctor schedules come next.
4. **Community services (complete demo):** emergency contacts, treatment/prevention alerts, medicine availability across five connected pharmacy stations, and searchable emergency medicine results.
5. **Community indicators (complete demo):** morbidity, mortality, and immunisation metrics are displayed with clear demo-data labels; administrators will manage verified figures in a later increment.
6. **Quality pass:** authorization tests, form validation, responsive/accessibility review, seed/demo data, and project documentation.

## Modules and ownership

| Module | Main users | First responsibilities |
| --- | --- | --- |
| Public PHC information | Everyone | services, OPD timings, staff, contact, programmes |
| Patient portal | Patient | profile, appointments, alerts |
| Doctor/staff dashboard | Doctor, staff | appointment queue and availability |
| Appointments | Patient, staff, doctor | request, status, schedule |
| Emergency services | Everyone | emergency contacts and referral guidance |
| Medicine availability | Everyone, admin | search medicines in 4–5 participating pharmacies |
| Community health alerts | Everyone, admin | announcements and health-camp notices |
| Admin analytics | Admin | appointment, medicine, and alert summaries |

## Cloud database

Use a managed MySQL provider such as Railway, Aiven, DigitalOcean, or an institution-provided MySQL instance. Copy `backend/.env.example` to a private environment configuration and supply the provider’s host, port, database name, username, password, and SSL requirement. Do not commit these values.

## Run locally

Prerequisites: Node.js 20+ and Java 21. You will also need Maven (or use a Maven wrapper once generated) and a cloud MySQL database.

1. Copy `backend/.env.example` to `backend/.env`, then replace every placeholder with your cloud MySQL provider's values. The backend loads this file automatically.
2. In `backend`, run `mvn spring-boot:run`.
3. In `frontend`, run `npm install` and then `npm run dev`.
4. Open the local address printed by Vite. The frontend calls `http://localhost:8080/api` in development.

## Current API

- `GET /api/public/phc` — public PHC profile used by the landing page
- `POST /api/auth/register`, `POST /api/auth/login` — patient account access
- `GET /api/appointments`, `POST /api/appointments` — authenticated patient appointment requests
- `GET /api/appointments/staff`, `PATCH /api/appointments/{id}/status` — staff/doctor/admin appointment queue
- `GET /api/public/emergency`, `GET /api/public/alerts` — emergency guidance and community health notices
- `GET /api/public/medicines?query=...` — emergency medicine availability at connected pharmacies
- `GET /api/public/metrics` — demo community health indicators
- `GET /api/actuator/health` — application health check
