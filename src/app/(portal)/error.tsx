"use client";

import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/feedback";

/** Keeps the sidebar usable when one page fails to render. */
export default function PortalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <Card>
      <ErrorState message="This page could not be displayed." onRetry={reset} />
    </Card>
  );
}
