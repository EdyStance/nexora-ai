import React, { useState } from "react";
import AuthPage from "./AuthPage";
import ChatWindow from "./ChatWindow";import React, { useState } from "react";
import AuthPage from "../AuthPage";
import ChatWindow from "../ChatWindow";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  function handleSend(text: string) {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        role: "user",
        content: text,
      },
    ]);
  }

  if (!loggedIn) {
    return (
      <AuthPage
        onLogin={() => setLoggedIn(true)}
        onRegister={() => setLoggedIn(true)}
      />
    );
  }

  return (
    <ChatWindow
      messages={messages}
      onSend={handleSend}
    />
  );
}
