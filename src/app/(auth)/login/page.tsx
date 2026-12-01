import { ChartColumn, ShieldCheck, Users } from "lucide-react";
import type { Metadata } from "next";
import { Brand } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Sign in" };

const HIGHLIGHTS = [
  { icon: Users, text: "Doctors and their patients in one directory" },
  { icon: ChartColumn, text: "Clear trends for registrations and caseloads" },
  { icon: ShieldCheck, text: "Access limited to authorized administrators" },
];

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, expired } = await searchParams;

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="hidden flex-col justify-center bg-primary-800 px-12 text-white lg:flex xl:px-20">
        <p className="text-sm font-bold tracking-wider text-primary-200 uppercase">
          Practice management, simplified
        </p>
        <p className="mt-4 font-display text-4xl leading-tight font-extrabold xl:text-5xl">
          Your practice,
          <br />
          in perspective.
        </p>
        <ul className="mt-10 space-y-4">
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-primary-100">
              <span className="rounded-lg bg-white/10 p-2.5">
                <Icon className="size-5" aria-hidden />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>

      <main className="relative flex items-center justify-center bg-surface px-6 py-12">
        <ThemeToggle className="absolute top-5 right-5" />
        <div className="w-full max-w-sm">
          <Brand />
          <h1 className="mt-10 text-3xl font-extrabold tracking-tight">Welcome back</h1>
          <p className="mt-2 mb-8 text-sm text-ink-soft">
            Sign in to your Doctor Tracker workspace.
          </p>
          <LoginForm
            next={typeof next === "string" ? next : undefined}
            isSessionExpired={expired !== undefined}
          />
        </div>
      </main>
    </div>
  );
}
