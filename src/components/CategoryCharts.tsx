"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CalendarClock, Clock, Layers } from "lucide-react";
import {
  formatCompactUsd,
  formatRMultiple,
  formatTradesCountCs,
  formatUsd,
} from "@/lib/format";
import type { AnalyticsSummary, CategoryPerformance } from "@/types/trade";

interface CategoryChartsProps {
  analytics: AnalyticsSummary;
}

interface BarTooltipItem {
  payload?: CategoryPerformance;
}

function CategoryTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: BarTooltipItem[];
}) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  const pnlClass =
    item.pnlNet > 0
      ? "text-emerald-400"
      : item.pnlNet < 0
        ? "text-rose-400"
        : "text-slate-300";

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 p-3 text-xs shadow-xl backdrop-blur-sm">
      <div className="mb-1.5 border-b border-slate-800 pb-1.5 font-semibold text-white">
        {item.label}
      </div>
      <div className="space-y-1 font-mono">
        <div className="flex items-center justify-between gap-6">
          <span className="font-sans text-slate-400">Čisté PnL:</span>
          <span className={`font-bold ${pnlClass}`}>
            {formatUsd(item.pnlNet)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="font-sans text-slate-400">Win Rate:</span>
          <span className="text-sky-300">{item.winRate.toFixed(1)} %</span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="font-sans text-slate-400">Průměrné R:</span>
          <span className="text-amber-300">
            {formatRMultiple(item.avgRMultiple)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="font-sans text-slate-400">Počet obchodů:</span>
          <span className="text-slate-200">
            {formatTradesCountCs(item.tradeCount)}
          </span>
        </div>
      </div>
    </div>
  );
}

interface PerformanceBarCardProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  data: CategoryPerformance[];
  layout?: "horizontal" | "vertical";
}

function PerformanceBarCard({
  title,
  subtitle,
  icon,
  data,
  layout = "horizontal",
}: PerformanceBarCardProps) {
  const hasTrades = data.some((item) => item.tradeCount > 0);
  const isVertical = layout === "vertical";

  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2.5">
        {icon}
        <div>
          <h3 className="text-sm font-bold text-white">{title}</h3>
          <p className="text-xs text-slate-400">{subtitle}</p>
        </div>
      </div>

      {!hasTrades ? (
        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-800 text-sm text-slate-500">
          Žádná data pro zvolené období.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              layout={isVertical ? "vertical" : "horizontal"}
              margin={{ top: 8, right: 16, left: isVertical ? 12 : 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1e293b"
                vertical={!isVertical ? false : true}
                horizontal={isVertical ? false : true}
              />
              {isVertical ? (
                <>
                  <XAxis
                    type="number"
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value: number) => formatCompactUsd(value)}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={110}
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ReferenceLine x={0} stroke="#475569" />
                </>
              ) : (
                <>
                  <XAxis
                    dataKey="label"
                    stroke="#94a3b8"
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
                  <ReferenceLine y={0} stroke="#475569" />
                </>
              )}
              <Tooltip
                cursor={{ fill: "rgba(30, 41, 59, 0.45)" }}
                content={<CategoryTooltip />}
              />
              <Bar dataKey="pnlNet" radius={[6, 6, 6, 6]} maxBarSize={44}>
                {data.map((entry) => (
                  <Cell
                    key={entry.label}
                    fill={
                      entry.pnlNet > 0
                        ? "#10b981"
                        : entry.pnlNet < 0
                          ? "#f43f5e"
                          : "#475569"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function CategoryCharts({ analytics }: CategoryChartsProps) {
  return (
    <section
      aria-label="Výkonnost podle kategorií"
      className="grid grid-cols-1 gap-6 lg:grid-cols-3"
    >
      <PerformanceBarCard
        title="Výkonnost podle setupů"
        subtitle="Čisté PnL a Win Rate dle obchodního setupu"
        icon={<Layers className="h-5 w-5 text-sky-400" />}
        data={analytics.bySetup}
        layout="vertical"
      />

      <PerformanceBarCard
        title="Výkonnost podle seance"
        subtitle="Porovnání Asia, London, NY AM a NY PM"
        icon={<Clock className="h-5 w-5 text-indigo-400" />}
        data={analytics.bySession}
      />

      <PerformanceBarCard
        title="Výkonnost podle dne v týdnu"
        subtitle="Rozložení zisků a ztrát od pondělí do pátku"
        icon={<CalendarClock className="h-5 w-5 text-amber-400" />}
        data={analytics.byWeekday}
      />
    </section>
  );
}
