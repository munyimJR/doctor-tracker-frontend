import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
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

type SaveOutcome<T extends FieldValues> = {
  successMessage: string;
  onClose: () => void;
  setError: UseFormSetError<T>;
  values: T;
};

/**
 * What happens when saving a form ends: on success a message appears and the form
 * closes; on failure the API's field errors appear by their inputs, with a message.
 */
export function saveCallbacks<T extends FieldValues>({
  successMessage,
  onClose,
  setError,
  values,
}: SaveOutcome<T>) {
  return {
    onSuccess: () => {
      toast.success(successMessage);
      onClose();
    },
    onError: (error: Error) => {
      applyFieldErrors(error, setError, values);
      toast.error(error.message);
    },
  };
}
