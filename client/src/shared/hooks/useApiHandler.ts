import { useCallback, useContext, useState } from "react";
import { ToastContext } from "../providers/ToastContext.js";
import { useTokenErrorHandler } from "./useTokenErrorHandler.js";

const useApiHandler = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toastTemp } = useContext(ToastContext);
  const { handleTokenErrors } = useTokenErrorHandler();

  const handleApiCall = useCallback(
    async <TArgs extends unknown[], TResult>(
      errorMessage: string,
      requestFunction: (...args: TArgs) => Promise<TResult>,
      ...args: TArgs
    ): Promise<TResult | undefined> => {
      try {
        setIsLoading(true);
        const data = await requestFunction(...args);
        return data;
      } catch (error) {
        if (
          typeof error === "object" &&
          error !== null &&
          "name" in error &&
          error.name === "AbortError"
        ) {
          return;
        }

        const isTokenError = handleTokenErrors(error);
        if (!isTokenError) void toastTemp(errorMessage, true);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [handleTokenErrors, toastTemp],
  );

  return { handleApiCall, isLoading };
};

export { useApiHandler };
