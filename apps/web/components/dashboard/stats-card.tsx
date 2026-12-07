import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  description?: string;
  tone?: "default" | "success" | "danger" | "warning";
}

const TONE_CLASSES: Record<NonNullable<StatsCardProps["tone"]>, string> = {
  default: "text-teal-300",
  success: "text-emerald-400",
  danger: "text-rose-400",
  warning: "text-amber-400",
};

const ICON_BACKGROUNDS: Record<NonNullable<StatsCardProps["tone"]>, string> = {
  default: "bg-teal-400/10 ring-teal-400/10",
  success: "bg-emerald-400/10 ring-emerald-400/10",
  danger: "bg-rose-400/10 ring-rose-400/10",
  warning: "bg-amber-400/10 ring-amber-400/10",
};

export function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  tone = "default",
}: StatsCardProps) {
  return (
    <Card className="group relative h-full overflow-hidden rounded-xl border-white/[0.07] bg-[#101827]/90 transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-400/20 hover:shadow-lg hover:shadow-teal-950/20">
      <div className="absolute right-0 top-0 h-20 w-20 rounded-full bg-teal-400/[0.035] blur-2xl transition-all group-hover:bg-teal-400/[0.08]" />

      <CardContent className="relative flex h-full min-h-[126px] items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 sm:text-[11px]">
            {title}
          </p>
          <p
            className={cn(
              "tabular-price mt-2 break-words text-xl font-bold tracking-tight sm:text-2xl",
              TONE_CLASSES[tone],
            )}
          >
            {value}
          </p>
          {description && (
            <p className="mt-2 max-w-[190px] text-[11px] leading-relaxed text-slate-500">
              {description}
            </p>
          )}
        </div>

        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform group-hover:scale-105 sm:h-10 sm:w-10",
            TONE_CLASSES[tone],
            ICON_BACKGROUNDS[tone],
          )}
        >
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.8} />
        </div>
      </CardContent>
    </Card>
  );
}
