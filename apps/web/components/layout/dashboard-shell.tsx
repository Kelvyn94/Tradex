"use client";

import * as React from "react";
import { Header } from "./header";
import { Sidebar } from "./sidebar";
import type { User } from "@/lib/types";
import { CurrentUserProvider } from "./current-user-context";
import { MobileBottomNav } from "./mobile-bottom-nav";

interface DashboardShellProps { user: User | null; children: React.ReactNode; }

export function DashboardShell({ user, children }: DashboardShellProps) {
  return (
    <CurrentUserProvider user={user}>
      <div className="min-h-dvh">
        <Header user={user} />
        <div className="flex min-h-[calc(100dvh-68px)]">
          <Sidebar />
          <main className="min-w-0 flex-1 px-3 pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-6 sm:pb-8 lg:px-7 xl:px-9">
            <div className="mx-auto w-full max-w-[1680px]">{children}</div>
          </main>
        </div>
        <MobileBottomNav />
      </div>
    </CurrentUserProvider>
  );
}
