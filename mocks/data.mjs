// Sample records for local development. Every person and phone number is made up.

export const SPECIALIZATIONS = {
  Cardiology: ["Hypertension", "Arrhythmia", "Coronary artery disease"],
  Neurology: ["Migraine", "Epilepsy", "Stroke recovery"],
  Endocrinology: ["Type 2 diabetes", "Thyroid disorder"],
  Orthopedics: ["Knee pain", "Back pain", "Fracture"],
  Pediatrics: ["Routine checkup", "Asthma", "Fever"],
  Dermatology: ["Dermatitis", "Acne", "Psoriasis"],
  "General Medicine": ["Routine checkup", "Fever", "Seasonal allergies"],
  Pulmonology: ["Asthma", "Bronchitis"],
};

export const HOSPITALS = [
  "Dhaka Central Hospital",
  "Green Life Medical Center",
  "Chattogram City Hospital",
  "Sylhet General Hospital",
  "Rajshahi Care Clinic",
  "Khulna Community Hospital",
];

export const STATUSES = ["under_treatment", "stable", "follow_up"];

/** Repeated entries make some fields more common than others. */
const SPECIALIZATION_MIX = [
  "Cardiology",
  "General Medicine",
  "Neurology",
  "Cardiology",
  "Pediatrics",
  "General Medicine",
  "Orthopedics",
  "Cardiology",
  "Dermatology",
  "Endocrinology",
  "General Medicine",
  "Pulmonology",
  "Pediatrics",
];

const FEMALE_NAMES = [
  "Farhana",
  "Nusrat",
  "Tahmina",
  "Sadia",
  "Maliha",
  "Rumana",
  "Ishrat",
  "Sharmin",
  "Tasnim",
  "Afroza",
];
const MALE_NAMES = [
  "Arif",
  "Tanvir",
  "Mahmud",
  "Rakib",
  "Shafiq",
  "Imran",
  "Nayeem",
  "Sabbir",
  "Fahim",
  "Rezaul",
];
const LAST_NAMES = [
  "Rahman",
  "Hossain",
  "Ahmed",
  "Chowdhury",
  "Karim",
  "Islam",
  "Sarker",
  "Khan",
  "Haque",
  "Siddique",
  "Talukder",
  "Mia",
];

const DAY_MS = 24 * 60 * 60 * 1000;

/** Small seeded generator, so the sample data is the same on every start. */
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

export function createDatabase({ doctorCount = 48, patientCount = 1248 } = {}) {
  const random = createRandom(2026);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const phone = () => `+880 1700-${String(Math.floor(random() * 1e6)).padStart(6, "0")}`;
  const code = (prefix, number) => `${prefix}-${String(number).padStart(4, "0")}`;
  // A bias above 1 places more of the records in recent weeks.
  const oldestFirst = (count, maxDays, bias) =>
    Array.from({ length: count }, () =>
      new Date(Date.now() - random() ** bias * maxDays * DAY_MS).toISOString(),
    ).sort();

  const doctors = oldestFirst(doctorCount, 540, 1).map((createdAt, index) => {
    const first = pick(random() < 0.5 ? FEMALE_NAMES : MALE_NAMES);
    const last = pick(LAST_NAMES);
    return {
      id: `doc_${index + 1}`,
      code: code("DR", index + 1),
      name: `Dr. ${first} ${last}`,
      specialization: SPECIALIZATION_MIX[index % SPECIALIZATION_MIX.length],
      hospital: pick(HOSPITALS),
      phone: phone(),
      email: `${first}.${last}${index + 1}@example.com`.toLowerCase(),
      createdAt,
    };
  });

  const patients = oldestFirst(patientCount, 240, 1.4).map((createdAt, index) => {
    const gender = random() < 0.5 ? "female" : "male";
    // A patient can only belong to a doctor who had already joined.
    const available = doctors.filter((doctor) => doctor.createdAt <= createdAt);
    const doctor = pick(available.length > 0 ? available : doctors.slice(0, 1));
    return {
      id: `pat_${index + 1}`,
      code: code("PT", index + 1),
      name: `${pick(gender === "female" ? FEMALE_NAMES : MALE_NAMES)} ${pick(LAST_NAMES)}`,
      age: 2 + Math.floor(random() * 78),
      gender,
      phone: phone(),
      condition: pick(SPECIALIZATIONS[doctor.specialization]),
      status: pick(STATUSES),
      doctorId: doctor.id,
      createdAt,
    };
  });

  return { doctors, patients };
}
