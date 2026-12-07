import {
  TRADING_SESSIONS,
  type AnalyticsSummary,
  type CalendarDayCell,
  type CalendarMonthGrid,
  type CalendarWeekRow,
  type CategoryPerformance,
  type DailyCalendarSummary,
  type EquityCurveSummary,
  type EquityPoint,
  type KpiSummary,
  type TimePeriod,
  type TradeDirection,
} from "@/types/trade";

export interface TradeMetricInput {
  pnlNet: number;
  rMultiple: number;
}

export interface TradeAnalyticsInput extends TradeMetricInput {
  symbol: string;
  session: string;
  setup: string;
  entryDate: string;
  exitDate: string;
}

const WEEKDAY_LABELS: Record<number, string> = {
  1: "Po",
  2: "Út",
  3: "St",
  4: "Čt",
  5: "Pá",
};

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/**
 * Formats a Date instance into a YYYY-MM-DD local date key.
 */
export function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Resolves inclusive start and end boundaries for a global period filter.
 */
export function getDateRangeForPeriod(
  period: TimePeriod,
  now: Date = new Date()
): { startDate?: Date; endDate?: Date } {
  if (period === "ALL") {
    return {};
  }

  const endDate = new Date(now);
  endDate.setHours(23, 59, 59, 999);

  const startDate = new Date(now);
  startDate.setHours(0, 0, 0, 0);

  if (period === "THIS_WEEK") {
    const dayOfWeek = startDate.getDay(); // 0 = Sun, 1 = Mon ...
    const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    startDate.setDate(startDate.getDate() - diffToMonday);
    return { startDate, endDate };
  }

  if (period === "THIS_MONTH") {
    startDate.setDate(1);
    return { startDate, endDate };
  }

  // LAST_30_DAYS
  startDate.setDate(startDate.getDate() - 29);
  return { startDate, endDate };
}

/**
 * Computes realized R-multiple from entry, exit, stop loss, and direction.
 * Returns null if risk distance is zero or invalid.
 */
export function calculateRMultiple(
  direction: TradeDirection,
  entryPrice: number,
  exitPrice: number,
  stopLoss: number
): number | null {
  const risk =
    direction === "LONG" ? entryPrice - stopLoss : stopLoss - entryPrice;

  if (!Number.isFinite(risk) || risk <= 0) {
    return null;
  }

  const reward =
    direction === "LONG" ? exitPrice - entryPrice : entryPrice - exitPrice;

  return roundTo(reward / risk, 2);
}

/**
 * Computes all dashboard KPI metrics from a list of trades.
 */
export function calculateKpis(trades: TradeMetricInput[]): KpiSummary {
  const totalTrades = trades.length;

  if (totalTrades === 0) {
    return {
      totalPnlNet: 0,
      winRate: 0,
      profitFactor: 0,
      isProfitFactorInfinite: false,
      avgRMultiple: 0,
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
    };
  }

  let totalPnlNet = 0;
  let totalRMultiple = 0;
  let grossProfit = 0;
  let grossLoss = 0;
  let winningTrades = 0;
  let losingTrades = 0;

  for (const trade of trades) {
    totalPnlNet += trade.pnlNet;
    totalRMultiple += trade.rMultiple;

    if (trade.pnlNet > 0) {
      winningTrades += 1;
      grossProfit += trade.pnlNet;
    } else if (trade.pnlNet < 0) {
      losingTrades += 1;
      grossLoss += Math.abs(trade.pnlNet);
    }
  }

  const winRate = roundTo((winningTrades / totalTrades) * 100, 1);
  const avgRMultiple = roundTo(totalRMultiple / totalTrades, 2);

  let profitFactor: number | null = 0;
  let isProfitFactorInfinite = false;

  if (grossLoss > 0) {
    profitFactor = roundTo(grossProfit / grossLoss, 2);
  } else if (grossProfit > 0) {
    profitFactor = null;
    isProfitFactorInfinite = true;
  }

  return {
    totalPnlNet: roundTo(totalPnlNet, 2),
    winRate,
    profitFactor,
    isProfitFactorInfinite,
    avgRMultiple,
    totalTrades,
    winningTrades,
    losingTrades,
  };
}

/**
 * Computes chronological cumulative equity curve and maximum drawdown (USD and %).
 */
export function calculateEquityCurve(
  trades: TradeAnalyticsInput[]
): EquityCurveSummary {
  if (trades.length === 0) {
    return {
      points: [],
      maxDrawdownUsd: 0,
      maxDrawdownPct: 0,
    };
  }

  const chronological = [...trades].sort((a, b) => {
    const exitDiff =
      new Date(a.exitDate).getTime() - new Date(b.exitDate).getTime();
    if (exitDiff !== 0) return exitDiff;
    return new Date(a.entryDate).getTime() - new Date(b.entryDate).getTime();
  });

  let cumulativePnl = 0;
  let peakPnl = 0;
  let maxDrawdownUsd = 0;
  let maxDrawdownPct = 0;

  const points: EquityPoint[] = chronological.map((trade, idx) => {
    cumulativePnl = roundTo(cumulativePnl + trade.pnlNet, 2);
    if (cumulativePnl > peakPnl) {
      peakPnl = cumulativePnl;
    }

    const drawdownUsd = roundTo(Math.max(0, peakPnl - cumulativePnl), 2);
    const drawdownPct =
      peakPnl > 0 ? roundTo((drawdownUsd / peakPnl) * 100, 1) : 0;

    if (drawdownUsd > maxDrawdownUsd) {
      maxDrawdownUsd = drawdownUsd;
    }
    if (drawdownPct > maxDrawdownPct) {
      maxDrawdownPct = drawdownPct;
    }

    const exit = new Date(trade.exitDate);
    const dayLabel = `${String(exit.getDate()).padStart(2, "0")}.${String(
      exit.getMonth() + 1
    ).padStart(2, "0")}.`;

    return {
      index: idx + 1,
      label: `#${idx + 1} (${dayLabel})`,
      date: formatLocalDateKey(exit),
      symbol: trade.symbol,
      tradePnl: roundTo(trade.pnlNet, 2),
      cumulativePnl,
      drawdownUsd,
      drawdownPct,
    };
  });

  return {
    points,
    maxDrawdownUsd,
    maxDrawdownPct,
  };
}

/**
 * Groups trades by exitDate (YYYY-MM-DD) for the monthly PnL calendar.
 */
export function calculateDailySummaries(
  trades: TradeAnalyticsInput[]
): DailyCalendarSummary[] {
  const byDay = new Map<string, TradeAnalyticsInput[]>();

  for (const trade of trades) {
    const key = formatLocalDateKey(new Date(trade.exitDate));
    const bucket = byDay.get(key);
    if (bucket) {
      bucket.push(trade);
    } else {
      byDay.set(key, [trade]);
    }
  }

  return Array.from(byDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, dayTrades]) => {
      const kpi = calculateKpis(dayTrades);
      return {
        date,
        pnlNet: kpi.totalPnlNet,
        tradeCount: kpi.totalTrades,
        winningTrades: kpi.winningTrades,
        winRate: kpi.winRate,
      };
    });
}

function aggregateCategory(
  trades: TradeAnalyticsInput[],
  getKey: (trade: TradeAnalyticsInput) => string | null,
  fixedOrder?: readonly string[]
): CategoryPerformance[] {
  const groups = new Map<string, TradeAnalyticsInput[]>();

  if (fixedOrder) {
    for (const label of fixedOrder) {
      groups.set(label, []);
    }
  }

  for (const trade of trades) {
    const key = getKey(trade);
    if (!key) continue;
    const bucket = groups.get(key);
    if (bucket) {
      bucket.push(trade);
    } else {
      groups.set(key, [trade]);
    }
  }

  const entries = Array.from(groups.entries()).map(([label, groupTrades]) => {
    const kpi = calculateKpis(groupTrades);
    return {
      label,
      pnlNet: kpi.totalPnlNet,
      tradeCount: kpi.totalTrades,
      winningTrades: kpi.winningTrades,
      winRate: kpi.winRate,
      avgRMultiple: kpi.avgRMultiple,
    };
  });

  if (fixedOrder) {
    return entries;
  }

  return entries.sort((a, b) => b.pnlNet - a.pnlNet);
}

/**
 * Computes performance breakdowns by setup, trading session, and weekday (Mon-Fri).
 */
export function calculateCategoryBreakdown(trades: TradeAnalyticsInput[]): {
  bySetup: CategoryPerformance[];
  bySession: CategoryPerformance[];
  byWeekday: CategoryPerformance[];
} {
  const bySetup = aggregateCategory(trades, (t) => t.setup);
  const bySession = aggregateCategory(
    trades,
    (t) => t.session,
    TRADING_SESSIONS
  );
  const byWeekday = aggregateCategory(
    trades,
    (t) => {
      const day = new Date(t.exitDate).getDay();
      return WEEKDAY_LABELS[day] ?? null;
    },
    ["Po", "Út", "St", "Čt", "Pá"]
  );

  return { bySetup, bySession, byWeekday };
}

/**
 * Computes full analytics bundle (equity curve + category breakdowns).
 */
export function calculateAnalytics(
  trades: TradeAnalyticsInput[]
): AnalyticsSummary {
  const equityCurve = calculateEquityCurve(trades);
  const { bySetup, bySession, byWeekday } = calculateCategoryBreakdown(trades);

  return {
    equityCurve,
    bySetup,
    bySession,
    byWeekday,
  };
}

/**
 * Builds a Monday-first month calendar grid with weekly PnL totals and monthly summary.
 */
export function buildCalendarMonthGrid(
  year: number,
  monthIndex: number,
  dailySummaries: DailyCalendarSummary[],
  today: Date = new Date()
): CalendarMonthGrid {
  const summaryMap = new Map<string, DailyCalendarSummary>();
  for (const item of dailySummaries) {
    summaryMap.set(item.date, item);
  }

  const todayKey = formatLocalDateKey(today);
  const firstOfMonth = new Date(year, monthIndex, 1);
  const lastOfMonth = new Date(year, monthIndex + 1, 0);

  const firstWeekday = firstOfMonth.getDay(); // 0=Sun..6=Sat
  const offsetFromMonday = firstWeekday === 0 ? 6 : firstWeekday - 1;
  const gridStart = new Date(year, monthIndex, 1 - offsetFromMonday);

  const lastWeekday = lastOfMonth.getDay();
  const offsetToSunday = lastWeekday === 0 ? 0 : 7 - lastWeekday;
  const gridEnd = new Date(
    year,
    monthIndex,
    lastOfMonth.getDate() + offsetToSunday
  );

  const weeks: CalendarWeekRow[] = [];
  let cursor = new Date(gridStart);
  let weekNumber = 1;
  let monthlyPnlNet = 0;
  let monthlyTradeCount = 0;

  while (cursor <= gridEnd) {
    const days: CalendarDayCell[] = [];
    let weeklyPnlNet = 0;
    let weeklyTradeCount = 0;

    for (let i = 0; i < 7; i += 1) {
      const cellDate = new Date(cursor);
      const dateKey = formatLocalDateKey(cellDate);
      const isCurrentMonth =
        cellDate.getFullYear() === year && cellDate.getMonth() === monthIndex;
      const summary = summaryMap.get(dateKey) ?? null;

      if (summary) {
        weeklyPnlNet += summary.pnlNet;
        weeklyTradeCount += summary.tradeCount;
      }

      if (isCurrentMonth && summary) {
        monthlyPnlNet += summary.pnlNet;
        monthlyTradeCount += summary.tradeCount;
      }

      days.push({
        dateKey,
        dayNumber: cellDate.getDate(),
        isCurrentMonth,
        isToday: dateKey === todayKey,
        summary,
      });

      cursor.setDate(cursor.getDate() + 1);
    }

    weeks.push({
      weekNumber,
      days,
      weeklyPnlNet: roundTo(weeklyPnlNet, 2),
      weeklyTradeCount,
    });
    weekNumber += 1;
  }

  return {
    weeks,
    monthlyPnlNet: roundTo(monthlyPnlNet, 2),
    monthlyTradeCount,
  };
}
