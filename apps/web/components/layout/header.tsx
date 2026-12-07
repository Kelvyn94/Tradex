"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  Clock,
  LogOut,
  Menu,
  User as UserIcon,
  ChevronDown,
  Sun,
  Moon,
} from "lucide-react";
import type { User } from "@/lib/types";
import { InstallAppButton } from "@/components/pwa-install-button";
import { useTheme } from "@/components/theme-provider";

interface HeaderProps {
  user: User | null;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Header({ user, onToggleSidebar }: HeaderProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [time, setTime] = React.useState<Date | null>(null);
  const [loggingOut, setLoggingOut] = React.useState(false);

  React.useEffect(() => {
    setTime(new Date());
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-border bg-background/90 px-3 backdrop-blur-2xl sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
          <Activity className="h-[19px] w-[19px] text-primary" strokeWidth={2} />
        </div>

        <div className="min-w-0">
          <div className="font-mono text-[17px] font-bold leading-none tracking-[0.16em] text-foreground">
            TRADEX
          </div>
          <div className="mt-1 hidden text-[9px] font-medium uppercase tracking-[0.2em] text-muted-foreground sm:block">
            Trading intelligence
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to slate light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Switch to slate light mode" : "Switch to dark mode"}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-muted-foreground transition hover:border-primary/30 hover:text-primary sm:px-3"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span className="hidden text-[11px] font-semibold sm:inline">
            {theme === "dark" ? "Slate light" : "Dark"}
          </span>
        </button>

        <InstallAppButton />
        <div className="hidden items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-muted-foreground xl:flex">
          <Clock className="h-3.5 w-3.5 text-primary" />
          <span className="tabular-price text-[11px]">
            {time ? time.toUTCString().replace(" GMT", " UTC") : "--:--:-- UTC"}
          </span>
        </div>

        {user && (
          <div className="flex items-center gap-2 border-l border-border pl-2 sm:pl-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-secondary text-secondary-foreground">
              <UserIcon className="h-4 w-4" />
            </div>
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-[120px] truncate text-xs font-medium text-foreground">
                {user.username}
              </p>
              <p className="text-[10px] text-muted-foreground">Account</p>
            </div>
            <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-2 text-xs font-medium text-muted-foreground transition hover:border-rose-500/30 hover:bg-rose-500/5 hover:text-rose-500 disabled:opacity-50 sm:px-3"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{loggingOut ? "Signing out..." : "Logout"}</span>
        </button>
      </div>
    </header>
  );
}
