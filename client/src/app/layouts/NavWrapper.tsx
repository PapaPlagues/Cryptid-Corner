import type { ReactNode } from "react";
import { AppSidebar } from "@/shared/components/AppSidebar.js";
import CryptidBackground from "../../shared/components/CryptidBackground.js";
import {
  SidebarInset,
  SidebarProvider,
} from "@/shared/components/ui/sidebar.js";

type NavWrapperProps = {
  children: ReactNode;
};

const NavWrapper = ({ children }: NavWrapperProps) => {
  return (
    <>
      <CryptidBackground />
      <SidebarProvider className="h-dvh overflow-hidden flex-col bg-transparent">
        <div className="relative z-10 flex min-h-0 flex-1 flex-col md:flex-row">
          <AppSidebar />
          <SidebarInset className="min-h-0 min-w-0 flex-1 overflow-hidden bg-transparent">
            <div className="mx-auto flex h-full min-h-0 min-w-0 w-full max-w-[74rem] px-3 py-3 sm:px-5 lg:px-6">
              {children}
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </>
  );
};

export { NavWrapper };
