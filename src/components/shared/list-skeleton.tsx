import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/feedback";

/** Placeholder for a list page while its first render is prepared. */
export function ListSkeleton() {
  return (
    <div role="status" className="space-y-6">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-14 max-w-sm" />
      <Card className="space-y-3 p-5">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-12" />
        ))}
      </Card>
    </div>
  );
}
