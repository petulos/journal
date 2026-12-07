export const TRADE_DIRECTIONS = ["LONG", "SHORT"] as const;
export type TradeDirection = (typeof TRADE_DIRECTIONS)[number];

export const TRADING_SESSIONS = ["Asia", "London", "NY AM", "NY PM"] as const;
export type TradingSession = (typeof TRADING_SESSIONS)[number];

export const TIME_PERIODS = [
  "THIS_WEEK",
  "THIS_MONTH",
  "LAST_30_DAYS",
  "ALL",
] as const;
export type TimePeriod = (typeof TIME_PERIODS)[number];

export interface TradeRecord {
  id: string;
  symbol: string;
  direction: TradeDirection;
  session: TradingSession;
  setup: string;
  entryDate: string;
  exitDate: string;
  entryPrice: number;
  exitPrice: number;
  stopLoss: number;
  takeProfit: number;
  quantity: number;
  pnlNet: number;
  rMultiple: number;
  rating: number;
  notes: string;
  screenshotBefore: string | null;
  screenshotAfter: string | null;
  createdAt: string;
}

export interface TradePayload {
  symbol: string;
  direction: TradeDirection;
  session: TradingSession;
  setup: string;
  entryDate: string;
  exitDate: string;
  entryPrice: number;
  exitPrice: number;
  stopLoss: number;
  takeProfit: number;
  quantity: number;
  pnlNet: number;
  rMultiple: number;
  rating: number;
  notes: string;
  screenshotBefore?: string | null;
  screenshotAfter?: string | null;
}

export interface KpiSummary {
  totalPnlNet: number;
  winRate: number;
  profitFactor: number | null;
  isProfitFactorInfinite: boolean;
  avgRMultiple: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
}

export interface EquityPoint {
  index: number;
  label: string;
  date: string;
  symbol: string;
  tradePnl: number;
  cumulativePnl: number;
  drawdownUsd: number;
  drawdownPct: number;
}

export interface EquityCurveSummary {
  points: EquityPoint[];
  maxDrawdownUsd: number;
  maxDrawdownPct: number;
}

export interface DailyCalendarSummary {
  date: string; // YYYY-MM-DD in local time
  pnlNet: number;
  tradeCount: number;
  winningTrades: number;
  winRate: number;
}

export interface CalendarDayCell {
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  summary: DailyCalendarSummary | null;
}

export interface CalendarWeekRow {
  weekNumber: number;
  days: CalendarDayCell[];
  weeklyPnlNet: number;
  weeklyTradeCount: number;
}

export interface CalendarMonthGrid {
  weeks: CalendarWeekRow[];
  monthlyPnlNet: number;
  monthlyTradeCount: number;
}

export interface CategoryPerformance {
  label: string;
  pnlNet: number;
  tradeCount: number;
  winningTrades: number;
  winRate: number;
  avgRMultiple: number;
}

export interface AnalyticsSummary {
  equityCurve: EquityCurveSummary;
  bySetup: CategoryPerformance[];
  bySession: CategoryPerformance[];
  byWeekday: CategoryPerformance[];
}

export interface TradesApiResponse {
  trades: TradeRecord[];
  kpis: KpiSummary;
  analytics: AnalyticsSummary;
  calendarSummaries: DailyCalendarSummary[];
  period: TimePeriod;
  selectedDate: string | null;
  filters: {
    symbols: string[];
    setups: string[];
  };
}
