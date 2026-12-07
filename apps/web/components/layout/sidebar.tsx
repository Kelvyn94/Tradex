"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  TrendingUp,
  BarChart3,
  Bot,
  Database,
  Brain,
  Network,
  PlayCircle,
  Settings,
  X,
  Activity,
  ChevronRight,
  FileUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/" },
  { name: "Trades", icon: TrendingUp, href: "/trades" },
  { name: "Trade Import", icon: FileUp, href: "/trade-import" },
  { name: "Analytics", icon: BarChart3, href: "/analytics" },
  { name: "AI Assistant", icon: Bot, href: "/ai-assistant" },
  { name: "Data Engine", icon: Database, href: "/data-engine" },
  { name: "ICT Analysis", icon: Brain, href: "/ict" },
  { name: "Correlation", icon: Network, href: "/correlation" },
  { name: "Backtest", icon: PlayCircle, href: "/backtest" },
  { name: "Settings", icon: Settings, href: "/settings" },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "fixed left-0 top-[64px] z-40 h-[calc(100dvh-64px)] w-[248px] overflow-y-auto overscroll-contain border-r border-white/[0.06] bg-[#090f1a]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl transition-transform duration-300 ease-out",
        "lg:sticky lg:top-[64px] lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="flex h-full flex-col px-3 py-5">
        <div className="mb-7 flex items-center justify-between px-2 lg:hidden">
          <span className="section-eyebrow">Navigation</span>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mb-3 px-3"><p className="section-eyebrow">Workspace</p></div>
        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => { if (window.innerWidth < 1024) onClose(); }}
                className={cn(
                  "group relative flex items-center gap-3 overflow-hidden rounded-lg px-3 py-3 text-[13px] font-medium transition-all duration-200",
                  isActive
                    ? "bg-teal-400/[0.10] text-teal-300 shadow-[inset_0_0_0_1px_rgba(45,212,191,0.12)]"
                    : "text-slate-400 hover:bg-white/[0.045] hover:text-slate-100",
                )}
              >
                {isActive && <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-teal-400" />}
                <item.icon className={cn("h-[17px] w-[17px] shrink-0 transition-colors", isActive ? "text-teal-300" : "text-slate-500 group-hover:text-slate-200")} strokeWidth={1.8} />
                <span className="flex-1 tracking-[0.01em]">{item.name}</span>
                {isActive && <ChevronRight className="h-3.5 w-3.5 text-teal-400/80" />}
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 rounded-xl border border-teal-400/10 bg-gradient-to-br from-teal-400/[0.08] to-transparent p-3">
          <div className="mb-2 flex items-center gap-2">
            <Activity className="h-4 w-4 text-teal-300" />
            <span className="font-mono text-xs font-bold tracking-[0.18em] text-teal-300">TRADEX</span>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">Trading intelligence workspace</p>
          <p className="mt-2 text-[10px] text-slate-600">Version 2.0.0</p>
        </div>
      </div>
    </aside>
  );
}
