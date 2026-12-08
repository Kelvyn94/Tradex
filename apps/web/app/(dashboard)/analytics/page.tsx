import type { Metadata } from "next";
import { Award, DollarSign, Percent, TrendingUp, Activity, Target, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { RefreshButton } from "@/components/analytics/refresh-button";
import { EquityChart } from "@/components/dashboard/equity-chart";
import { MonthlyPnlChart } from "@/components/analytics/monthly-pnl-chart";
import { WidgetErrorBoundary } from "@/components/boundaries/widget-error-boundary";
import { apiFetchJson } from "@/lib/api-client";
import type { DashboardData } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Analytics — TRADEX" };

async function getDashboardData(): Promise<DashboardData | null> {
  try { return await apiFetchJson<DashboardData>("/analytics/dashboard"); }
  catch { return null; }
}

export default async function AnalyticsPage() {
  const data = await getDashboardData();
  const stats = data?.stats;
  const cards = [
    { title: "Net P&L", value: `$${(stats?.totalPnl ?? 0).toFixed(2)}`, icon: DollarSign, positive: (stats?.totalPnl ?? 0) >= 0, hint: "Recorded trading result" },
    { title: "Win rate", value: `${(stats?.winRate ?? 0).toFixed(1)}%`, icon: Percent, positive: (stats?.winRate ?? 0) >= 50, hint: "Winning trades percentage" },
    { title: "Average R:R", value: `${(stats?.avgRR ?? 0).toFixed(2)}:1`, icon: Award, positive: null, hint: "Average reward to risk" },
    { title: "Total trades", value: String(stats?.total ?? 0), icon: Activity, positive: null, hint: "Journaled executions" },
  ];

  return (
    <div className="space-y-6 pb-6 sm:space-y-8">
      <header className="relative overflow-hidden rounded-2xl border border-border/90 bg-card px-4 py-5 shadow-sm sm:px-6 sm:py-6">
        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-primary/[0.08] blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="section-eyebrow flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> Performance intelligence</p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Trading analytics</h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">Understand your consistency, profitability and equity progression from your recorded trade history.</p>
          </div>
          <div className="relative flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-lg border border-border bg-background/70 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:flex"><Activity className="h-3.5 w-3.5 text-primary" /> Journal data</span>
            <RefreshButton />
          </div>
        </div>
      </header>

      <section aria-label="Key performance indicators" className="space-y-3">
        <div className="flex items-center justify-between">
          <div><p className="section-eyebrow">At a glance</p><h2 className="mt-1 text-sm font-semibold text-foreground">Performance snapshot</h2></div>
          <span className="text-[10px] text-muted-foreground">All recorded trades</span>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {cards.map((stat) => (
            <Card key={stat.title} className="dashboard-panel group relative min-w-0 overflow-hidden transition-all hover:-translate-y-0.5 hover:border-primary/30">
              <CardContent className="relative flex min-h-[122px] items-start justify-between gap-2 p-3.5 sm:p-5">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">{stat.title}</p>
                  <p className={cn("mt-2 break-words text-xl font-bold tabular-price sm:text-2xl", stat.positive === null ? "text-foreground" : stat.positive ? "text-emerald-500" : "text-rose-500")}>{stat.value}</p>
                  <p className="mt-1.5 text-[10px] leading-relaxed text-muted-foreground">{stat.hint}</p>
                </div>
                <div className="rounded-xl bg-primary/[0.09] p-2 text-primary ring-1 ring-primary/10 transition-transform group-hover:scale-105"><stat.icon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.8} /></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {stats && (stats.maxConsecWin > 0 || stats.maxConsecLoss > 0) && (
        <section className="space-y-3">
          <div><p className="section-eyebrow">Consistency markers</p><h2 className="mt-1 text-sm font-semibold text-foreground">Trade extremes & streaks</h2></div>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Card className="dashboard-panel"><CardContent className="p-3.5 sm:p-4"><p className="section-eyebrow">Largest win</p><p className="mt-2 break-words text-lg font-bold tabular-price text-emerald-500 sm:text-xl">$​{stats.largestWin.toFixed(2)}</p></CardContent></Card>
            <Card className="dashboard-panel"><CardContent className="p-3.5 sm:p-4"><p className="section-eyebrow">Largest loss</p><p className="mt-2 break-words text-lg font-bold tabular-price text-rose-500 sm:text-xl">$​{Math.abs(stats.largestLoss).toFixed(2)}</p></CardContent></Card>
            <Card className="dashboard-panel"><CardContent className="flex items-center gap-3 p-3.5 sm:p-4"><div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-500"><Target className="h-4 w-4" /></div><div className="min-w-0"><p className="section-eyebrow">Winning streak</p><p className="mt-1 text-xl font-bold tabular-price text-foreground">{stats.maxConsecWin}</p></div></CardContent></Card>
            <Card className="dashboard-panel"><CardContent className="flex items-center gap-3 p-3.5 sm:p-4"><div className="rounded-xl bg-rose-500/10 p-2 text-rose-500"><ShieldCheck className="h-4 w-4" /></div><div className="min-w-0"><p className="section-eyebrow">Losing streak</p><p className="mt-1 text-xl font-bold tabular-price text-foreground">{stats.maxConsecLoss}</p></div></CardContent></Card>
          </div>
        </section>
      )}

      <section className="space-y-3">
        <div><p className="section-eyebrow">Capital progression</p><h2 className="mt-1 text-sm font-semibold text-foreground">Equity & profitability</h2><p className="mt-1 text-xs text-muted-foreground">Track account progression and monthly results side by side.</p></div>
        <div className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-2">
          <div className="dashboard-panel min-w-0 overflow-hidden p-3 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2"><div><h3 className="text-sm font-semibold text-foreground">Equity curve</h3><p className="mt-1 text-[10px] text-muted-foreground">Balance progression and drawdown</p></div><TrendingUp className="h-4 w-4 text-primary" /></div>
            <WidgetErrorBoundary label="Equity Curve"><EquityChart data={data?.equity ?? []} /></WidgetErrorBoundary>
          </div>
          <div className="dashboard-panel min-w-0 overflow-hidden p-3 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2"><div><h3 className="text-sm font-semibold text-foreground">Monthly P&L</h3><p className="mt-1 text-[10px] text-muted-foreground">Profit and loss by calendar month</p></div><Award className="h-4 w-4 text-primary" /></div>
            <WidgetErrorBoundary label="Monthly P&L"><MonthlyPnlChart data={data?.monthly ?? []} /></WidgetErrorBoundary>
          </div>
        </div>
      </section>
      {!stats && <div className="dashboard-panel p-4 text-center text-xs text-muted-foreground">Analytics data is temporarily unavailable. Refresh to try again.</div>}
    </div>
  );
}
