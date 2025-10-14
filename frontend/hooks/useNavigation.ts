import { useRouter } from "next/navigation";
import { useCallback } from "react";

interface UseNavigationReturn {
  navigateToHome: () => void;
  navigateToLogin: () => void;
  navigateToRegister: () => void;
  navigateToShow: (id: string) => void;
  goBack: () => void;
}

export function useNavigation(): UseNavigationReturn {
  const router = useRouter();

  const navigateToHome = useCallback(() => {
    router.push("/");
  }, [router]);

  const navigateToLogin = useCallback(() => {
    router.push("/login");
  }, [router]);

  const navigateToRegister = useCallback(() => {
    router.push("/register");
  }, [router]);

  const navigateToShow = useCallback(
    (id: string) => {
      router.push(`/show/${id}`);
    },
    [router]
  );

  const goBack = useCallback(() => {
    router.back();
  }, [router]);

  return {
    navigateToHome,
    navigateToLogin,
    navigateToRegister,
    navigateToShow,
    goBack,
  };
}
