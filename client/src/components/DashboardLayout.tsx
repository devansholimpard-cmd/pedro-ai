import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { useAuth } from "@/_core/hooks/useAuth";
import { useIsMobile } from "@/hooks/useMobile";
import { MessageSquare, LogOut, Bot, Sparkles } from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from './DashboardLayoutSkeleton';
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { trpc } from "@/lib/trpc";

const menuItems = [
  { icon: MessageSquare, label: "AI Tutor & Chat", path: "/" },
];

const SIDEBAR_WIDTH_KEY = "sidebar-width";
const DEFAULT_WIDTH = 280;
const MIN_WIDTH = 200;
const MAX_WIDTH = 480;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : DEFAULT_WIDTH;
  });
  const { loading, user } = useAuth();
  const [emailInput, setEmailInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const googleLoginMutation = trpc.auth.googleLogin.useMutation({
    onSuccess: () => {
      window.location.reload();
    },
    onError: (err) => {
      setIsLoggingIn(false);
      alert(err.message || "Login failed");
    }
  });

  useEffect(() => {
    localStorage.setItem(SIDEBAR_WIDTH_KEY, sidebarWidth.toString());
  }, [sidebarWidth]);

  if (loading) {
    return <DashboardLayoutSkeleton />
  }

  if (!user) {
    const handleDirectGoogleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      if (!emailInput.trim()) return;
      setIsLoggingIn(true);
      const name = nameInput.trim() || emailInput.split("@")[0] || "Student";
      googleLoginMutation.mutate({ email: emailInput.trim(), name });
    };

    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50/90 via-purple-50/60 to-pink-50/50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
        <div className="flex flex-col items-center gap-6 p-10 max-w-md w-full bg-card/90 backdrop-blur-2xl border border-border/60 rounded-3xl shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-bold shadow-xl shadow-primary/20">
            <Bot className="w-8 h-8" />
          </div>
          <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-2xl font-bold tracking-tight">
              Sign in to Pedro AI
            </h1>
            <p className="text-sm text-muted-foreground max-w-xs">
              Enter your Google Gmail address to instantly sign in and start your smart study sessions.
            </p>
          </div>

          <form onSubmit={handleDirectGoogleLogin} className="w-full space-y-4">
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
              <Input
                type="text"
                placeholder="e.g. Rahul Sharma"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="rounded-xl py-5"
              />
            </div>
            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold text-muted-foreground">Google Gmail Address</label>
              <Input
                type="email"
                placeholder="yourname@gmail.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                required
                className="rounded-xl py-5"
              />
            </div>
            <Button
              type="submit"
              disabled={isLoggingIn || !emailInput.trim()}
              size="lg"
              className="w-full gap-3 shadow-lg hover:shadow-xl transition-all font-semibold rounded-2xl py-6 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              {isLoggingIn ? "Signing in..." : "Continue with Google"}
            </Button>
          </form>

          <span className="text-xs text-muted-foreground text-center">
            Pedro is AI and can make mistakes. Unlimited free learning.
          </span>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": `${sidebarWidth}px`,
        } as CSSProperties
      }
    >
      <DashboardLayoutContent setSidebarWidth={setSidebarWidth}>
        {children}
      </DashboardLayoutContent>
    </SidebarProvider>
  );
}

type DashboardLayoutContentProps = {
  children: React.ReactNode;
  setSidebarWidth: (width: number) => void;
};

function DashboardLayoutContent({
  children,
  setSidebarWidth,
}: DashboardLayoutContentProps) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isCollapsed) {
      setIsResizing(false);
    }
  }, [isCollapsed]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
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

  return (
    <>
      <Sidebar ref={sidebarRef} collapsible="icon" className="border-r border-border/50">
        <SidebarHeader className="h-14 border-b border-border/50 px-4 flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center gap-2 font-bold text-base tracking-tight">
              <div className="w-7 h-7 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              Pedro AI
            </div>
          )}
          <SidebarTrigger className="h-8 w-8 ml-auto" />
        </SidebarHeader>
        <SidebarContent className="p-2">
          <SidebarMenu>
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              return (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    onClick={() => setLocation(item.path)}
                    isActive={isActive}
                    tooltip={item.label}
                    className="gap-3 font-medium"
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="p-4 border-t border-border/50">
          {!isCollapsed && user && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 truncate">
                <Avatar className="h-9 w-9 border border-border/60">
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                    {user.name?.[0] || user.email?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col truncate text-xs">
                  <span className="font-semibold truncate">{user.name || "User"}</span>
                  <span className="text-muted-foreground truncate">{user.email || "Google Account"}</span>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => logout()}
                className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          )}
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="overflow-hidden">
        {isMobile && (
          <header className="h-14 border-b border-border/50 px-4 flex items-center justify-between bg-card/80 backdrop-blur-md">
            <div className="flex items-center gap-2 font-bold">
              <SidebarTrigger className="h-8 w-8" />
              Pedro AI
            </div>
            {user && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logout()}
                className="text-xs text-muted-foreground gap-2"
              >
                <LogOut className="w-3.5 h-3.5" /> Log out
              </Button>
            )}
          </header>
        )}
        {children}
      </SidebarInset>
    </>
  );
}
