"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Activity, Edit2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TradeFormDialog } from "./trade-form-dialog";
import { MobileTradeCards } from "./mobile-trade-cards";
import { createTrade, deleteTrade, updateTrade } from "@/lib/trades";
import { cn } from "@/lib/utils";
import type { Trade, TradeFormInput } from "@/lib/types";

interface FilterState { instrument: string; direction: string; dateFrom: string; dateTo: string }
interface TradesTableProps { initialTrades: Trade[] }
function formatNumber(value: number) { return Number.isFinite(value) ? value.toFixed(2) : "0.00"; }

export function TradesTable({ initialTrades }: TradesTableProps) {
  const router = useRouter();
  const [trades, setTrades] = React.useState(initialTrades);
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingTrade, setEditingTrade] = React.useState<Trade | null>(null);
  const [filter, setFilter] = React.useState<FilterState>({ instrument: "", direction: "", dateFrom: "", dateTo: "" });

  const filteredTrades = React.useMemo(() => trades.filter((trade) => {
    if (filter.instrument && !trade.instrument?.toLowerCase().includes(filter.instrument.toLowerCase())) return false;
    if (filter.direction && trade.direction !== filter.direction) return false;
    if (filter.dateFrom && trade.date < filter.dateFrom) return false;
    if (filter.dateTo && trade.date > filter.dateTo) return false;
    return true;
  }), [trades, filter]);

  const summary = React.useMemo(() => filteredTrades.reduce((result, trade) => {
    const pnl = Number(trade.pnl) || 0;
    result.net += pnl;
    if (pnl > 0) result.wins += 1;
    else if (pnl < 0) result.losses += 1;
    return result;
  }, { net: 0, wins: 0, losses: 0 }), [filteredTrades]);

  function clearFilters() {
    setFilter({ instrument: "", direction: "", dateFrom: "", dateTo: "" });
  }

  function handleFilterChange(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setFilter((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSave(input: TradeFormInput) {
    if (editingTrade) await updateTrade(editingTrade.id, input);
    else await createTrade(input);
    router.refresh();
    const response = await fetch("/api/proxy/trades", { credentials: "include" });
    if (response.ok) setTrades(await response.json());
    setEditingTrade(null);
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this trade? This cannot be undone.")) return;
    await deleteTrade(id);
    setTrades((previous) => previous.filter((trade) => trade.id !== id));
    router.refresh();
  }

  function editTrade(trade: Trade) {
    setEditingTrade(trade);
    setFormOpen(true);
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="section-eyebrow">Execution journal</p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">Trade Log</h1>
          <p className="mt-1 text-xs text-muted-foreground">Review, filter and manage your recorded executions.</p>
        </div>
        <Button onClick={() => { setEditingTrade(null); setFormOpen(true); }} className="w-full gap-2 sm:w-fit">
          <Plus className="h-4 w-4" /> New Trade
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="dashboard-panel min-w-0 p-3 sm:p-4">
          <p className="section-eyebrow">Filtered trades</p>
          <p className="mt-1 text-xl font-bold tabular-price text-foreground">{filteredTrades.length}</p>
        </div>
        <div className="dashboard-panel min-w-0 p-3 sm:p-4">
          <p className="section-eyebrow">Wins / losses</p>
          <p className="mt-1 text-xl font-bold tabular-price text-foreground"><span className="text-emerald-500">{summary.wins}</span><span className="px-1 text-muted-foreground">/</span><span className="text-rose-500">{summary.losses}</span></p>
        </div>
        <div className="dashboard-panel min-w-0 p-3 sm:p-4">
          <p className="section-eyebrow">Net P&L</p>
          <p className={cn("mt-1 truncate text-lg font-bold tabular-price sm:text-xl", summary.net >= 0 ? "text-emerald-500" : "text-rose-500")}>{summary.net >= 0 ? "+" : ""}{formatNumber(summary.net)}</p>
        </div>
      </div>

      <Card className="dashboard-panel">
        <CardContent className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="instrument-filter" className="text-xs">Instrument</Label>
            <Input id="instrument-filter" name="instrument" value={filter.instrument} onChange={handleFilterChange} placeholder="Search instrument..." className="h-10 text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="direction-filter" className="text-xs">Direction</Label>
            <select id="direction-filter" name="direction" value={filter.direction} onChange={handleFilterChange} className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">All directions</option><option value="Long">Long</option><option value="Short">Short</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="date-from" className="text-xs">Date From</Label>
            <Input id="date-from" name="dateFrom" type="date" value={filter.dateFrom} onChange={handleFilterChange} className="h-10 text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="date-to" className="text-xs">Date To</Label>
            <Input id="date-to" name="dateTo" type="date" value={filter.dateTo} onChange={handleFilterChange} className="h-10 text-sm" />
          </div>
          <div className="flex items-end sm:col-span-2 lg:col-span-4">
            <Button type="button" variant="outline" onClick={clearFilters} className="h-9 w-full gap-2 text-xs sm:w-auto"><RotateCcw className="h-3.5 w-3.5" /> Clear filters</Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between px-0.5 lg:hidden">
        <div className="flex items-center gap-2"><Activity className="h-4 w-4 text-primary" /><span className="text-xs font-semibold text-foreground">Execution history</span></div>
        <span className="text-[10px] tabular-nums text-muted-foreground">{filteredTrades.length} records</span>
      </div>
      <MobileTradeCards trades={filteredTrades} onEdit={editTrade} onDelete={handleDelete} />

      <Card className="dashboard-panel hidden overflow-hidden lg:block">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2"><Activity className="h-4 w-4 text-primary" /><span className="text-xs font-semibold text-foreground">Execution history</span></div>
          <span className="text-[10px] tabular-nums text-muted-foreground">{filteredTrades.length} records</span>
        </div>
        <CardContent className="overflow-x-auto p-0">
          <div className="min-w-[900px]">
            <Table>
              <TableHeader><TableRow>
                <TableHead className="bg-muted/60 text-[10px] uppercase tracking-wider">Date</TableHead>
                <TableHead className="bg-muted/60 text-[10px] uppercase tracking-wider">Instrument</TableHead>
                <TableHead className="bg-muted/60 text-[10px] uppercase tracking-wider">Direction</TableHead>
                <TableHead className="bg-muted/60 text-right text-[10px] uppercase tracking-wider">Entry</TableHead>
                <TableHead className="bg-muted/60 text-right text-[10px] uppercase tracking-wider">Exit</TableHead>
                <TableHead className="bg-muted/60 text-right text-[10px] uppercase tracking-wider">Size</TableHead>
                <TableHead className="bg-muted/60 text-right text-[10px] uppercase tracking-wider">P&L ($)</TableHead>
                <TableHead className="bg-muted/60 text-right text-[10px] uppercase tracking-wider">P&L (%)</TableHead>
                <TableHead className="bg-muted/60 text-center text-[10px] uppercase tracking-wider">Actions</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {filteredTrades.length === 0 ? (
                  <TableRow><TableCell colSpan={9} className="py-12 text-center text-muted-foreground">No trades found. Adjust your filters or record a new trade.</TableCell></TableRow>
                ) : filteredTrades.map((trade) => {
                  const pnl = Number(trade.pnl) || 0;
                  const pnlPct = Number(trade.pnl_percentage) || 0;
                  const isWin = pnl >= 0;
                  return (
                    <TableRow key={trade.id}>
                      <TableCell className="tabular-price text-xs text-muted-foreground">{trade.date || "—"}</TableCell>
                      <TableCell className="font-semibold text-foreground">{trade.instrument || "—"}</TableCell>
                      <TableCell><span className={trade.direction === "Long" ? "text-success" : "text-destructive"}>{trade.direction || "—"}</span></TableCell>
                      <TableCell className="tabular-price text-right text-muted-foreground">{Number(trade.entry).toFixed(4)}</TableCell>
                      <TableCell className="tabular-price text-right text-muted-foreground">{Number(trade.exit).toFixed(4)}</TableCell>
                      <TableCell className="tabular-price text-right text-muted-foreground">{trade.size}</TableCell>
                      <TableCell className={cn("tabular-price text-right font-bold", isWin ? "text-success" : "text-destructive")}>{isWin ? "+" : ""}{formatNumber(pnl)}</TableCell>
                      <TableCell className={cn("tabular-price text-right font-bold", isWin ? "text-success" : "text-destructive")}>{isWin ? "+" : ""}{formatNumber(pnlPct)}%</TableCell>
                      <TableCell><div className="flex items-center justify-center gap-1">
                        <button type="button" aria-label="Edit trade" onClick={() => editTrade(trade)} className="rounded p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-primary"><Edit2 className="h-3.5 w-3.5" /></button>
                        <button type="button" aria-label="Delete trade" onClick={() => handleDelete(trade.id)} className="rounded p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <TradeFormDialog open={formOpen} onOpenChange={(open) => { setFormOpen(open); if (!open) setEditingTrade(null); }} trade={editingTrade} onSave={handleSave} />
    </div>
  );
}
