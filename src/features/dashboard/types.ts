import type { Patient, PatientStatus } from "@/features/patients/types";

export const INTERVALS = ["day", "week", "month"] as const;
export type Interval = (typeof INTERVALS)[number];

export type DashboardParams = {
  from: string;
  to: string;
  interval: Interval;
};

export type NamedCount = { name: string; count: number };
export type PeriodCount = { period: string; count: number };
export type AgeGroup = { name: string; range: string; count: number };

export type TopDoctor = {
  id: string;
  name: string;
  specialization: string;
  patientCount: number;
};

export type DashboardStats = {
  totals: {
    doctors: number;
    patients: number;
    averagePatientsPerDoctor: number;
    newDoctors: number;
    newPatients: number;
  };
  patientsOverTime: PeriodCount[];
  statuses: { status: PatientStatus; count: number }[];
  conditions: NamedCount[];
  topDoctors: TopDoctor[];
  ageGroups: AgeGroup[];
  patientsBySpecialization: NamedCount[];
  recentPatients: Patient[];
};
