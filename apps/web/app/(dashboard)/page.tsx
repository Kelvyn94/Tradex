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

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-4 flex flex-col gap-1">
      {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
      <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">{title}</h2>
      {description && <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground sm:text-sm">{description}</p>}
    </div>
  );
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  const stats = data?.stats;

  return (
    <div className="space-y-8 pb-6">
      <header className="flex flex-col gap-2 border-b border-border/70 pb-5">
        <span className="section-eyebrow">Trading intelligence</span>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              <span className="text-gradient">Market Overview</span>
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
              A clear view of market conditions, institutional positioning and your trading performance.
            </p>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1.5 text-[11px] text-muted-foreground sm:flex">
            <Activity className="h-3.5 w-3.5 text-primary" />
            Trading workspace
          </div>
        </div>
      </header>

      <section aria-label="Trading performance summary" className="space-y-3">
        <SectionHeading
          eyebrow="Your account at a glance"
          title="Performance Snapshot"
          description="Core results from the trades recorded in your journal."
        />
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatsCard title="Total Trades" value={String(stats?.total ?? 0)} icon={Activity} description="Recorded journal trades" />
          <StatsCard title="Win Rate" value={`${(stats?.winRate ?? 0).toFixed(1)}%`} icon={BarChart3} tone={(stats?.winRate ?? 0) >= 50 ? "success" : "warning"} description="Winning trade percentage" />
          <StatsCard title="Total P&L" value={`$${(stats?.totalPnl ?? 0).toFixed(2)}`} icon={DollarSign} tone={(stats?.totalPnl ?? 0) >= 0 ? "success" : "danger"} description="Net recorded profit or loss" />
          <StatsCard title="Average R:R" value={`${(stats?.avgRR ?? 0).toFixed(2)}:1`} icon={TrendingUp} description="Average reward-to-risk" />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <SectionHeading
            eyebrow="Daily intelligence"
            title="Market Brief"
            description="A concise read on the market before reviewing individual signals."
          />
          <ArrowUpRight className="mb-5 h-4 w-4 shrink-0 text-muted-foreground" />
        </div>
        <WidgetErrorBoundary label="Market Brief">
          <MarketBriefWidget />
        </WidgetErrorBoundary>
      </section>

      <section className="space-y-4">
        <SectionHeading
          eyebrow="Macro, positioning and catalysts"
          title="Institutional Data"
          description="Positioning, macro conditions, scheduled events and cross-market relationships."
        />
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div className="space-y-4 xl:col-span-7">
            <WidgetErrorBoundary label="Institutional Positioning">
              <COTPositioningStrip />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary label="Macro Regime">
              <MacroRegimeStrip />
            </WidgetErrorBoundary>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-5 xl:grid-cols-1">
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

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="dashboard-panel min-w-0 p-4 sm:p-5">
          <SectionHeading title="Market Sentiment" description="Current sentiment context across tracked markets." />
          <Card className="overflow-hidden border-border/70 bg-card">
            <CardContent className="p-3 sm:p-4">
              <WidgetErrorBoundary label="Market Sentiment">
                <SentimentWidget />
              </WidgetErrorBoundary>
            </CardContent>
          </Card>
        </div>
        <div className="dashboard-panel min-w-0 p-4 sm:p-5">
          <SectionHeading title="SMT Signals" description="Inter-market divergence signals to review alongside your setup." />
          <WidgetErrorBoundary label="SMT Signals">
            <SMTSignalFeed />
          </WidgetErrorBoundary>
        </div>
      </section>

      <section className="space-y-4 border-t border-border/70 pt-6">
        <SectionHeading
          eyebrow="Your trading results"
          title="Performance Analytics"
          description="Review consistency, profitability and equity progression using your recorded trading history."
        />
        {stats ? (
          <PerformanceInsights stats={stats} monthly={data?.monthly ?? []} />
        ) : (
          <div className="dashboard-panel flex min-h-32 items-center justify-center p-5 text-center text-sm text-muted-foreground">
            Performance analytics are temporarily unavailable. Your dashboard will retry when data is available.
          </div>
        )}
      </section>

      <section className="dashboard-panel overflow-hidden">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <SectionHeading title="Recent Trades" description="Your latest recorded executions and journal entries." />
        </div>
        <div className="p-3 sm:p-5">
          <WidgetErrorBoundary label="Recent Trades">
            <RecentTrades trades={data?.recentTrades ?? []} />
          </WidgetErrorBoundary>
        </div>
      </section>

      <section className="dashboard-panel overflow-hidden">
        <div className="border-b border-border px-4 py-4 sm:px-5">
          <SectionHeading title="Equity Curve" description="Account equity progression and drawdown profile across the selected period." />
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
