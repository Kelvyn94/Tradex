import { Coins } from "lucide-react";
import { cn } from "@/lib/utils";

type MarketAsset = "XAUUSD" | "XAGUSD" | "EURUSD" | "GBPUSD" | "XAUEUR" | "XAUGBP";

const ASSET_MARKS: Record<MarketAsset, [string, string]> = {
  XAUUSD: ["AU", "🇺🇸"],
  XAGUSD: ["AG", "🇺🇸"],
  EURUSD: ["🇪🇺", "🇺🇸"],
  GBPUSD: ["🇬🇧", "🇺🇸"],
  XAUEUR: ["AU", "🇪🇺"],
  XAUGBP: ["AU", "🇬🇧"],
};

function Mark({ value, metal }: { value: string; metal?: boolean }) {
  return (
    <span
      className={cn(
        "flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-card text-[10px] font-bold shadow-sm",
        metal === true && value === "AU" && "bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-700 text-amber-950",
        metal === true && value === "AG" && "bg-gradient-to-br from-slate-100 via-slate-300 to-slate-500 text-slate-800",
        !metal && "bg-muted text-foreground",
      )}
      aria-hidden="true"
    >
      {metal ? <Coins className="h-3.5 w-3.5" /> : value}
    </span>
  );
}

/** Compact overlapping instrument marks for metals and major FX pairs. */
export function MarketAssetIcon({ asset, className }: { asset: string; className?: string }) {
  const marks = ASSET_MARKS[asset as MarketAsset] ?? ["FX", ""];
  const isMetal = marks[0] === "AU" || marks[0] === "AG";
  return (
    <span className={cn("inline-flex items-center -space-x-2", className)} role="img" aria-label={asset}>
      <Mark value={marks[0]} metal={isMetal} />
      {marks[1] && <Mark value={marks[1]} />}
    </span>
  );
}
