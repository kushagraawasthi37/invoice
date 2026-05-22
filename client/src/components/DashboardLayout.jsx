import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/useMobile";
import {
  LayoutDashboard,
  LogOut,
  PanelLeft,
  Users,
  LayoutTemplate,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from "./DashboardLayoutSkeleton.jsx";
import { Button } from "./ui/button.jsx";
const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
  { icon: LayoutTemplate, label: "Templates", path: "/templates" },
  { icon: Users, label: "Settings", path: "/settings" },
];
const SIDEBAR_WIDTH_KEY = "sidebar-width";
const DEFAULT_WIDTH = 280;
const MIN_WIDTH = 200;
const MAX_WIDTH = 480;
function SidebarLogo() {
  const { data: settings } = trpc.settings.get.useQuery();
  if (settings?.logoUrl) {
    return /* @__PURE__ */ React.createElement(
      "div",
      { className: "flex items-center gap-2 min-w-0" },
      /* @__PURE__ */ React.createElement("img", {
        src: settings.logoUrl,
        alt: settings.bizName || "Logo",
        className: "h-8 w-auto max-w-[140px] object-contain",
      })
    );
  }
  return /* @__PURE__ */ React.createElement(
    "div",
    { className: "flex items-center gap-2 min-w-0" },
    /* @__PURE__ */ React.createElement(
      "span",
      { className: "font-semibold tracking-tight truncate" },
      settings?.bizName || "Invoice SaaS"
    )
  );
}
function DashboardLayout({ children }) {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : DEFAULT_WIDTH;
  });
  const { loading, user } = useAuth();
  const [, navigate] = useLocation();
  useEffect(() => {
    localStorage.setItem(SIDEBAR_WIDTH_KEY, sidebarWidth.toString());
  }, [sidebarWidth]);
  if (loading) {
    return /* @__PURE__ */ React.createElement(DashboardLayoutSkeleton, null);
  }
  if (!user) {
    return /* @__PURE__ */ React.createElement(
      "div",
      { className: "flex items-center justify-center min-h-screen" },
      /* @__PURE__ */ React.createElement(
        "div",
        { className: "flex flex-col items-center gap-8 p-8 max-w-md w-full" },
        /* @__PURE__ */ React.createElement(
          "div",
          { className: "flex flex-col items-center gap-6" },
          /* @__PURE__ */ React.createElement(
            "h1",
            { className: "text-2xl font-semibold tracking-tight text-center" },
            "Sign in to continue"
          ),
          /* @__PURE__ */ React.createElement(
            "p",
            { className: "text-sm text-muted-foreground text-center max-w-sm" },
            "Access to this dashboard requires authentication. Continue to launch the login flow."
          )
        ),
        /* @__PURE__ */ React.createElement(
          Button,
          {
            onClick: () => navigate("/"),
            size: "lg",
            className: "w-full shadow-lg hover:shadow-xl transition-all",
          },
          "Sign in"
        )
      )
    );
  }
  return /* @__PURE__ */ React.createElement(
    SidebarProvider,
    {
      style: {
        "--sidebar-width": `${sidebarWidth}px`,
      },
    },
    /* @__PURE__ */ React.createElement(
      DashboardLayoutContent,
      { setSidebarWidth },
      children
    )
  );
}
function DashboardLayoutContent({ children, setSidebarWidth }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef(null);
  const activeMenuItem = menuItems.find(item => item.path === location);
  const isMobile = useIsMobile();
  useEffect(() => {
    if (isCollapsed) {
      setIsResizing(false);
    }
  }, [isCollapsed]);
  useEffect(() => {
    const handleMouseMove = e => {
      if (!isResizing) return;
      const sidebarLeft = sidebarRef.current?.getBoundingClientRect().left ?? 0;
      const newWidth = e.clientX - sidebarLeft;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) {
        setSidebarWidth(newWidth);
      }
    };
    const handleMouseUp = () => {
      setIsResizing(false);
    };
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setSidebarWidth]);
  return /* @__PURE__ */ React.createElement(
    React.Fragment,
    null,
    /* @__PURE__ */ React.createElement(
      "div",
      { className: "relative", ref: sidebarRef },
      /* @__PURE__ */ React.createElement(
        Sidebar,
        {
          collapsible: "icon",
          className: "border-r-0",
          disableTransition: isResizing,
        },
        /* @__PURE__ */ React.createElement(
          SidebarHeader,
          { className: "h-16 justify-center" },
          /* @__PURE__ */ React.createElement(
            "div",
            { className: "flex items-center gap-3 px-2 transition-all w-full" },
            /* @__PURE__ */ React.createElement(
              "button",
              {
                onClick: toggleSidebar,
                className:
                  "h-8 w-8 flex items-center justify-center hover:bg-accent rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring shrink-0",
                "aria-label": "Toggle navigation",
              },
              /* @__PURE__ */ React.createElement(PanelLeft, {
                className: "h-4 w-4 text-muted-foreground",
              })
            ),
            !isCollapsed
              ? /* @__PURE__ */ React.createElement(SidebarLogo, null)
              : null
          )
        ),
        /* @__PURE__ */ React.createElement(
          SidebarContent,
          { className: "gap-0" },
          /* @__PURE__ */ React.createElement(
            SidebarMenu,
            { className: "px-2 py-1" },
            menuItems.map(item => {
              const isActive = location === item.path;
              return /* @__PURE__ */ React.createElement(
                SidebarMenuItem,
                { key: item.path },
                /* @__PURE__ */ React.createElement(
                  SidebarMenuButton,
                  {
                    isActive,
                    onClick: () => setLocation(item.path),
                    tooltip: item.label,
                    className: `h-10 transition-all font-normal`,
                  },
                  /* @__PURE__ */ React.createElement(item.icon, {
                    className: `h-4 w-4 ${isActive ? "text-primary" : ""}`,
                  }),
                  /* @__PURE__ */ React.createElement("span", null, item.label)
                )
              );
            })
          )
        ),
        /* @__PURE__ */ React.createElement(
          SidebarFooter,
          { className: "p-3" },
          /* @__PURE__ */ React.createElement(
            DropdownMenu,
            null,
            /* @__PURE__ */ React.createElement(
              DropdownMenuTrigger,
              { asChild: true },
              /* @__PURE__ */ React.createElement(
                "button",
                {
                  className:
                    "flex items-center gap-3 rounded-lg px-1 py-1 hover:bg-accent/50 transition-colors w-full text-left group-data-[collapsible=icon]:justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                },
                /* @__PURE__ */ React.createElement(
                  Avatar,
                  { className: "h-9 w-9 border shrink-0" },
                  /* @__PURE__ */ React.createElement(
                    AvatarFallback,
                    { className: "text-xs font-medium" },
                    user?.name?.charAt(0).toUpperCase()
                  )
                ),
                /* @__PURE__ */ React.createElement(
                  "div",
                  {
                    className:
                      "flex-1 min-w-0 group-data-[collapsible=icon]:hidden",
                  },
                  /* @__PURE__ */ React.createElement(
                    "p",
                    { className: "text-sm font-medium truncate leading-none" },
                    user?.name || "-"
                  ),
                  /* @__PURE__ */ React.createElement(
                    "p",
                    {
                      className:
                        "text-xs text-muted-foreground truncate mt-1.5",
                    },
                    user?.email || "-"
                  )
                )
              )
            ),
            /* @__PURE__ */ React.createElement(
              DropdownMenuContent,
              { align: "end", className: "w-48" },
              /* @__PURE__ */ React.createElement(
                DropdownMenuItem,
                {
                  onClick: logout,
                  className:
                    "cursor-pointer text-destructive focus:text-destructive",
                },
                /* @__PURE__ */ React.createElement(LogOut, {
                  className: "mr-2 h-4 w-4",
                }),
                /* @__PURE__ */ React.createElement("span", null, "Sign out")
              )
            )
          )
        )
      ),
      /* @__PURE__ */ React.createElement("div", {
        className: `absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-primary/20 transition-colors ${isCollapsed ? "hidden" : ""}`,
        onMouseDown: () => {
          if (isCollapsed) return;
          setIsResizing(true);
        },
        style: { zIndex: 50 },
      })
    ),
    /* @__PURE__ */ React.createElement(
      SidebarInset,
      null,
      isMobile &&
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className:
              "flex border-b h-14 items-center justify-between bg-background/95 px-2 backdrop-blur supports-[backdrop-filter]:backdrop-blur sticky top-0 z-40",
          },
          /* @__PURE__ */ React.createElement(
            "div",
            { className: "flex items-center gap-2" },
            /* @__PURE__ */ React.createElement(SidebarTrigger, {
              className: "h-9 w-9 rounded-lg bg-background",
            }),
            /* @__PURE__ */ React.createElement(
              "div",
              { className: "flex items-center gap-3" },
              /* @__PURE__ */ React.createElement(
                "div",
                { className: "flex flex-col gap-1" },
                /* @__PURE__ */ React.createElement(
                  "span",
                  { className: "tracking-tight text-foreground" },
                  activeMenuItem?.label ?? "Menu"
                )
              )
            )
          )
        ),
      /* @__PURE__ */ React.createElement(
        "main",
        { className: "flex-1 p-4" },
        children
      )
    )
  );
}
export { DashboardLayout as default };
