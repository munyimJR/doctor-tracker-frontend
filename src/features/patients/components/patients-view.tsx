"use client";

import { Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { PatientDirectory } from "./patient-directory";

export function PatientsView() {
  return (
    <PatientDirectory
      renderHeader={(openCreateForm) => (
        <PageHeader
          title="Patients"
          description="Keep patient information organized and connected to the right doctor."
          action={
            <Button onClick={openCreateForm}>
              <Plus className="size-4" aria-hidden />
              Add patient
            </Button>
          }
        />
      )}
    />
  );
}
