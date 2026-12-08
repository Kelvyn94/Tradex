"use client";

import { useMemo, useState } from "react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Activity, CalendarDays, TrendingDown, TrendingUp } from "lucide-react";
import type { EquityPoint } from "@/lib/types";
import { useTheme } from "@/components/theme-provider";

interface EquityChartProps { data: EquityPoint[] }
type Period = "7D" | "30D" | "90D" | "ALL";
const PERIODS: { label: string; value: Period }[] = [
  { label: "7D", value: "7D" }, { label: "30D", value: "30D" },
  { label: "90D", value: "90D" }, { label: "All", value: "ALL" },
];
const money = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function CustomTooltip({ active, payload, label, light }: {
  active?: boolean; payload?: Array<{ value: number; payload?: EquityPoint }>;
  label?: string; light: boolean;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0];
  const pnl = point.payload?.pnl ?? 0;
  return (
    <div className={`rounded-xl border px-4 py-3 shadow-xl ${light ? "border-slate-300 bg-slate-50 text-slate-900" : "border-white/10 bg-[#0b1422] text-white"}`}>
      <p className={`mb-2 text-xs ${light ? "text-slate-500" : "text-slate-400"}`}>{label}</p>
      <p className="text-lg font-bold tabular-nums">{money(Number(point.value))}</p>
      <p className={`mt-1 text-xs font-medium ${pnl >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
        Trade P&L: {pnl >= 0 ? "+" : ""}{money(pnl)}
      </p>
    </div>
  );
}

export function EquityChart({ data }: EquityChartProps) {
  const [period, setPeriod] = useState<Period>("ALL");
  const { theme } = useTheme();
  const light = theme === "light";
  const axisColor = light ? "#64748b" : "#94a3b8";
  const gridColor = light ? "rgba(71,85,105,0.16)" : "rgba(148,163,184,0.10)";
  const chartStroke = light ? "#0f8f83" : "#2dd4bf";

  const chartData = useMemo(() => {
    if (!data?.length) return [];
    const sorted = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    if (period === "ALL") return sorted;
    const days = period === "7D" ? 7 : period === "30D" ? 30 : 90;
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    return sorted.filter((point) => {
      const date = new Date(point.date);
      return !Number.isNaN(date.getTime()) && date >= cutoff;
    });
  }, [data, period]);

  const insights = useMemo(() => {
    if (!chartData.length) return { change: 0, drawdown: 0, drawdownPercent: 0 };
    const change = chartData.reduce((sum, point) => sum + point.pnl, 0);
    let peak = chartData[0].equity;
    let maxDrawdown = 0;
    let maxDrawdownPercent = 0;
    for (const point of chartData) {
      peak = Math.max(peak, point.equity);
      const decline = peak - point.equity;
      const percentage = peak > 0 ? (decline / peak) * 100 : 0;
      if (decline > maxDrawdown) {
        maxDrawdown = decline;
        maxDrawdownPercent = percentage;
      }
    }
    return { change, drawdown: maxDrawdown, drawdownPercent: maxDrawdownPercent };
  }, [chartData]);

  if (!data || data.length < 2) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-muted/30 px-4 text-center">
        <div className="rounded-2xl bg-primary/10 p-3 text-primary"><Activity className="h-6 w-6" /></div>
        <div>
          <p className="text-sm font-semibold text-foreground">Your equity journey starts here</p>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">Record at least two trades to see your equity progression and performance trends.</p>
        </div>
      </div>
    );
  }

  const positive = insights.change >= 0;
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:gap-6">
          <div>
            <p className="section-eyebrow">Period P&L</p>
            <p className={`mt-1 text-xl font-bold tabular-nums ${positive ? "text-emerald-500" : "text-rose-500"}`}>{positive ? "+" : ""}{money(insights.change)}</p>
          </div>
          <div>
            <p className="section-eyebrow">Max drawdown</p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{money(insights.drawdown)} <span className="ml-1 text-xs font-medium text-muted-foreground">({insights.drawdownPercent.toFixed(2)}%)</span></p>
          </div>
        </div>
        <div className="flex w-full items-center justify-between gap-1 overflow-x-auto rounded-lg border border-border bg-muted/60 p-1 sm:w-fit sm:justify-start">
          {PERIODS.map((item) => (
            <button key={item.value} type="button" onClick={() => setPeriod(item.value)} aria-pressed={period === item.value}
              className={`min-w-0 flex-1 rounded-md px-3 py-2 text-xs font-semibold transition-colors sm:flex-none sm:py-1.5 ${period === item.value ? "bg-primary/15 text-primary shadow-sm" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {chartData.length < 2 ? (
        <div className="flex h-64 flex-col items-center justify-center gap-2 text-center">
          <CalendarDays className="h-7 w-7 text-muted-foreground" />
          <p className="text-sm font-medium text-foreground">Not enough history for this period</p>
          <p className="text-xs text-muted-foreground">Try a wider date range or view all trades.</p>
        </div>
      ) : (
        <div className="h-[260px] w-full sm:h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 12, right: 8, bottom: 0, left: 4 }}>
              <defs><linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartStroke} stopOpacity={0.24} />
                <stop offset="95%" stopColor={chartStroke} stopOpacity={0} />
              </linearGradient></defs>
              <CartesianGrid strokeDasharray="3 5" stroke={gridColor} vertical={false} />
              <XAxis dataKey="date" tickFormatter={(value: string) => {
                const date = new Date(value);
                return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en", { month: "short", day: "numeric" });
              }} tick={{ fill: axisColor, fontSize: 10 }} tickLine={false} axisLine={false} minTickGap={28} />
              <YAxis domain={["auto", "auto"]} tickFormatter={(value: number) => `$${value.toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 })}`}
                tick={{ fill: axisColor, fontSize: 10 }} tickLine={false} axisLine={false} width={54} />
              <Tooltip content={<CustomTooltip light={light} />} cursor={{ stroke: chartStroke, strokeDasharray: "4 4" }} />
              <Area type="monotone" dataKey="equity" stroke={chartStroke} strokeWidth={2.5} fill="url(#equityGradient)"
                activeDot={{ r: 5, fill: chartStroke, stroke: light ? "#f8fafc" : "#0b1422", strokeWidth: 3 }}
                isAnimationActive animationDuration={650} connectNulls />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          {positive ? <TrendingUp className="h-3.5 w-3.5 text-emerald-500" /> : <TrendingDown className="h-3.5 w-3.5 text-rose-500" />}
          {chartData.length} recorded equity points
        </div>
        <p className="text-[10px] text-muted-foreground">Drawdown is measured from the highest equity point in the selected period.</p>
      </div>
    </div>
  );
}
