import type { IconName } from "./icons";

export type PlanName = "STARTER" | "PRO" | "ULTIMATE";
export type ResponseStyle = "short" | "balanced" | "detailed";

export interface PlanInfo {
  name: PlanName;
  tagline: string;
  dailyMinutes: number;
  icon: IconName;
  color: string;
  features: string[];
  popular?: boolean;
}

export const PLANS: PlanInfo[] = [
  {
    name: "STARTER",
    tagline: "Perfect pentru început.",
    dailyMinutes: 30,
    icon: "spark",
    color: "#38bdf8",
    features: ["Chat AI de bază", "Istoric salvat în browser", "Personalizare profil"],
  },
  {
    name: "PRO",
    tagline: "Pentru cei care vor mai mult.",
    dailyMinutes: 60,
    icon: "bolt",
    color: "#8b5cf6",
    features: ["Tot ce e în Starter", "Răspunsuri mai rapide", "Funcții AI avansate"],
  },
  {
    name: "ULTIMATE",
    tagline: "Experiența AI completă.",
    dailyMinutes: 240,
    icon: "crown",
    color: "#f59e0b",
    features: ["Tot ce e în Pro", "Răspunsuri prioritare", "Toate funcțiile AI"],
    popular: true,
  },
];

export function planOf(name: string | null | undefined): PlanInfo {
  return PLANS.find((p) => p.name === name) ?? PLANS[0];
}

export const ACCENTS = [
  { id: "blue", label: "Albastru", color: "#3b82f6" },
  { id: "violet", label: "Violet", color: "#8b5cf6" },
  { id: "green", label: "Verde", color: "#22c55e" },
  { id: "orange", label: "Portocaliu", color: "#f97316" },
  { id: "pink", label: "Roz", color: "#ec4899" },
];

export const STYLE_LABELS: Record<ResponseStyle, string> = {
  short: "Scurt",
  balanced: "Echilibrat",
  detailed: "Detaliat",
};

export const STYLE_HINTS: Record<ResponseStyle, string> = {
  short: "Răspunde scurt și la obiect.",
  balanced: "",
  detailed: "Răspunde detaliat, cu explicații.",
};

export interface Account {
  plan: PlanName | null;
  usedSeconds: number;
  usageDay: string;
  name: string;
  avatar: string | null;
  accent: string;
  style: ResponseStyle;
  twoFA: boolean;
  alerts: boolean;
}

export function defaultAccount(): Account {
  return {
    plan: null,
    usedSeconds: 0,
    usageDay: "",
    name: "",
    avatar: null,
    accent: "blue",
    style: "balanced",
    twoFA: false,
    alerts: true,
  };
}

export function todayKey(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function msUntilMidnight(now: number): number {
  const d = new Date(now);
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  return next.getTime() - now;
}

export function formatMinutes(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (m > 0) return `${h} h ${m} min`;
  return `${h} ${h === 1 ? "oră" : "ore"}`;
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function formatRemaining(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}
