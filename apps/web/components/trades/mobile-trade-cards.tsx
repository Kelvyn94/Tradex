"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { Trade } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MobileTradeCardsProps {
  trades: Trade[];
  onEdit: (trade: Trade) => void;
  onDelete: (id: number) => void;
}

const amount = (value: number) => (Number.isFinite(value) ? value.toFixed(2) : "0.00");

export function MobileTradeCards({ trades, onEdit, onDelete }: MobileTradeCardsProps) {
  if (!trades.length) {
    return <div className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-10 text-center text-xs text-muted-foreground">No trades match these filters. Adjust your filters or record a new trade.</div>;
  }

  return (
    <div className="space-y-2.5 lg:hidden">
      {trades.map((trade) => {
        const pnl = Number(trade.pnl) || 0;
        const positive = pnl >= 0;
        return (
          <article key={trade.id} className="rounded-xl border border-border/90 bg-card p-3.5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold tracking-wide text-foreground">{trade.instrument || "Unknown instrument"}</h3>
                  <span className={cn("rounded-md px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider", trade.direction === "Long" ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500")}>{trade.direction || "—"}</span>
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">{trade.date || "Date unavailable"}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className={cn("tabular-price text-sm font-bold", positive ? "text-emerald-500" : "text-rose-500")}>{positive ? "+" : ""}{amount(pnl)}</p>
                <p className={cn("mt-0.5 text-[10px] font-semibold tabular-nums", positive ? "text-emerald-500/80" : "text-rose-500/80")}>{positive ? "+" : ""}{amount(Number(trade.pnl_percentage) || 0)}%</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border/70 pt-3">
              <div><p className="text-[9px] uppercase tracking-wider text-muted-foreground">Entry</p><p className="mt-1 tabular-price text-xs text-foreground">{Number(trade.entry).toFixed(4)}</p></div>
              <div><p className="text-[9px] uppercase tracking-wider text-muted-foreground">Exit</p><p className="mt-1 tabular-price text-xs text-foreground">{Number(trade.exit).toFixed(4)}</p></div>
              <div><p className="text-[9px] uppercase tracking-wider text-muted-foreground">Size</p><p className="mt-1 tabular-price text-xs text-foreground">{trade.size}</p></div>
            </div>
            <div className="mt-3 flex items-center justify-end gap-2">
              <button type="button" onClick={() => onEdit(trade)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border px-3 text-[11px] font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Pencil className="h-3.5 w-3.5" /> Edit</button>
              <button type="button" onClick={() => onDelete(trade.id)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-rose-500/20 px-3 text-[11px] font-semibold text-rose-500 transition hover:bg-rose-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
