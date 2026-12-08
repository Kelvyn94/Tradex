import { apiFetch } from "./api-client";

export interface Insight {
  title: string;
  description: string;
  confidence: number;
  asset_symbol: string;
  created_at: string;
}

export interface Signal {
  asset_symbol: string;
  signal_type: "BUY" | "SELL" | "HOLD";
  confidence: number;
}

export interface DataQualitySeries {
  asset: string;
  timeframe: string;
  candle_count: number;
  first_timestamp: string | null;
  latest_timestamp: string | null;
  age_hours: number | null;
  freshness: "recent" | "delayed" | "stale" | "unknown";
  synthetic_count: number;
  invalid_ohlc_count: number;
  provider: string | null;
  source_provenance: string;
}

export interface DataQualityOverview {
  as_of: string;
  instrument_timeframe_count: number;
  total_candles: number;
  stale_series: number;
  delayed_series: number;
  series_with_invalid_ohlc: number;
  source_provenance_available: boolean;
  instruments: DataQualitySeries[];
}

/**
 * Fetches a Data Engine endpoint and returns null on any failure instead of
 * throwing. The external Data Engine is a separate, currently-unreachable
 * service (out of scope to fix per current directive) — every caller of
 * this must treat null as an expected, designed state, not an error.
 */
export async function fetchDataEngine<T>(path: string): Promise<T | null> {
  try {
    const response = await apiFetch(`/data-engine${path}`);
    if (!response.ok) return null;
    const body = await response.json();
    return (body?.data ?? body) as T;
  } catch {
    return null;
  }
}
