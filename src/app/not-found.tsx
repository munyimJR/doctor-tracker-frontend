import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <p className="text-sm font-bold text-primary-500">404</p>
      <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-ink-soft">
        The address may be wrong, or the page may have moved.
      </p>
      <Link href="/dashboard" className={`${buttonClasses()} mt-6`}>
        Go to dashboard
      </Link>
    </main>
  );
}
