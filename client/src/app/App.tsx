import { createBrowserRouter, RouterProvider } from "react-router";
import { routes } from "@/app/routes/routes.js";
import { AuthInitializer } from "@/features/auth/components/AuthInitializer";
import { ToastProvider } from "@/shared/providers/ToastProvider.js";

const router = createBrowserRouter(routes);

const App = () => (
  <ToastProvider>
    <AuthInitializer />
    <RouterProvider router={router} />
  </ToastProvider>
);

export default App;
