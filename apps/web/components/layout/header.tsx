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
} from "lucide-react";
import type { User } from "@/lib/types";
import { InstallAppButton } from "@/components/pwa-install-button";

interface HeaderProps {
  user: User | null;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Header({ user, onToggleSidebar }: HeaderProps) {
  const router = useRouter();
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
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#090f1a]/90 px-4 backdrop-blur-2xl sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.06] hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-400/20 bg-teal-400/[0.09]">
          <Activity className="h-[19px] w-[19px] text-teal-300" strokeWidth={2} />
        </div>

        <div className="min-w-0">
          <div className="font-mono text-[17px] font-bold leading-none tracking-[0.16em] text-white">
            TRADEX
          </div>
          <div className="mt-1 hidden text-[9px] font-medium uppercase tracking-[0.2em] text-slate-500 sm:block">
            Trading intelligence
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-5">
        <InstallAppButton />
        <div className="hidden items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.025] px-3 py-2 text-slate-400 md:flex">
          <Clock className="h-3.5 w-3.5 text-teal-400" />
          <span className="tabular-price text-[11px]">
            {time
              ? time.toUTCString().replace(" GMT", " UTC")
              : "--:--:-- UTC"}
          </span>
        </div>

        {user && (
          <div className="flex items-center gap-2 border-l border-white/[0.08] pl-3 sm:pl-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-slate-800 text-slate-300">
              <UserIcon className="h-4 w-4" />
            </div>
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-[120px] truncate text-xs font-medium text-slate-200">
                {user.username}
              </p>
              <p className="text-[10px] text-slate-500">Account</p>
            </div>
            <ChevronDown className="hidden h-3.5 w-3.5 text-slate-500 sm:block" />
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex items-center gap-2 rounded-lg border border-white/[0.07] px-3 py-2 text-xs font-medium text-slate-400 transition hover:border-red-400/20 hover:bg-red-400/[0.06] hover:text-red-300 disabled:opacity-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">
            {loggingOut ? "Signing out..." : "Logout"}
          </span>
        </button>
      </div>
    </header>
  );
}
