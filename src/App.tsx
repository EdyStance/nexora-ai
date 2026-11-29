import { useEffect, useState } from "react";
import AuthPage from "./AuthPage";
import PlansPage from "./PlansPage";
import ChatWindow from "./ChatWindow";
import SettingsPanel from "./SettingsPanel";
import Icon from "./icons";
import {
  ACCENTS,
  STYLE_HINTS,
  costOfMessage,
  costOfReply,
  defaultAccount,
  formatDuration,
  formatHours,
  planOf,
} from "./config";
import type { Account } from "./config";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface Session {
  email: string;
}

const API_URL = "https://nexora-ai.stancematei2016.workers.dev";
const SESSION_KEY = "nexora_session";
const THINKING_ID = "nexora-thinking";
const messagesKey = (email: string) => `nexora_messages_${email}`;
const accountKey = (email: string) => `nexora_account_${email}`;

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { email?: unknown };
    return typeof parsed.email === "string" ? { email: parsed.email } : null;
  } catch {
    return null;
  }
}

function loadMessages(email: string | undefined): Message[] {
  if (!email) return [];
  try {
    const raw = localStorage.getItem(messagesKey(email));
    const list = raw ? (JSON.parse(raw) as Message[]) : [];
    return list.filter((m) => m.id !== THINKING_ID);
  } catch {
    return [];
  }
}

function loadAccount(email: string | undefined): Account {
  const base = defaultAccount();
  if (!email) return base;
  try {
    const raw = localStorage.getItem(accountKey(email));
    return raw ? { ...base, ...(JSON.parse(raw) as Partial<Account>) } : base;
  } catch {
    return base;
  }
}

interface DepletedProps {
  planName: string;
  planCredits: number;
  cooldownHours: number;
  remainingMs: number;
  accent: string;
  onPlans: () => void;
  onClose: () => void;
}

function DepletedOverlay({
  planName,
  planCredits,
  cooldownHours,
  remainingMs,
  accent,
  onPlans,
  onClose,
}: DepletedProps) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0d121c] p-8 text-center text-white">
        <div
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full"
          style={{ background: `${accent}22`, color: accent }}
        >
          <Icon name="clock" size={30} />
        </div>
        <h2 className="mb-2 text-2xl font-bold">Creditele s-au terminat</h2>
        <p className="mb-6 text-sm text-gray-400">
          Planul {planName} se reîncarcă automat la {formatHours(cooldownHours)} după epuizare,
          cu {planCredits} de credite.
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
  const [session, setSession] = useState<Session | null>(loadSession);
  const [account, setAccount] = useState<Account>(() => loadAccount(loadSession()?.email));
  const [messages, setMessages] = useState<Message[]>(() =>
    loadMessages(loadSession()?.email)
  );
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"chat" | "plans">("chat");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [depletedOpen, setDepletedOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const plan = planOf(account.plan);
  const accent = ACCENTS.find((a) => a.id === account.accent)?.color ?? ACCENTS[0].color;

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

  useEffect(() => {
    if (!session) return;
    try {
      localStorage.setItem(
        messagesKey(session.email),
        JSON.stringify(messages.filter((m) => m.id !== THINKING_ID).slice(-100))
      );
    } catch {
      // ignorăm erorile de stocare
    }
  }, [messages, session]);

  useEffect(() => {
    if (!session) return;
    try {
      localStorage.setItem(accountKey(session.email), JSON.stringify(account));
    } catch {
      // ignorăm erorile de stocare
    }
  }, [account, session]);

  useEffect(() => {
    if (account.resetAt === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [account.resetAt]);

  useEffect(() => {
    if (!session || !account.plan) return;
    if (account.credits <= 0 && account.resetAt === null) {
      const current = Date.now();
      setNow(current);
      setAccount((prev) => ({
        ...prev,
        resetAt: current + planOf(prev.plan).cooldownHours * 3600000,
      }));
      setDepletedOpen(true);
    } else if (account.resetAt !== null && now >= account.resetAt) {
      setAccount((prev) => ({
        ...prev,
        credits: planOf(prev.plan).credits,
        resetAt: null,
      }));
    }
  }, [account.credits, account.resetAt, account.plan, now, session]);

  function updateAccount(patch: Partial<Account>) {
    setAccount((prev) => ({ ...prev, ...patch }));
  }

  function startSession(email: string) {
    const clean = email.trim().toLowerCase();
    setSession({ email: clean });
    setAccount(loadAccount(clean));
    setMessages(loadMessages(clean));
    setView("chat");
    setSettingsOpen(false);
    setDepletedOpen(false);
  }

  async function handleLogin(email: string, password: string) {
    if (!email.trim() || !password.trim()) return;
    startSession(email);
  }

  async function handleRegister(email: string, password: string) {
    if (!email.trim() || !password.trim()) return;
    startSession(email);
  }

  function handleSelectPlan(name: string) {
    const info = planOf(name);
    if (account.plan === info.name) {
      setView("chat");
      return;
    }
    updateAccount({ plan: info.name, credits: info.credits, resetAt: null });
    setDepletedOpen(false);
    setView("chat");
  }

  function handleLogout() {
    setSession(null);
    setMessages([]);
    setAccount(defaultAccount());
    setView("chat");
    setSettingsOpen(false);
    setDepletedOpen(false);
  }

  async function handleSend(text: string) {
    if (!session) return;
    if (account.credits <= 0) {
      setDepletedOpen(true);
      return;
    }

    const inCost = costOfMessage(text);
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
    setAccount((prev) => ({ ...prev, credits: Math.max(0, prev.credits - inCost) }));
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
      const outCost = costOfReply(reply);

      if (outCost > 0) {
        setAccount((prev) => ({ ...prev, credits: Math.max(0, prev.credits - outCost) }));
      }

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

      // mesajul nu a ajuns la server: returnăm creditele
      setAccount((prev) => ({
        ...prev,
        credits: Math.min(planOf(prev.plan).credits, prev.credits + inCost),
        resetAt: null,
      }));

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

  if (!session) {
    return <AuthPage onLogin={handleLogin} onRegister={handleRegister} />;
  }

  if (!account.plan) {
    return <PlansPage onContinue={handleSelectPlan} />;
  }

  if (view === "plans") {
    return (
      <PlansPage
        onContinue={handleSelectPlan}
        onBack={() => setView("chat")}
        currentPlan={account.plan}
      />
    );
  }

  const remainingMs = account.resetAt === null ? 0 : Math.max(0, account.resetAt - now);
  const lowThreshold = Math.max(1, Math.ceil(plan.credits * 0.1));
  const low = account.alerts && account.credits <= lowThreshold;
  const chipColor = low ? "#f87171" : accent;

  return (
    <>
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
          <Icon name="coin" size={13} />
          {account.credits}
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

      {depletedOpen && account.credits <= 0 && (
        <DepletedOverlay
          planName={plan.name}
          planCredits={plan.credits}
          cooldownHours={plan.cooldownHours}
          remainingMs={remainingMs}
          accent={accent}
          onPlans={() => {
            setDepletedOpen(false);
            setView("plans");
          }}
          onClose={() => setDepletedOpen(false)}
        />
      )}
    </>
  );
}
