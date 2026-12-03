import { createContext } from "react";

export type Toast = {
  id: string;
  message: string;
  isError: boolean;
  isTemp: boolean;
};

type ToastContextValue = {
  toasts: Toast[];
  toast: (message: string, isError?: boolean) => void;
  toastTemp: (
    message: string,
    isError?: boolean,
    ms?: number,
  ) => Promise<void>;
  deleteToast: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue>({
  toasts: [],
  toast: () => {},
  toastTemp: async () => {},
  deleteToast: () => {},
});

export { ToastContext };
