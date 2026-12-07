"use client";

import { BarChart2, CalendarRange, LayoutDashboard, Table2 } from "lucide-react";
import type { TimePeriod } from "@/types/trade";

export type DashboardTab = "OVERVIEW" | "ANALYTICS" | "JOURNAL";

interface PeriodFilterBarProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  selectedPeriod: TimePeriod;
  onPeriodChange: (period: TimePeriod) => void;
}

const TAB_ITEMS: ReadonlyArray<{
  id: DashboardTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "OVERVIEW", label: "Přehled", icon: LayoutDashboard },
  { id: "ANALYTICS", label: "Analytika", icon: BarChart2 },
  { id: "JOURNAL", label: "Deník", icon: Table2 },
];

const PERIOD_ITEMS: ReadonlyArray<{ id: TimePeriod; label: string }> = [
  { id: "THIS_WEEK", label: "Tento týden" },
  { id: "THIS_MONTH", label: "Tento měsíc" },
  { id: "LAST_30_DAYS", label: "Posledních 30 dní" },
  { id: "ALL", label: "Vše" },
];

export function PeriodFilterBar({
  activeTab,
  onTabChange,
  selectedPeriod,
  onPeriodChange,
}: PeriodFilterBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-3 sm:flex-row sm:items-center sm:justify-between">
      {/* View Tabs */}
      <nav
        aria-label="Sekce obchodního deníku"
        className="inline-flex rounded-lg border border-slate-800 bg-slate-950/80 p-1"
      >
        {TAB_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onTabChange(id)}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-1.5 text-sm font-medium transition ${
                active
                  ? "bg-emerald-500/15 text-emerald-300 shadow-sm ring-1 ring-emerald-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </nav>

      {/* Global Time Period Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <CalendarRange className="h-4 w-4 text-slate-500" />
          <span>Období:</span>
        </div>
        <div
          role="group"
          aria-label="Globální filtr období"
          className="inline-flex flex-wrap rounded-lg border border-slate-800 bg-slate-950/80 p-1"
        >
          {PERIOD_ITEMS.map(({ id, label }) => {
            const active = selectedPeriod === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onPeriodChange(id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-slate-800 text-white shadow-sm ring-1 ring-slate-700"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
