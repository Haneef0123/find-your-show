import { useEffect, useState, useCallback } from "react";
import { useQuery } from "@apollo/client";
import { useRouter } from "next/navigation";
import { GET_ME } from "@/lib/graphql/queries";
import type { User } from "@/types";

interface UseAuthReturn {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
  logout: () => void;
  setToken: (token: string) => void;
}

export function useAuth(): UseAuthReturn {
  const router = useRouter();
  const [hasToken, setHasToken] = useState(false);

  // Check token on mount
  useEffect(() => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    setHasToken(!!token);
  }, []);

  // Fetch user data if token exists
  const {
    data: userData,
    error: userError,
    loading,
  } = useQuery(GET_ME, {
    skip: !hasToken,
  });

  // Handle authentication errors - remove invalid token
  useEffect(() => {
    if (userError && hasToken) {
      localStorage.removeItem("token");
      setHasToken(false);
      router.refresh();
    }
  }, [userError, hasToken, router]);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setHasToken(false);
    router.push("/login");
    router.refresh();
  }, [router]);

  const setToken = useCallback((token: string) => {
    localStorage.setItem("token", token);
    setHasToken(true);
  }, []);

  return {
    isAuthenticated: hasToken && !!userData?.me,
    user: userData?.me || null,
    loading,
    logout,
    setToken,
  };
}
