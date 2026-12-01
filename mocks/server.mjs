/**
 * Development stand-in for the Express API (see docs/api-contract.md).
 * Data lives in memory and resets on restart. Never deploy this file.
 */
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { createDatabase, HOSPITALS, SPECIALIZATIONS, STATUSES } from "./data.mjs";

const PORT = Number(process.env.MOCK_PORT ?? 5000);
const COOKIE = "dt_session";
const ADMIN = {
  id: "user_1",
  name: "Practice Admin",
  email: process.env.MOCK_ADMIN_EMAIL ?? "admin@doctortracker.com",
  role: "admin",
};
const ADMIN_PASSWORD = process.env.MOCK_ADMIN_PASSWORD ?? "Admin@12345";

const db = createDatabase();
const sessions = new Set();

class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    Object.assign(this, { status, code, details });
  }
}

const notFound = (resource) =>
  new HttpError(404, "NOT_FOUND", `${resource} was not found.`);

// ---------- Serializers ----------

function toDoctor(doctor) {
  const patientCount = db.patients.filter((p) => p.doctorId === doctor.id).length;
  return { ...doctor, patientCount };
}

function toPatient({ doctorId, ...patient }) {
  const doctor = db.doctors.find((d) => d.id === doctorId);
  return { ...patient, doctor: { id: doctorId, name: doctor?.name ?? "Unknown" } };
}

const findDoctor = (id) => {
  const doctor = db.doctors.find((d) => d.id === id);
  if (!doctor) throw notFound("Doctor");
  return doctor;
};

// ---------- Query helpers ----------

const day = (iso) => iso.slice(0, 10);
const inRange = (record, from, to) =>
  (!from || day(record.createdAt) >= from) && (!to || day(record.createdAt) <= to);

function list(records, query, { searchFields, filters }, serialize) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const search = (query.search ?? "").toLowerCase();

  const matches = records
    .filter(
      (record) =>
        inRange(record, query.from, query.to) &&
        filters.every((key) => !query[key] || record[key] === query[key]) &&
        (!search ||
          searchFields.some((key) => record[key].toLowerCase().includes(search))),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    data: matches.slice((page - 1) * limit, page * limit).map(serialize),
    meta: {
      page,
      limit,
      total: matches.length,
      totalPages: Math.max(1, Math.ceil(matches.length / limit)),
    },
  };
}

const listPatients = (records, query) =>
  list(
    records,
    query,
    { searchFields: ["name", "code"], filters: ["condition", "status", "doctorId"] },
    toPatient,
  );

function countBy(records, key) {
  const counts = new Map();
  for (const record of records) {
    counts.set(record[key], (counts.get(record[key]) ?? 0) + 1);
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

function periodOf(date, interval) {
  const start = new Date(`${date}T00:00:00Z`);
  if (interval === "week") {
    start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  }
  if (interval === "month") start.setUTCDate(1);
  return day(start.toISOString());
}

function dashboard(query) {
  const to = query.to ?? day(new Date().toISOString());
  const from =
    query.from ?? day(new Date(Date.parse(to) - 29 * 86_400_000).toISOString());
  const interval = ["day", "week", "month"].includes(query.interval)
    ? query.interval
    : "day";
  const newPatients = db.patients.filter((p) => inRange(p, from, to));

  const buckets = new Map();
  for (let time = Date.parse(from); time <= Date.parse(to); time += 86_400_000) {
    buckets.set(periodOf(day(new Date(time).toISOString()), interval), 0);
  }
  for (const patient of newPatients) {
    const period = periodOf(day(patient.createdAt), interval);
    buckets.set(period, (buckets.get(period) ?? 0) + 1);
  }

  return {
    totals: {
      doctors: db.doctors.length,
      patients: db.patients.length,
      averagePatientsPerDoctor: db.doctors.length
        ? Math.round((db.patients.length / db.doctors.length) * 10) / 10
        : 0,
      newDoctors: db.doctors.filter((d) => inRange(d, from, to)).length,
      newPatients: newPatients.length,
    },
    patientsOverTime: [...buckets].map(([period, count]) => ({ period, count })),
    statuses: STATUSES.map((status) => ({
      status,
      count: newPatients.filter((p) => p.status === status).length,
    })),
    conditions: countBy(newPatients, "condition"),
    topDoctors: db.doctors
      .map(toDoctor)
      .sort((a, b) => b.patientCount - a.patientCount)
      .slice(0, 5)
      .map(({ id, name, specialization, patientCount }) => ({
        id,
        name,
        specialization,
        patientCount,
      })),
    specializations: countBy(db.doctors, "specialization"),
    recentPatients: db.patients.slice(-5).reverse().map(toPatient),
  };
}

// ---------- Validation ----------

const text = (value) => typeof value === "string" && value.trim().length >= 2;
const isPhone = (value) => /^\+?[0-9\s-]{7,20}$/.test(value ?? "");

const doctorRules = {
  name: text,
  specialization: text,
  hospital: text,
  phone: isPhone,
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value ?? ""),
};

const patientRules = {
  name: text,
  age: (value) => Number.isInteger(value) && value >= 0 && value <= 130,
  gender: (value) => ["female", "male", "other"].includes(value),
  phone: isPhone,
  condition: text,
  status: (value) => STATUSES.includes(value),
};

/** Returns only the known fields and rejects invalid ones. */
function validate(body, rules, { partial = false } = {}) {
  const keys = Object.keys(rules).filter((key) => !partial || key in body);
  const details = keys
    .filter((key) => !rules[key](body[key]))
    .map((field) => ({ field, message: `Enter a valid ${field}.` }));
  if (details.length > 0) {
    throw new HttpError(400, "VALIDATION_ERROR", "Check the form fields.", details);
  }
  return Object.fromEntries(keys.map((key) => [key, body[key]]));
}

const nextNumber = (records) =>
  Math.max(0, ...records.map((r) => Number(r.code.split("-")[1]))) + 1;

function insert(records, prefix, idPrefix, values) {
  const number = nextNumber(records);
  const record = {
    id: `${idPrefix}_${number}`,
    code: `${prefix}-${String(number).padStart(4, "0")}`,
    ...values,
    createdAt: new Date().toISOString(),
  };
  records.push(record);
  return record;
}

// ---------- Routes ----------

const sessionCookie = (value, maxAge) =>
  `${COOKIE}=${value}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`;

const routes = [
  [
    "POST",
    /^\/auth\/login$/,
    ({ body, res }) => {
      if (body.email !== ADMIN.email || body.password !== ADMIN_PASSWORD) {
        throw new HttpError(
          401,
          "INVALID_CREDENTIALS",
          "Email or password is incorrect.",
        );
      }
      const token = randomUUID();
      sessions.add(token);
      res.setHeader("Set-Cookie", sessionCookie(token, 8 * 60 * 60));
      return { data: ADMIN };
    },
    { isPublic: true },
  ],
  [
    "POST",
    /^\/auth\/logout$/,
    ({ token, res }) => {
      sessions.delete(token);
      res.setHeader("Set-Cookie", sessionCookie("", 0));
    },
    { isPublic: true, status: 204 },
  ],
  ["GET", /^\/auth\/me$/, () => ({ data: ADMIN })],
  [
    "GET",
    /^\/meta\/options$/,
    () => ({
      data: {
        specializations: Object.keys(SPECIALIZATIONS).sort(),
        hospitals: [
          ...new Set([...HOSPITALS, ...db.doctors.map((d) => d.hospital)]),
        ].sort(),
        conditions: [
          ...new Set([
            ...Object.values(SPECIALIZATIONS).flat(),
            ...db.patients.map((p) => p.condition),
          ]),
        ].sort(),
      },
    }),
  ],
  [
    "GET",
    /^\/doctors$/,
    ({ query }) =>
      list(
        db.doctors,
        query,
        { searchFields: ["name", "email"], filters: ["specialization", "hospital"] },
        toDoctor,
      ),
  ],
  [
    "POST",
    /^\/doctors$/,
    ({ body }) => {
      const values = validate(body, doctorRules);
      values.email = values.email.toLowerCase();
      if (db.doctors.some((d) => d.email === values.email)) {
        const message = "A doctor with this email already exists.";
        throw new HttpError(409, "DUPLICATE_EMAIL", message, [
          { field: "email", message },
        ]);
      }
      return { data: toDoctor(insert(db.doctors, "DR", "doc", values)) };
    },
    { status: 201 },
  ],
  [
    "GET",
    /^\/doctors\/options$/,
    () => ({
      data: db.doctors
        .map(({ id, name, specialization }) => ({ id, name, specialization }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    }),
  ],
  ["GET", /^\/doctors\/([^/]+)$/, ({ id }) => ({ data: toDoctor(findDoctor(id)) })],
  [
    "GET",
    /^\/doctors\/([^/]+)\/patients$/,
    ({ id, query }) => {
      findDoctor(id);
      return listPatients(db.patients, { ...query, doctorId: id });
    },
  ],
  [
    "POST",
    /^\/doctors\/([^/]+)\/patients$/,
    ({ id, body }) => {
      findDoctor(id);
      const values = { ...validate(body, patientRules), doctorId: id };
      return { data: toPatient(insert(db.patients, "PT", "pat", values)) };
    },
    { status: 201 },
  ],
  ["GET", /^\/patients$/, ({ query }) => listPatients(db.patients, query)],
  [
    "PATCH",
    /^\/patients\/([^/]+)$/,
    ({ id, body }) => {
      const patient = db.patients.find((p) => p.id === id);
      if (!patient) throw notFound("Patient");
      const changes = validate(body, patientRules, { partial: true });
      if (body.doctorId) changes.doctorId = findDoctor(body.doctorId).id;
      Object.assign(patient, changes);
      return { data: toPatient(patient) };
    },
  ],
  [
    "DELETE",
    /^\/patients\/([^/]+)$/,
    ({ id }) => {
      const index = db.patients.findIndex((p) => p.id === id);
      if (index === -1) throw notFound("Patient");
      db.patients.splice(index, 1);
    },
    { status: 204 },
  ],
  ["GET", /^\/dashboard\/stats$/, ({ query }) => ({ data: dashboard(query) })],
];

async function readBody(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 10_000) {
      throw new HttpError(413, "PAYLOAD_TOO_LARGE", "The request is too large.");
    }
  }
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new HttpError(400, "INVALID_JSON", "The request body is not valid JSON.");
  }
}

function send(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(status === 204 ? undefined : JSON.stringify(payload));
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const path = url.pathname.replace(/^\/api\/v1/, "");
    const route = routes.find(
      ([method, pattern]) => method === req.method && pattern.test(path),
    );
    if (!route) throw notFound("Endpoint");

    const [, pattern, handler, { isPublic = false, status = 200 } = {}] = route;
    const token = req.headers.cookie?.match(new RegExp(`${COOKIE}=([^;]+)`))?.[1];
    if (!isPublic && !sessions.has(token)) {
      throw new HttpError(401, "UNAUTHENTICATED", "Please sign in to continue.");
    }

    const payload = handler({
      res,
      token,
      id: path.match(pattern)[1],
      query: Object.fromEntries(url.searchParams),
      body: await readBody(req),
    });
    send(res, status, payload);
  } catch (error) {
    if (!(error instanceof HttpError)) console.error(error);
    const { status = 500, code = "SERVER_ERROR", details } = error;
    const message =
      error instanceof HttpError ? error.message : "Unexpected server error.";
    send(res, status, { error: { code, message, details } });
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Mock API listening on http://localhost:${PORT}/api/v1`);
});
