import { ArrowLeft, Heart, House, SquaresFour, TextAa } from "@phosphor-icons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const NAV_ITEMS = [
  { label: "Home", to: "/", icon: House },
  { label: "Notation", to: "/notation", icon: TextAa },
  { label: "Algorithms", to: "/algorithms", icon: SquaresFour },
  { label: "Favorites", to: "/favorites", icon: Heart },
] as const;

// Docs-style two-layer sidebar: a section's local nav replaces the global
// nav; back restores the global nav without navigating. Route changes
// reset to the local layer.
export function AppShell({
  children,
  localNav,
  localNavTitle,
}: {
  children: ReactNode;
  localNav?: ReactNode;
  localNavTitle?: string;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [showGlobal, setShowGlobal] = useState(false);

  useEffect(() => {
    setShowGlobal(false);
  }, [pathname]);

  const showingLocal = Boolean(localNav) && !showGlobal;

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <span className="truncate px-2 py-1 text-base font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
            CueCubes
          </span>
        </SidebarHeader>
        <SidebarContent>
          {showingLocal ? (
            <SidebarGroup>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="All sections" onClick={() => setShowGlobal(true)}>
                    <ArrowLeft />
                    <span>All sections</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
              {localNavTitle ? <SidebarGroupLabel>{localNavTitle}</SidebarGroupLabel> : null}
              {localNav}
            </SidebarGroup>
          ) : (
            <SidebarGroup>
              <SidebarGroupLabel>Menu</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton
                          tooltip={item.label}
                          render={
                            // Cast until the /algorithms and /favorites routes exist.
                            <Link to={item.to as never} />
                          }
                          onClick={() => setShowGlobal(false)}
                        >
                          <Icon />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-14 items-center gap-2 border-b px-4 md:hidden">
          <SidebarTrigger />
          <span className="text-base font-semibold tracking-tight">CueCubes</span>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
