"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, TrendingUp, FileUp, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { label: "Home", href: "/", icon: LayoutDashboard },
  { label: "Trades", href: "/trades", icon: TrendingUp },
  { label: "Import", href: "/trade-import", icon: FileUp },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Primary mobile navigation" className="tradex-mobile-nav fixed inset-x-0 bottom-0 z-40 border-t border-border/90 bg-background/95 px-2 pt-2 pb-[calc(0.55rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(0,0,0,0.2)] backdrop-blur-2xl lg:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-4 gap-1">
        {ITEMS.map(({ label, href, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={cn("relative flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active ? "bg-amber-400/[0.10] text-amber-300 ring-1 ring-inset ring-amber-400/20" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
            {active && <span className="absolute inset-x-5 bottom-0 h-0.5 rounded-full bg-amber-400 shadow-[0_0_9px_rgba(214,173,90,.45)]" />}
            <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.2 : 1.8} />
            <span>{label}</span>
          </Link>;
        })}
      </div>
    </nav>
  );
}
