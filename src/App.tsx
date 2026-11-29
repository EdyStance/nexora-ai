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

export default function App() {
  const [session, setSession] = useState<Session | null>(loadSession);
  const [messages, setMessages] = useState<Message[]>(() =>
    loadMessages(loadSession()?.email)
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

  function startSession(email: string) {
    const clean = email.trim().toLowerCase();
    setSession({ email: clean, plan: null });
    setMessages(loadMessages(clean));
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
  }

  function handleLogout() {
    setSession(null);
    setMessages([]);
  }

  async function handleSend(text: string) {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };

    setMessages((previous) => [...previous, userMessage]);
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

  return (
    <>
      <button
        onClick={handleLogout}
        className="fixed top-4 right-4 z-50 rounded-lg border border-white/20 bg-black/50 px-4 py-2 text-sm text-white hover:bg-white/10"
      >
        Ieșire
      </button>

      {!session.plan ? (
        <PlansPage onContinue={handlePlanContinue} />
      ) : (
        <ChatWindow messages={messages} onSend={handleSend} loading={loading} />
      )}
    </>
  );
}
