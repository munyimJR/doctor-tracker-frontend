# API contract

The frontend and the Express API agree on this document. The development mock in
`mocks/` implements it, so changes must be made in both places.

- Base path: `/api/v1`
- Format: JSON
- Authentication: session cookie named `dt_session` (`HttpOnly`, `SameSite=Lax`,
  `Path=/`, and `Secure` in production). Every endpoint except login requires it.

## Response shapes

```jsonc
// One resource
{ "data": { } }

// A list
{ "data": [], "meta": { "page": 1, "limit": 10, "total": 48, "totalPages": 5 } }

// An error
{ "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [{ "field": "email", "message": "…" }] } }
```

Status codes: `200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `429`, `500`.

## Resources

```ts
type User = { id: string; name: string; email: string; role: "admin" };

type Doctor = {
  id: string;
  code: string; // "DR-0001"
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  patientCount: number;
  createdAt: string; // ISO 8601
};

type Patient = {
  id: string;
  code: string; // "PT-0001"
  name: string;
  age: number; // 0–130
  gender: "female" | "male" | "other";
  phone: string;
  condition: string;
  status: "under_treatment" | "stable" | "follow_up";
  doctor: { id: string; name: string };
  createdAt: string;
};
```

## Endpoints

| Method | Path                    | Notes                                                      |
| ------ | ----------------------- | ---------------------------------------------------------- |
| POST   | `/auth/login`           | `{ email, password }` → `User`, sets the cookie            |
| POST   | `/auth/logout`          | `204`, clears the cookie                                   |
| GET    | `/auth/me`              | Current `User`                                             |
| GET    | `/doctors`              | Paginated list                                             |
| POST   | `/doctors`              | `{ name, specialization, hospital, phone, email }` → `201` |
| GET    | `/doctors/options`      | `{ id, name, specialization }[]` for dropdowns             |
| GET    | `/doctors/:id`          | One doctor                                                 |
| GET    | `/doctors/:id/patients` | Paginated list, same query as `/patients`                  |
| POST   | `/doctors/:id/patients` | `{ name, age, gender, phone, condition, status }` → `201`  |
| GET    | `/patients`             | Paginated list                                             |
| PATCH  | `/patients/:id`         | Any patient field, plus `doctorId` to reassign             |
| DELETE | `/patients/:id`         | `204`                                                      |
| GET    | `/health`               | Public status check                                        |
| GET    | `/meta/options`         | `{ specializations, hospitals, conditions }`               |
| GET    | `/dashboard/stats`      | Aggregated analytics                                       |

## List queries

All lists accept `page` (default 1), `limit` (default 10, max 100), `search`,
`from` and `to` (`YYYY-MM-DD`, inclusive calendar days in the practice's time zone,
on `createdAt`). Newest records come first. Search matches the beginning of words, so
"rah" finds "Rahman" but "hman" does not. The development mock matches any part.

| List     | `search` matches   | Extra filters                     |
| -------- | ------------------ | --------------------------------- |
| Doctors  | name, email        | `specialization`, `hospital`      |
| Patients | name, patient code | `condition`, `status`, `doctorId` |

## Dashboard

The range may cover up to five years.

`GET /dashboard/stats?from=YYYY-MM-DD&to=YYYY-MM-DD&interval=day|week|month`

```ts
type DashboardStats = {
  totals: {
    doctors: number; // all time
    patients: number; // all time
    averagePatientsPerDoctor: number;
    newDoctors: number; // inside the date range
    newPatients: number; // inside the date range
  };
  // One entry per interval, including empty ones. `period` is its first day.
  patientsOverTime: { period: string; count: number }[];
  // Patients registered in the range, grouped by their current status.
  statuses: { status: Patient["status"]; count: number }[];
  conditions: { name: string; count: number }[]; // inside the range, largest first
  topDoctors: {
    id: string;
    name: string;
    specialization: string;
    patientCount: number;
  }[]; // top 5
  specializations: { name: string; count: number }[]; // doctors, largest first
  recentPatients: Patient[]; // newest 5
};
```

## Deployment notes for the API

The browser calls the Next.js origin, which forwards `/api/*` to the API. The API
therefore needs `trust proxy` enabled to read the visitor's address for rate limiting.
