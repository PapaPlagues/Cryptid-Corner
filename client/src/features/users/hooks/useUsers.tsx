import { useCallback, useContext, useEffect } from "react";
import { useUserStore } from "@/features/users/stores/users.store.js";
import { ToastContext } from "@/shared/providers/ToastContext.js";

const useUsers = () => {
  const users = useUserStore((state) => state.users);
  const isLoading = useUserStore((state) => state.isLoadingUsers);
  const getUsers = useUserStore((state) => state.getUsers);
  const { toastTemp } = useContext(ToastContext);

  const loadUsers = useCallback(
    async (signal?: AbortSignal) => {
      try {
        await getUsers(signal);
      } catch (error) {
        if (signal?.aborted) return;
        void toastTemp(
          error instanceof Error ? error.message : "Unable to load users.",
          true,
        );
      }
    },
    [getUsers, toastTemp],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadUsers(controller.signal);

    return () => controller.abort();
  }, [loadUsers]);

  return { users, isLoading, refetch: () => loadUsers() };
};

export { useUsers };
