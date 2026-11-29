import { useState } from "react";
import AuthPage from "./AuthPage";
import PlansPage from "./PlansPage";
import ChatWindow from "./components/ChatWindow";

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

  function handleLogin(email: string, password: string) {
    if (!email.trim() || !password.trim()) return;

    setPage("plans");
  }

  function handleRegister(email: string, password: string) {
    if (!email.trim() || !password.trim()) return;

    setPage("plans");
  }

  function handlePlanContinue(plan: string) {
    setSelectedPlan(plan);
    setPage("chat");
  }

  async function handleSend(text: string) {
    const newMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };

    setMessages((previous) => [...previous, newMessage]);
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
            messages: messages,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("AI server error");
      }

      const data = await response.json();

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.reply || "Nu am primit un răspuns de la Nexora AI.",
      };

      setMessages((previous) => [...previous, aiMessage]);
    } catch (error) {
      console.error("Nexora AI error:", error);

      setMessages((previous) => [
        ...previous,
        {
          id: (Date.now() + 2).toString(),
          role: "assistant",
          content:
            "Nu mă pot conecta momentan la serverul Nexora AI. Te rugăm să încerci din nou mai târziu.",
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
