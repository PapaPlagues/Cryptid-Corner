import { useCallback, useContext } from "react";
import { ApiError } from "@/shared/errors/ApiError.js";
import { ToastContext } from "../providers/ToastContext.js";
import { useAuthStore } from "@/features/auth/stores/auth.store.js";

const useTokenErrorHandler = () => {
  const logout = useAuthStore((state) => state.logout);
  const { toastTemp } = useContext(ToastContext);

  // handle token not found and token authentication errors
  const handleTokenErrors = useCallback(
    (error: unknown) => {
      const isAuthenticationError =
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        error.name === "Authentication Error";

      if (
        (error instanceof ApiError && error.status === 401) ||
        isAuthenticationError
      ) {
        toastTemp("Session expired. Please log in again", true);
        logout();
        return true;
      }

      return false;
    },
    [toastTemp, logout],
  );

  return { handleTokenErrors };
};

export { useTokenErrorHandler };
