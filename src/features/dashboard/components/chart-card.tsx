import type { ReactNode } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";

type ChartCardProps = {
  title: string;
  description: ReactNode;
  /** True when there is nothing to draw, so a short message is shown instead. */
  isEmpty: boolean;
  className?: string;
  children: ReactNode;
};

/** The card around each dashboard chart or list: heading, content and empty state. */
export function ChartCard({
  title,
  description,
  isEmpty,
  className,
  children,
}: ChartCardProps) {
  return (
    <Card className={className}>
      <CardHeader title={title} description={description} />
      <div className="p-5">
        {isEmpty ? (
          <EmptyState
            title="Nothing to show"
            description="No records match this period."
          />
        ) : (
          children
        )}
      </div>
    </Card>
  );
}
