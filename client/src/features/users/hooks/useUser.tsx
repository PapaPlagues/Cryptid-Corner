import { useCallback, useContext, useEffect } from "react";
import { useUserStore } from "@/features/users/stores/users.store.js";
import { ToastContext } from "@/shared/providers/ToastContext.js";

const useUser = (userId: string) => {
  const user = useUserStore((state) => state.selectedUser);
  const isLoading = useUserStore((state) => state.isLoadingUser);
  const getUser = useUserStore((state) => state.getUser);
  const { toastTemp } = useContext(ToastContext);

  const fetchUserWithToast = useCallback(
    async (signal?: AbortSignal) => {
      try {
        await getUser(userId, signal);
      } catch (error) {
        if (signal?.aborted) return;
        void toastTemp(
          error instanceof Error ? error.message : "Unable to load profile.",
          true,
        );
      }
    },
    [getUser, toastTemp, userId],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchUserWithToast(controller.signal);

    return () => controller.abort();
  }, [fetchUserWithToast]);

  return {
    user,
    isLoading,
    refetch: () => fetchUserWithToast(),
  };
};

export { useUser };
