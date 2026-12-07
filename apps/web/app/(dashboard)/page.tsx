import {
  Activity,
  BarChart3,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  Layers3,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
      {/* Page heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="section-eyebrow">Overview</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            <span className="text-gradient">Overview</span>
          </h1>


        </div>


      </section>

      {/* Performance metrics */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">
            Performance
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatsCard
            title="Total Trades"
            value={String(stats?.total ?? 0)}
            icon={Activity}
          />
          <StatsCard
            title="Win Rate"
            value={`${(stats?.winRate ?? 0).toFixed(1)}%`}
            icon={BarChart3}
            tone={(stats?.winRate ?? 0) >= 50 ? "success" : "warning"}
          />
          <StatsCard
            title="Total P&L"
            value={`$${(stats?.totalPnl ?? 0).toFixed(2)}`}
            icon={DollarSign}
            tone={(stats?.totalPnl ?? 0) >= 0 ? "success" : "danger"}
          />
          <StatsCard
            title="Average R:R"
            value={`${(stats?.avgRR ?? 0).toFixed(2)}:1`}
            icon={TrendingUp}
          />
        </div>
      </section>

      {/* Performance intelligence */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-200">
          Performance Insights
        </h2>
        {stats && (
          <PerformanceInsights
            stats={stats}
            monthly={data?.monthly ?? []}
          />
        )}
      </section>

      {/* Equity curve */}
      <section className="dashboard-panel overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-white/[0.06] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              Equity Curve
            </h2>
          </div>
        </div>
        <div className="p-3 sm:p-5">
          <WidgetErrorBoundary label="Equity Curve">
            <EquityChart data={data?.equity ?? []} />
          </WidgetErrorBoundary>
        </div>
      </section>

      {/* Market brief */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">
            Market Brief
          </h2>
          <ArrowUpRight className="h-4 w-4 text-slate-500" />
        </div>

        <WidgetErrorBoundary label="Market Brief">
          <MarketBriefWidget />
        </WidgetErrorBoundary>
      </section>

      {/* Institutional intelligence */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-200">
          Institutional Data
        </h2>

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

      {/* Sentiment */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-200">
          Sentiment
        </h2>

        <Card className="overflow-hidden border-white/[0.07] bg-[#101827]/90">
          <CardContent className="p-4 sm:p-5">
            <WidgetErrorBoundary label="Market Sentiment">
              <SentimentWidget />
            </WidgetErrorBoundary>
          </CardContent>
        </Card>
      </section>

      {/* SMT signals */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-200">
          SMT Signals
        </h2>

        <WidgetErrorBoundary label="SMT Signals">
          <SMTSignalFeed />
        </WidgetErrorBoundary>
      </section>

      {/* Recent trades */}
      <section className="dashboard-panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-4 sm:px-5">
          <div>

            <h2 className="mt-1 text-sm font-semibold text-slate-100">
              Recent Trades
            </h2>
          </div>
          <TrendingUp className="h-4 w-4 text-teal-400" />
        </div>
        <div className="p-3 sm:p-5">
          <WidgetErrorBoundary label="Recent Trades">
            <RecentTrades trades={data?.recentTrades ?? []} />
          </WidgetErrorBoundary>
        </div>
      </section>
    </div>
  );
}
