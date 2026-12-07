"use client";

import { useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Calendar,
  ImageOff,
  Pencil,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  formatDateTimeCs,
  formatPrice,
  formatRMultiple,
  formatUsd,
} from "@/lib/format";
import type { TradeRecord } from "@/types/trade";

interface TradeDetailModalProps {
  trade: TradeRecord | null;
  onClose: () => void;
  onEdit: (trade: TradeRecord) => void;
  onDelete: (id: string) => Promise<void>;
}

export function TradeDetailModal({
  trade,
  onClose,
  onEdit,
  onDelete,
}: TradeDetailModalProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!trade) return null;

  const isWin = trade.pnlNet > 0;
  const isLoss = trade.pnlNet < 0;
  const pnlBadgeClass = isWin
    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
    : isLoss
      ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
      : "border-slate-700 bg-slate-800 text-slate-300";

  async function handleDelete() {
    if (!trade) return;
    setIsDeleting(true);
    try {
      await onDelete(trade.id);
      setConfirmingDelete(false);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trade-detail-title"
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-800 bg-slate-900/95 px-6 py-4 backdrop-blur-sm">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id="trade-detail-title"
                className="font-mono text-xl font-bold text-white"
              >
                {trade.symbol}
              </h2>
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
              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                {trade.session}
              </span>
              <span className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-xs font-medium text-slate-200">
                {trade.setup}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              <span>
                {formatDateTimeCs(trade.entryDate)} →{" "}
                {formatDateTimeCs(trade.exitDate)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className={`rounded-lg border px-3 py-1.5 text-right font-mono ${pnlBadgeClass}`}
            >
              <div className="text-base font-bold tabular-nums">
                {formatUsd(trade.pnlNet)}
              </div>
              <div className="text-xs opacity-90">
                {formatRMultiple(trade.rMultiple)}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Zavřít detail obchodu"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="space-y-6 p-6">
          {/* Metrics & Price Levels */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">
                Vstupní cena
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-100">
                {formatPrice(trade.entryPrice)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">
                Výstupní cena
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-100">
                {formatPrice(trade.exitPrice)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">
                Stop Loss
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-rose-400">
                {formatPrice(trade.stopLoss)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">
                Take Profit
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-emerald-400">
                {formatPrice(trade.takeProfit)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">
                Kontrakty
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-100">
                {trade.quantity}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-500">
                Hodnocení plánu
              </div>
              <div className="mt-1.5 flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= trade.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-700"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Poznámky k obchodu
            </h3>
            {trade.notes ? (
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                {trade.notes}
              </p>
            ) : (
              <p className="text-sm italic text-slate-500">
                K tomuto obchodu nebyly přidány žádné poznámky.
              </p>
            )}
          </div>

          {/* Screenshots */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Screenshoty grafu
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {(
                [
                  {
                    label: "Před obchodem (vstup)",
                    src: trade.screenshotBefore,
                  },
                  {
                    label: "Po obchodě (výstup)",
                    src: trade.screenshotAfter,
                  },
                ] as const
              ).map(({ label, src }) => (
                <div
                  key={label}
                  className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/60"
                >
                  <div className="border-b border-slate-800 px-3.5 py-2 text-xs font-medium text-slate-300">
                    {label}
                  </div>
                  {src ? (
                    <a
                      href={src}
                      target="_blank"
                      rel="noreferrer"
                      className="block bg-slate-950"
                      title="Otevřít v plné velikosti"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={label}
                        className="max-h-72 w-full object-contain transition hover:opacity-90"
                      />
                    </a>
                  ) : (
                    <div className="flex h-48 flex-col items-center justify-center text-slate-600">
                      <ImageOff className="h-7 w-7" />
                      <span className="mt-2 text-xs">
                        Screenshot není nahraný
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            {confirmingDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-300">
                  Opravdu chceš tento obchod trvale smazat?
                </span>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDelete}
                  className="rounded-lg bg-rose-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-400 disabled:opacity-50"
                >
                  Ano, smazat
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-slate-800"
                >
                  Zrušit
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/20"
              >
                <Trash2 className="h-4 w-4" />
                Smazat obchod
              </button>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(trade);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-slate-700"
              >
                <Pencil className="h-4 w-4" />
                Upravit
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-white"
              >
                Zavřít
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
