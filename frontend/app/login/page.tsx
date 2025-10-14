"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import Link from "next/link";
import {
  AuthFormContainer,
  Input,
  Button,
  ErrorAlert,
  BackButton,
} from "@/components/ui";
import { useAuthMutations, useNavigation } from "@/hooks";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { navigateToHome } = useNavigation();
  const { login, loading, error } = useAuthMutations();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    const result = await login(data);
    if (result.success && result.token) {
      localStorage.setItem("token", result.token);
      navigateToHome();
    }
  };

  return (
    <>
      <BackButton href="/" variant="fixed" />

      <AuthFormContainer
        title="Welcome Back"
        subtitle="Sign in to continue to Time-Fit TV"
      >
        <ErrorAlert message={error} />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input
            {...register("email")}
            type="email"
            label="Email Address"
            placeholder="you@example.com"
            error={errors.email?.message}
          />

          <Input
            {...register("password")}
            type="password"
            label="Password"
            placeholder="••••••••"
            error={errors.password?.message}
          />

          <Button
            type="submit"
            isLoading={loading}
            className="w-full"
            size="lg"
          >
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="text-dark hover:text-dark-light font-semibold"
          >
            Sign up
          </Link>
        </p>
      </AuthFormContainer>
    </>
  );
}
