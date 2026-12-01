"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/feedback";

/*
 * The chart library is large, so the charts are loaded apart from the page: the
 * totals and layout appear first. The downloads also start as soon as this file is
 * loaded, so the library arrives while the dashboard figures are being fetched and
 * the charts are usually ready the moment the figures are.
 */
if (typeof window !== "undefined") {
  void import("./patients-trend-chart");
  void import("./patient-status-donut");
  void import("./age-groups-chart");
  void import("./category-bar-chart");
}

// The placeholders match the finished charts' heights, so the page does not jump.
export const PatientsTrendChart = dynamic(
  () => import("./patients-trend-chart").then((module) => module.PatientsTrendChart),
  { ssr: false, loading: () => <Skeleton className="h-72" /> },
);
export const PatientStatusDonut = dynamic(
  () => import("./patient-status-donut").then((module) => module.PatientStatusDonut),
  { ssr: false, loading: () => <Skeleton className="h-96 rounded-xl" /> },
);
export const AgeGroupsChart = dynamic(
  () => import("./age-groups-chart").then((module) => module.AgeGroupsChart),
  { ssr: false, loading: () => <Skeleton className="h-64" /> },
);
export const CategoryBarChart = dynamic(
  () => import("./category-bar-chart").then((module) => module.CategoryBarChart),
  { ssr: false, loading: () => <Skeleton className="h-72" /> },
);
