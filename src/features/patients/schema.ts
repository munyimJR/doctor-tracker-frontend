import { z } from "zod";
import { phoneSchema, requiredText } from "@/lib/validation";
import { GENDERS, PATIENT_STATUSES } from "./types";

export const patientSchema = z.object({
  name: requiredText("the patient's name"),
  age: z
    .number({ error: "Enter the age." })
    .int("Use whole years.")
    .min(0, "Age cannot be negative.")
    .max(130, "Enter an age of 130 or less."),
  gender: z.enum(GENDERS, { error: "Select a gender." }),
  phone: phoneSchema,
  condition: requiredText("a condition"),
  status: z.enum(PATIENT_STATUSES, { error: "Select a status." }),
  doctorId: z.string().min(1, "Select a doctor."),
});

export type PatientInput = z.infer<typeof patientSchema>;
