import { AppShell } from "@/components/layout/app-shell";
import { AccountMenu } from "@/features/auth/components/account-menu";

export default function PortalLayout({ children }: LayoutProps<"/">) {
  return <AppShell account={<AccountMenu />}>{children}</AppShell>;
}
