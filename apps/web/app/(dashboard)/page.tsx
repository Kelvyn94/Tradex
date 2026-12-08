import {
  Activity,
  BarChart3,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatsCard } from "@/components/dashboard/stats-card";
import { PerformanceInsights } from "@/components/dashboard/performance-insights";
import { EquityChart } from "@/components/dashboard/equity-chart";
import { RecentTrades } from "@/components/dashboard/recent-trades";
import { SentimentWidget } from "@/components/dashboard/sentiment-widget";
import { EconomicCalendarWidget } from "@/components/dashboard/economic-calendar-widget";
import { SMTSignalFeed } from "@/components/dashboard/smt-signal-feed";
import { FOMCOutcomeWidget } from "@/components/dashboard/fomc-outcome-widget";
import { MarketBriefWidget } from "@/components/dashboard/market-brief-widget";
import { WidgetErrorBoundary } from "@/components/boundaries/widget-error-boundary";
import { apiFetchJson } from "@/lib/api-client";
import type { DashboardData } from "@/lib/types";

async function getDashboardData(): Promise<DashboardData | null> {
  try {
    return await apiFetchJson<DashboardData>("/analytics/dashboard");
  } catch {
    return null;
  }
}

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="mb-3">
      <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">{title}</h2>
    </div>
  );
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  const stats = data?.stats;

  return (
    <div className="space-y-6 pb-6 sm:space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border/70 pb-4 sm:pb-5">
        <h1 className="text-[1.65rem] font-bold tracking-tight text-foreground sm:text-3xl">
          <span className="text-gradient">Dashboard</span>
        </h1>
        <span className="text-xs text-muted-foreground">Market overview</span>
      </header>

      <section aria-label="Trading performance summary" className="space-y-3">
        <SectionHeading title="Trading Stats" />
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
          <StatsCard title="Trades" value={String(stats?.total ?? 0)} icon={Activity} />
          <StatsCard title="Win Rate" value={`${(stats?.winRate ?? 0).toFixed(1)}%`} icon={BarChart3} tone={(stats?.winRate ?? 0) >= 50 ? "success" : "warning"} />
          <StatsCard title="Net P&L" value={`$${(stats?.totalPnl ?? 0).toFixed(2)}`} icon={DollarSign} tone={(stats?.totalPnl ?? 0) >= 0 ? "success" : "danger"} />
          <StatsCard title="Avg. R:R" value={`${(stats?.avgRR ?? 0).toFixed(2)}:1`} icon={TrendingUp} />
        </div>
      </section>

      <section>
        <WidgetErrorBoundary label="Market Brief">
          <MarketBriefWidget />
        </WidgetErrorBoundary>
      </section>

      <section className="space-y-4">
        <SectionHeading title="Calendar & Policy" />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 sm:gap-4">
          <WidgetErrorBoundary label="Economic Calendar">
            <EconomicCalendarWidget />
          </WidgetErrorBoundary>
          <WidgetErrorBoundary label="FOMC Outcome">
            <FOMCOutcomeWidget />
          </WidgetErrorBoundary>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 lg:grid-cols-2 sm:gap-4">
        <div className="dashboard-panel min-w-0 p-4 sm:p-5">
          <SectionHeading title="Sentiment" />
          <Card className="overflow-hidden border-border/70 bg-card">
            <CardContent className="p-3 sm:p-4">
              <WidgetErrorBoundary label="Sentiment">
                <SentimentWidget />
              </WidgetErrorBoundary>
            </CardContent>
          </Card>
        </div>
        <div className="dashboard-panel min-w-0 p-4 sm:p-5">
          <SectionHeading title="SMT Signals" />
          <WidgetErrorBoundary label="SMT Signals">
            <SMTSignalFeed />
          </WidgetErrorBoundary>
        </div>
      </section>

      <section className="space-y-4 border-t border-border/70 pt-6">
        <SectionHeading title="Performance" />
        {stats ? (
          <PerformanceInsights stats={stats} monthly={data?.monthly ?? []} />
        ) : (
          <div className="dashboard-panel flex min-h-32 items-center justify-center p-5 text-center text-sm text-muted-foreground">
            No performance data yet.
          </div>
        )}
      </section>

      <section className="dashboard-panel overflow-hidden">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <SectionHeading title="Recent Trades" />
        </div>
        <div className="p-3 sm:p-5">
          <WidgetErrorBoundary label="Recent Trades">
            <RecentTrades trades={data?.recentTrades ?? []} />
          </WidgetErrorBoundary>
        </div>
      </section>

      <section className="dashboard-panel overflow-hidden">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <SectionHeading title="Equity Curve" />
        </div>
        <div className="p-3 sm:p-5">
          <WidgetErrorBoundary label="Equity Curve">
            <EquityChart data={data?.equity ?? []} />
          </WidgetErrorBoundary>
        </div>
      </section>
    </div>
  );
}
