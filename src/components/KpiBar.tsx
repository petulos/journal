"use client";

import {
  Activity,
  BarChart3,
  DollarSign,
  Percent,
  Target,
} from "lucide-react";
import { formatRMultiple, formatUsd } from "@/lib/format";
import type { KpiSummary } from "@/types/trade";

interface KpiBarProps {
  kpis: KpiSummary;
}

export function KpiBar({ kpis }: KpiBarProps) {
  const pnlColorClass =
    kpis.totalPnlNet > 0
      ? "text-emerald-400"
      : kpis.totalPnlNet < 0
        ? "text-rose-400"
        : "text-slate-100";

  const profitFactorDisplay = kpis.isProfitFactorInfinite
    ? "∞"
    : (kpis.profitFactor ?? 0).toFixed(2);

  const avgRColorClass =
    kpis.avgRMultiple > 0
      ? "text-emerald-400"
      : kpis.avgRMultiple < 0
        ? "text-rose-400"
        : "text-slate-100";

  return (
    <section
      aria-label="Hlavní ukazatele výkonnosti"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
    >
      <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-4 shadow-sm backdrop-blur-sm">
        <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-400">
          <span>Celkové čisté PnL</span>
          <span className="rounded-lg bg-slate-800/80 p-1.5 text-emerald-400">
            <DollarSign className="h-4 w-4" />
          </span>
        </div>
        <div
          data-testid="kpi-total-pnl"
          className={`mt-2 font-mono text-2xl font-bold tabular-nums ${pnlColorClass}`}
        >
          {formatUsd(kpis.totalPnlNet)}
        </div>
        <p className="mt-1 text-xs text-slate-500">Po odečtení poplatků</p>
      </div>

      <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-4 shadow-sm backdrop-blur-sm">
        <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-400">
          <span>Win Rate</span>
          <span className="rounded-lg bg-slate-800/80 p-1.5 text-sky-400">
            <Percent className="h-4 w-4" />
          </span>
        </div>
        <div
          data-testid="kpi-win-rate"
          className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-100"
        >
          {kpis.winRate.toFixed(1)} %
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {kpis.winningTrades} výher / {kpis.losingTrades} ztrát
        </p>
      </div>

      <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-4 shadow-sm backdrop-blur-sm">
        <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-400">
          <span>Profit Factor</span>
          <span className="rounded-lg bg-slate-800/80 p-1.5 text-indigo-400">
            <BarChart3 className="h-4 w-4" />
          </span>
        </div>
        <div
          data-testid="kpi-profit-factor"
          className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-100"
        >
          {profitFactorDisplay}
        </div>
        <p className="mt-1 text-xs text-slate-500">Poměr zisků ke ztrátám</p>
      </div>

      <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-4 shadow-sm backdrop-blur-sm">
        <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-400">
          <span>Průměrné R-multiple</span>
          <span className="rounded-lg bg-slate-800/80 p-1.5 text-amber-400">
            <Target className="h-4 w-4" />
          </span>
        </div>
        <div
          data-testid="kpi-avg-r"
          className={`mt-2 font-mono text-2xl font-bold tabular-nums ${avgRColorClass}`}
        >
          {formatRMultiple(kpis.avgRMultiple)}
        </div>
        <p className="mt-1 text-xs text-slate-500">Realizované R na obchod</p>
      </div>

      <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-4 shadow-sm backdrop-blur-sm">
        <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-400">
          <span>Počet obchodů</span>
          <span className="rounded-lg bg-slate-800/80 p-1.5 text-violet-400">
            <Activity className="h-4 w-4" />
          </span>
        </div>
        <div
          data-testid="kpi-total-trades"
          className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-100"
        >
          {kpis.totalTrades}
        </div>
        <p className="mt-1 text-xs text-slate-500">Celkem v aktuálním výběru</p>
      </div>
    </section>
  );
}
