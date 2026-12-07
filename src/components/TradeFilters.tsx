"use client";

import { Calendar, Filter, Plus, RotateCcw, X } from "lucide-react";
import { formatDateKeyCs } from "@/lib/format";

interface TradeFiltersProps {
  symbols: string[];
  setups: string[];
  selectedSymbol: string;
  selectedSetup: string;
  selectedDate: string | null;
  onSymbolChange: (symbol: string) => void;
  onSetupChange: (setup: string) => void;
  onClearDate: () => void;
  onResetFilters: () => void;
  onNewTradeClick: () => void;
}

export function TradeFilters({
  symbols,
  setups,
  selectedSymbol,
  selectedSetup,
  selectedDate,
  onSymbolChange,
  onSetupChange,
  onClearDate,
  onResetFilters,
  onNewTradeClick,
}: TradeFiltersProps) {
  const hasActiveFilter =
    selectedSymbol !== "ALL" ||
    selectedSetup !== "ALL" ||
    Boolean(selectedDate);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-slate-900/60 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
          <Filter className="h-4 w-4 text-slate-400" />
          <span>Filtry:</span>
        </div>

        <select
          aria-label="Filtrovat podle symbolu"
          value={selectedSymbol}
          onChange={(e) => onSymbolChange(e.target.value)}
          className="rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
        >
          <option value="ALL">Všechny symboly</option>
          {symbols.map((symbol) => (
            <option key={symbol} value={symbol}>
              {symbol}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrovat podle setupu"
          value={selectedSetup}
          onChange={(e) => onSetupChange(e.target.value)}
          className="rounded-lg border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-emerald-500"
        >
          <option value="ALL">Všechny setupy</option>
          {setups.map((setup) => (
            <option key={setup} value={setup}>
              {setup}
            </option>
          ))}
        </select>

        {selectedDate && (
          <button
            type="button"
            onClick={onClearDate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-2 text-xs font-medium text-sky-300 transition hover:bg-sky-500/25"
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Den: {formatDateKeyCs(selectedDate)}</span>
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {hasActiveFilter && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/60 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Vymazat filtry
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onNewTradeClick}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.99]"
      >
        <Plus className="h-4 w-4 stroke-[2.5]" />
        Nový obchod
      </button>
    </div>
  );
}
