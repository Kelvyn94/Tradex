"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, TrendingUp, BarChart3, Bot, Database, Brain, Network, PlayCircle, Settings, ChevronRight, FileUp } from "lucide-react";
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
    <aside className="hidden w-[252px] shrink-0 tradex-chrome-sidebar border-r border-border/80 backdrop-blur-xl lg:sticky lg:top-[68px] lg:block lg:h-[calc(100dvh-68px)] lg:overflow-y-auto lg:overscroll-contain">
      <div className="flex h-full flex-col px-3 py-5">
        <div className="mb-3 flex items-center justify-between px-3">
          <p className="section-eyebrow">Workspace</p>
          <span className="rounded-md border border-border/80 px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">V2</span>
        </div>
        <nav className="flex-1 space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return <Link key={item.href} href={item.href} aria-current={isActive ? "page" : undefined}
              className={cn("group relative flex min-h-11 items-center gap-3 overflow-hidden rounded-xl px-3 text-[13px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive ? "border border-amber-400/25 bg-amber-400/[0.10] text-amber-300" : "border border-transparent text-muted-foreground hover:border-border/70 hover:bg-card/70 hover:text-foreground")}>
              {isActive && <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-amber-400" />}
              <item.icon className={cn("h-[17px] w-[17px] shrink-0 transition-colors", isActive ? "text-amber-300" : "text-muted-foreground group-hover:text-foreground")} strokeWidth={1.8} />
              <span className="flex-1 tracking-[0.01em]">{item.name}</span>
              {isActive && <ChevronRight className="h-3.5 w-3.5 text-amber-300/80" />}
            </Link>;
          })}
        </nav>
        <div className="mt-6 rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-400/[0.10] via-card/75 to-transparent p-3.5">
          <div className="mb-2.5 flex items-center gap-2.5">
            <div className="relative h-10 w-10 shrink-0"><Image src="/tradex-mark.svg" alt="TRADEX emblem" fill sizes="40px" className="object-contain" /></div>
            <div><span className="font-mono text-xs font-bold tracking-[0.18em] text-foreground">TRADEX</span><p className="mt-0.5 text-[9px] uppercase tracking-[0.14em] text-amber-300">Intelligence platform</p></div>
          </div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">Read the market. Understand the risk. Trade with context.</p>
        </div>
      </div>
    </aside>
  );
}
