import { Outlet } from "react-router";
import { NavWrapper } from "@/app/layouts/NavWrapper.js";
import { SocketInitializer } from "@/features/chat/components/SocketInitializer.js";

const MainLayout = () => {
  return (
    <NavWrapper>
      <SocketInitializer />
      <Outlet />
    </NavWrapper>
  );
};

export { MainLayout };
