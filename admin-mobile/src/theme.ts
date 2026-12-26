export const THEME = {
  bg: "#F8F9FB",
  card: "#FFFFFF",
  peachStart: "#FFF6EE",
  peachEnd: "#FFEBE0",
  peachTint: "#FFF1E6",
  orange: "#F97316",
  orangeDark: "#B75000",
  ink: "#111827",
  inkMuted: "#6B7280",
  inkLight: "#9CA3AF",
  border: "#ECEEF2",
  inputBg: "#F3F4F6",
  tileSoft: "#F9FAFB",
  greenBg: "#ECFDF5",
  greenText: "#047857",
  amberBg: "#FFFBEB",
  amberText: "#B45309",
  redBg: "#FEF2F2",
  redText: "#B91C1C",
  skyBg: "#EFF6FF",
  skyText: "#2563EB",
};

export function formatINR(value: number | string | undefined | null): string {
  const num = Number(value || 0);
  if (!Number.isFinite(num)) return "₹0";
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}

export function getTodayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function shiftDateKeyIST(dateKey: string, deltaDays: number): string {
  const base = new Date(`${dateKey}T12:00:00.000+05:30`);
  base.setUTCDate(base.getUTCDate() + deltaDays);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(base);
}

export function formatDateTimeIST(dateStr?: string): string {
  const dt = dateStr ? new Date(dateStr) : new Date();
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(dt);
}
