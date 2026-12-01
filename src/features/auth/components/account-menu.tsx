"use client";

import { LogOut } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { useCurrentUser, useLogout } from "../hooks";

export function AccountMenu() {
  const { data: user } = useCurrentUser();
  const logout = useLogout();

  return (
    <div className="flex items-center gap-3">
      {user ? (
        <>
          <Avatar name={user.name} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-ink-soft capitalize">{user.role}</p>
          </div>
        </>
      ) : (
        <Skeleton className="h-9 flex-1" />
      )}
      <Button
        variant="ghost"
        size="icon"
        aria-label="Sign out"
        title="Sign out"
        isLoading={logout.isPending}
        onClick={() => logout.mutate()}
      >
        {!logout.isPending && <LogOut className="size-4" aria-hidden />}
      </Button>
    </div>
  );
}
