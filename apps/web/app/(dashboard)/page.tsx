import {
  Activity,
  ArrowUpRight,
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
import { COTPositioningStrip } from "@/components/dashboard/cot-positioning-strip";
import { EconomicCalendarWidget } from "@/components/dashboard/economic-calendar-widget";
import { CorrelationWidget } from "@/components/dashboard/correlation-widget";
import { MacroRegimeStrip } from "@/components/dashboard/macro-regime-strip";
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

export default async function DashboardPage() {
  const data = await getDashboardData();
  const stats = data?.stats;

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-2">
        <span className="section-eyebrow">Trading intelligence</span>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          <span className="text-gradient">Market Overview</span>
        </h1>
        <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Market context and institutional positioning first. Your personal trading performance follows below.
        </p>
      </section>

      {/* Market brief and institutional intelligence lead the workspace */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="section-eyebrow">Daily intelligence</p>
            <h2 className="mt-1 text-base font-semibold text-foreground">Market Brief</h2>
          </div>
          <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
        </div>
        <WidgetErrorBoundary label="Market Brief">
          <MarketBriefWidget />
        </WidgetErrorBoundary>
      </section>

      <section className="space-y-3">
        <div>
          <p className="section-eyebrow">Macro, positioning and catalysts</p>
          <h2 className="mt-1 text-base font-semibold text-foreground">Institutional Data</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <div className="space-y-4 xl:col-span-2">
            <WidgetErrorBoundary label="Institutional Positioning">
              <COTPositioningStrip />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary label="Macro Regime">
              <MacroRegimeStrip />
            </WidgetErrorBoundary>
          </div>
          <div className="space-y-4">
            <WidgetErrorBoundary label="Economic Calendar">
              <EconomicCalendarWidget />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary label="FOMC Outcome">
              <FOMCOutcomeWidget />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary label="Correlation">
              <CorrelationWidget />
            </WidgetErrorBoundary>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Sentiment</h2>
        <Card className="overflow-hidden border-border bg-card">
          <CardContent className="p-4 sm:p-5">
            <WidgetErrorBoundary label="Market Sentiment">
              <SentimentWidget />
            </WidgetErrorBoundary>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">SMT Signals</h2>
        <WidgetErrorBoundary label="SMT Signals">
          <SMTSignalFeed />
        </WidgetErrorBoundary>
      </section>

      <section className="dashboard-panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-5">
          <h2 className="text-sm font-semibold text-foreground">Recent Trades</h2>
          <TrendingUp className="h-4 w-4 text-primary" />
        </div>
        <div className="p-3 sm:p-5">
          <WidgetErrorBoundary label="Recent Trades">
            <RecentTrades trades={data?.recentTrades ?? []} />
          </WidgetErrorBoundary>
        </div>
      </section>

      {/* Personal analytics deliberately placed after market intelligence */}
      <section className="space-y-3 border-t border-border pt-6">
        <div>
          <p className="section-eyebrow">Your trading results</p>
          <h2 className="mt-1 text-base font-semibold text-foreground">Performance Analytics</h2>
          <p className="mt-1 text-xs text-muted-foreground">Evaluate execution quality and account performance after reviewing the market context.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatsCard title="Total Trades" value={String(stats?.total ?? 0)} icon={Activity} />
          <StatsCard title="Win Rate" value={`${(stats?.winRate ?? 0).toFixed(1)}%`} icon={BarChart3} tone={(stats?.winRate ?? 0) >= 50 ? "success" : "warning"} />
          <StatsCard title="Total P&L" value={`$${(stats?.totalPnl ?? 0).toFixed(2)}`} icon={DollarSign} tone={(stats?.totalPnl ?? 0) >= 0 ? "success" : "danger"} />
          <StatsCard title="Average R:R" value={`${(stats?.avgRR ?? 0).toFixed(2)}:1`} icon={TrendingUp} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Performance Insights</h2>
        {stats && <PerformanceInsights stats={stats} monthly={data?.monthly ?? []} />}
      </section>

      <section className="dashboard-panel overflow-hidden">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <h2 className="text-sm font-semibold text-foreground">Equity Curve</h2>
          <p className="mt-1 text-xs text-muted-foreground">Account equity progression and drawdown profile</p>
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
