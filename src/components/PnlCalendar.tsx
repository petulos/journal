"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  formatCompactUsd,
  formatDateKeyCs,
  formatMonthYearCs,
  formatTradesCountCs,
  formatUsd,
} from "@/lib/format";
import { buildCalendarMonthGrid } from "@/lib/metrics";
import type { DailyCalendarSummary } from "@/types/trade";

interface PnlCalendarProps {
  dailySummaries: DailyCalendarSummary[];
  selectedDate: string | null;
  onSelectDate: (dateKey: string | null) => void;
}

const WEEKDAY_HEADERS = ["Po", "Út", "St", "Čt", "Pá", "So", "Ne"] as const;

export function PnlCalendar({
  dailySummaries,
  selectedDate,
  onSelectDate,
}: PnlCalendarProps) {
  const [viewCursor, setViewCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), monthIndex: now.getMonth() };
  });

  const grid = useMemo(
    () =>
      buildCalendarMonthGrid(
        viewCursor.year,
        viewCursor.monthIndex,
        dailySummaries
      ),
    [viewCursor.year, viewCursor.monthIndex, dailySummaries]
  );

  function handlePrevMonth() {
    setViewCursor((prev) => {
      if (prev.monthIndex === 0) {
        return { year: prev.year - 1, monthIndex: 11 };
      }
      return { year: prev.year, monthIndex: prev.monthIndex - 1 };
    });
  }

  function handleNextMonth() {
    setViewCursor((prev) => {
      if (prev.monthIndex === 11) {
        return { year: prev.year + 1, monthIndex: 0 };
      }
      return { year: prev.year, monthIndex: prev.monthIndex + 1 };
    });
  }

  function handleToday() {
    const now = new Date();
    setViewCursor({ year: now.getFullYear(), monthIndex: now.getMonth() });
  }

  const monthPnlClass =
    grid.monthlyPnlNet > 0
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
      : grid.monthlyPnlNet < 0
        ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
        : "border-slate-700 bg-slate-800/60 text-slate-300";

  return (
    <section
      aria-label="Měsíční PnL kalendář"
      className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-sm"
    >
      {/* Header */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-emerald-400" />
            <h2 className="text-base font-bold text-white">
              Měsíční PnL kalendář
            </h2>
          </div>

          <span
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums ${monthPnlClass}`}
          >
            {formatUsd(grid.monthlyPnlNet)} ·{" "}
            {formatTradesCountCs(grid.monthlyTradeCount)}
          </span>

          {selectedDate && (
            <button
              type="button"
              onClick={() => onSelectDate(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-medium text-sky-300 transition hover:bg-sky-500/25"
            >
              <span>Filtr dne: {formatDateKeyCs(selectedDate)}</span>
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Předchozí měsíc"
            className="rounded-lg border border-slate-700/80 bg-slate-950 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span
            data-testid="calendar-month-label"
            className="min-w-[145px] text-center text-sm font-semibold text-slate-100"
          >
            {formatMonthYearCs(viewCursor.year, viewCursor.monthIndex)}
          </span>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Další měsíc"
            className="rounded-lg border border-slate-700/80 bg-slate-950 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleToday}
            className="ml-1 rounded-lg border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 hover:text-white"
          >
            Dnes
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          <div className="mb-2 grid grid-cols-8 gap-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {WEEKDAY_HEADERS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
            <div className="py-1 text-slate-300">Týden</div>
          </div>

          <div className="space-y-2">
            {grid.weeks.map((week) => {
              const weekPnlClass =
                week.weeklyPnlNet > 0
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                  : week.weeklyPnlNet < 0
                    ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
                    : "border-slate-800/80 bg-slate-950/60 text-slate-500";

              return (
                <div key={week.weekNumber} className="grid grid-cols-8 gap-2">
                  {week.days.map((cell) => {
                    const hasTrades = Boolean(cell.summary);
                    const pnl = cell.summary?.pnlNet ?? 0;
                    const isSelected = selectedDate === cell.dateKey;

                    let cellStyle =
                      "border-slate-800/80 bg-slate-950/40 text-slate-400 hover:border-slate-700";
                    if (hasTrades && pnl > 0) {
                      cellStyle =
                        "border-emerald-500/35 bg-emerald-500/10 text-emerald-100 hover:border-emerald-400/60";
                    } else if (hasTrades && pnl < 0) {
                      cellStyle =
                        "border-rose-500/35 bg-rose-500/10 text-rose-100 hover:border-rose-400/60";
                    } else if (hasTrades) {
                      cellStyle =
                        "border-slate-700 bg-slate-800/50 text-slate-200 hover:border-slate-600";
                    }

                    const pnlTextClass =
                      pnl > 0
                        ? "text-emerald-400"
                        : pnl < 0
                          ? "text-rose-400"
                          : "text-slate-300";

                    return (
                      <button
                        key={cell.dateKey}
                        type="button"
                        onClick={() =>
                          onSelectDate(isSelected ? null : cell.dateKey)
                        }
                        className={`flex min-h-[78px] flex-col justify-between rounded-lg border p-2 text-left transition ${cellStyle} ${
                          !cell.isCurrentMonth ? "opacity-45" : ""
                        } ${
                          isSelected
                            ? "ring-2 ring-sky-400 ring-offset-1 ring-offset-slate-900"
                            : ""
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-mono text-xs font-semibold ${
                              cell.isToday
                                ? "rounded bg-sky-500/20 px-1.5 py-0.5 text-sky-300"
                                : ""
                            }`}
                          >
                            {cell.dayNumber}.
                          </span>
                          {hasTrades && cell.summary && (
                            <span className="text-[10px] text-slate-400">
                              {cell.summary.winRate.toFixed(0)}% WR
                            </span>
                          )}
                        </div>

                        {hasTrades && cell.summary ? (
                          <div className="mt-1 space-y-0.5">
                            <div
                              className={`font-mono text-xs font-bold tabular-nums ${pnlTextClass}`}
                            >
                              {formatCompactUsd(cell.summary.pnlNet)}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {formatTradesCountCs(cell.summary.tradeCount)}
                            </div>
                          </div>
                        ) : (
                          <div className="mt-1 text-[10px] text-slate-600">
                            —
                          </div>
                        )}
                      </button>
                    );
                  })}

                  {/* Weekly Sum Column */}
                  <div
                    className={`flex min-h-[78px] flex-col justify-between rounded-lg border p-2 text-right ${weekPnlClass}`}
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Týden {week.weekNumber}
                    </span>
                    <div>
                      <div className="font-mono text-xs font-bold tabular-nums">
                        {week.weeklyTradeCount > 0
                          ? formatUsd(week.weeklyPnlNet)
                          : "—"}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {week.weeklyTradeCount > 0
                          ? formatTradesCountCs(week.weeklyTradeCount)
                          : "0 obchodů"}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
