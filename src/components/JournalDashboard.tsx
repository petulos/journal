"use client";

import { useCallback, useState } from "react";
import { CandlestickChart, Database, Plus } from "lucide-react";
import { CategoryCharts } from "@/components/CategoryCharts";
import { EquityChart } from "@/components/EquityChart";
import { KpiBar } from "@/components/KpiBar";
import {
  PeriodFilterBar,
  type DashboardTab,
} from "@/components/PeriodFilterBar";
import { PnlCalendar } from "@/components/PnlCalendar";
import { TradeDetailModal } from "@/components/TradeDetailModal";
import { TradeFilters } from "@/components/TradeFilters";
import { TradeFormModal } from "@/components/TradeFormModal";
import { TradesTable } from "@/components/TradesTable";
import { formatDateKeyCs } from "@/lib/format";
import type { TimePeriod, TradeRecord, TradesApiResponse } from "@/types/trade";

interface JournalDashboardProps {
  initialData: TradesApiResponse;
}

export function JournalDashboard({ initialData }: JournalDashboardProps) {
  const [data, setData] = useState<TradesApiResponse>(initialData);
  const [activeTab, setActiveTab] = useState<DashboardTab>("OVERVIEW");
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>(
    initialData.period
  );
  const [selectedSymbol, setSelectedSymbol] = useState<string>("ALL");
  const [selectedSetup, setSelectedSetup] = useState<string>("ALL");
  const [selectedDate, setSelectedDate] = useState<string | null>(
    initialData.selectedDate
  );

  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTrade, setEditingTrade] = useState<TradeRecord | null>(null);
  const [detailTrade, setDetailTrade] = useState<TradeRecord | null>(null);

  const fetchTrades = useCallback(
    async (
      symbol: string,
      setup: string,
      period: TimePeriod,
      date: string | null
    ) => {
      setIsLoading(true);
      setErrorBanner(null);

      try {
        const params = new URLSearchParams();
        if (symbol !== "ALL") params.set("symbol", symbol);
        if (setup !== "ALL") params.set("setup", setup);
        if (period !== "ALL") params.set("period", period);
        if (date) params.set("date", date);

        const query = params.toString();
        const url = query ? `/api/trades?${query}` : "/api/trades";
        const response = await fetch(url, { cache: "no-store" });
        const result = (await response.json()) as TradesApiResponse & {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(result.error ?? "Nepodařilo se aktualizovat data.");
        }

        setData(result);
      } catch (error) {
        setErrorBanner(
          error instanceof Error
            ? error.message
            : "Nepodařilo se načíst obchody."
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  async function handlePeriodChange(period: TimePeriod) {
    setSelectedPeriod(period);
    setSelectedDate(null);
    await fetchTrades(selectedSymbol, selectedSetup, period, null);
  }

  async function handleSymbolChange(symbol: string) {
    setSelectedSymbol(symbol);
    await fetchTrades(symbol, selectedSetup, selectedPeriod, selectedDate);
  }

  async function handleSetupChange(setup: string) {
    setSelectedSetup(setup);
    await fetchTrades(selectedSymbol, setup, selectedPeriod, selectedDate);
  }

  async function handleSelectDate(dateKey: string | null) {
    setSelectedDate(dateKey);
    await fetchTrades(selectedSymbol, selectedSetup, selectedPeriod, dateKey);
  }

  async function handleResetFilters() {
    setSelectedSymbol("ALL");
    setSelectedSetup("ALL");
    setSelectedDate(null);
    await fetchTrades("ALL", "ALL", selectedPeriod, null);
  }

  async function handleDeleteTrade(id: string) {
    setErrorBanner(null);
    const response = await fetch(`/api/trades/${id}`, { method: "DELETE" });
    if (!response.ok) {
      const result = (await response.json()) as { error?: string };
      setErrorBanner(result.error ?? "Smazání obchodu se nezdařilo.");
      return;
    }

    if (detailTrade?.id === id) {
      setDetailTrade(null);
    }

    await fetchTrades(
      selectedSymbol,
      selectedSetup,
      selectedPeriod,
      selectedDate
    );
  }

  function handleOpenNew() {
    setEditingTrade(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(trade: TradeRecord) {
    setEditingTrade(trade);
    setIsFormOpen(true);
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#070b14] to-[#05080f]">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="flex flex-col gap-4 border-b border-slate-800/80 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-lg shadow-emerald-500/10">
              <CandlestickChart className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Obchodní deník
              </h1>
              <p className="text-sm text-slate-400">
                Lokální Trading Journal pro evidenci a vyhodnocení obchodů
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-400">
              <Database className="h-3.5 w-3.5 text-emerald-400" />
              <span>Lokální SQLite databáze</span>
            </div>

            {activeTab === "ANALYTICS" && (
              <button
                type="button"
                onClick={handleOpenNew}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                Nový obchod
              </button>
            )}
          </div>
        </header>

        {errorBanner && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {errorBanner}
          </div>
        )}

        {/* Global Period Switcher & Tabs */}
        <PeriodFilterBar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          selectedPeriod={selectedPeriod}
          onPeriodChange={handlePeriodChange}
        />

        {/* KPI Bar */}
        <KpiBar kpis={data.kpis} />

        {/* Overview Tab: Equity Curve + PnL Calendar + Journal Table */}
        {activeTab === "OVERVIEW" && (
          <div className="space-y-6">
            <EquityChart equityCurve={data.analytics.equityCurve} />

            <PnlCalendar
              dailySummaries={data.calendarSummaries}
              selectedDate={selectedDate}
              onSelectDate={handleSelectDate}
            />
          </div>
        )}

        {/* Analytics Tab: Equity Curve + Category Charts */}
        {activeTab === "ANALYTICS" && (
          <div className="space-y-6">
            <EquityChart equityCurve={data.analytics.equityCurve} />
            <CategoryCharts analytics={data.analytics} />
          </div>
        )}

        {/* Journal Section (shown on Overview and Journal tabs) */}
        {activeTab !== "ANALYTICS" && (
          <div className="space-y-4">
            <TradeFilters
              symbols={data.filters.symbols}
              setups={data.filters.setups}
              selectedSymbol={selectedSymbol}
              selectedSetup={selectedSetup}
              selectedDate={selectedDate}
              onSymbolChange={handleSymbolChange}
              onSetupChange={handleSetupChange}
              onClearDate={() => handleSelectDate(null)}
              onResetFilters={handleResetFilters}
              onNewTradeClick={handleOpenNew}
            />

            <section aria-label="Deník obchodů" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                  {selectedDate
                    ? `Obchody ze dne ${formatDateKeyCs(selectedDate)} (${data.trades.length})`
                    : `Historie obchodů (${data.trades.length})`}
                </h2>
                {isLoading && (
                  <span className="text-xs text-slate-400">Aktualizuji...</span>
                )}
              </div>
              <TradesTable
                trades={data.trades}
                isLoading={isLoading}
                onSelectTrade={(trade) => setDetailTrade(trade)}
                onEditTrade={handleOpenEdit}
                onDeleteTrade={handleDeleteTrade}
              />
            </section>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <TradeFormModal
        isOpen={isFormOpen}
        initialTrade={editingTrade}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTrade(null);
        }}
        onSaved={() =>
          fetchTrades(
            selectedSymbol,
            selectedSetup,
            selectedPeriod,
            selectedDate
          )
        }
      />

      {/* Detail Modal */}
      <TradeDetailModal
        trade={detailTrade}
        onClose={() => setDetailTrade(null)}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteTrade}
      />
    </div>
  );
}
