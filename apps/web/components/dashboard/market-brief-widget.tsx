"use client";

import * as React from "react";
import {
  Newspaper, Clock3, Database, ClipboardCheck, CheckCircle2,
  Circle, ShieldAlert, CalendarDays, Gauge, Users, Link2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { clientApi, ApiError } from "@/lib/client-api";
import { cn } from "@/lib/utils";

type Period = "daily" | "weekly";
type SectionKey = "macro" | "cot" | "correlation" | "calendar";

interface BriefSection {
  available: boolean;
  text: string;
}
interface BriefData {
  period: Period;
  generatedAt: string;
  sections: Record<SectionKey, BriefSection>;
}

const SECTION_META: Record<SectionKey, { label: string; source: string; icon: React.ElementType; group: "conditions" | "catalysts" }> = {
  macro: { label: "Macro conditions", source: "Data Engine · DXY / US10Y / VIX", icon: Gauge, group: "conditions" },
  cot: { label: "Institutional positioning", source: "CFTC · weekly COT report", icon: Users, group: "conditions" },
  correlation: { label: "Cross-asset relationships", source: "Data Engine · correlation matrix", icon: Link2, group: "conditions" },
  calendar: { label: "Upcoming catalysts", source: "FRED · scheduled releases", icon: CalendarDays, group: "catalysts" },
};

const CHECKLIST = [
  "Review high-impact releases before planning an entry",
  "Confirm the timestamps and reporting dates of market data",
  "Check positioning and avoid treating weekly COT as live flow",
  "Review correlated exposure across open positions",
  "Define entry, invalidation level and maximum risk",
];

function formatTimestamp(value: string): string | null {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(undefined, {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function SectionRow({ sectionKey, section }: { sectionKey: SectionKey; section: BriefSection }) {
  const meta = SECTION_META[sectionKey];
  const Icon = meta.icon;
  return (
    <li className="border-b border-border/70 pb-3 last:border-0 last:pb-0">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-primary" />
        <span className="text-sm font-semibold text-foreground">{meta.label}</span>
        <Badge variant={section.available ? "success" : "outline"} className="ml-auto text-[10px]">
          {section.available ? "Available" : "Unavailable"}
        </Badge>
      </div>
      <p className={cn("text-sm leading-relaxed", section.available ? "text-muted-foreground" : "text-muted-foreground/60 italic")}>
        {section.text}
      </p>
      <p className="mt-1 text-[10px] text-muted-foreground">{meta.source}</p>
    </li>
  );
}

// Rules-based summary of existing feeds; it is not an AI forecast or trade recommendation.
export function MarketBriefWidget() {
  const [period, setPeriod] = React.useState<Period>("daily");
  const [brief, setBrief] = React.useState<BriefData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [checked, setChecked] = React.useState<number[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    clientApi<{ success: boolean; data: BriefData }>(`/brief?period=${period}`)
      .then((res) => { if (!cancelled) setBrief(res.data); })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Failed to load brief");
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [period]);

  const generatedAt = brief ? formatTimestamp(brief.generatedAt) : null;
  const keys = brief ? (Object.keys(SECTION_META) as SectionKey[]) : [];
  const availableCount = brief ? keys.filter((key) => brief.sections[key]?.available).length : 0;
  const unavailableCount = keys.length - availableCount;
  const conditions = keys.filter((key) => SECTION_META[key].group === "conditions");
  const catalysts = keys.filter((key) => SECTION_META[key].group === "catalysts");
  const toggleCheck = (index: number) => {
    setChecked((current) => current.includes(index)
      ? current.filter((item) => item !== index)
      : [...current, index]);
  };

  return (
    <Card>
      <CardContent className="p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Newspaper className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Market Brief</h3>
            <Badge variant="outline" className="text-[10px]">Rules-based</Badge>
          </div>
          <div className="flex rounded-md border border-border p-0.5">
            {(["daily", "weekly"] as const).map((p) => (
              <button key={p} type="button" onClick={() => { setPeriod(p); setChecked([]); }}
                aria-pressed={period === p}
                className={cn("rounded px-2.5 py-1 text-xs font-medium capitalize transition-colors",
                  period === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                {p}
              </button>
            ))}
          </div>
        </div>

        {loading && <p className="py-6 text-center text-sm text-muted-foreground">Loading market preparation brief...</p>}
        {!loading && error && <p className="py-6 text-center text-sm text-muted-foreground">Market brief is currently unavailable.</p>}

        {!loading && !error && brief && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div className="rounded-lg border border-border p-3">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Feed coverage</p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{availableCount}/{keys.length}</p>
                <p className="text-[10px] text-muted-foreground">Available sections</p>
              </div>
              <div className="rounded-lg border border-border p-3">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Data gaps</p>
                <p className={cn("mt-1 text-lg font-semibold tabular-nums", unavailableCount ? "text-warning" : "text-success")}>{unavailableCount}</p>
                <p className="text-[10px] text-muted-foreground">Unavailable sections</p>
              </div>
              <div className="col-span-2 rounded-lg border border-border p-3 sm:col-span-1">
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Brief horizon</p>
                <p className="mt-1 text-lg font-semibold capitalize text-foreground">{period}</p>
                <p className="text-[10px] text-muted-foreground">{period === "daily" ? "2-day catalyst window" : "7-day catalyst window"}</p>
              </div>
            </div>

            {unavailableCount > 0 && (
              <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/5 p-3">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {unavailableCount} feed section{unavailableCount === 1 ? " is" : "s are"} unavailable. Treat this brief as incomplete and verify missing information from the original provider before making a trading decision.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <section className="rounded-lg border border-border p-3">
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Market conditions</h4>
                <ul className="space-y-3">
                  {conditions.map((key) => <SectionRow key={key} sectionKey={key} section={brief.sections[key]} />)}
                </ul>
              </section>
              <section className="rounded-lg border border-border p-3">
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">Catalysts & events</h4>
                <ul className="space-y-3">
                  {catalysts.map((key) => <SectionRow key={key} sectionKey={key} section={brief.sections[key]} />)}
                </ul>
                <p className="mt-3 border-t border-border pt-2 text-[10px] leading-relaxed text-muted-foreground">
                  The calendar contains selected US statistical releases only. It is not a complete central-bank, geopolitical or global event calendar.
                </p>
              </section>
            </div>

            <section className="rounded-lg border border-border p-3">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-primary" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Pre-trade checklist</h4>
                </div>
                <Badge variant={checked.length === CHECKLIST.length ? "success" : "outline"} className="text-[10px]">
                  {checked.length}/{CHECKLIST.length} complete
                </Badge>
              </div>
              <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(checked.length / CHECKLIST.length) * 100}%` }} />
              </div>
              <ul className="space-y-2">
                {CHECKLIST.map((item, index) => {
                  const done = checked.includes(index);
                  return (
                    <li key={item}>
                      <button type="button" onClick={() => toggleCheck(index)} aria-pressed={done}
                        className="flex w-full items-start gap-2.5 rounded-md p-1.5 text-left hover:bg-muted/50">
                        {done ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />}
                        <span className={cn("text-xs leading-relaxed", done ? "text-muted-foreground line-through" : "text-foreground")}>{item}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-[10px] text-muted-foreground">Checklist progress is temporary and resets when you change the brief period or reload the page.</p>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><Database className="h-3 w-3" /> Existing feeds · no directional forecast</span>
              {generatedAt && <span className="flex items-center gap-1"><Clock3 className="h-3 w-3" /> Generated {generatedAt}</span>}
            </div>
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              This is a market-preparation aid, not investment advice. The generated timestamp is not the same as the publication or last-update time of each underlying dataset.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
