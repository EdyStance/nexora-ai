import { useEffect, useState } from "react";
import AuthPage from "./AuthPage";
import PlansPage from "./PlansPage";
import ChatWindow from "./ChatWindow";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface Session {
  email: string;
  plan: string | null;
}

const API_URL = "https://nexora-ai.stancematei2016.workers.dev";
const SESSION_KEY = "nexora_session";
const messagesKey = (email: string) => `nexora_messages_${email}`;
const creditsKey = (email: string) => `nexora_credits_${email}`;

const PLAN_CREDITS: Record<string, number> = {
  STARTER: 20,
  PRO: 200,
  ULTIMATE: 1000,
};

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function loadMessages(email: string | undefined): Message[] {
  if (!email) return [];
  try {
    const raw = localStorage.getItem(messagesKey(email));
    return raw ? (JSON.parse(raw) as Message[]) : [];
  } catch {
    return [];
  }
}

function loadCredits(email: string | undefined): number | null {
  if (!email) return null;
  try {
    const raw = localStorage.getItem(creditsKey(email));
    if (raw === null) return null;
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState<Session | null>(loadSession);
  const [messages, setMessages] = useState<Message[]>(() =>
    loadMessages(loadSession()?.email)
  );
  const [credits, setCredits] = useState<number | null>(() =>
    loadCredits(loadSession()?.email)
  );
  const [loading, setLoading] = useState(false);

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
        JSON.stringify(messages.slice(-100))
      );
    } catch {
      // ignorăm erorile de stocare
    }
  }, [messages, session]);

  useEffect(() => {
    if (!session || credits === null) return;
    try {
      localStorage.setItem(creditsKey(session.email), String(credits));
    } catch {
      // ignorăm erorile de stocare
    }
  }, [credits, session]);

  function startSession(email: string) {
    const clean = email.trim().toLowerCase();
    setSession({ email: clean, plan: null });
    setMessages(loadMessages(clean));
    setCredits(loadCredits(clean));
  }

  async function handleLogin(email: string, password: string) {
    if (!email.trim() || !password.trim()) return;
    startSession(email);
  }

  async function handleRegister(email: string, password: string) {
    if (!email.trim() || !password.trim()) return;
    startSession(email);
  }

  function handlePlanContinue(plan: string) {
    setSession((current) => (current ? { ...current, plan } : current));
    setCredits((current) => current ?? PLAN_CREDITS[plan] ?? 20);
  }

  function handleLogout() {
    setSession(null);
    setMessages([]);
    setCredits(null);
  }

  async function handleSend(text: string) {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };

    if (credits !== null && credits <= 0) {
      setMessages((previous) => [
        ...previous,
        userMessage,
        {
          id: (Date.now() + 3).toString(),
          role: "assistant",
          content: "Ai rămas fără credite.",
        },
      ]);
      return;
    }

    setMessages((previous) => [...previous, userMessage]);
    setCredits((current) => (current === null ? current : current - 1));
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          plan: session?.plan,
          messages,
        }),
      });

      if (!response.ok) {
        throw new Error("Server error");
      }

      const data = await response.json();

      setMessages((previous) => [
        ...previous,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.reply || "Nu am primit un răspuns.",
        },
      ]);
    } catch (error) {
      console.error("Nexora AI:", error);

      // dacă mesajul nu a ajuns la server, returnăm creditul
      setCredits((current) => (current === null ? current : current + 1));

      setMessages((previous) => [
        ...previous,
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

  const lowCredits = credits !== null && credits <= 5;

  return (
    <>
      <button
        onClick={handleLogout}
        className="fixed top-4 right-4 z-50 rounded-lg border border-white/20 bg-black/50 px-4 py-2 text-sm text-white hover:bg-white/10"
      >
        Ieșire
      </button>

      {session.plan && credits !== null && (
        <div
          className={`fixed top-4 left-4 z-50 rounded-lg border px-4 py-2 text-sm font-semibold ${
            lowCredits
              ? "border-red-500/60 bg-red-500/10 text-red-300"
              : "border-blue-500/50 bg-blue-500/10 text-blue-300"
          }`}
        >
          Credite: {credits} · {session.plan}
        </div>
      )}

      {!session.plan ? (
        <PlansPage onContinue={handlePlanContinue} />
      ) : (
        <ChatWindow messages={messages} onSend={handleSend} loading={loading} />
      )}
    </>
  );
}
