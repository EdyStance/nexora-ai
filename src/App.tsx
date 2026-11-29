import { useEffect, useState } from "react";
import AuthPage from "./AuthPage";
import PlansPage from "./PlansPage";
import ChatWindow from "./ChatWindow";
import SettingsPanel from "./SettingsPanel";
import Icon from "./icons";
import {
  ACCENTS,
  STYLE_HINTS,
  defaultAccount,
  formatDuration,
  formatMinutes,
  formatRemaining,
  msUntilMidnight,
  planOf,
  todayKey,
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
        <h2 className="mb-2 text-2xl font-bold">Timpul de azi s-a terminat</h2>
        <p className="mb-6 text-sm text-gray-400">
          Planul {planName} îți dă {formatMinutes(limitMinutes)} pe zi. Timpul se resetează în
          fiecare zi la miezul nopții.
        </p>

        <div className="mb-1 text-xs uppercase tracking-widest text-gray-500">
          Se reîncarcă în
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

  const today = todayKey(new Date(now));
  const usedToday = account.usageDay === today ? account.usedSeconds : 0;
  const limitSeconds = plan.dailyMinutes * 60;
  const remainingSeconds = Math.max(0, limitSeconds - usedToday);
  const locked = account.plan !== null && remainingSeconds <= 0;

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

  // numără timpul petrecut azi, cât timp pagina e deschisă și vizibilă
  useEffect(() => {
    if (!session || !account.plan) return;
    const id = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (document.visibilityState !== "visible") return;
      setAccount((prev) => {
        if (!prev.plan) return prev;
        const key = todayKey(new Date(current));
        const limit = planOf(prev.plan).dailyMinutes * 60;
        if (prev.usageDay !== key) {
          return { ...prev, usageDay: key, usedSeconds: 1 };
        }
        if (prev.usedSeconds >= limit) return prev;
        return { ...prev, usedSeconds: prev.usedSeconds + 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session, account.plan]);

  useEffect(() => {
    if (!locked) setLockDismissed(false);
  }, [locked]);

  function updateAccount(patch: Partial<Account>) {
    setAccount((prev) => ({ ...prev, ...patch }));
  }

  function showError(error: unknown) {
    setNotice({
      kind: "error",
      text:
        error instanceof AuthError
          ? error.message
          : "A apărut o eroare. Încearcă din nou.",
    });
  }

  function startSession(next: AuthSession) {
    setSession(next);
    setAccount(loadAccount(next.userId));
    setMessages(loadMessages(next.userId));
    setView("chat");
    setSettingsOpen(false);
    setLockDismissed(false);
    setNotice(null);
  }

  async function handleLogin(email: string, password: string) {
    if (!email.trim() || !password) {
      setNotice({ kind: "error", text: "Completează emailul și parola." });
      return;
    }
    try {
      const next = await signIn(email.trim().toLowerCase(), password);
      startSession(next);
    } catch (error) {
      showError(error);
    }
  }

  async function handleRegister(email: string, password: string) {
    if (!email.trim() || !password) {
      setNotice({ kind: "error", text: "Completează emailul și parola." });
      return;
    }
    if (password.length < 8) {
      setNotice({ kind: "error", text: "Parola trebuie să aibă minim 8 caractere." });
      return;
    }
    try {
      const next = await signUp(email.trim().toLowerCase(), password);
      if (next) {
        startSession(next);
      } else {
        setNotice({
          kind: "info",
          text: "Ți-am trimis un email de confirmare. Apasă linkul din el (verifică și Spam), apoi intră în cont.",
        });
      }
    } catch (error) {
      showError(error);
    }
  }

  function handleSelectPlan(name: string) {
    const info = planOf(name);
    if (account.plan !== info.name) {
      updateAccount({ plan: info.name });
    }
    setLockDismissed(false);
    setView("chat");
  }

  function handleLogout() {
    if (session) void signOut(session.accessToken);
    setSession(null);
    setMessages([]);
    setAccount(defaultAccount());
    setView("chat");
    setSettingsOpen(false);
    setLockDismissed(false);
  }

  async function handleSend(text: string) {
    if (!session) return;
    if (locked) {
      setLockDismissed(false);
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };
    const thinking: Message = {
      id: THINKING_ID,
      role: "assistant",
      content: "Nexora AI is thinking…",
    };

    const history = messages.filter((m) => m.id !== THINKING_ID);

    setMessages((previous) => [...previous, userMessage, thinking]);
    setLoading(true);

    try {
      const hint = STYLE_HINTS[account.style];

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: hint ? `${text}\n\n(${hint})` : text,
          plan: account.plan,
          messages: history,
        }),
      });

      if (!response.ok) {
        throw new Error("Server error");
      }

      const data = await response.json();
      const reply: string = data.reply || "Nu am primit un răspuns.";

      setMessages((previous) => [
        ...previous.filter((m) => m.id !== THINKING_ID),
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: reply,
        },
      ]);
    } catch (error) {
      console.error("Nexora AI:", error);

      setMessages((previous) => [
        ...previous.filter((m) => m.id !== THINKING_ID),
        {
          id: (Date.now() + 2).toString(),
          role: "assistant",
          content:
            "Nexora AI nu se poate conecta momentan la server. Încearcă din nou mai târziu.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const noticeBanner = notice ? (
    <div
      className={`fixed left-1/2 top-4 z-[80] w-[92%] max-w-md -translate-x-1/2 rounded-xl border px-4 py-3 text-sm shadow-lg ${
        notice.kind === "error"
          ? "border-red-500/50 bg-red-950/90 text-red-200"
          : "border-blue-500/50 bg-blue-950/90 text-blue-100"
      }`}
      role="alert"
    >
      <div className="flex items-start justify-between gap-3">
        <span>{notice.text}</span>
        <button
          onClick={() => setNotice(null)}
          className="shrink-0 opacity-70 hover:opacity-100"
          aria-label="Închide"
        >
          <Icon name="close" size={16} />
        </button>
      </div>
    </div>
  ) : null;

  if (!session) {
    return (
      <>
        {noticeBanner}
        <AuthPage onLogin={handleLogin} onRegister={handleRegister} />
      </>
    );
  }

  if (!account.plan) {
    return (
      <>
        {noticeBanner}
        <PlansPage onContinue={handleSelectPlan} />
      </>
    );
  }

  if (view === "plans") {
    return (
      <>
        {noticeBanner}
        <PlansPage
          onContinue={handleSelectPlan}
          onBack={() => setView("chat")}
          currentPlan={account.plan}
        />
      </>
    );
  }

  const low = account.alerts && remainingSeconds <= Math.min(300, limitSeconds * 0.1);
  const chipColor = low ? "#f87171" : accent;

  return (
    <>
      {noticeBanner}

      <button
        onClick={() => setSettingsOpen(true)}
        className="fixed left-4 top-4 z-50 flex items-center gap-2 rounded-lg border bg-black/50 px-3 py-2 text-sm text-white hover:bg-white/10"
        style={{ borderColor: `${chipColor}88` }}
      >
        <Icon name="settings" size={18} />
        Setări
        <span
          className="flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold"
          style={{ background: `${chipColor}22`, color: chipColor }}
        >
          <Icon name="clock" size={13} />
          {formatRemaining(remainingSeconds)}
        </span>
      </button>

      <button
        onClick={handleLogout}
        className="fixed right-4 top-4 z-50 rounded-lg border border-white/20 bg-black/50 px-4 py-2 text-sm text-white hover:bg-white/10"
      >
        Ieșire
      </button>

      <ChatWindow messages={messages} onSend={handleSend} loading={loading} />

      {settingsOpen && (
        <SettingsPanel
          email={session.email}
          plan={plan}
          account={account}
          usedSeconds={usedToday}
          now={now}
          onChange={updateAccount}
          onClose={() => setSettingsOpen(false)}
          onOpenPlans={() => {
            setSettingsOpen(false);
            setView("plans");
          }}
          onClearChat={() => setMessages([])}
        />
      )}

      {locked && !lockDismissed && (
        <TimeUpOverlay
          planName={plan.name}
          limitMinutes={plan.dailyMinutes}
          remainingMs={msUntilMidnight(now)}
          accent={accent}
          onPlans={() => {
            setLockDismissed(true);
            setView("plans");
          }}
          onClose={() => setLockDismissed(true)}
        />
      )}
    </>
  );
}
