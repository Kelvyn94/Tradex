"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Award,
  Flame,
  ShieldAlert,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { DashboardStats, MonthlyPoint } from "@/lib/types";

interface PerformanceInsightsProps {
  stats: DashboardStats;
  monthly: MonthlyPoint[];
}

const money = (value: number) =>
  `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export function PerformanceInsights({
  stats,
  monthly,
}: PerformanceInsightsProps) {
  const wins = Math.max(0, stats.wins || 0);
  const losses = Math.max(0, stats.losses || 0);
  const total = wins + losses;
  const winPercent = total > 0 ? (wins / total) * 100 : 0;
  const lossPercent = total > 0 ? (losses / total) * 100 : 0;

  const monthlyData = (monthly || []).map((point) => ({
    ...point,
    label: point.month,
  }));

  const streakCards = [
    {
      label: "Best winning streak",
      value: stats.maxConsecWin,
      icon: Flame,
      tone: "text-emerald-400",
      background: "bg-emerald-400/10",
      explanation: "Most consecutive winning trades",
    },
    {
      label: "Longest losing streak",
      value: stats.maxConsecLoss,
      icon: ShieldAlert,
      tone: "text-rose-400",
      background: "bg-rose-400/10",
      explanation: "Most consecutive losing trades",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <div className="dashboard-panel min-w-0 p-4 sm:p-5 xl:col-span-1">
        <div className="mb-4">
          <p className="section-eyebrow">Trade outcomes</p>
          <h3 className="mt-1 text-sm font-semibold text-slate-100">
            Win / Loss distribution
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Closed trade outcomes recorded in your journal
          </p>
        </div>

        {total === 0 ? (
          <div className="flex h-44 items-center justify-center text-center text-xs text-slate-500">
            Trade outcomes will appear here once recorded.
          </div>
        ) : (
          <>
            <div className="relative h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: "Wins", value: wins },
                      { name: "Losses", value: losses },
                    ]}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={66}
                    paddingAngle={4}
                    stroke="none"
                  >
                    <Cell fill="#34d399" />
                    <Cell fill="#fb7185" />
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#0b1422",
                      border: "1px solid rgba(255,255,255,.1)",
                      borderRadius: 10,
                      color: "#e2e8f0",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold tabular-nums text-white">
                  {winPercent.toFixed(1)}%
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-500">
                  Win rate
                </span>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-emerald-400/[0.07] p-3">
                <p className="text-[10px] uppercase tracking-wider text-emerald-400">
                  Wins
                </p>
                <p className="mt-1 text-lg font-bold text-slate-100">{wins}</p>
                <p className="text-[10px] text-slate-500">
                  {winPercent.toFixed(1)}% of outcomes
                </p>
              </div>
              <div className="rounded-lg bg-rose-400/[0.07] p-3">
                <p className="text-[10px] uppercase tracking-wider text-rose-400">
                  Losses
                </p>
                <p className="mt-1 text-lg font-bold text-slate-100">{losses}</p>
                <p className="text-[10px] text-slate-500">
                  {lossPercent.toFixed(1)}% of outcomes
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="dashboard-panel min-w-0 p-4 sm:p-5 xl:col-span-2">
        <div className="mb-4">
          <p className="section-eyebrow">Profitability trend</p>
          <h3 className="mt-1 text-sm font-semibold text-slate-100">
            Monthly P&L
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Your recorded profit and loss by month
          </p>
        </div>

        {monthlyData.length === 0 ? (
          <div className="flex h-52 items-center justify-center text-center text-xs text-slate-500">
            Monthly performance will appear when trading history is available.
          </div>
        ) : (
          <div className="h-52 w-full sm:h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 5"
                  stroke="rgba(148,163,184,0.10)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#64748b", fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={16}
                />
                <YAxis
                  tickFormatter={(value: number) =>
                    `$${value.toLocaleString("en", { notation: "compact" })}`
                  }
                  tick={{ fill: "#64748b", fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                />
                <Tooltip
                  formatter={(value: number) => [money(value), "P&L"]}
                  contentStyle={{
                    background: "#0b1422",
                    border: "1px solid rgba(255,255,255,.1)",
                    borderRadius: 10,
                    color: "#e2e8f0",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="pnl" radius={[5, 5, 0, 0]} maxBarSize={38}>
                  {monthlyData.map((point, index) => (
                    <Cell
                      key={`${point.month}-${index}`}
                      fill={point.pnl >= 0 ? "#2dd4bf" : "#fb7185"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:col-span-3">
        <div className="dashboard-panel p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Award className="h-4 w-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-100">
              Trade extremes
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Largest win
              </p>
              <p className="mt-1 break-words text-lg font-bold tabular-nums text-emerald-400">
                {money(stats.largestWin || 0)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Largest loss
              </p>
              <p className="mt-1 break-words text-lg font-bold tabular-nums text-rose-400">
                {money(Math.abs(stats.largestLoss || 0))}
              </p>
            </div>
          </div>
          <p className="mt-3 text-[10px] text-slate-600">
            Largest individual winning and losing trade amounts.
          </p>
        </div>

        {streakCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="dashboard-panel flex items-start gap-3 p-4 sm:p-5"
            >
              <div className={`rounded-xl p-2.5 ${item.background} ${item.tone}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-300">
                  {item.label}
                </p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-white">
                  {item.value || 0}
                  <span className="ml-1 text-xs font-medium text-slate-500">
                    trades
                  </span>
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {item.explanation}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
