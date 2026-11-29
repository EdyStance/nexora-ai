import { useState } from "react";
import AuthPage from "./AuthPage";
import PlansPage from "./PlansPage";
import ChatWindow from "./ChatWindow";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function App() {
  const [page, setPage] = useState<"auth" | "plans" | "chat">("auth");
  const [selectedPlan, setSelectedPlan] = useState("STARTER");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleLogin(email: string, password: string) {
    if (!email.trim() || !password.trim()) return;
    setPage("plans");
  }

  async function handleRegister(email: string, password: string) {
    if (!email.trim() || !password.trim()) return;
    setPage("plans");
  }

  function handlePlanContinue(plan: string) {
    setSelectedPlan(plan);
    setPage("chat");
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
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || ""}/api/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: text,
            plan: selectedPlan,
            messages,
          }),
        }
      );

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

  if (page === "auth") {
    return (
      <AuthPage
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  if (page === "plans") {
    return <PlansPage onContinue={handlePlanContinue} />;
  }

  return (
    <ChatWindow
      messages={messages}
      onSend={handleSend}
      loading={loading}
    />
  );
}
