/**
 * Display formatting utilities (no financial calculations).
 */

export function formatUsd(value: number): string {
  const absFormatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(value));

  if (value > 0) return `+${absFormatted}`;
  if (value < 0) return `-${absFormatted}`;
  return absFormatted;
}

export function formatCompactUsd(value: number): string {
  const abs = Math.abs(value);
  const formatted =
    abs >= 1000
      ? `$${(abs / 1000).toFixed(abs % 1000 === 0 ? 0 : 1)}k`
      : `$${abs.toFixed(0)}`;
  if (value > 0) return `+${formatted}`;
  if (value < 0) return `-${formatted}`;
  return "$0";
}

export function formatRMultiple(value: number): string {
  const formatted = Math.abs(value).toFixed(2);
  if (value > 0) return `+${formatted}R`;
  if (value < 0) return `-${formatted}R`;
  return `0.00R`;
}

export function formatPrice(value: number): string {
  if (Number.isInteger(value)) {
    return value.toFixed(2);
  }
  const str = value.toString();
  const decimals = str.split(".")[1]?.length ?? 0;
  return decimals <= 2 ? value.toFixed(2) : value.toFixed(Math.min(decimals, 5));
}

export function formatDateTimeCs(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("cs-CZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDateKeyCs(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  if (!year || !month || !day) return dateKey;
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat("cs-CZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function formatMonthYearCs(year: number, monthIndex: number): string {
  const date = new Date(year, monthIndex, 1);
  const raw = new Intl.DateTimeFormat("cs-CZ", {
    month: "long",
    year: "numeric",
  }).format(date);
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function formatTradesCountCs(count: number): string {
  if (count === 1) return "1 obchod";
  if (count >= 2 && count <= 4) return `${count} obchody`;
  return `${count} obchodů`;
}

export function toLocalDateTimeInput(isoString: string): string {
  const date = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
