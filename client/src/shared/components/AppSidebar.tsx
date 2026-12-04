import { useContext } from "react";
import {
  Home,
  MessageCircle,
  User,
  UserGroup,
  SquarePen,
  LogOut,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuthStore } from "@/features/auth/stores/auth.store.js";
import { ToastContext } from "@/shared/providers/ToastContext.js";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarHeader,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/shared/components/ui/sidebar.js";

const AppSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const { toastTemp } = useContext(ToastContext);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      void toastTemp(
        error instanceof Error ? error.message : "Unable to log out.",
        true,
      );
    }
  };

  const navItems = [
    { title: "Home", icon: Home, url: "/" },
    { title: "Messages", icon: MessageCircle, url: "/chat" },
    { title: "Profile", icon: User, url: `/users/${user?.id}` },
    { title: "Community", icon: UserGroup, url: "/users" },
    { title: "Settings", icon: SquarePen, url: "/settings" },
  ];

  return (
    <Sidebar
      collapsible="none"
      className="fixed inset-x-0 bottom-0 z-30 h-16 w-full flex-row border-t border-r-0 border-border/80 bg-card px-2 md:static md:z-auto md:h-full md:w-20 md:flex-col md:border-r md:border-t-0 md:px-0"
    >
      <SidebarHeader className="hidden items-center px-2 pt-5 md:flex">
        <div className="flex size-11 items-center justify-center rounded-full border-2 border-primary/40 bg-background shadow-[0_0_18px_rgb(198_40_53_/_0.22)]">
          <span className="text-sm font-black text-primary">CC</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="flex min-w-0 flex-[5] flex-row items-center px-1 md:flex-1 md:block md:px-2 md:pt-3">
        <SidebarGroup className="w-auto min-w-0 flex-1 p-0 md:w-full md:p-2">
          <SidebarGroupLabel className="sr-only">Explore</SidebarGroupLabel>

          <SidebarGroupContent className="w-full">
            <SidebarMenu className="flex w-full flex-row justify-around gap-1 md:flex-col md:gap-2">
              {navItems.map((item) => (
                <SidebarMenuItem
                  key={item.title}
                  className="w-auto flex-1 md:w-full md:flex-none"
                >
                  <SidebarMenuButton
                    tooltip={item.title}
                    size="lg"
                    isActive={
                      item.url === "/chat"
                        ? location.pathname.startsWith("/chat")
                        : location.pathname === item.url
                    }
                    className="h-12 w-full justify-center rounded-lg px-0 text-text-secondary data-[active=true]:bg-primary data-[active=true]:text-primary-foreground data-[active=true]:shadow-[0_0_18px_rgb(198_40_53_/_0.45)]"
                    render={<Link to={item.url} />}
                  >
                    <item.icon className="size-5" />
                    <span className="sr-only">{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="flex-1 flex-row items-center px-1 py-0 md:flex-none md:flex-col md:px-2 md:pb-4">
        {user && (
          <SidebarMenu className="flex-row justify-around gap-1 md:flex-col md:gap-2">
            <SidebarMenuItem className="w-auto flex-1 md:w-full md:flex-none">
              <SidebarMenuButton
                tooltip="Logout"
                size="lg"
                className="h-12 w-full justify-center rounded-lg px-0 text-text-secondary"
                onClick={handleLogout}
              >
                <LogOut className="size-5" />
                <span className="sr-only">Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      </SidebarFooter>
    </Sidebar>
  );
};

export { AppSidebar };
