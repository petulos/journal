import {
  TRADE_DIRECTIONS,
  TRADING_SESSIONS,
  type TradeDirection,
  type TradePayload,
  type TradingSession,
} from "@/types/trade";

export interface ValidationResult {
  ok: true;
  data: TradePayload;
}

export interface ValidationError {
  ok: false;
  error: string;
}

function parseFiniteNumber(value: unknown, label: string): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Neplatná číselná hodnota pro pole ${label}.`);
  }
  return parsed;
}

function parsePositiveNumber(value: unknown, label: string): number {
  const parsed = parseFiniteNumber(value, label);
  if (parsed <= 0) {
    throw new Error(`Hodnota pole ${label} musí být větší než 0.`);
  }
  return parsed;
}

function parseIsoDate(value: unknown, label: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Pole ${label} je povinné.`);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Neplatné datum pro pole ${label}.`);
  }
  return date.toISOString();
}

function sanitizeScreenshotPath(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }
  const trimmed = value.trim();

  if (trimmed.startsWith("/uploads/screenshots/")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Neplatná URL
  }

  throw new Error(
    "Neplatný odkaz na obrázek. Zadej platnou URL (https://...) nebo cestu /uploads/screenshots/."
  );
}


/**
 * Validates and normalizes incoming trade creation/update payloads.
 */
export function validateTradePayload(
  raw: unknown
): ValidationResult | ValidationError {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Neplatný formát požadavku." };
  }

  const body = raw as Record<string, unknown>;

  try {
    const symbol =
      typeof body.symbol === "string" ? body.symbol.trim().toUpperCase() : "";
    if (!symbol) {
      return { ok: false, error: "Symbol je povinný." };
    }

    const direction = body.direction as TradeDirection;
    if (!TRADE_DIRECTIONS.includes(direction)) {
      return { ok: false, error: "Směr obchodu musí být LONG nebo SHORT." };
    }

    const session = body.session as TradingSession;
    if (!TRADING_SESSIONS.includes(session)) {
      return { ok: false, error: "Vyber platnou obchodní seanci." };
    }

    const setup = typeof body.setup === "string" ? body.setup.trim() : "";
    if (!setup) {
      return { ok: false, error: "Setup je povinný." };
    }

    const entryDate = parseIsoDate(body.entryDate, "datum vstupu");
    const exitDate = parseIsoDate(body.exitDate, "datum výstupu");

    const entryPrice = parsePositiveNumber(body.entryPrice, "vstupní cena");
    const exitPrice = parsePositiveNumber(body.exitPrice, "výstupní cena");
    const stopLoss = parsePositiveNumber(body.stopLoss, "Stop Loss");
    const takeProfit = parsePositiveNumber(body.takeProfit, "Take Profit");
    const quantity = parsePositiveNumber(body.quantity, "množství");
    const pnlNet = parseFiniteNumber(body.pnlNet, "čisté PnL");
    const rMultiple = parseFiniteNumber(body.rMultiple, "R-multiple");
    const ratingRaw = parseFiniteNumber(body.rating, "hodnocení");
    const rating = Math.round(ratingRaw);

    if (rating < 1 || rating > 5) {
      return { ok: false, error: "Hodnocení musí být od 1 do 5 hvězdiček." };
    }

    const notes = typeof body.notes === "string" ? body.notes.trim() : "";
    const screenshotBefore = sanitizeScreenshotPath(body.screenshotBefore);
    const screenshotAfter = sanitizeScreenshotPath(body.screenshotAfter);

    return {
      ok: true,
      data: {
        symbol,
        direction,
        session,
        setup,
        entryDate,
        exitDate,
        entryPrice,
        exitPrice,
        stopLoss,
        takeProfit,
        quantity,
        pnlNet,
        rMultiple,
        rating,
        notes,
        screenshotBefore,
        screenshotAfter,
      },
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Chyba validace formuláře.";
    return { ok: false, error: message };
  }
}
