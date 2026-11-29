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

  function handleLogin(email: string, password: string) {
    if (!email || !password) return;
    setPage("plans");
  }

  function handleRegister(email: string, password: string) {
    if (!email || !password) return;
    setPage("plans");
  }

  function handlePlanContinue(plan: string) {
    setSelectedPlan(plan);
    setPage("chat");
  }

  function handleSend(text: string) {
    const newMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };

    setMessages((previous) => [...previous, newMessage]);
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
    />
  );
}
