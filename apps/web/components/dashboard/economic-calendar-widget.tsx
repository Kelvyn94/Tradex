import { CalendarClock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { FeedOffline } from "@/components/data-engine/feed-offline";
import { apiFetch } from "@/lib/api-client";

interface EconomicRelease {
  releaseId: number;
  name: string;
  date: string;
  source: string;
}
async function getUpcomingReleases(): Promise<EconomicRelease[] | null> {
  try {
    const response = await apiFetch("/calendar/upcoming");
    if (!response.ok) return null;
    const body = await response.json();
    return (body?.data as EconomicRelease[] | undefined) ?? null;
  } catch {
    return null;
  }
}
function formatReleaseDate(value: string) {
  const parsed = new Date(`${value}T12:00:00-05:00`);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", timeZone: "America/New_York" });
}

/** FRED scheduled dates for selected high-impact US statistical releases; not a complete event calendar. */
export async function EconomicCalendarWidget() {
  const releases = await getUpcomingReleases();
  if (!releases || releases.length === 0) {
    return <FeedOffline title="Economic calendar offline" description="Upcoming release data is currently unavailable." />;
  }
  return (
    <Card>
      <CardContent className="p-4">
        <div className="mb-3 flex items-center gap-2"><CalendarClock className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold text-foreground">Upcoming US Releases</h3></div>
        <ul className="space-y-3">
          {releases.slice(0, 8).map((release, idx) => (
            <li key={`${release.releaseId}-${release.date}-${idx}`} className="flex flex-col gap-0.5 text-xs sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <span className="min-w-0 flex-1 text-foreground">{release.name}</span>
              <span className="tabular-price shrink-0 text-muted-foreground">{formatReleaseDate(release.date)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 border-t border-border pt-2 text-[10px] text-muted-foreground">Source: {releases[0]?.source || "FRED"} · Scheduled dates in US Eastern time. Selected releases only; not a full economic or central-bank calendar.</p>
      </CardContent>
    </Card>
  );
}
