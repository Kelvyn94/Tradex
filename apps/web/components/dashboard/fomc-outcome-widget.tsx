import { Landmark, Info } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FeedOffline } from "@/components/data-engine/feed-offline";
import { apiFetch } from "@/lib/api-client";

interface FOMCOutcome {
  available: boolean;
  meetingDate?: string;
  rateDecisionSummary?: string;
  stance?: "HAWKISH" | "DOVISH" | "NEUTRAL" | null;
  confidence?: number | null;
  rationale?: string | null;
  keyPhrases?: string[] | null;
  stanceError?: string | null;
  error?: string;
}
const STANCE_STYLE: Record<string, { label: string; variant: "destructive" | "success" | "warning" }> = {
  HAWKISH: { label: "Hawkish", variant: "destructive" },
  DOVISH: { label: "Dovish", variant: "success" },
  NEUTRAL: { label: "Neutral", variant: "warning" },
};
async function getFOMCOutcome(): Promise<FOMCOutcome | null> {
  try {
    const response = await apiFetch("/fomc/latest");
    if (!response.ok) return null;
    const body = await response.json();
    return (body?.data as FOMCOutcome | undefined) ?? null;
  } catch {
    return null;
  }
}

/** Rate decision is sourced data; hawkish/dovish stance is a model interpretation of statement wording. */
export async function FOMCOutcomeWidget() {
  const outcome = await getFOMCOutcome();
  if (!outcome || !outcome.available) {
    return <FeedOffline title="FOMC outcome unavailable" description={outcome?.error ?? "Fed statement/rate-decision data is currently unavailable."} />;
  }
  const stanceStyle = outcome.stance ? STANCE_STYLE[outcome.stance] : null;
  return (
    <Card>
      <CardContent className="p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2"><Landmark className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold text-foreground">FOMC Outcome</h3></div>
          <span className="text-xs text-muted-foreground">Meeting: {outcome.meetingDate || "Date unavailable"}</span>
        </div>
        <p className="text-sm text-foreground">{outcome.rateDecisionSummary || "Rate decision summary unavailable."}</p>
        <div className="mt-3">
          {stanceStyle ? <div className="flex flex-wrap items-start gap-2">
            <Badge variant={stanceStyle.variant} className="shrink-0">{stanceStyle.label}{typeof outcome.confidence === "number" && ` (${Math.round(outcome.confidence * 100)}%)`}</Badge>
            {outcome.rationale && <p className="text-xs text-muted-foreground">{outcome.rationale}</p>}
          </div> : <p className="text-xs text-muted-foreground">Hawkish/dovish interpretation unavailable{outcome.stanceError ? `: ${outcome.stanceError}` : "."}</p>}
        </div>
        {outcome.keyPhrases && outcome.keyPhrases.length > 0 && <ul className="mt-2 space-y-0.5">{outcome.keyPhrases.map((phrase, i) => <li key={i} className="text-xs italic text-muted-foreground/80">&ldquo;{phrase}&rdquo;</li>)}</ul>}
        <p className="mt-3 flex items-start gap-1.5 border-t border-border pt-2 text-[10px] text-muted-foreground"><Info className="mt-0.5 h-3 w-3 shrink-0" /> Rate decision: FRED rate data. Stance: AI interpretation of statement language, not an official Fed classification or trading signal.</p>
      </CardContent>
    </Card>
  );
}
