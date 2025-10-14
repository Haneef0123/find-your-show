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

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { navigateToHome } = useNavigation();
  const { register: registerMutation, loading, error } = useAuthMutations();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    const result = await registerMutation(data);
    if (result.success && result.token) {
      localStorage.setItem("token", result.token);
      navigateToHome();
    }
  };

  return (
    <>
      <BackButton href="/" variant="fixed" />

      <AuthFormContainer
        title="Create Account"
        subtitle="Join Time-Fit TV today"
      >
        <ErrorAlert message={error} />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Input
            {...register("username")}
            type="text"
            label="Username"
            placeholder="johndoe"
            error={errors.username?.message}
          />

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
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-dark hover:text-dark-light font-semibold"
          >
            Sign in
          </Link>
        </p>
      </AuthFormContainer>
    </>
  );
}
