import Link from "next/link";
import { Link2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { FeedOffline } from "@/components/data-engine/feed-offline";
import { fetchDataEngine } from "@/lib/data-engine";
import { cn } from "@/lib/utils";

interface StrongCorrelation {
  asset1: string;
  asset2: string;
  correlation: number;
  strength: string;
  type: "POSITIVE" | "NEGATIVE";
}
interface CorrelationData {
  assets: string[];
  matrix: number[][];
  strongCorrelations: StrongCorrelation[];
}

/** Lightweight summary of the Data Engine correlation matrix; coefficient is not a causal relationship. */
export async function CorrelationWidget() {
  const data = await fetchDataEngine<CorrelationData>("/correlation");
  if (!data || !Array.isArray(data.strongCorrelations)) {
    return <FeedOffline title="Correlation feed offline" description="Cross-asset correlation data is currently unavailable." />;
  }
  const topPairs = data.strongCorrelations.slice(0, 4);
  return (
    <Card>
      <CardContent className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2"><Link2 className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold text-foreground">Strongest Correlations</h3></div>
          <Link href="/correlation" className="text-xs text-primary hover:underline">Full matrix &rarr;</Link>
        </div>
        {topPairs.length === 0 ? <p className="text-xs text-muted-foreground">No strong correlations detected currently.</p> : (
          <ul className="space-y-2">
            {topPairs.map((p) => <li key={`${p.asset1}-${p.asset2}`} className="flex items-center justify-between text-xs">
              <span className="text-foreground">{p.asset1} / {p.asset2}</span>
              <span className={cn("tabular-price font-semibold", p.type === "POSITIVE" ? "text-success" : "text-destructive")}>{p.correlation.toFixed(2)}</span>
            </li>)}
          </ul>
        )}
        <p className="mt-3 border-t border-border pt-2 text-[10px] text-muted-foreground">Source: Tradex Data Engine · Correlation is historical co-movement, not causation. Lookback window and last-calculated time are not supplied by this feed.</p>
      </CardContent>
    </Card>
  );
}
