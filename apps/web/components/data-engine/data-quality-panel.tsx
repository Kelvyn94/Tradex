"use client";

import { useRouter } from "next/navigation";
import { Activity, AlertTriangle, Clock3, Database, RefreshCw, ShieldCheck } from "lucide-react";
import { useTransition } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DataQualityOverview, DataQualitySeries } from "@/lib/data-engine";

function formatTimestamp(value: string | null) {
  if (!value) return "Unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unavailable";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date) + " UTC";
}

function formatAge(hours: number | null) {
  if (hours === null) return "Unknown";
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  if (hours < 48) return `${hours.toFixed(1)}h`;
  return `${(hours / 24).toFixed(1)}d`;
}

function freshnessVariant(status: DataQualitySeries["freshness"]) {
  if (status === "recent") return "success" as const;
  if (status === "delayed") return "warning" as const;
  if (status === "stale") return "destructive" as const;
  return "outline" as const;
}

export function DataQualityPanel({ overview }: { overview: DataQualityOverview | null }) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();

  if (!overview) {
    return (
      <Card>
        <CardContent className="flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-muted p-2 text-muted-foreground"><Database className="h-5 w-5" /></div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">Market data health unavailable</h2>
              <p className="mt-1 max-w-xl text-xs text-muted-foreground">
                TRADEX could not retrieve the Data Engine quality overview. Existing trading data and screens are unaffected.
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => startTransition(() => router.refresh())} disabled={isRefreshing}>
            <RefreshCw className={`mr-2 h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} /> Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const metrics = [
    { label: "Stored candles", value: overview.total_candles.toLocaleString(), icon: Database },
    { label: "Stale series", value: overview.stale_series.toString(), icon: Clock3 },
    { label: "Delayed series", value: overview.delayed_series.toString(), icon: Activity },
    { label: "Series with invalid OHLC", value: overview.series_with_invalid_ohlc.toString(), icon: AlertTriangle },
  ];

  return (
    <section className="space-y-3" aria-labelledby="data-quality-heading">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="section-eyebrow">Market integrity</p>
          <h2 id="data-quality-heading" className="text-base font-semibold tracking-tight text-foreground">Data quality & coverage</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Read-only health checks from the Data Engine. Last checked {formatTimestamp(overview.as_of)}.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => startTransition(() => router.refresh())} disabled={isRefreshing}>
          <RefreshCw className={`mr-2 h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="flex items-center gap-3 p-3 sm:p-4">
              <div className="rounded-lg bg-muted p-2 text-muted-foreground"><Icon className="h-4 w-4" /></div>
              <div className="min-w-0">
                <p className="text-lg font-semibold tabular-nums text-foreground">{value}</p>
                <p className="text-[10px] leading-tight text-muted-foreground sm:text-xs">{label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {!overview.source_provenance_available && (
        <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/5 px-3 py-2.5 text-xs text-muted-foreground">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <span><strong className="font-semibold text-foreground">Provider provenance not recorded.</strong> The current database cannot verify the original provider for stored candles. Do not interpret the source as confirmed.</span>
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Instrument coverage</h3>
              <p className="text-[11px] text-muted-foreground">{overview.instrument_timeframe_count} asset / timeframe combinations</p>
            </div>
            <Badge variant="outline">{overview.total_candles.toLocaleString()} candles</Badge>
          </div>

          {overview.instruments.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">No candle series are currently recorded.</p>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[760px] text-left text-xs">
                  <thead className="bg-muted/30 text-[10px] uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-medium">Instrument</th>
                      <th className="px-3 py-3 font-medium">Candles</th>
                      <th className="px-3 py-3 font-medium">First available</th>
                      <th className="px-3 py-3 font-medium">Latest candle</th>
                      <th className="px-3 py-3 font-medium">Age</th>
                      <th className="px-3 py-3 font-medium">Freshness</th>
                      <th className="px-3 py-3 font-medium">Quality flags</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {overview.instruments.map((series) => (
                      <tr key={`${series.asset}-${series.timeframe}`} className="hover:bg-muted/20">
                        <td className="px-4 py-3 font-semibold text-foreground">{series.asset}<span className="ml-2 font-normal text-muted-foreground">{series.timeframe}</span></td>
                        <td className="px-3 py-3 tabular-nums">{series.candle_count.toLocaleString()}</td>
                        <td className="px-3 py-3 text-muted-foreground">{formatTimestamp(series.first_timestamp)}</td>
                        <td className="px-3 py-3 text-muted-foreground">{formatTimestamp(series.latest_timestamp)}</td>
                        <td className="px-3 py-3 tabular-nums">{formatAge(series.age_hours)}</td>
                        <td className="px-3 py-3"><Badge variant={freshnessVariant(series.freshness)}>{series.freshness}</Badge></td>
                        <td className="px-3 py-3">
                          <span className={series.invalid_ohlc_count > 0 ? "text-destructive" : "text-muted-foreground"}>{series.invalid_ohlc_count} invalid</span>
                          <span className="mx-1 text-muted-foreground">·</span>
                          <span className="text-muted-foreground">{series.synthetic_count} synthetic</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="divide-y divide-border/60 md:hidden">
                {overview.instruments.map((series) => (
                  <div key={`${series.asset}-${series.timeframe}`} className="space-y-2 px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold text-sm text-foreground">{series.asset}<span className="ml-2 text-xs font-normal text-muted-foreground">{series.timeframe}</span></div>
                      <Badge variant={freshnessVariant(series.freshness)}>{series.freshness}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                      <span className="text-muted-foreground">Candles <strong className="ml-1 text-foreground">{series.candle_count.toLocaleString()}</strong></span>
                      <span className="text-muted-foreground">Latest age <strong className="ml-1 text-foreground">{formatAge(series.age_hours)}</strong></span>
                      <span className="text-muted-foreground">First <strong className="ml-1 font-medium text-foreground">{formatTimestamp(series.first_timestamp)}</strong></span>
                      <span className="text-muted-foreground">Latest <strong className="ml-1 font-medium text-foreground">{formatTimestamp(series.latest_timestamp)}</strong></span>
                      <span className="text-muted-foreground">Invalid OHLC <strong className={series.invalid_ohlc_count > 0 ? "ml-1 text-destructive" : "ml-1 text-foreground"}>{series.invalid_ohlc_count}</strong></span>
                      <span className="text-muted-foreground">Synthetic <strong className="ml-1 text-foreground">{series.synthetic_count}</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
        Monitoring only. This panel does not generate trade signals or modify market data.
      </p>
    </section>
  );
}
