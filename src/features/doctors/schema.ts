import { z } from "zod";
import { phoneSchema, requiredText } from "@/lib/validation";

export const doctorSchema = z.object({
  name: requiredText("the doctor's name"),
  specialization: requiredText("a specialization"),
  hospital: requiredText("a hospital"),
  phone: phoneSchema,
  email: z.email("Enter a valid email address."),
});

export type DoctorInput = z.infer<typeof doctorSchema>;
