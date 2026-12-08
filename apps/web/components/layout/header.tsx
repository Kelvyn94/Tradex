"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Clock, LogOut, User as UserIcon, ChevronDown, Sun, Moon, Activity } from "lucide-react";
import type { User } from "@/lib/types";
import { InstallAppButton } from "@/components/pwa-install-button";
import { useTheme } from "@/components/theme-provider";

interface HeaderProps { user: User | null; }

export function Header({ user }: HeaderProps) {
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
    try { await fetch("/api/auth/logout", { method: "POST" }); }
    finally { router.push("/login"); router.refresh(); }
  }

  return (
    <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between gap-2 tradex-chrome-header border-b border-border/90 px-3 backdrop-blur-xl sm:h-[68px] sm:px-5 lg:px-7">
      <div className="flex min-w-0 shrink items-center gap-2.5 sm:gap-3">
        <div className="relative h-10 w-10 shrink-0 sm:h-11 sm:w-11">
          <Image src="/tradex-mark.svg" alt="TRADEX trading intelligence emblem" fill priority sizes="44px" className="object-contain" />
        </div>
        <div className="min-w-0">
          <div className="truncate font-mono text-[15px] font-bold leading-none tracking-[0.17em] text-foreground sm:text-[17px] sm:tracking-[0.2em]">TRADEX</div>
          <div className="mt-1.5 hidden items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(214,173,90,.55)]" />
            Trading intelligence
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        <div className="hidden items-center gap-2 rounded-lg border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground xl:flex">
          <Activity className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.13em]">Workspace</span>
        </div>
        <div className="hidden items-center gap-2 rounded-lg border border-border/80 bg-card/70 px-3 py-2 text-muted-foreground 2xl:flex">
          <Clock className="h-3.5 w-3.5 text-primary" />
          <span className="tabular-price text-[11px]">{time ? time.toUTCString().replace(" GMT", " UTC") : "--:--:-- UTC"}</span>
        </div>
        <button type="button" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to slate light mode" : "Switch to dark mode"} title={theme === "dark" ? "Switch to slate light mode" : "Switch to dark mode"} className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border/80 bg-card/70 text-muted-foreground transition hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto sm:gap-2 sm:px-3">
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span className="hidden text-[11px] font-semibold sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
        </button>
        <InstallAppButton />
        {user && <div className="hidden items-center gap-2 border-l border-border/80 pl-3 sm:flex">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-secondary text-secondary-foreground"><UserIcon className="h-4 w-4" /></div>
          <div className="min-w-0"><p className="max-w-[120px] truncate text-xs font-semibold text-foreground">{user.username}</p><p className="text-[10px] text-muted-foreground">Account</p></div>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </div>}
        <button type="button" onClick={handleLogout} disabled={loggingOut} aria-label={loggingOut ? "Signing out" : "Logout"} title="Logout" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/80 text-muted-foreground transition hover:border-rose-500/40 hover:bg-rose-500/5 hover:text-rose-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto sm:gap-2 sm:px-3">
          <LogOut className="h-4 w-4" /><span className="hidden text-xs font-medium sm:inline">{loggingOut ? "Signing out..." : "Logout"}</span>
        </button>
      </div>
    </header>
  );
}
