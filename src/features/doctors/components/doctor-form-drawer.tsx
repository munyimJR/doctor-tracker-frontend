"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerFooter } from "@/components/ui/drawer";
import { Field, Input, Select } from "@/components/ui/form-controls";
import { useFormOptions } from "@/features/options/hooks";
import { applyFieldErrors } from "@/lib/form-errors";
import { useCreateDoctor } from "../hooks";
import { doctorSchema, type DoctorInput } from "../schema";

type DoctorFormDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DoctorFormDrawer({ open, onOpenChange }: DoctorFormDrawerProps) {
  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title="Add doctor"
      description="Add a doctor to your practice directory."
    >
      {/* Mounted only while open, so every opening starts with an empty form. */}
      <DoctorForm onClose={() => onOpenChange(false)} />
    </Drawer>
  );
}

function DoctorForm({ onClose }: { onClose: () => void }) {
  const { specializations, hospitals } = useFormOptions();
  const createDoctor = useCreateDoctor();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<DoctorInput>({
    resolver: zodResolver(doctorSchema),
    defaultValues: { name: "", specialization: "", hospital: "", phone: "", email: "" },
  });

  const onSubmit = handleSubmit((values) =>
    createDoctor.mutate(values, {
      onSuccess: ({ data }) => {
        toast.success(`${data.name} was added.`);
        onClose();
      },
      onError: (error) => {
        applyFieldErrors(error, setError, values);
        toast.error(error.message);
      },
    }),
  );

  return (
    <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
      <DrawerBody>
        <div className="space-y-4">
          <Field label="Full name" error={errors.name?.message}>
            {(control) => (
              <Input
                {...control}
                {...register("name")}
                placeholder="Dr. Farhana Rahman"
              />
            )}
          </Field>

          <Field label="Specialization" error={errors.specialization?.message}>
            {(control) => (
              <Select {...control} {...register("specialization")}>
                <option value="">Select a specialization</option>
                {specializations.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </Select>
            )}
          </Field>

          <Field label="Hospital" error={errors.hospital?.message}>
            {(control) => (
              <>
                <Input
                  {...control}
                  {...register("hospital")}
                  list="hospital-options"
                  placeholder="Select or enter a hospital"
                />
                <datalist id="hospital-options">
                  {hospitals.map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </>
            )}
          </Field>

          <Field label="Phone number" error={errors.phone?.message}>
            {(control) => (
              <Input
                {...control}
                {...register("phone")}
                type="tel"
                placeholder="+880 1700-000000"
              />
            )}
          </Field>

          <Field label="Email address" error={errors.email?.message}>
            {(control) => (
              <Input
                {...control}
                {...register("email")}
                type="email"
                placeholder="doctor@hospital.com"
              />
            )}
          </Field>
        </div>
      </DrawerBody>
      <DrawerFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" isLoading={createDoctor.isPending}>
          Create doctor
        </Button>
      </DrawerFooter>
    </form>
  );
}
