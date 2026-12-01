"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form-controls";
import { useLogin } from "../hooks";
import { loginSchema, type LoginInput } from "../schema";

type LoginFormProps = {
  next?: string;
  isSessionExpired: boolean;
};

export function LoginForm({ next, isSessionExpired }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const login = useLogin(next);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Stay in the loading state after success, until the next page appears.
  const isBusy = login.isPending || login.isSuccess;

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit((values) => login.mutate(values))}
    >
      {login.error ? (
        <p
          role="alert"
          className="rounded-lg bg-danger-soft px-4 py-3 text-sm font-medium text-danger-ink"
        >
          {login.error.message}
        </p>
      ) : (
        isSessionExpired && (
          <p
            role="status"
            className="rounded-lg bg-warning-soft px-4 py-3 text-sm font-medium text-warning-ink"
          >
            Your session has ended. Please sign in again.
          </p>
        )
      )}

      <Field label="Email address" error={errors.email?.message}>
        {(control) => (
          <Input
            {...control}
            {...register("email")}
            type="email"
            autoComplete="username"
            placeholder="you@hospital.com"
          />
        )}
      </Field>

      <Field label="Password" error={errors.password?.message}>
        {(control) => (
          <div className="relative">
            <Input
              {...control}
              {...register("password")}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="pr-11"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-0.5 right-0.5"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden />
              ) : (
                <Eye className="size-4" aria-hidden />
              )}
            </Button>
          </div>
        )}
      </Field>

      <Button type="submit" className="w-full" isLoading={isBusy}>
        Sign in
      </Button>
    </form>
  );
}
