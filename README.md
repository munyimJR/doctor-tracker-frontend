# Doctor Tracker — Frontend

## Description

Doctor Tracker is a secure administrative web application for medical practices. An
administrator can manage doctors and their patients from one workspace, find any
record with search, filters and pagination, and follow the growth of the practice on
a dashboard of totals, trends and caseloads. This repository holds the Next.js client.
It talks to a separate
[Node.js, Express and MongoDB API](https://github.com/munyimJR/doctor-tracker-backend)
over REST.

## Live demo

- Website: <https://doctor-tracker-frontend-sand.vercel.app>
- API: <https://doctor-tracker-backend-udpl.onrender.com/api/v1/health>
- Backend repository: <https://github.com/munyimJR/doctor-tracker-backend>

The demo login is provided in the submission email. The API runs on a free plan that
sleeps when idle, so the first request after a pause can take about a minute.

## Features

- **Sign in** with an httpOnly session cookie and protected routes
- **Dashboard** with date ranges, daily, weekly or monthly grouping, a registration
  trend, patient status, top conditions, specializations and patients per doctor
- **Doctors:** create, search, sort by name, specialization, hospital or date, filter
  by specialization, hospital and date, paginate
- **Doctor profile:** that doctor's patients, with add, edit and delete
- **Patients:** search, sort by name, age, condition, status or date, filter by
  condition, status, doctor and date, edit and delete
- **Tables:** click a column heading to sort, open the **Filter** panel to narrow the
  list, and remove any filter with its chip. On phones a "Sort by" menu replaces the
  headings. Sorting and filters live in the URL, so a view can be shared
- Responsive layouts, with loading, empty, error and confirmation states
- **Light and dark theme** with a switch at the top right. The app opens in the light
  theme and remembers a visitor's choice, without a flash on reload

## Tech stack

| Area                 | Choice                                                        |
| -------------------- | ------------------------------------------------------------- |
| Framework            | Next.js 16 (App Router), React 19, TypeScript, React Compiler |
| Styling              | Tailwind CSS 4, Radix UI dialogs and popover, Lucide icons    |
| Server data          | TanStack Query                                                |
| Forms and validation | React Hook Form, Zod                                          |
| Charts               | Recharts                                                      |
| Animation            | react-countup                                                 |

## Setup guide

You need Node.js 20.9 or newer.

1. Clone the repository and install the packages.

   ```bash
   git clone https://github.com/munyimJR/doctor-tracker-frontend.git
   cd doctor-tracker-frontend
   npm install
   ```

2. Create your environment file from the example.

   ```bash
   cp .env.example .env.local
   ```

3. Start the API. The app contains no sample data of its own: every list, number and
   chart comes from the
   [backend](https://github.com/munyimJR/doctor-tracker-backend). Follow its setup
   guide, including `npm run seed`, and keep it running on port 5000. If it runs
   elsewhere, set `API_URL` in `.env.local` to its address.

4. Start the app and open <http://localhost:3000>. Sign in with the administrator
   created by the backend's seed command.

   ```bash
   npm run dev
   ```

### Scripts

| Command                       | Purpose                     |
| ----------------------------- | --------------------------- |
| `npm run dev`                 | Development server          |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint`                | ESLint                      |
| `npm run typecheck`           | Route types and TypeScript  |
| `npm run format`              | Prettier                    |

## System architecture

```mermaid
flowchart LR
  B[Browser] -->|pages| N[Next.js]
  B -->|/api/v1 + session cookie| N
  N -->|rewrite| A[Express REST API]
  A --> D[(MongoDB)]
```

1. `src/proxy.ts` redirects visitors without a session cookie to the sign-in page.
2. A page renders its feature view. The view reads search, filters, sorting and the
   page number from the URL.
3. A TanStack Query hook calls the feature's API function, which goes through the
   single `fetch` wrapper in `src/lib/api-client.ts`.
4. Next.js forwards `/api/*` to the Express API, which verifies the session, validates
   the input and queries MongoDB. Filtering, pagination and aggregation happen there.
5. After a change, related cache entries are invalidated, so lists, patient counts
   and the dashboard stay consistent.

The request and response formats are documented in
[docs/api-contract.md](docs/api-contract.md).

### Folder structure

```text
src/
├── app/            Routes, layouts and error pages
├── features/       auth, dashboard, doctors, patients, options
│   └── <feature>/  api, hooks, schema, types and components
├── components/
│   ├── ui/         Design-system primitives
│   ├── shared/     Table, pagination and filters used by several features
│   └── layout/     Sidebar and app shell
├── hooks/          URL state and pagination helpers
├── lib/            API client, query client, formatting, validation
├── config/         Navigation, query keys, constants
└── proxy.ts        Route protection
```

## Technical decisions

### 1. TanStack Query and the URL instead of a global store

Almost all state here is a copy of server data. A store such as Redux would need
hand-written code for loading flags, caching, cancellation and refetching. TanStack
Query provides these, so the app only declares what to fetch and what to invalidate.

- Search, filters, sorting and page numbers live in the URL. A filtered list survives a refresh
  and can be shared, and there is no second copy to keep in sync.
- The previous page stays visible while the next one loads, which avoids layout jumps.
- Search is debounced inside its own input, so typing does not re-render the table or
  send a request for each key. Outdated requests are cancelled.
- What remains is local state, such as which panel is open, and it stays in the
  component that uses it.

**Trade-off:** if the app gains much client-only state shared across screens, a small
store would then be worth adding.

### 2. An httpOnly cookie behind a Next.js rewrite

A token in `localStorage` can be read by any script that runs on the page. An
`HttpOnly` cookie cannot. Cookies between two hosting domains are third-party cookies,
which several browsers block, so the browser only calls the Next.js origin and Next.js
forwards `/api/*` to Express. The cookie is therefore first-party.

- `proxy.ts` gives a fast redirect based on the cookie's presence. The API remains the
  authority: it verifies every request, and an expired session returns the user to
  sign-in, with cached records cleared.
- The "return to" address after sign-in is limited to this site, which prevents open
  redirects.
- `SameSite=Lax` limits cross-site requests. The API should also check the request
  origin on changes.

**Trade-off:** API traffic passes through the Next.js server, adding a network hop. The
API must trust the proxy headers to rate-limit by visitor address.

## Performance and scalability

- Lists request one page at a time; the dashboard makes one request for all aggregates.
- Each route ships its own JavaScript, and the chart library (about 144 KB compressed)
  is loaded apart from the dashboard page, so the totals appear without waiting for it.
- Filter dropdown options are requested when the Filter panel opens, not on page load.
- The React Compiler memoizes components automatically.
- Features are self-contained folders, so a new area does not touch existing ones.
- For very large doctor lists, the doctor dropdown should become a searchable,
  server-filtered picker.

## Deployment

Deploy to Vercel or another Node.js host and set `API_URL` to the public address of the
API **before building**, because rewrites are fixed at build time.

## Visual evidence

Captured from the running application with the sample data from the backend's seed
command.

### Desktop

|                                                                 |                                                            |
| --------------------------------------------------------------- | ---------------------------------------------------------- |
| ![Sign in](docs/screenshots/desktop-login.jpg)                  | ![Doctors](docs/screenshots/desktop-doctors.jpg)           |
| **Sign in:** protected portal, clear error and expiry messages  | **Doctors:** sortable columns, search, filters, add doctor |
| ![Doctor profile](docs/screenshots/desktop-doctor-profile.jpg)  | ![Patients](docs/screenshots/desktop-patients.jpg)         |
| **Doctor profile:** assigned patients with add, edit and delete | **Patients:** sort, search, filter chips, edit and delete  |

![Dashboard](docs/screenshots/desktop-dashboard.jpg)

**Dashboard:** totals, date range, registrations over time, patient status, top
conditions, specializations and caseloads, all aggregated by the database.

![Filter panel](docs/screenshots/desktop-filter-panel.jpg)

**Filter panel:** a Filter button opens the fields, and every filter in use shows as a
chip that can be removed on its own.

![Edit patient](docs/screenshots/desktop-edit-patient.jpg)

**Edit patient:** a side panel with validation, so the list stays in view.

### Dark theme

![Dashboard in the dark theme](docs/screenshots/desktop-dashboard-dark.jpg)

The same pages in the dark theme, from the switch at the top right. Only color values
change; components keep using the same design tokens.

### Mobile

<table>
  <tr>
    <td><img src="docs/screenshots/mobile-login.jpg" alt="Sign in on mobile" width="190"></td>
    <td><img src="docs/screenshots/mobile-doctors.jpg" alt="Doctors on mobile" width="190"></td>
    <td><img src="docs/screenshots/mobile-patients.jpg" alt="Patients on mobile" width="190"></td>
    <td><img src="docs/screenshots/mobile-dashboard.jpg" alt="Dashboard on mobile" width="190"></td>
  </tr>
  <tr>
    <td align="center">Sign in</td>
    <td align="center">Doctors as cards</td>
    <td align="center">Patients as cards</td>
    <td align="center">Dashboard</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/mobile-doctor-profile.jpg" alt="Doctor profile on mobile" width="190"></td>
    <td><img src="docs/screenshots/mobile-edit-patient.jpg" alt="Edit patient on mobile" width="190"></td>
    <td><img src="docs/screenshots/mobile-menu.jpg" alt="Menu on mobile" width="190"></td>
    <td></td>
  </tr>
  <tr>
    <td align="center">Doctor profile</td>
    <td align="center">Edit patient</td>
    <td align="center">Menu with sign out</td>
    <td></td>
  </tr>
</table>

## Design credits

The visual style draws on the community Figma file _Medical Admin Dashboard – UI Kit &
Design System_ by Syed Sheraz Alam.
