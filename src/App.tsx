import { useEffect, useState } from "react";
import AuthPage from "./AuthPage";
import PlansPage from "./PlansPage";
import ChatWindow from "./ChatWindow";
import SettingsPanel from "./SettingsPanel";
import Icon from "./icons";
import {
  ACCENTS,
  LOCK_HOURS,
  STYLE_HINTS,
  defaultAccount,
  formatDuration,
  formatMinutes,
  formatRemaining,
  planOf,
} from "./config";
import type { Account } from "./config";
import { AuthError, refreshSession, signIn, signOut, signUp } from "./auth";
import type { AuthSession } from "./auth";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface Notice {
  kind: "error" | "info";
  text: string;
}

const API_URL = "https://nexora-ai.stancematei2016.workers.dev";
const SESSION_KEY = "nexora_auth_session";
const THINKING_ID = "nexora-thinking";
const messagesKey = (userId: string) => `nexora_messages_${userId}`;
const accountKey = (userId: string) => `nexora_account_${userId}`;

function loadSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<AuthSession>;
    if (
      typeof p.userId === "string" &&
      typeof p.email === "string" &&
      typeof p.accessToken === "string" &&
      typeof p.refreshToken === "string" &&
      typeof p.expiresAt === "number"
    ) {
      return p as AuthSession;
    }
    return null;
  } catch {
    return null;
  }
}

function loadMessages(userId: string | undefined): Message[] {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(messagesKey(userId));
    const list = raw ? (JSON.parse(raw) as Message[]) : [];
    return list.filter((m) => m.id !== THINKING_ID);
  } catch {
    return [];
  }
}

function loadAccount(userId: string | undefined): Account {
  const base = defaultAccount();
  if (!userId) return base;
  try {
    const raw = localStorage.getItem(accountKey(userId));
    return raw ? { ...base, ...(JSON.parse(raw) as Partial<Account>) } : base;
  } catch {
    return base;
  }
}

interface TimeUpProps {
  planName: string;
  limitMinutes: number;
  remainingMs: number;
  accent: string;
  onPlans: () => void;
  onClose: () => void;
}

function TimeUpOverlay({
  planName,
  limitMinutes,
  remainingMs,
  accent,
  onPlans,
  onClose,
}: TimeUpProps) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d121c] p-8 text-center text-white">
        <div
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full"
          style={{ background: `${accent}22`, color: accent }}
        >
          <Icon name="clock" size={30} />
        </div>
        <h2 className="mb-2 text-2xl font-bold">Timpul tău s-a terminat</h2>
        <p className="mb-6 text-sm text-gray-400">
          Planul {planName} îți dă {formatMinutes(limitMinutes)} de folosire. După ce se
          termină, trebuie să aștepți {LOCK_HOURS} de ore ca să poți folosi din nou Nexora AI.
        </p>

        <div className="mb-1 text-xs uppercase tracking-widest text-gray-500">
          Poți reveni în
        </div>
        <div className="mb-8 font-mono text-5xl font-bold" style={{ color: accent }}>
          {formatDuration(remainingMs)}
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={onPlans}
            className="flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 font-semibold text-black hover:bg-amber-400"
          >
            <Icon name="crown" size={18} />
            Vezi planurile
          </button>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/15 px-5 py-3 text-sm text-gray-300 hover:bg-white/5"
          >
            Închide
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(loadSession);
  const [account, setAccount] = useState<Account>(() => loadAccount(loadSession()?.userId));
  const [messages, setMessages] = useState<Message[]>(() =>
    loadMessages(loadSession()?.userId)
  );
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"chat" | "plans">("chat");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [lockDismissed, setLockDismissed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [notice, setNotice] = useState<Notice | null>(null);

  const plan = planOf(account.plan);
  const accent = ACCENTS.find((a) => a.id === account.accent)?.color ?? ACCENTS[0].color;

  const limitSeconds = plan.dailyMinutes * 60;
  const remainingSeconds = Math.max(0, limitSeconds - account.usedSeconds);
  const locked =
    account.plan !== null && account.lockUntil !== null && now < account.lockUntil;
  const lockRemainingMs = account.lockUntil === null ? 0 : Math.max(0, account.lockUntil - now);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } else {
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignorăm erorile de stocare
    }
  }, [session]);

  // reînnoiește automat sesiunea înainte să expire
  useEffect(() => {
    if (!session) return;
    const delay = Math.max(5000, session.expiresAt * 1000 - Date.now() - 60000);
    const id = window.setTimeout(async () => {
      try {
        const fresh = await refreshSession(session.refreshToken);
        setSession(fresh);
      } catch (error) {
        if (
          error instanceof AuthError &&
          error.status >= 400 &&
          error.status < 500 &&
          error.status !== 429
        ) {
          handleLogout();
          setNotice({ kind: "info", text: "Sesiunea a expirat. Intră din nou." });
        }
      }
    }, delay);
    return () => window.clearTimeout(id);
  }, [session]);

  useEffect(() => {
    if (!session) return;
    try {
      localStorage.setItem(
        messagesKey(session.userId),
        JSON.stringify(messages.filter((m) => m.id !== THINKING_ID).slice(-100))
      );
    } catch {
      // ignorăm erorile de stocare
    }
  }, [messages, session]);

  useEffect(() => {
    if (!session) return;
    try {
      localStorage.setItem(accountKey(session.userId), JSON.stringify(account));
    } catch {
      // ignorăm erorile de stocare
    }
  }, [account, session]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 9000);
    return () => window.clearTimeout(id);
  }, [notice]);

  // numără timpul cât pagina e deschisă și vizibilă; la epuizare pornește pauza
  useEffect(() => {
    if (!session || !account.plan) return;
    const id = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      setAccount((prev) => {
        if (!prev.plan) return prev;

        if (prev.lockUntil !== null) {
          if (current >= prev.lockUntil) {
            return { ...prev, lockUntil: null, usedSeconds: 0 };
          }
          return prev;
        }

        if (document.visibilityState !== "visible") return prev;

        const limit = planOf(prev.plan).dailyMinutes * 60;
        const used = prev.usedSeconds + 1;
        if (used >= limit) {
          return {
            ...prev,
            usedSeconds: limit,
            lockUntil: current + LOCK_HOURS * 3600000,
          };
        }
        return { ...prev, usedSeconds: used };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session, account.plan]);

  useEffect(() => {
    if (!locked) setLockDismissed(false);
  },
