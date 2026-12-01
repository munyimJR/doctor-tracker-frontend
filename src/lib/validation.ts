import { z } from "zod";

/** Field rules shared by the forms. The API validates the same rules again. */
export const requiredText = (label: string) =>
  z.string().trim().min(2, `Enter ${label}.`).max(100, "Use 100 characters or fewer.");

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9\s-]{7,20}$/, "Enter a valid phone number.");
