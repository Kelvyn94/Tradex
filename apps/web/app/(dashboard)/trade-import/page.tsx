"use client";
import * as React from "react";
import { AlertTriangle, CheckCircle2, CloudUpload, FileSpreadsheet, FileUp, Info, Loader2, ShieldCheck, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { clientApi } from "@/lib/client-api";
import type { Trade } from "@/lib/types";

type Row = { row: number; date: string; instrument: string; direction: "Long" | "Short"; entry: number; exit: number; size: number; pnl: number | null; errors: string[]; duplicate: boolean };
type Detection = { broker: string; format: string; confidence: string };

function csvRows(source: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ""; let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (c === '"') { if (quoted && source[i + 1] === '"') { cell += '"'; i++; } else quoted = !quoted; }
    else if (c === "," && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((c === "\n" || c === "\r") && !quoted) { if (c === "\r" && source[i + 1] === "\n") i++; row.push(cell.trim()); if (row.some(Boolean)) rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  row.push(cell.trim()); if (row.some(Boolean)) rows.push(row); return rows;
}
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function column(headers: string[], names: string[]) { const hs = headers.map(norm); for (const n of names) { const i = hs.indexOf(norm(n)); if (i >= 0) return i; } return -1; }
function numeric(value: string) { const n = Number((value || "").replace(/[,\s]/g, "")); return Number.isFinite(n) ? n : NaN; }
function asDate(value: string) {
  const s = (value || "").trim(); const m = s.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  const d = new Date(s.replace(/\./g, "/")); return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}
function key(t: Pick<Row, "date" | "instrument" | "direction" | "entry" | "exit" | "size">) { return [t.date, t.instrument, t.direction, t.entry, t.exit, t.size].join("|"); }

function detect(name: string, headers: string[]): Detection {
  const joined = headers.map(norm).join("|"); const lower = name.toLowerCase();
  const broker = lower.includes("justmarket") ? "JustMarkets" : lower.includes("exness") ? "Exness" : lower.includes("hfm") || lower.includes("hotforex") ? "HFM" : "Broker not confirmed";
  const mt4 = ["ticket", "opentime", "closetime"].every((v) => joined.includes(v));
  const mt5 = ["position", "symbol"].every((v) => joined.includes(v)) && (joined.includes("deal") || joined.includes("order") || joined.includes("volume"));
  const compatible = ["symbol", "type"].every((v) => joined.includes(v)) && (joined.includes("openprice") || joined.includes("price")) && (joined.includes("volume") || joined.includes("size"));
  return { broker, format: mt5 ? "MetaTrader 5-style statement" : mt4 ? "MetaTrader 4-style statement" : compatible ? "MetaTrader-compatible CSV" : "Unrecognized CSV layout", confidence: mt4 || mt5 ? "Header pattern matched" : compatible ? "Partial header match" : "No supported header pattern" };
}
function mapRows(data: string[][], h: string[]): Row[] {
  const dateI = column(h, ["Open Time", "Open Date", "Date", "Time"]);
  const symbolI = column(h, ["Symbol", "Item", "Instrument", "Market"]);
  const typeI = column(h, ["Type", "Direction", "Side"]);
  const sizeI = column(h, ["Volume", "Size", "Lots"]);
  const entryI = column(h, ["Open Price", "Entry Price", "Entry", "Price"]);
  const closeI = column(h, ["Close Time", "Close Date"]);
  let exitI = column(h, ["Close Price", "Exit Price", "Exit"]);
  if (exitI < 0) { const prices = h.map((v, i) => norm(v) === "price" ? i : -1).filter((i) => i >= 0); if (prices.length > 1) exitI = prices[1]; }
  const pnlI = column(h, ["Profit", "P/L", "PnL", "Net Profit"]);
  return data.map((cells, index) => {
    const raw = (cells[typeI] || "").toLowerCase(); const direction = raw.includes("buy") || raw === "long" ? "Long" : "Short";
    const date = asDate(cells[dateI] || (closeI >= 0 ? cells[closeI] : "") || "");
    const instrument = (cells[symbolI] || "").trim().toUpperCase(); const entry = numeric(cells[entryI] || "");
    const exit = numeric(cells[exitI] || ""); const size = numeric(cells[sizeI] || "");
    const profit = pnlI >= 0 ? numeric(cells[pnlI] || "") : NaN; const errors: string[] = [];
    if (!date) errors.push("Invalid date"); if (!instrument) errors.push("Missing instrument");
    if (instrument.length > 10) errors.push("Instrument exceeds current 10-character journal limit");
    if (!["buy", "sell", "long", "short"].some((v) => raw === v || raw.includes(v))) errors.push("Unknown direction");
    if (!Number.isFinite(entry) || entry < 0) errors.push("Invalid entry");
    if (!Number.isFinite(exit) || exit < 0) errors.push("Invalid exit");
    if (!Number.isFinite(size) || size <= 0) errors.push("Invalid volume");
    return { row: index + 2, date, instrument, direction, entry, exit, size, pnl: Number.isFinite(profit) ? profit : null, errors, duplicate: false };
  });
}

export default function TradeImportPage() {
  const [fileName, setFileName] = React.useState(""); const [detection, setDetection] = React.useState<Detection | null>(null);
  const [rows, setRows] = React.useState<Row[]>([]); const [message, setMessage] = React.useState("");
  const [loading, setLoading] = React.useState(false); const [existing, setExisting] = React.useState<"checked" | "unavailable" | "none">("none");
  async function upload(file?: File) {
    if (!file) return; setFileName(file.name); setRows([]); setDetection(null); setMessage(""); setExisting("none");
    if (!file.name.toLowerCase().endsWith(".csv")) { setMessage("Please select a CSV file. Excel files are not supported in this preview."); return; }
    setLoading(true);
    try {
      const parsed = csvRows(await file.text()); if (parsed.length < 2) throw new Error("The file needs a header row and at least one trade row.");
      const found = detect(file.name, parsed[0]); setDetection(found);
      if (found.format === "Unrecognized CSV layout") { setMessage("This layout cannot be mapped safely yet. A redacted sample is needed to add the correct broker adapter."); return; }
      const seen = new Set<string>(); const mapped = mapRows(parsed.slice(1), parsed[0]).map((r) => { const k = key(r); const duplicate = seen.has(k); seen.add(k); return { ...r, duplicate }; });
      try {
        const journal = await clientApi<Trade[]>("/trades");
        const journalKeys = new Set(journal.map((t) => key({ date: t.date, instrument: t.instrument.toUpperCase(), direction: t.direction, entry: Number(t.entry), exit: Number(t.exit), size: Number(t.size) })));
        setRows(mapped.map((r) => ({ ...r, duplicate: r.duplicate || journalKeys.has(key(r)) }))); setExisting("checked");
      } catch { setRows(mapped); setExisting("unavailable"); }
    } catch (e) { setMessage(e instanceof Error ? e.message : "Could not read this CSV file."); }
    finally { setLoading(false); }
  }
  const valid = rows.filter((r) => !r.errors.length).length; const invalid = rows.length - valid; const duplicates = rows.filter((r) => r.duplicate).length;
  return <div className="space-y-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex items-center gap-2"><FileSpreadsheet className="h-5 w-5 text-primary" /><h1 className="text-xl font-bold text-foreground sm:text-2xl">Trade Import</h1><Badge variant="warning">Preview only</Badge></div><p className="mt-1 text-sm text-muted-foreground">Review broker statements before they enter your Trade Log.</p></div><div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-success" /> No trades are written to your account</div></div>
    <Card><CardContent className="space-y-4 p-5"><div className="flex items-start gap-3"><div className="rounded-lg bg-primary/10 p-2 text-primary"><CloudUpload className="h-5 w-5" /></div><div><h2 className="text-sm font-semibold text-foreground">Upload broker statement</h2><p className="mt-1 text-xs text-muted-foreground">CSV exports from JustMarkets, Exness, HFM or MetaTrader.</p></div></div><label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-5 py-10 text-center hover:border-primary/60 hover:bg-primary/[0.03]">{loading ? <Loader2 className="mb-3 h-8 w-8 animate-spin text-primary" /> : <FileUp className="mb-3 h-8 w-8 text-muted-foreground" />}<span className="text-sm font-semibold text-foreground">{loading ? "Reading and validating CSV…" : "Choose a CSV file"}</span><span className="mt-1 text-xs text-muted-foreground">CSV only · parsed locally in your browser</span><input className="sr-only" type="file" accept=".csv,text/csv" disabled={loading} onChange={(e) => upload(e.target.files?.[0])} /></label>{fileName && <p className="text-xs text-muted-foreground">Selected: <span className="font-medium text-foreground">{fileName}</span></p>}{message && <p className="flex gap-2 rounded-lg border border-warning/30 bg-warning/5 p-3 text-xs text-warning"><AlertTriangle className="h-4 w-4 shrink-0" />{message}</p>}</CardContent></Card>
    {detection && <><Card><CardContent className="grid gap-4 p-4 sm:grid-cols-3"><div><p className="text-[11px] uppercase text-muted-foreground">Broker</p><p className="mt-1 text-sm font-semibold text-foreground">{detection.broker}</p></div><div><p className="text-[11px] uppercase text-muted-foreground">Detected format</p><p className="mt-1 text-sm font-semibold text-foreground">{detection.format}</p></div><div><p className="text-[11px] uppercase text-muted-foreground">Detection status</p><p className="mt-1 text-sm font-semibold text-foreground">{detection.confidence}</p></div></CardContent></Card>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[{label:"Rows detected",value:rows.length,tone:"text-foreground"},{label:"Valid rows",value:valid,tone:"text-success"},{label:"Invalid rows",value:invalid,tone:"text-destructive"},{label:"Possible duplicates",value:duplicates,tone:"text-warning"}].map((s) => <Card key={s.label}><CardContent className="p-4"><p className="text-xs text-muted-foreground">{s.label}</p><p className={`mt-1 text-2xl font-bold tabular-nums ${s.tone}`}>{s.value}</p></CardContent></Card>)}</div>
      {existing === "unavailable" && <p className="flex items-center gap-2 text-xs text-warning"><Info className="h-4 w-4" /> Existing journal trades could not be checked; duplicate checks cover this file only.</p>}
      {existing === "checked" && <p className="flex items-center gap-2 text-xs text-success"><CheckCircle2 className="h-4 w-4" /> Compared with your current Trade Log using a best-effort match.</p>}
      <Card><CardContent className="p-0"><div className="flex flex-col gap-1 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-sm font-semibold text-foreground">Trade preview</h2><p className="text-xs text-muted-foreground">Showing up to 100 rows · no changes saved</p></div><Badge variant="outline">Read-only</Badge></div><div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-xs"><thead className="bg-muted/30 text-muted-foreground"><tr>{["CSV row","Date","Instrument","Direction","Entry","Exit","Volume","Broker P/L","Validation"].map((v) => <th key={v} className="px-3 py-3 font-medium">{v}</th>)}</tr></thead><tbody>{rows.slice(0,100).map((r) => <tr key={r.row} className="border-t border-border/70"><td className="px-3 py-3">{r.row}</td><td className="px-3 py-3">{r.date || "—"}</td><td className="px-3 py-3 font-semibold text-foreground">{r.instrument || "—"}</td><td className="px-3 py-3">{r.direction}</td><td className="px-3 py-3">{Number.isFinite(r.entry) ? r.entry : "—"}</td><td className="px-3 py-3">{Number.isFinite(r.exit) ? r.exit : "—"}</td><td className="px-3 py-3">{Number.isFinite(r.size) ? r.size : "—"}</td><td className="px-3 py-3">{r.pnl === null ? "—" : r.pnl.toFixed(2)}</td><td className="px-3 py-3">{r.errors.length ? <span className="inline-flex items-center gap-1 text-destructive"><XCircle className="h-3.5 w-3.5" />{r.errors.join("; ")}</span> : r.duplicate ? <span className="inline-flex items-center gap-1 text-warning"><AlertTriangle className="h-3.5 w-3.5" />Possible duplicate</span> : <span className="inline-flex items-center gap-1 text-success"><CheckCircle2 className="h-3.5 w-3.5" />Valid</span>}</td></tr>)}{rows.length === 0 && <tr><td colSpan={9} className="px-3 py-10 text-center text-muted-foreground">No trade rows could be mapped.</td></tr>}</tbody></table></div>{rows.length > 100 && <p className="border-t border-border p-3 text-center text-xs text-muted-foreground">Showing first 100 of {rows.length} rows.</p>}</CardContent></Card>
      <div className="flex flex-col gap-2 rounded-lg border border-warning/25 bg-warning/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between"><p className="flex gap-2 text-xs text-muted-foreground"><Info className="h-4 w-4 shrink-0 text-warning" /> Import remains disabled until real broker samples verify partial closes, fees, swaps, and timezone handling.</p><Button disabled className="shrink-0">Import trades (disabled)</Button></div>
    </>}
  </div>;
}
