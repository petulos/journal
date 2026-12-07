"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Calculator, ImagePlus, Loader2, Star, Trash2, X } from "lucide-react";
import { toLocalDateTimeInput } from "@/lib/format";
import { calculateRMultiple } from "@/lib/metrics";
import {
  TRADING_SESSIONS,
  type TradeDirection,
  type TradeRecord,
  type TradingSession,
} from "@/types/trade";

interface TradeFormModalProps {
  isOpen: boolean;
  initialTrade: TradeRecord | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

interface FormState {
  symbol: string;
  direction: TradeDirection;
  session: TradingSession;
  setup: string;
  entryDate: string;
  exitDate: string;
  entryPrice: string;
  exitPrice: string;
  stopLoss: string;
  takeProfit: string;
  quantity: string;
  pnlNet: string;
  rMultiple: string;
  rating: number;
  notes: string;
  screenshotBefore: string | null;
  screenshotAfter: string | null;
}

function buildInitialState(trade: TradeRecord | null): FormState {
  if (trade) {
    return {
      symbol: trade.symbol,
      direction: trade.direction,
      session: trade.session,
      setup: trade.setup,
      entryDate: toLocalDateTimeInput(trade.entryDate),
      exitDate: toLocalDateTimeInput(trade.exitDate),
      entryPrice: String(trade.entryPrice),
      exitPrice: String(trade.exitPrice),
      stopLoss: String(trade.stopLoss),
      takeProfit: String(trade.takeProfit),
      quantity: String(trade.quantity),
      pnlNet: String(trade.pnlNet),
      rMultiple: String(trade.rMultiple),
      rating: trade.rating,
      notes: trade.notes,
      screenshotBefore: trade.screenshotBefore,
      screenshotAfter: trade.screenshotAfter,
    };
  }

  const now = new Date();
  const entry = new Date(now.getTime() - 30 * 60 * 1000);
  return {
    symbol: "NQ",
    direction: "LONG",
    session: "NY AM",
    setup: "Liquidity Sweep",
    entryDate: toLocalDateTimeInput(entry.toISOString()),
    exitDate: toLocalDateTimeInput(now.toISOString()),
    entryPrice: "",
    exitPrice: "",
    stopLoss: "",
    takeProfit: "",
    quantity: "1",
    pnlNet: "",
    rMultiple: "",
    rating: 4,
    notes: "",
    screenshotBefore: null,
    screenshotAfter: null,
  };
}

export function TradeFormModal({
  isOpen,
  initialTrade,
  onClose,
  onSaved,
}: TradeFormModalProps) {
  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(initialTrade)
  );
  const [uploadingSlot, setUploadingSlot] = useState<"before" | "after" | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialState(initialTrade));
      setErrorMessage(null);
    }
  }, [isOpen, initialTrade]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialTrade);

  async function handleFileUpload(
    event: ChangeEvent<HTMLInputElement>,
    slot: "before" | "after"
  ) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingSlot(slot);
    setErrorMessage(null);

    try {
      const data = new FormData();
      data.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });

      const result = (await response.json()) as {
        path?: string;
        error?: string;
      };

      if (!response.ok || !result.path) {
        throw new Error(result.error ?? "Nahrání obrázku se nezdařilo.");
      }

      setForm((prev) => ({
        ...prev,
        ...(slot === "before"
          ? { screenshotBefore: result.path ?? null }
          : { screenshotAfter: result.path ?? null }),
      }));
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Chyba při nahrávání obrázku."
      );
    } finally {
      setUploadingSlot(null);
      event.target.value = "";
    }
  }

  function handleAutoCalculateR() {
    const entry = Number(form.entryPrice);
    const exit = Number(form.exitPrice);
    const sl = Number(form.stopLoss);

    const calculated = calculateRMultiple(form.direction, entry, exit, sl);
    if (calculated === null) {
      setErrorMessage(
        "Pro výpočet R-multiple zadej platnou vstupní cenu, výstupní cenu a Stop Loss (SL musí být na správné straně vstupu)."
      );
      return;
    }

    setErrorMessage(null);
    setForm((prev) => ({ ...prev, rMultiple: String(calculated) }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const payload = {
        symbol: form.symbol,
        direction: form.direction,
        session: form.session,
        setup: form.setup,
        entryDate: new Date(form.entryDate).toISOString(),
        exitDate: new Date(form.exitDate).toISOString(),
        entryPrice: Number(form.entryPrice),
        exitPrice: Number(form.exitPrice),
        stopLoss: Number(form.stopLoss),
        takeProfit: Number(form.takeProfit),
        quantity: Number(form.quantity),
        pnlNet: Number(form.pnlNet),
        rMultiple: Number(form.rMultiple),
        rating: form.rating,
        notes: form.notes,
        screenshotBefore: form.screenshotBefore,
        screenshotAfter: form.screenshotAfter,
      };

      const url = isEditing
        ? `/api/trades/${initialTrade?.id}`
        : "/api/trades";
      const method = isEditing ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(result.error ?? "Uložení obchodu se nezdařilo.");
      }

      await onSaved();
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Nepodařilo se uložit obchod."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trade-form-title"
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-6 py-4 backdrop-blur-sm">
          <div>
            <h2
              id="trade-form-title"
              className="text-lg font-bold text-slate-100"
            >
              {isEditing ? "Upravit obchod" : "Nový obchod"}
            </h2>
            <p className="text-xs text-slate-400">
              Vyplň parametry obchodu, poznámky a volitelně přilož screenshoty.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zavřít formulář"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {errorMessage && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
              {errorMessage}
            </div>
          )}

          {/* Basic instrument & context */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="trade-symbol"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Symbol *
              </label>
              <input
                id="trade-symbol"
                list="symbol-suggestions"
                required
                value={form.symbol}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    symbol: e.target.value.toUpperCase(),
                  }))
                }
                placeholder="NQ, MNQ, ES..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-500"
              />
              <datalist id="symbol-suggestions">
                <option value="NQ" />
                <option value="MNQ" />
                <option value="ES" />
                <option value="MES" />
                <option value="EURUSD" />
              </datalist>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-300">
                Směr *
              </span>
              <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-700 bg-slate-950 p-1">
                {(["LONG", "SHORT"] as const).map((dir) => {
                  const active = form.direction === dir;
                  return (
                    <button
                      key={dir}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, direction: dir }))
                      }
                      className={`rounded-md py-1.5 text-xs font-semibold transition ${
                        active
                          ? dir === "LONG"
                            ? "bg-emerald-500 text-slate-950"
                            : "bg-rose-500 text-white"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {dir}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="trade-session"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Seance *
              </label>
              <select
                id="trade-session"
                value={form.session}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    session: e.target.value as TradingSession,
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-500"
              >
                {TRADING_SESSIONS.map((session) => (
                  <option key={session} value={session}>
                    {session}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="trade-setup"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Setup *
              </label>
              <input
                id="trade-setup"
                list="setup-suggestions"
                required
                value={form.setup}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, setup: e.target.value }))
                }
                placeholder="Liquidity Sweep, FVG..."
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-500"
              />
              <datalist id="setup-suggestions">
                <option value="Liquidity Sweep" />
                <option value="FVG" />
                <option value="Breakout" />
                <option value="ORB" />
              </datalist>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="trade-entry-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Datum a čas vstupu *
              </label>
              <input
                id="trade-entry-date"
                type="datetime-local"
                required
                value={form.entryDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, entryDate: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="trade-exit-date"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Datum a čas výstupu *
              </label>
              <input
                id="trade-exit-date"
                type="datetime-local"
                required
                value={form.exitDate}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, exitDate: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Prices & position */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            <div>
              <label
                htmlFor="trade-entry-price"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Vstupní cena *
              </label>
              <input
                id="trade-entry-price"
                type="number"
                step="any"
                required
                value={form.entryPrice}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, entryPrice: e.target.value }))
                }
                placeholder="21350.00"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="trade-exit-price"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Výstupní cena *
              </label>
              <input
                id="trade-exit-price"
                type="number"
                step="any"
                required
                value={form.exitPrice}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, exitPrice: e.target.value }))
                }
                placeholder="21410.00"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="trade-stop-loss"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Stop Loss *
              </label>
              <input
                id="trade-stop-loss"
                type="number"
                step="any"
                required
                value={form.stopLoss}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, stopLoss: e.target.value }))
                }
                placeholder="21325.00"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="trade-take-profit"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Take Profit *
              </label>
              <input
                id="trade-take-profit"
                type="number"
                step="any"
                required
                value={form.takeProfit}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, takeProfit: e.target.value }))
                }
                placeholder="21425.00"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="trade-quantity"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Kontrakty / Pozice *
              </label>
              <input
                id="trade-quantity"
                type="number"
                step="any"
                min="0.01"
                required
                value={form.quantity}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, quantity: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-emerald-500"
              />
            </div>
          </div>

          {/* PnL, R-multiple & Rating */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="trade-pnl"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Čisté PnL (USD po poplatcích) *
              </label>
              <input
                id="trade-pnl"
                type="number"
                step="any"
                required
                value={form.pnlNet}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, pnlNet: e.target.value }))
                }
                placeholder="1192.00 nebo -248.00"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-emerald-500"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="trade-r-multiple"
                  className="text-xs font-medium text-slate-300"
                >
                  R-multiple *
                </label>
                <button
                  type="button"
                  onClick={handleAutoCalculateR}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 transition hover:text-emerald-300"
                >
                  <Calculator className="h-3 w-3" />
                  Spočítat R
                </button>
              </div>
              <input
                id="trade-r-multiple"
                type="number"
                step="any"
                required
                value={form.rMultiple}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, rMultiple: e.target.value }))
                }
                placeholder="2.40"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none transition focus:border-emerald-500"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-300">
                Dodržení plánu (1–5 hvězdiček) *
              </span>
              <div className="flex h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} z 5 hvězdiček`}
                    onClick={() =>
                      setForm((prev) => ({ ...prev, rating: star }))
                    }
                    className="transition hover:scale-110"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= form.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-700 hover:text-slate-500"
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-auto font-mono text-xs text-slate-400">
                  {form.rating}/5
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label
              htmlFor="trade-notes"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Poznámky před obchodem a po obchodě
            </label>
            <textarea
              id="trade-notes"
              rows={3}
              value={form.notes}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, notes: e.target.value }))
              }
              placeholder="Kontext trhu, spouštěč vstupu, psychologie, zpětná vazba po uzavření..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none transition focus:border-emerald-500"
            />
          </div>

          {/* Screenshots */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(
              [
                {
                  slot: "before",
                  label: "Screenshot vstupu (před obchodem)",
                  value: form.screenshotBefore,
                },
                {
                  slot: "after",
                  label: "Screenshot výstupu (po obchodě)",
                  value: form.screenshotAfter,
                },
              ] as const
            ).map(({ slot, label, value }) => (
              <div
                key={slot}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">
                    {label}
                  </span>
                  {value && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          ...(slot === "before"
                            ? { screenshotBefore: null }
                            : { screenshotAfter: null }),
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs text-rose-400 transition hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Odstranit
                    </button>
                  )}
                </div>

                {value ? (
                  <div className="space-y-2">
                    <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={value}
                        alt={label}
                        className="h-36 w-full object-contain"
                      />
                    </div>
                  </div>
                ) : (
                  <label className="flex h-28 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-900/40 text-center transition hover:border-emerald-500/60 hover:bg-slate-900/80">
                    {uploadingSlot === slot ? (
                      <>
                        <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
                        <span className="mt-2 text-xs text-slate-400">
                          Nahrávám obrázek...
                        </span>
                      </>
                    ) : (
                      <>
                        <ImagePlus className="h-5 w-5 text-slate-400" />
                        <span className="mt-1.5 text-xs font-medium text-slate-300">
                          Vybrat obrázek z disku
                        </span>
                        <span className="mt-0.5 text-[11px] text-slate-500">
                          PNG, JPG, WebP (max 10 MB)
                        </span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="hidden"
                      disabled={uploadingSlot !== null}
                      onChange={(e) => handleFileUpload(e, slot)}
                    />
                  </label>
                )}

                <div className="mt-2.5">
                  <input
                    type="url"
                    value={value ?? ""}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        ...(slot === "before"
                          ? { screenshotBefore: nextVal.trim() ? nextVal : null }
                          : { screenshotAfter: nextVal.trim() ? nextVal : null }),
                      }));
                    }}
                    placeholder="Nebo vlož odkaz na obrázek (https://...)"
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-500"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              Zrušit
            </button>
            <button
              type="submit"
              disabled={isSubmitting || uploadingSlot !== null}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? "Uložit změny" : "Uložit obchod"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
