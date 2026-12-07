import { TrendingUp, TrendingDown, Minus, Gauge, AlertTriangle, Clock3 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FeedOffline } from "@/components/data-engine/feed-offline";
import { fetchDataEngine } from "@/lib/data-engine";
import { cn } from "@/lib/utils";

interface MacroSeries {
  label: string; ticker: string; value: number; change: number;
  changePercent: number; direction: "up" | "down" | "flat"; asOf: string;
}
interface MacroData {
  series: Partial<Record<"DXY" | "US10Y" | "VIX", MacroSeries>>;
  riskRegime: "RISK_ON" | "ELEVATED" | "RISK_OFF" | null;
  riskRegimeCaveat: string | null;
}
const REGIME_LABEL: Record<string, { text: string; tone: "success" | "warning" | "destructive" }> = {
  RISK_ON: { text: "Risk-On", tone: "success" },
  ELEVATED: { text: "Elevated", tone: "warning" },
  RISK_OFF: { text: "Risk-Off", tone: "destructive" },
};
function DirectionIcon({ direction }: { direction: MacroSeries["direction"] }) {
  if (direction === "up") return <TrendingUp className="h-3 w-3" />;
  if (direction === "down") return <TrendingDown className="h-3 w-3" />;
  return <Minus className="h-3 w-3" />;
}
function formatAsOf(value?: string) {
  if (!value) return "Timestamp not supplied";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

/** DXY, US 10Y yield and VIX snapshot. Risk regime is a heuristic, not a trade signal. */
export async function MacroRegimeStrip() {
  const macro = await fetchDataEngine<MacroData>("/macro");
  if (!macro || !macro.series) return <FeedOffline title="Macro context offline" description="DXY / Treasury yield / VIX data is currently unavailable." />;

  const { DXY, US10Y, VIX } = macro.series;
  const regime = macro.riskRegime ? REGIME_LABEL[macro.riskRegime] : null;
  const items: Array<{ key: string; series: MacroSeries | undefined; format: (v: number) => string }> = [
    { key: "DXY", series: DXY, format: (v) => v.toFixed(2) },
    { key: "US10Y", series: US10Y, format: (v) => `${v.toFixed(2)}%` },
    { key: "VIX", series: VIX, format: (v) => v.toFixed(2) },
  ];
  return (
    <Card>
      <CardContent className="p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2"><Gauge className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold text-foreground">Macro Regime</h3></div>
          {regime && <Badge variant={regime.tone} className="text-xs">{regime.text}</Badge>}
        </div>
        {macro.riskRegimeCaveat && <p className="mb-3 flex items-start gap-1.5 rounded-md border border-warning/30 bg-warning/10 px-2.5 py-1.5 text-xs text-warning"><AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />{macro.riskRegimeCaveat}</p>}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {items.map(({ key, series, format }) => (
            <div key={key} className="rounded-lg border border-border p-2 text-center sm:p-3">
              <p className="mb-1 text-xs font-bold text-foreground">{key}</p>
              {series ? <>
                <p className="tabular-price text-sm font-semibold text-foreground">{format(series.value)}</p>
                <p className={cn("mt-1 flex items-center justify-center gap-1 text-xs", series.direction === "up" ? "text-success" : series.direction === "down" ? "text-destructive" : "text-muted-foreground")}>
                  <DirectionIcon direction={series.direction} />{series.changePercent >= 0 ? "+" : ""}{series.changePercent.toFixed(2)}%
                </p>
                <p className="mt-1 text-[10px] text-muted-foreground">{formatAsOf(series.asOf)}</p>
              </> : <p className="text-sm text-muted-foreground">Unavailable</p>}
            </div>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-1 border-t border-border pt-2 text-[10px] text-muted-foreground"><Clock3 className="h-3 w-3" /> Data Engine snapshot · timestamps shown per series · regime is a contextual heuristic, not a directional forecast.</p>
      </CardContent>
    </Card>
  );
}
