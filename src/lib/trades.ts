import type { Trade } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  calculateAnalytics,
  calculateDailySummaries,
  calculateKpis,
  formatLocalDateKey,
  getDateRangeForPeriod,
} from "@/lib/metrics";
import {
  TIME_PERIODS,
  type TimePeriod,
  type TradeDirection,
  type TradeRecord,
  type TradesApiResponse,
  type TradingSession,
} from "@/types/trade";

export function serializeTrade(trade: Trade): TradeRecord {
  return {
    id: trade.id,
    symbol: trade.symbol,
    direction: trade.direction as TradeDirection,
    session: trade.session as TradingSession,
    setup: trade.setup,
    entryDate: trade.entryDate.toISOString(),
    exitDate: trade.exitDate.toISOString(),
    entryPrice: trade.entryPrice,
    exitPrice: trade.exitPrice,
    stopLoss: trade.stopLoss,
    takeProfit: trade.takeProfit,
    quantity: trade.quantity,
    pnlNet: trade.pnlNet,
    rMultiple: trade.rMultiple,
    rating: trade.rating,
    notes: trade.notes,
    screenshotBefore: trade.screenshotBefore,
    screenshotAfter: trade.screenshotAfter,
    createdAt: trade.createdAt.toISOString(),
  };
}

export interface TradeFilterParams {
  symbol?: string;
  setup?: string;
  period?: string;
  date?: string;
}

function normalizePeriod(period?: string): TimePeriod {
  if (period && TIME_PERIODS.includes(period as TimePeriod)) {
    return period as TimePeriod;
  }
  return "ALL";
}

function normalizeDateKey(date?: string): string | null {
  if (!date) return null;
  const trimmed = date.trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : null;
}

/**
 * Queries trades matching symbol/setup/period filters, computes KPIs and
 * full analytics via metrics.ts, and optionally filters the journal rows to a clicked calendar day.
 */
export async function getTradesWithKpis(
  filters: TradeFilterParams = {}
): Promise<TradesApiResponse> {
  const symbolFilter = filters.symbol?.trim();
  const setupFilter = filters.setup?.trim();
  const period = normalizePeriod(filters.period);
  const selectedDate = normalizeDateKey(filters.date);

  const { startDate, endDate } = getDateRangeForPeriod(period);

  const where = {
    ...(symbolFilter && symbolFilter !== "ALL" ? { symbol: symbolFilter } : {}),
    ...(setupFilter && setupFilter !== "ALL" ? { setup: setupFilter } : {}),
    ...(startDate && endDate
      ? {
          exitDate: {
            gte: startDate,
            lte: endDate,
          },
        }
      : {}),
  };

  const [filteredTrades, allMetaTrades] = await Promise.all([
    prisma.trade.findMany({
      where,
      orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }],
    }),
    prisma.trade.findMany({
      select: { symbol: true, setup: true },
      orderBy: { symbol: "asc" },
    }),
  ]);

  const periodTrades = filteredTrades.map(serializeTrade);
  const kpis = calculateKpis(periodTrades);
  const analytics = calculateAnalytics(periodTrades);
  const calendarSummaries = calculateDailySummaries(periodTrades);

  const visibleTrades = selectedDate
    ? periodTrades.filter(
        (trade) => formatLocalDateKey(new Date(trade.exitDate)) === selectedDate
      )
    : periodTrades;

  const symbols = Array.from(
    new Set(allMetaTrades.map((item) => item.symbol))
  ).sort((a, b) => a.localeCompare(b));
  const setups = Array.from(
    new Set(allMetaTrades.map((item) => item.setup))
  ).sort((a, b) => a.localeCompare(b));

  return {
    trades: visibleTrades,
    kpis,
    analytics,
    calendarSummaries,
    period,
    selectedDate,
    filters: { symbols, setups },
  };
}
