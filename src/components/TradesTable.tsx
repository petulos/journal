"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Camera,
  Eye,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import {
  formatDateTimeCs,
  formatPrice,
  formatRMultiple,
  formatUsd,
} from "@/lib/format";
import type { TradeRecord } from "@/types/trade";

interface TradesTableProps {
  trades: TradeRecord[];
  isLoading: boolean;
  onSelectTrade: (trade: TradeRecord) => void;
  onEditTrade: (trade: TradeRecord) => void;
  onDeleteTrade: (id: string) => Promise<void>;
}

export function TradesTable({
  trades,
  isLoading,
  onSelectTrade,
  onEditTrade,
  onDeleteTrade,
}: TradesTableProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleConfirmDelete(id: string) {
    setDeletingId(id);
    try {
      await onDeleteTrade(id);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  }

  if (trades.length === 0 && !isLoading) {
    return (
      <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
        <p className="text-base font-medium text-slate-300">
          Zatím tu nejsou žádné obchody odpovídající zvolenému filtru.
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Klikni na tlačítko „+ Nový obchod“ vpravo nahoře nebo uprav filtry.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800/80 bg-slate-900/70 shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/70 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3.5">Vstup</th>
              <th className="px-4 py-3.5">Symbol</th>
              <th className="px-4 py-3.5">Směr</th>
              <th className="px-4 py-3.5">Seance</th>
              <th className="px-4 py-3.5">Setup</th>
              <th className="px-4 py-3.5 text-right">Pozice</th>
              <th className="px-4 py-3.5 text-right">Vstup / Výstup</th>
              <th className="px-4 py-3.5 text-right">R-multiple</th>
              <th className="px-4 py-3.5">Hodnocení</th>
              <th className="px-4 py-3.5 text-right">Čisté PnL</th>
              <th className="px-4 py-3.5 text-right">Akce</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {trades.map((trade) => {
              const isWin = trade.pnlNet > 0;
              const isLoss = trade.pnlNet < 0;
              const pnlTextClass = isWin
                ? "text-emerald-400"
                : isLoss
                  ? "text-rose-400"
                  : "text-slate-300";

              const rTextClass =
                trade.rMultiple > 0
                  ? "text-emerald-400"
                  : trade.rMultiple < 0
                    ? "text-rose-400"
                    : "text-slate-300";

              const hasScreenshots =
                Boolean(trade.screenshotBefore) ||
                Boolean(trade.screenshotAfter);

              return (
                <tr
                  key={trade.id}
                  onClick={() => onSelectTrade(trade)}
                  className="group cursor-pointer transition hover:bg-slate-800/40"
                >
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-300">
                    {formatDateTimeCs(trade.entryDate)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-white">
                        {trade.symbol}
                      </span>
                      {hasScreenshots && (
                        <span
                          title="Obsahuje screenshoty"
                          className="text-slate-500 group-hover:text-slate-300"
                        >
                          <Camera className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    {trade.direction === "LONG" ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        LONG
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-xs font-semibold text-rose-400">
                        <ArrowDownRight className="h-3.5 w-3.5" />
                        SHORT
                      </span>
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-300">
                    <span className="rounded-md bg-slate-800 px-2 py-1 text-slate-300">
                      {trade.session}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className="rounded-md border border-slate-700/80 bg-slate-950/80 px-2.5 py-1 text-xs font-medium text-slate-200">
                      {trade.setup}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-xs tabular-nums text-slate-300">
                    {trade.quantity}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono text-xs tabular-nums text-slate-400">
                    <span className="text-slate-200">
                      {formatPrice(trade.entryPrice)}
                    </span>{" "}
                    <span className="text-slate-600">→</span>{" "}
                    <span>{formatPrice(trade.exitPrice)}</span>
                  </td>

                  <td
                    className={`whitespace-nowrap px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums ${rTextClass}`}
                  >
                    {formatRMultiple(trade.rMultiple)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`Hodnocení ${trade.rating} z 5`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3.5 w-3.5 ${
                            star <= trade.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-700"
                          }`}
                        />
                      ))}
                    </div>
                  </td>

                  <td
                    className={`whitespace-nowrap px-4 py-3.5 text-right font-mono font-bold tabular-nums ${pnlTextClass}`}
                  >
                    {formatUsd(trade.pnlNet)}
                  </td>

                  <td
                    className="whitespace-nowrap px-4 py-3.5 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {confirmDeleteId === trade.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingId === trade.id}
                          onClick={() => handleConfirmDelete(trade.id)}
                          className="rounded-md bg-rose-500 px-2 py-1 text-xs font-semibold text-white transition hover:bg-rose-400 disabled:opacity-50"
                        >
                          Smazat
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-300 transition hover:bg-slate-700"
                        >
                          Zrušit
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          title="Detail obchodu"
                          onClick={() => onSelectTrade(trade)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Upravit obchod"
                          onClick={() => onEditTrade(trade)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-sky-400"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          title="Smazat obchod"
                          onClick={() => setConfirmDeleteId(trade.id)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
