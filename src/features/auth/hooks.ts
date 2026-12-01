"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authApi } from "./api";
import { getSafeRedirect } from "./safe-redirect";

export const authKeys = {
  me: ["auth", "me"] as const,
};

export function useCurrentUser() {
  return useQuery({
    queryKey: authKeys.me,
    queryFn: ({ signal }) => authApi.me(signal),
    select: (response) => response.data,
    staleTime: 5 * 60_000,
  });
}

export function useLogin(next: string | undefined) {
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: () => router.replace(getSafeRedirect(next, window.location.origin)),
  });
}

export function useLogout() {
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      // A full navigation discards all cached patient data held in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/login");
    },
    onError: (error) => toast.error(error.message),
  });
}
