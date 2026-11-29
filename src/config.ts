import type { IconName } from "./icons";

export type PlanName = "STARTER" | "PRO" | "ULTIMATE";
export type ResponseStyle = "short" | "balanced" | "detailed";

export interface PlanInfo {
  name: PlanName;
  price: string;
  tagline: string;
  credits: number;
  cooldownHours: number;
  icon: IconName;
  color: string;
  features: string[];
  popular?: boolean;
}

export const PLANS: PlanInfo[] = [
  {
    name: "STARTER",
    price: "0",
    tagline: "Perfect pentru început.",
    credits: 60,
    cooldownHours: 12,
    icon: "spark",
    color: "#38bdf8",
    features: ["Chat AI de bază", "Istoric salvat în browser", "Personalizare profil"],
  },
  {
    name: "PRO",
    price: "10",
    tagline: "Pentru cei care vor mai mult.",
    credits: 600,
    cooldownHours: 4,
    icon: "bolt",
    color: "#8b5cf6",
    features: ["Tot ce e în Starter", "Răspunsuri mai rapide", "Funcții AI avansate"],
  },
  {
    name: "ULTIMATE",
    price: "20",
    tagline: "Experiența AI completă.",
    credits: 3000,
    cooldownHours: 1,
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
  credits: number;
  resetAt: number | null;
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
    credits: 0,
    resetAt: null,
    name: "",
    avatar: null,
    accent: "blue",
    style: "balanced",
    twoFA: false,
    alerts: true,
  };
}

// 1 credit + 1 la fiecare 100 de caractere scrise
export function costOfMessage(text: string): number {
  return 1 + Math.floor(text.length / 100);
}

// 1 credit la fiecare 250 de caractere din răspuns
export function costOfReply(text: string): number {
  return Math.floor(text.length / 250);
}

export function formatHours(h: number): string {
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
