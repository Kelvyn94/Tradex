"use client";

import Image from "next/image";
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

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-[248px] shrink-0 border-r border-border bg-card/95 backdrop-blur-xl lg:sticky lg:top-16 lg:block lg:h-[calc(100dvh-64px)] lg:overflow-y-auto lg:overscroll-contain">
      <div className="flex h-full flex-col px-3 py-5">
        <div className="mb-3 px-3"><p className="section-eyebrow">Workspace</p></div>
        <nav className="flex-1 space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 overflow-hidden rounded-lg px-3 py-3 text-[13px] font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary/10 text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.16)]"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {isActive && <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-primary" />}
                <item.icon className={cn("h-[17px] w-[17px] shrink-0 transition-colors", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} strokeWidth={1.8} />
                <span className="flex-1 tracking-[0.01em]">{item.name}</span>
                {isActive && <ChevronRight className="h-3.5 w-3.5 text-primary/80" />}
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 rounded-xl border border-primary/15 bg-gradient-to-br from-primary/10 to-transparent p-3">
          <div className="mb-2 flex items-center gap-2">
            <div className="relative h-9 w-9 shrink-0 overflow-hidden">
              <Image src="/icon-192.png" alt="Tradex emblem" fill sizes="36px" className="object-contain" />
            </div>
            <span className="font-mono text-xs font-bold tracking-[0.18em] text-primary">TRADEX</span>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">Trading intelligence workspace</p>
          <p className="mt-2 text-[10px] text-muted-foreground/70">Version 2.0.0</p>
        </div>
      </div>
    </aside>
  );
}
