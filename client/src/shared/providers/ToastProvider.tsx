import {
  useCallback,
  useState,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { ToastContext, type Toast } from "./ToastContext.js";

const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToastToList = useCallback(
    (message: string, isError: boolean, isTemp = false) => {
      const toastObject = {
        id: `${uuidv4()}${Date.now()}`,
        message,
        isError,
        isTemp,
      };
      setToasts((prev) => [...prev, toastObject]);
      return toastObject;
    },
    [],
  );

  const deleteToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, isError = true) => {
      return addToastToList(message, isError);
    },
    [addToastToList],
  );

  const toastTemp = useCallback(
    async (message: string, isError = false, ms = 4000) => {
      const toastObject = addToastToList(message, isError, true);

      await new Promise<void>((resolve) => window.setTimeout(resolve, ms));
      deleteToast(toastObject.id);
    },
    [addToastToList, deleteToast],
  );

  return (
    <ToastContext.Provider value={{ toasts, toast, toastTemp, deleteToast }}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.isError ? "alert" : "status"}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-lg border bg-card px-4 py-3 text-sm text-foreground shadow-lg ${
              toast.isError ? "border-destructive/70" : "border-border"
            }`}
          >
            <p className="flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => deleteToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export { ToastProvider };
