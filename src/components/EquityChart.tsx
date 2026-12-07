"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingDown, TrendingUp } from "lucide-react";
import { formatCompactUsd, formatDateKeyCs, formatUsd } from "@/lib/format";
import type { EquityCurveSummary, EquityPoint } from "@/types/trade";

interface EquityChartProps {
  equityCurve: EquityCurveSummary;
}

interface TooltipPayloadItem {
  payload?: EquityPoint;
}

function EquityTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  const cumClass =
    point.cumulativePnl >= 0 ? "text-emerald-400" : "text-rose-400";
  const tradeClass = point.tradePnl >= 0 ? "text-emerald-400" : "text-rose-400";

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 p-3 text-xs shadow-xl backdrop-blur-sm">
      <div className="mb-1.5 flex items-center justify-between gap-4 border-b border-slate-800 pb-1.5">
        <span className="font-semibold text-white">
          Obchod #{point.index} · {point.symbol}
        </span>
        <span className="font-mono text-slate-400">
          {formatDateKeyCs(point.date)}
        </span>
      </div>
      <div className="space-y-1 font-mono">
        <div className="flex items-center justify-between gap-6">
          <span className="font-sans text-slate-400">Kumulativní PnL:</span>
          <span className={`font-bold ${cumClass}`}>
            {formatUsd(point.cumulativePnl)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="font-sans text-slate-400">Výsledek obchodu:</span>
          <span className={tradeClass}>{formatUsd(point.tradePnl)}</span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="font-sans text-slate-400">Drawdown:</span>
          <span className="text-amber-400">
            -${point.drawdownUsd.toFixed(2)} ({point.drawdownPct.toFixed(1)} %)
          </span>
        </div>
      </div>
    </div>
  );
}

export function EquityChart({ equityCurve }: EquityChartProps) {
  const lastPoint = equityCurve.points[equityCurve.points.length - 1];
  const isPositive = (lastPoint?.cumulativePnl ?? 0) >= 0;
  const strokeColor = isPositive ? "#10b981" : "#f43f5e";

  return (
    <section
      aria-label="Kumulativní equity křivka"
      className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-sm"
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-emerald-400" />
          <div>
            <h2 className="text-base font-bold text-white">
              Kumulativní equity křivka
            </h2>
            <p className="text-xs text-slate-400">
              Průběžný vývoj čistého PnL v chronologickém pořadí
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs sm:self-auto">
          <TrendingDown className="h-4 w-4 text-amber-400" />
          <span className="text-slate-300">Max. drawdown:</span>
          <span className="font-mono font-semibold text-amber-300">
            -${equityCurve.maxDrawdownUsd.toFixed(2)} (
            {equityCurve.maxDrawdownPct.toFixed(1)} %)
          </span>
        </div>
      </div>

      {equityCurve.points.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-800 text-sm text-slate-500">
          Pro zvolené období nejsou k dispozici žádné obchody.
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={equityCurve.points}
              margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
            >
              <defs>
                <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={strokeColor}
                    stopOpacity={0.35}
                  />
                  <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1e293b"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value: number) => formatCompactUsd(value)}
              />
              <ReferenceLine y={0} stroke="#475569" strokeDasharray="4 4" />
              <Tooltip content={<EquityTooltip />} />
              <Area
                type="monotone"
                dataKey="cumulativePnl"
                stroke={strokeColor}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#equityGradient)"
                activeDot={{ r: 5, strokeWidth: 0, fill: strokeColor }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
