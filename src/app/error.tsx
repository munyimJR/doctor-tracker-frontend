"use client";

import { ErrorState } from "@/components/ui/feedback";

export default function RootError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <ErrorState message="The page could not be displayed." onRetry={reset} />
    </main>
  );
}
