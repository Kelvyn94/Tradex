# SMT Divergence Detector [ICT] — Institutional Edition

Pine Script v6 indicator: [`SMT_Divergence_Detector.pine`](./SMT_Divergence_Detector.pine)

An ICT-style Smart Money Technique (SMT) divergence detector comparing a
primary instrument (e.g. `OANDA:XAUUSD`) against a correlated secondary
instrument (`XAGUSD`, `XAUEUR`, `XAUGBP`, or any user-supplied symbol) on a
configurable analysis timeframe (default 30m).

---

## 1. Architecture Explanation

The script is organized into 14 numbered sections that map directly onto the
comment banners in the source file. Pine Script has no real module/import
system for private, unpublished scripts (imports require publishing a
library first), so "modularity" here means **strict separation of concerns
within a single file**: inputs, types, state, pure utility functions,
filters, confirmation logic, and the signal engine are each isolated into
their own section and never intermixed.

**Core design decision — compute pivots inside `request.security()`.**
Rather than fetching raw OHLC from the secondary symbol and re-deriving
pivots on the chart's own bar series, `ta.pivothigh()` / `ta.pivotlow()` are
evaluated *inside* the expression passed to `request.security()`. This means
pivots are computed against the target symbol's true bars on the true
analysis timeframe, not approximated from whatever timeframe the chart
happens to be on. This is what makes the swing engine both accurate and
non-repainting: a pivot function only returns a non-`na` value once
`swingLen` bars have closed past it, and that guarantee holds inside
`request.security` exactly as it does on the main chart.

**Why raw primitives cross the `request.security()` boundary, not objects.**
User-defined types (`Bar`, `SwingPoint`, `PendingSMT`) are constructed only
*after* data returns from `request.security()`. Pine's remote-context
mechanism is built around tuples of built-in types; routing a custom type
through it either isn't supported or adds fragile complexity for no benefit.
Every `request.security()` call here returns a flat tuple of `float`/`int`,
and objects are assembled locally.

**Why a "pending signal" queue instead of firing immediately.**
Two of the confirmation filters — displacement-candle confirmation and
market-structure (BOS) confirmation — are defined over bars that occur
*after* the pivot itself. They cannot be evaluated at the instant the pivot
confirms. Instead, a qualifying SMT candidate (one that already passed the
instantaneous filters: displacement, ATR, time-alignment, trend, session,
liquidity sweep) is pushed onto a small `PendingSMT` queue. Every subsequent
bar, the queue is re-scanned; a candidate fires the moment its confirmation
conditions are met, or is discarded once its lookahead deadline passes. When
both confirmation toggles are off, a candidate satisfies trivially and fires
on the same bar it was queued — so enabling deeper confirmation costs signal
latency, and disabling it returns to immediate signaling.

**Why the secondary market isn't drawn as a price line by default.**
XAUUSD trades near 2,000–3,000 while XAGUSD trades near 20–40. Drawing the
secondary market's actual price on an overlay chart scaled to the primary
market's price would either be invisible or force the price scale to
compress the primary candles into a sliver. `showSecondaryLine` exists and
is honest about the tradeoff (default OFF, tooltip warns of scale mismatch);
the recommended way to see the secondary market's structure is a **separate
pane** with the indicator applied to that symbol directly, or a synced
second chart.

---

## 2. Flowchart

```mermaid
flowchart TD
    A[New bar closes] --> B["request.security: primary symbol\npivots + OHLC + ATR + EMA computed\nin the remote 30m context"]
    A --> C["request.security: secondary symbol\npivots + OHLC computed\nin the remote 30m context"]
    B --> D{New primary\nTF bar?}
    C --> E{New secondary\nTF bar?}
    D -->|yes| F[Push bar into primBuf\nrolling OHLC history]
    E -->|yes| G[Push bar into secBuf\nrolling OHLC history]
    D -->|yes, pivot confirmed| H[Store confirmed swing\ninto primHighs / primLows]
    E -->|yes, pivot confirmed| I[Store confirmed swing\ninto secHighs / secLows]
    H --> J{Last 2 primary highs\nform Higher High?\n(or lows form Lower Low)}
    J -->|no| Z[No candidate]
    J -->|yes| K[Time-match secondary swings\nto the two primary swing times]
    K --> L{Secondary matched\nAND failed to confirm\nHH / LL?}
    L -->|no| Z
    L -->|yes| M["Instantaneous filters:\ndisplacement · ATR · time-diff ·\ntrend · session · liquidity wick"]
    M -->|fail| Z
    M -->|pass| N[Push PendingSMT\ncandidate to queue]
    N --> O[Every bar: re-scan pending queue]
    O --> P{Displacement candle\nconfirmed?}
    O --> Q{BOS / structure\nbreak confirmed?}
    P -->|both required filters pass| R[FIRE SIGNAL]
    Q -->|both required filters pass| R
    O -->|deadline exceeded,\nnot confirmed| S[Discard candidate]
    R --> T[Draw connector line + label]
    R --> U[alert / alertcondition]
    R --> V[Update dashboard:\nlast signal, time]
```

---

## 3. Function Reference

| Function | Section | Purpose |
|---|---|---|
| `f_tablePos(p)` | 4 | Maps the dashboard-position input string to a `table.position.*` constant. |
| `f_pushBar(buf, t, o, h, l, c)` | 4 | Appends a confirmed bar to a rolling OHLC buffer (`primBuf`/`secBuf`) and trims it to `MAX_BUF_SIZE`. Backing store for displacement/BOS lookahead scans. |
| `f_pushSwing(arr, price, t, isHigh, tfMs)` | 4 | Appends a confirmed swing to a swing-history array, rejecting it if it falls within `minSwingSeparation` bars of the previous stored swing, and trims to `maxSwingHistory`. |
| `f_matchSwing(arr, targetTime, maxDiffBars, tfMs)` | 4 | Finds the swing in `arr` whose timestamp is nearest `targetTime`, scanning backward from the most recent entry, bounded to `MAX_SCAN_DEPTH` iterations. Returns `[price, time, found]`. This is the cross-market alignment primitive — it's what lets the script compare "the same" structural swing across two symbols whose pivots don't confirm on identical bars. |
| `f_findPivotIndex(buf, pivotTime)` | 4 | Locates the index of the most recent bar at-or-before `pivotTime` in a chronological `Bar` buffer, bounded to `MAX_SCAN_DEPTH`. Anchors the displacement/BOS scans (below) to the pivot itself rather than to "now" — see note below. |
| `f_minDisplacement(p1, p2)` | 9 | Filter: rejects a swing pair whose price move is smaller than `minDisplacementTicks` (in the primary symbol's own mintick). |
| `f_atrFilter(p1, p2, atrVal)` | 9 | Filter: requires the swing move to exceed `atrMultiplierMin × ATR(atrLength)`, adapting the displacement threshold to current volatility. |
| `f_timeDiffFilter(diffBars)` | 9 | Filter: rejects a match whose matched secondary swing is more than `maxTimeDiffBars` away from its primary counterpart in time. |
| `f_trendFilter(isBearish, emaVal, priceVal)` | 9 | Filter: optionally requires the signal direction to be with- or counter- the `trendEmaLen`-period EMA, per `trendMode`. |
| `f_sessionFilter()` | 9 | Filter: optionally requires the signal's confirmation bar to fall inside `sessionWindow`. |
| `f_liquiditySweep(isHigh, o, h, l, c)` | 9 | Filter: requires the pivot candle's rejection wick (upper wick for a high, lower wick for a low) to be at least `wickRatioMin` of the candle's total range — distinguishing a genuine stop-run from a marginal new extreme. |
| `f_displacementConfirm(isBearish, pivotTime, atrVal)` | 10 | Confirmation: scans `primBuf` forward from `pivotTime`, up to `dispConfirmLookahead` bars, for a directional candle whose body is at least `dispConfirmAtrMult × ATR`. |
| `f_bosConfirm(isBearish, pivotTime)` | 10 | Confirmation: finds the nearest opposite-type structural swing prior to the pivot as a reference level, then scans `primBuf` forward up to `msLookahead` bars for a close beyond that level (a break of structure). |

The **signal engine** (Section 11) and **pending-queue processor** are
intentionally left as inline logic rather than further functions, since
they orchestrate the above primitives with signal-specific state
(`pending`, `lastSignalType`) that doesn't generalize.

---

## 4. Optimization Decisions

- **Bounded loops only.** Every `while` loop carries an explicit scan cap
  (`MAX_SCAN_DEPTH`, `dispConfirmLookahead`, `msLookahead`) so worst-case
  per-bar cost is constant, not proportional to total swing/bar history.
- **O(1) "last two swings" access.** Because `primHighs`/`primLows` are
  append-only with the newest entry at the end, comparing the two most
  recent primary swings is two `array.get()` calls — no loop required.
  The loop-based search is reserved for the genuinely hard part: matching
  a swing on one symbol to the nearest-in-time swing on another.
- **Rolling buffers, not full history.** `primBuf`/`secBuf` and all four
  swing arrays are capped (`MAX_BUF_SIZE = 100`, `maxSwingHistory`,
  default 20) and trimmed with `array.shift()` on overflow, keeping memory
  flat regardless of how many bars of chart history are loaded.
- **Pivots computed once, in the remote context.** `ta.pivothigh`/
  `ta.pivotlow` run once per `request.security()` call rather than being
  reconstructed from raw OHLC on the chart's own series, avoiding a
  redundant swing-detection pass.
- **One shared pivot-bar OHLC fetch.** `pivO/pivH/pivL/pivC` (the pivot
  bar's own candle, `[swingLen]` bars back) is fetched once and reused by
  whichever of the high/low pivot branches is active that bar, rather than
  issuing a second `request.security()` call.
- **Dashboard only touches `table.cell` on the last bar** (`barstate.islast`),
  not every historical bar, since the table is only ever visible on the
  most recent bar anyway.
- **Chart object counts are capped** via `max_lines_count`, `max_labels_count`,
  `max_boxes_count` in the `indicator()` declaration; Pine automatically
  prunes the oldest drawn objects beyond that count, so no manual
  line/label bookkeeping is needed for visual cleanup.
- **`MAX_PENDING = 8`** caps the pending-signal queue so a pathological
  run of qualifying-but-unconfirmed candidates can't grow unbounded.

---

## 5. Future Improvement Suggestions

- **Multi-leg SMT.** Currently only the two most recent primary swings are
  compared. Extending to 3-swing patterns (e.g. SMT confirmed across a
  higher-high *and* the prior higher-high) would reduce false positives at
  the cost of rarer signals.
- **Multi-symbol basket SMT.** Compare the primary against *several*
  correlated symbols simultaneously (e.g. XAGUSD **and** DXY inverse) and
  require agreement across all of them — closer to how institutional desks
  actually use SMT as a confluence tool rather than a single pairwise check.
- **HTF bias gate.** Layer in a higher-timeframe (4H/Daily) directional bias
  filter so 30m SMT signals are only actionable when they align with (or
  deliberately counter, depending on strategy) the higher-timeframe
  narrative.
- **Alert payload as JSON.** For direct webhook automation, offer a
  toggle to emit `alert()` messages as a JSON string (symbol, tf, type,
  price, time as structured fields) rather than the current human-readable
  block, so downstream systems don't need to parse free text.
- **Persistent signal log via `request.security()`-safe storage** or an
  exported table, to support backtesting SMT frequency/quality without
  manually reading chart drawings.
- **Publish shared logic as a Pine library.** If this indicator's swing
  engine or matching primitives get reused in a companion strategy script,
  extracting Sections 4/9/10 into a published `library()` would give real
  module boundaries instead of file-level section discipline.

---

## 6. Testing Checklist

- [ ] Load on `OANDA:XAUUSD` chart with default secondary `OANDA:XAGUSD`;
      confirm swing markers appear at plausible pivot locations after
      `swingLen` bars of lag.
- [ ] Confirm the dashboard's **Data Status** row reads `OK`; temporarily set
      the secondary symbol to an invalid ticker and confirm it reads
      `NO DATA`.
- [ ] Set primary and secondary to the *same* symbol; confirm the dashboard
      reports `SAME SYMBOL` and no signals fire.
- [ ] View the chart at a timeframe **coarser** than `smtTimeframe` (e.g.
      chart on 1H with analysis TF set to 30m); confirm the **Chart TF
      Check** row warns, and cross-check against viewing at 30m or lower to
      see whether pivots were missed.
- [ ] Toggle each filter (`useMinDisplacement`, `useATRFilter`,
      `useMaxTimeDiff`, `useTrendFilter`, `useSessionFilter`,
      `useLiquiditySweep`) off individually and confirm signal frequency
      increases as expected.
- [ ] Enable `useDisplacementConfirm` and `useMSConfirm` together; confirm
      signals now appear with a visible delay after the pivot bar rather
      than instantly, and that stale candidates disappear once their
      lookahead window elapses without confirmation.
- [ ] Force a **Bearish SMT**: find/replay a historical instance where
      XAUUSD prints a higher high while XAGUSD prints a lower high; confirm
      the label, connector line, and alert all fire on the correct bar.
- [ ] Force a **Bullish SMT** symmetrically on swing lows.
- [ ] Create a TradingView alert from this indicator using "Any alert()
      function call" and confirm the message body contains primary symbol,
      secondary symbol, timeframe, SMT type, price, and time.
- [ ] Scroll far back in chart history and confirm no repainting: a signal
      that appeared on a past bar does not move, change, or disappear as
      new bars form.
- [ ] Stress-test performance on a chart with a large `bar_count` (several
      thousand bars) and confirm no "loop takes too long" runtime error.
- [ ] Test with `secondarySymbol` set to `OANDA:XAUEUR` and `OANDA:XAUGBP`
      to confirm the generic symbol-matching logic isn't XAUUSD/XAGUSD-specific.

---

## 7. Known Pine Script Limitations

- **`request.security()` with a lower timeframe than the chart drops
  intrabar data.** If the chart is on 1H and `smtTimeframe` is set to 30m,
  each 1H chart bar only receives the *last* 30m value within it — an
  entire 30m bar (and any pivot on it) can be silently skipped. This
  indicator surfaces the risk via the dashboard's **Chart TF Check** row,
  but cannot fully work around it; the safe usage is chart timeframe ≤
  analysis timeframe.
- **Pivot confirmation is inherently lagging.** `ta.pivothigh`/
  `ta.pivotlow` only confirm `swingLen` bars after the actual extreme. This
  is required for non-repainting behavior but means every signal is at
  minimum `swingLen` bars (plus any confirmation lookahead) behind the
  live edge.
- **No true cross-file modules for unpublished scripts.** Pine's `import`
  mechanism requires publishing a library publicly or privately first;
  a single self-contained script (this file) cannot import local files.
  Section banners substitute for module boundaries here.
- **User-defined types cannot cross `request.security()`.** This is why
  every security call in this script returns primitive tuples rather than
  `Bar`/`SwingPoint` objects directly.
- **Symbol/session/holiday desynchronization.** Correlated FX-adjacent
  instruments (e.g. `XAUEUR`, `XAUGBP`) can have slightly different session
  hours or holiday calendars than `XAUUSD`. `f_matchSwing`'s bar-count
  tolerance (`maxTimeDiffBars`) absorbs small offsets but not systematic
  session gaps; widen the tolerance if a broker/symbol pair consistently
  fails to match.
- **`table` objects only render on the most recently loaded bar** —
  expected TradingView behavior, not a bug, but worth knowing if the
  dashboard appears "missing" while scrolled back in history.
- **Chart object caps (`max_lines_count`, etc.) discard the oldest
  drawings first**, not the least relevant ones — on a very signal-dense
  symbol, old SMT markers can disappear before you've had a chance to
  review them.

---

## 8. Institutional-Grade Improvement Recommendations

- **Move confirmation logic to a strategy/backtest harness.** An indicator
  can visualize and alert, but true institutional validation requires a
  `strategy()`-based backtest (or an out-of-Pine backtest against tick
  data) measuring hit rate, R-multiple, and drawdown per filter
  combination — Pine's own backtester has known slippage/fill-model
  limitations for this kind of discretionary-pattern signal.
  DesignSync/ToolSearch is not relevant here, but a **separate companion
  strategy script** reusing this file's swing/matching engine would let you
  quantify which filter combinations are actually worth the added latency.
- **Externalize alert delivery with structured payloads** (see Future
  Improvements) so a webhook-driven execution or risk system can consume
  signals programmatically instead of parsing free text.
- **Add position-sizing/risk context to alerts** if this feeds live
  execution — e.g. ATR-based stop distance at signal time — so downstream
  automation doesn't have to re-derive volatility state.
- **Version and changelog discipline.** Institutional desks track indicator
  logic changes like code changes; keep this script under the same git
  history as the rest of the repository (already the case here) and bump
  the `Version` header comment on any change to filter semantics, since a
  silent logic change would otherwise invalidate prior backtests without
  anyone noticing.
- **Independent data validation.** Before trusting SMT signals in size,
  cross-check `request.security()` OHLC against the broker's own raw feed
  for the same symbol/timeframe — TradingView's data vendor for a given
  `OANDA:` or other broker-prefixed symbol can differ subtly from the
  execution venue's own prints, which matters for a pattern this sensitive
  to exact swing prices.
