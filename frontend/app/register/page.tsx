"use client";

import { useState } from "react";
import { useMutation } from "@apollo/client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { REGISTER_USER } from "@/lib/graphql/mutations";
import Link from "next/link";

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [registerUser, { loading }] = useMutation(REGISTER_USER);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setError("");
      const { data: result } = await registerUser({
        variables: {
          input: data,
        },
      });

      if (result?.registerUser?.__typename === "AuthSuccess") {
        localStorage.setItem("token", result.registerUser.token);
        router.push("/");
      } else if (result?.registerUser?.__typename === "AuthError") {
        setError(result.registerUser.message);
      }
    } catch (err) {
      setError("An error occurred during registration");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-coral/20 via-cream to-primary/20 px-4 py-12 relative overflow-hidden">
      {/* Decorative background circles */}
      <div className="absolute top-10 right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-10 left-20 w-64 h-64 bg-coral/10 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-white rounded-3xl shadow-large p-8 md:p-10 relative overflow-hidden">
          {/* Decorative elements inside card */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-coral/20 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-28 h-28 bg-lightblue/20 rounded-full translate-y-1/2 -translate-x-1/2"></div>

          <div className="text-center mb-8 relative z-10">
            <h1 className="text-3xl md:text-4xl font-bold text-navy mb-3">
              Create Account
            </h1>
            <p className="text-gray-600 text-lg">Join Time-Fit TV today</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 text-red-700 rounded-2xl text-sm font-medium relative z-10">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6 relative z-10"
          >
            <div>
              <label
                htmlFor="username"
                className="block text-base font-bold text-navy mb-3"
              >
                Username
              </label>
              <input
                {...register("username")}
                type="text"
                id="username"
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:border-primary focus:outline-none transition-all bg-gray-50 focus:bg-white text-base"
                placeholder="johndoe"
              />
              {errors.username && (
                <p className="mt-2 text-sm text-red-600 font-medium">
                  {errors.username.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-base font-bold text-navy mb-3"
              >
                Email Address
              </label>
              <input
                {...register("email")}
                type="email"
                id="email"
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:border-primary focus:outline-none transition-all bg-gray-50 focus:bg-white text-base"
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-2 text-sm text-red-600 font-medium">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-base font-bold text-navy mb-3"
              >
                Password
              </label>
              <input
                {...register("password")}
                type="password"
                id="password"
                className="w-full px-5 py-4 rounded-2xl border-2 border-gray-200 focus:border-primary focus:outline-none transition-all bg-gray-50 focus:bg-white text-base"
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="mt-2 text-sm text-red-600 font-medium">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-coral to-coral-dark hover:from-coral-dark hover:to-primary text-white font-bold py-4 px-6 rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-medium hover:shadow-large text-base"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-600 relative z-10">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-primary hover:text-primary-dark font-bold text-base"
            >
              Sign in
            </Link>
          </p>
        </div>

        {/* Back to home link */}
        <div className="text-center mt-6">
          <Link
            href="/"
            className="text-navy hover:text-primary font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
