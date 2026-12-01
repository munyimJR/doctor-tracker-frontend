import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "./api-client";

/** Shows the API's field errors next to the matching inputs. */
export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  values: T,
) {
  if (!(error instanceof ApiError)) return;

  for (const { field, message } of error.details) {
    if (field in values) setError(field as Path<T>, { message });
  }
}
