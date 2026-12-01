"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useController, useForm, type Control } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerFooter } from "@/components/ui/drawer";
import { Field, Input, Select } from "@/components/ui/form-controls";
import { useDoctorOptions } from "@/features/doctors/hooks";
import { useFormOptions } from "@/features/options/hooks";
import { applyFieldErrors } from "@/lib/form-errors";
import { useCreatePatient, useUpdatePatient } from "../hooks";
import { GENDER_LABELS, STATUS_LABELS } from "../labels";
import { patientSchema, type PatientInput } from "../schema";
import { GENDERS, PATIENT_STATUSES, type Patient } from "../types";

export type DoctorReference = { id: string; name: string };

type PatientFormProps = {
  /** Present when editing; absent when adding a new patient. */
  patient?: Patient;
  /** Fixes the doctor when a patient is added from a doctor's profile. */
  doctor?: DoctorReference;
  onClose: () => void;
};

type PatientFormDrawerProps = Omit<PatientFormProps, "onClose"> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PatientFormDrawer({
  open,
  onOpenChange,
  patient,
  doctor,
}: PatientFormDrawerProps) {
  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title={patient ? "Edit patient" : "Add patient"}
      description={
        patient
          ? `Update ${patient.name}'s information.`
          : doctor
            ? `Register a patient under ${doctor.name}.`
            : "Register a patient and assign a doctor."
      }
    >
      <PatientForm
        patient={patient}
        doctor={doctor}
        onClose={() => onOpenChange(false)}
      />
    </Drawer>
  );
}

function getDefaultValues({ patient, doctor }: Omit<PatientFormProps, "onClose">) {
  if (!patient) {
    return { name: "", phone: "", condition: "", doctorId: doctor?.id ?? "" };
  }
  const { name, age, gender, phone, condition, status } = patient;
  return { name, age, gender, phone, condition, status, doctorId: patient.doctor.id };
}

function PatientForm({ patient, doctor, onClose }: PatientFormProps) {
  const { conditions } = useFormOptions();
  const createPatient = useCreatePatient();
  const updatePatient = useUpdatePatient();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<PatientInput>({
    resolver: zodResolver(patientSchema),
    defaultValues: getDefaultValues({ patient, doctor }),
  });

  const isNewForDoctor = !patient && Boolean(doctor);

  const onSubmit = handleSubmit((values) => {
    const callbacks = {
      onSuccess: () => {
        toast.success(patient ? "Changes saved." : `${values.name} was added.`);
        onClose();
      },
      onError: (error: Error) => {
        applyFieldErrors(error, setError, values);
        toast.error(error.message);
      },
    };
    if (patient) updatePatient.mutate({ ...values, id: patient.id }, callbacks);
    else createPatient.mutate(values, callbacks);
  });

  return (
    <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
      <DrawerBody>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full name" error={errors.name?.message} className="col-span-2">
            {(field) => (
              <Input {...field} {...register("name")} placeholder="Patient's full name" />
            )}
          </Field>

          <Field label="Age" error={errors.age?.message}>
            {(field) => (
              <Input
                {...field}
                {...register("age", { valueAsNumber: true })}
                type="number"
                inputMode="numeric"
                min={0}
                max={130}
                placeholder="Years"
              />
            )}
          </Field>

          <Field label="Gender" error={errors.gender?.message}>
            {(field) => (
              <Select {...field} {...register("gender")}>
                <option value="">Select</option>
                {GENDERS.map((gender) => (
                  <option key={gender} value={gender}>
                    {GENDER_LABELS[gender]}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field
            label="Phone number"
            error={errors.phone?.message}
            className="col-span-2"
          >
            {(field) => (
              <Input
                {...field}
                {...register("phone")}
                type="tel"
                placeholder="+880 1700-000000"
              />
            )}
          </Field>

          <Field
            label="Condition"
            error={errors.condition?.message}
            className="col-span-2"
          >
            {(field) => (
              <>
                <Input
                  {...field}
                  {...register("condition")}
                  list="condition-options"
                  placeholder="Select or enter a condition"
                />
                <datalist id="condition-options">
                  {conditions.map((condition) => (
                    <option key={condition} value={condition} />
                  ))}
                </datalist>
              </>
            )}
          </Field>

          {isNewForDoctor ? (
            <Field label="Assigned doctor" className="col-span-2">
              {(field) => <Input {...field} value={doctor?.name} readOnly disabled />}
            </Field>
          ) : (
            <DoctorSelect control={control} current={patient?.doctor} />
          )}

          <Field
            label="Treatment status"
            error={errors.status?.message}
            className="col-span-2"
          >
            {(field) => (
              <Select {...field} {...register("status")}>
                <option value="">Select a status</option>
                {PATIENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
      </DrawerBody>
      <DrawerFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={createPatient.isPending || updatePatient.isPending}
        >
          {patient ? "Save changes" : "Create patient"}
        </Button>
      </DrawerFooter>
    </form>
  );
}

/** Controlled, so the chosen doctor stays selected while the options load. */
function DoctorSelect({
  control,
  current,
}: {
  control: Control<PatientInput>;
  current?: DoctorReference;
}) {
  const { data: doctors = [] } = useDoctorOptions();
  const { field, fieldState } = useController({ control, name: "doctorId" });
  const isCurrentListed = doctors.some((doctor) => doctor.id === current?.id);

  return (
    <Field
      label="Assigned doctor"
      error={fieldState.error?.message}
      className="col-span-2"
    >
      {(props) => (
        <Select {...props} {...field}>
          <option value="">Select a doctor</option>
          {current && !isCurrentListed && (
            <option value={current.id}>{current.name}</option>
          )}
          {doctors.map((doctor) => (
            <option key={doctor.id} value={doctor.id}>
              {doctor.name} · {doctor.specialization}
            </option>
          ))}
        </Select>
      )}
    </Field>
  );
}
