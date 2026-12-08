"use client";

import * as React from "react";
import {
  Newspaper, Clock3, Database, Gauge, Users, Link2, CalendarDays,
  TrendingUp, TrendingDown, Minus, AlertTriangle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { clientApi } from "@/lib/client-api";
import { cn } from "@/lib/utils";
import { MarketAssetIcon } from "@/components/data-engine/market-asset-icon";

type Period = "daily" | "weekly";
type SectionKey = "macro" | "cot" | "correlation" | "calendar";
interface BriefSection { available: boolean; text: string; }
interface BriefData {
  period: Period;
  generatedAt: string;
  sections: Record<SectionKey, BriefSection>;
}
interface MacroSeries {
  label: string; ticker: string; value: number; change: number;
  changePercent: number; direction: "up" | "down" | "flat"; asOf: string;
}
interface MacroData {
  series: Partial<Record<"DXY" | "US10Y" | "VIX", MacroSeries>>;
  riskRegime: "RISK_ON" | "ELEVATED" | "RISK_OFF" | null;
  riskRegimeCaveat: string | null;
}
interface COTPosition {
  asset: string; reportDate: string;
  commercial: { net: number };
  nonCommercial: { net: number };
}
interface CorrelationPair {
  asset1: string; asset2: string; correlation: number; type: "POSITIVE" | "NEGATIVE";
}
interface CorrelationData { strongCorrelations: CorrelationPair[]; }
interface LatestPrice { close?: number; }
const PRICE_ASSETS = ["EURUSD", "GBPUSD", "XAUUSD", "XAGUSD", "XAUEUR", "XAUGBP"] as const;

const REGIMES = [
  { key: "RISK_ON", label: "Risk-On", tone: "success" as const },
  { key: "ELEVATED", label: "Elevated", tone: "warning" as const },
  { key: "RISK_OFF", label: "Risk-Off", tone: "destructive" as const },
];
const ASSET_LABELS: Record<string, string> = {
  XAUUSD: "Gold", XAGUSD: "Silver", EURUSD: "EUR", GBPUSD: "GBP",
};

async function safeFetch<T>(path: string): Promise<T | null> {
  try {
    const body = await clientApi<{ data?: T } & T>(path);
    return (body as { data?: T }).data ?? body as T;
  } catch {
    return null;
  }
}
function formatTimestamp(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleString(undefined, {
    year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}
function Direction({ direction }: { direction: MacroSeries["direction"] }) {
  if (direction === "up") return <TrendingUp className="h-3 w-3" />;
  if (direction === "down") return <TrendingDown className="h-3 w-3" />;
  return <Minus className="h-3 w-3" />;
}
function MacroPanel({ data }: { data: MacroData | null }) {
  const regime = REGIMES.find((item) => item.key === data?.riskRegime);
  const items = [
    { key: "DXY", value: data?.series?.DXY, format: (v: number) => v.toFixed(2) },
    { key: "US 10Y", value: data?.series?.US10Y, format: (v: number) => `${v.toFixed(2)}%` },
    { key: "VIX", value: data?.series?.VIX, format: (v: number) => v.toFixed(2) },
  ];
  return (
    <section className="rounded-lg border border-border p-3">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2"><Gauge className="h-4 w-4 text-primary" /><h4 className="text-sm font-semibold">Macro conditions</h4></div>
        <Badge variant={regime?.tone ?? "outline"}>{regime?.label ?? "Regime unavailable"}</Badge>
      </div>
      <div className="mb-4 grid grid-cols-3 gap-1.5" aria-label={`Macro regime: ${regime?.label ?? "unavailable"}`}>
        {REGIMES.map((item) => {
          const active = item.key === data?.riskRegime;
          return <div key={item.key} className="min-w-0 rounded-md bg-muted/50 px-1.5 py-2 text-center">
            <div className={cn("mx-auto mb-1.5 h-1.5 w-full rounded-full", active ? item.key === "RISK_ON" ? "bg-success" : item.key === "ELEVATED" ? "bg-warning" : "bg-destructive" : "bg-border")} />
            <span className={cn("text-[10px] font-medium", active ? "text-foreground" : "text-muted-foreground")}>{item.label}</span>
          </div>;
        })}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {items.map((item) => <div key={item.key} className="rounded-md bg-muted/35 p-2 text-center">
          <p className="text-[10px] font-semibold text-muted-foreground">{item.key}</p>
          {item.value ? <>
            <p className="mt-1 text-base font-bold tabular-nums text-foreground">{item.format(item.value.value)}</p>
            <p className={cn("mt-1 flex items-center justify-center gap-1 text-[10px]", item.value.direction === "up" ? "text-success" : item.value.direction === "down" ? "text-destructive" : "text-muted-foreground")}>
              <Direction direction={item.value.direction} />{item.value.changePercent >= 0 ? "+" : ""}{item.value.changePercent.toFixed(2)}%
            </p>
          </> : <p className="mt-2 text-xs text-muted-foreground">—</p>}
        </div>)}
      </div>
      {data?.riskRegimeCaveat && <p className="mt-3 flex items-start gap-1.5 rounded-md border border-warning/30 bg-warning/5 p-2 text-[11px] leading-relaxed text-muted-foreground"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />{data.riskRegimeCaveat}</p>}
      <p className="mt-3 text-[10px] text-muted-foreground">Data Engine · Regime is contextual, not a trade signal.</p>
    </section>
  );
}
function MarketPricesPanel({ prices }: { prices: Record<string, number | null> }) {
  return (
    <section className="rounded-lg border border-border p-3">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" /><h4 className="text-sm font-semibold">Market prices</h4></div>
        <Badge variant="outline">6 instruments</Badge>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {PRICE_ASSETS.map((asset) => {
          const price = prices[asset];
          const digits = asset.startsWith("XAU") || asset === "XAGUSD" ? 2 : 4;
          return (
            <div key={asset} className="min-w-0 rounded-md bg-muted/35 p-2">
              <div className="flex items-center gap-1.5"><MarketAssetIcon asset={asset} /><span className="truncate text-[10px] font-semibold text-muted-foreground">{asset}</span></div>
              <p className="mt-1.5 truncate font-mono text-sm font-bold tabular-nums text-foreground">{typeof price === "number" && Number.isFinite(price) ? price.toFixed(digits) : "—"}</p>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">Data Engine · Latest available candle close; may be delayed.</p>
    </section>
  );
}
function netLabel(value: number) { return value > 0 ? "Net long" : value < 0 ? "Net short" : "Neutral"; }
function CotRing({ value, max }: { value: number; max: number }) {
  const radius = 23;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, Math.abs(value) / max) * circumference;
  const tone = value > 0 ? "text-success" : value < 0 ? "text-destructive" : "text-muted-foreground";
  const compactValue = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(Math.abs(value));
  return (
    <div className="flex min-w-0 flex-col items-center rounded-md bg-muted/30 px-2 py-2" title={`${value.toLocaleString()} net contracts · ${netLabel(value)}`}>
      <svg viewBox="0 0 56 56" className="h-14 w-14" role="img" aria-label={`${value.toLocaleString()} net contracts, ${netLabel(value)}`}>
        <circle cx="28" cy="28" r={radius} fill="none" stroke="currentColor" strokeWidth="4" className="text-border" />
        {value !== 0 && <circle cx="28" cy="28" r={radius} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${progress} ${circumference}`} transform="rotate(-90 28 28)" className={tone} />}
        <text x="28" y="31" textAnchor="middle" fill="currentColor" className="text-[9px] font-bold tabular-nums">{compactValue}</text>
      </svg>
      <span className={cn("mt-1 text-[10px] font-semibold tabular-nums", tone)}>{value > 0 ? "+" : ""}{value.toLocaleString()}</span>
      <span className="mt-0.5 text-[10px] text-muted-foreground">{netLabel(value)}</span>
    </div>
  );
}
function CotPanel({ data }: { data: COTPosition[] | null }) {
  const positions = data?.slice(0, 4) ?? [];
  const max = Math.max(1, ...positions.flatMap((p) => [Math.abs(p.commercial?.net ?? 0), Math.abs(p.nonCommercial?.net ?? 0)]));
  const date = positions[0]?.reportDate;
  return <section className="rounded-lg border border-border p-3">
    <div className="mb-1 flex items-center justify-between gap-2"><div className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /><h4 className="text-sm font-semibold">Institutional positioning</h4></div><Badge variant={positions.length ? "success" : "outline"}>{positions.length ? "COT available" : "Unavailable"}</Badge></div>
    <p className="mb-3 text-[10px] text-muted-foreground">NET CONTRACTS · {date ? `REPORT WEEK ${date}` : "WEEKLY REPORT"}</p>
    {positions.length ? <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-semibold tracking-wide text-muted-foreground"><span>COMMERCIALS</span><span>SPECULATORS</span></div>
      {positions.map((p) => {
        const comm = p.commercial?.net ?? 0;
        const spec = p.nonCommercial?.net ?? 0;
        return <div key={p.asset} className="space-y-2 rounded-md border border-border/70 p-2">
          <div className="flex items-center gap-2"><MarketAssetIcon asset={p.asset} /><p className="text-xs font-semibold text-foreground">{ASSET_LABELS[p.asset] ?? p.asset}</p><span className="text-[10px] text-muted-foreground">{p.asset}</span></div>
          <div className="grid grid-cols-2 gap-2">
            <CotRing value={comm} max={max} />
            <CotRing value={spec} max={max} />
          </div>
        </div>;
      })}
      <p className="text-[10px] text-muted-foreground">Circle length shows relative net positioning across the displayed assets.</p>
    </div> : <p className="py-3 text-xs text-muted-foreground">CFTC positioning data is currently unavailable.</p>}
    <p className="mt-3 border-t border-border pt-2 text-[10px] text-muted-foreground">CFTC · Weekly COT report · Net contracts, not live order flow.</p>
  </section>;
}
function CorrelationPanel({ data }: { data: CorrelationData | null }) {
  const pairs = data?.strongCorrelations?.slice(0, 3) ?? [];
  return <section className="rounded-lg border border-border p-3">
    <div className="mb-3 flex items-center justify-between gap-2"><div className="flex items-center gap-2"><Link2 className="h-4 w-4 text-primary" /><h4 className="text-sm font-semibold">Cross-asset relationships</h4></div><Badge variant={data ? "success" : "outline"}>{data ? "Available" : "Unavailable"}</Badge></div>
    <p className="mb-3 text-[10px] text-muted-foreground">STRONGEST CORRELATIONS</p>
    {pairs.length ? <div className="space-y-3">{pairs.map((pair) => <div key={`${pair.asset1}-${pair.asset2}`}>
      <div className="mb-1 flex items-center justify-between gap-2"><span className="text-xs font-medium text-foreground">{pair.asset1} / {pair.asset2}</span><span className={cn("text-sm font-bold tabular-nums", pair.type === "POSITIVE" ? "text-success" : "text-destructive")}>{pair.correlation.toFixed(2)}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-muted"><div className={cn("h-full rounded-full", pair.type === "POSITIVE" ? "bg-success" : "bg-destructive")} style={{ width: `${Math.min(1, Math.abs(pair.correlation)) * 100}%` }} /></div>
      <p className="mt-1 text-[10px] text-muted-foreground">{pair.type === "POSITIVE" ? "Positive" : "Negative"} relationship</p>
    </div>)}</div> : <p className="py-3 text-xs text-muted-foreground">Correlation data is currently unavailable.</p>}
    <p className="mt-3 border-t border-border pt-2 text-[10px] text-muted-foreground">Data Engine · Co-movement is not causation.</p>
  </section>;
}
function CalendarPanel({ section }: { section: BriefSection }) {
  return <section className="rounded-lg border border-border p-3">
    <div className="mb-2 flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" /><h4 className="text-sm font-semibold">Upcoming catalysts</h4><Badge className="ml-auto" variant={section.available ? "success" : "outline"}>{section.available ? "Available" : "Unavailable"}</Badge></div>
    <p className="text-xs leading-relaxed text-muted-foreground">{section.text}</p>
    <p className="mt-2 text-[10px] text-muted-foreground">FRED · Selected scheduled US statistical releases</p>
  </section>;
}

// Visual market summary built from the same existing authenticated feeds; no new backend data or scoring.
export function MarketBriefWidget() {
  const [period, setPeriod] = React.useState<Period>("daily");
  const [brief, setBrief] = React.useState<BriefData | null>(null);
  const [macro, setMacro] = React.useState<MacroData | null>(null);
  const [cot, setCot] = React.useState<COTPosition[] | null>(null);
  const [correlation, setCorrelation] = React.useState<CorrelationData | null>(null);
  const [prices, setPrices] = React.useState<Record<string, number | null>>({});
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    Promise.all([
      safeFetch<BriefData>(`/brief?period=${period}`),
      safeFetch<MacroData>("/data-engine/macro"),
      safeFetch<COTPosition[]>("/data-engine/cot"),
      safeFetch<CorrelationData>("/data-engine/correlation"),
      Promise.all(PRICE_ASSETS.map((asset) => safeFetch<LatestPrice>(`/data-engine/price/${asset}`))),
    ]).then(([briefResult, macroResult, cotResult, correlationResult, priceResults]) => {
      if (cancelled) return;
      setBrief(briefResult);
      setMacro(macroResult);
      setCot(cotResult);
      setCorrelation(correlationResult);
      setPrices(Object.fromEntries(PRICE_ASSETS.map((asset, index) => [asset, priceResults[index]?.close ?? null])));
      setError(!briefResult && !macroResult && !cotResult && !correlationResult && priceResults.every((item) => !item));
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [period]);

  const feedAvailability = [
    Boolean(macro?.series && Object.values(macro.series).some(Boolean)),
    Array.isArray(cot) && cot.length > 0,
    Array.isArray(correlation?.strongCorrelations),
    Boolean(brief?.sections?.calendar?.available),
  ];
  const availableCount = feedAvailability.filter(Boolean).length;
  const generatedAt = brief?.generatedAt ? formatTimestamp(brief.generatedAt) : null;

  return <Card><CardContent className="p-3 sm:p-5">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2"><Newspaper className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold text-foreground">Market Brief</h3><Badge variant="outline" className="text-[10px]">Live data context</Badge></div>
      <div className="flex rounded-md border border-border p-0.5">{(["daily", "weekly"] as const).map((value) => <button key={value} type="button" onClick={() => setPeriod(value)} aria-pressed={period === value} className={cn("rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors", period === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{value}</button>)}</div>
    </div>
    {loading && <p className="py-6 text-center text-sm text-muted-foreground">Loading market conditions...</p>}
    {!loading && error && <p className="py-6 text-center text-sm text-muted-foreground">Market data is currently unavailable.</p>}
    {!loading && !error && <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted/35 px-3 py-2">
        <div><p className="text-[10px] uppercase tracking-wide text-muted-foreground">Feed coverage</p><p className="text-sm font-semibold text-foreground">{availableCount}/4 feeds</p></div>
        <div className="h-1.5 w-28 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${availableCount / 4 * 100}%` }} /></div>
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <MacroPanel data={macro} />
          <CorrelationPanel data={correlation} />
          <MarketPricesPanel prices={prices} />
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <CotPanel data={cot} />
          {brief?.sections?.calendar && <CalendarPanel section={brief.sections.calendar} />}
        </div>
      </div>
      {availableCount < 4 && <p className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning/5 p-2 text-[11px] text-muted-foreground"><AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />Some feeds unavailable.</p>}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[10px] text-muted-foreground"><span className="flex items-center gap-1"><Database className="h-3 w-3" /> Existing Tradex feeds · no directional forecast</span>{generatedAt && <span className="flex items-center gap-1"><Clock3 className="h-3 w-3" /> Brief generated {generatedAt}</span>}</div>
      <p className="text-[10px] leading-relaxed text-muted-foreground">COT updates weekly. Context only; not a trade signal.</p>
    </div>}
  </CardContent></Card>;
}
