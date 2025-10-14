import { useMutation } from "@apollo/client";
import { useState, useCallback } from "react";
import { LOGIN, REGISTER_USER } from "@/lib/graphql/mutations";
import type { LoginInput, RegisterInput, AuthResponse } from "@/types";

interface UseAuthMutationsReturn {
  login: (input: LoginInput) => Promise<AuthResponse>;
  register: (input: RegisterInput) => Promise<AuthResponse>;
  loading: boolean;
  error: string;
  clearError: () => void;
}

export function useAuthMutations(): UseAuthMutationsReturn {
  const [error, setError] = useState("");
  const [loginMutation, { loading: loginLoading }] = useMutation(LOGIN);
  const [registerMutation, { loading: registerLoading }] =
    useMutation(REGISTER_USER);

  const clearError = useCallback(() => setError(""), []);

  const login = useCallback(
    async (input: LoginInput) => {
      try {
        setError("");
        const { data } = await loginMutation({
          variables: { input },
        });

        if (data?.login?.__typename === "AuthSuccess") {
          return { success: true, token: data.login.token };
        } else if (data?.login?.__typename === "AuthError") {
          setError(data.login.message);
          return { success: false, error: data.login.message };
        }

        setError("An unexpected error occurred");
        return { success: false, error: "An unexpected error occurred" };
      } catch (err) {
        const errorMsg = "An error occurred during login";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }
    },
    [loginMutation]
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      try {
        setError("");
        const { data } = await registerMutation({
          variables: { input },
        });

        if (data?.registerUser?.__typename === "AuthSuccess") {
          return { success: true, token: data.registerUser.token };
        } else if (data?.registerUser?.__typename === "AuthError") {
          setError(data.registerUser.message);
          return { success: false, error: data.registerUser.message };
        }

        setError("An unexpected error occurred");
        return { success: false, error: "An unexpected error occurred" };
      } catch (err) {
        const errorMsg = "An error occurred during registration";
        setError(errorMsg);
        return { success: false, error: errorMsg };
      }
    },
    [registerMutation]
  );

  return {
    login,
    register,
    loading: loginLoading || registerLoading,
    error,
    clearError,
  };
}
