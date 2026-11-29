import React, { useEffect, useRef } from "react";
import { MessageItem } from "./MessageItem";
import { WelcomePanel } from "./WelcomePanel";
import { ChatInput } from "./ChatInput";
import { UsageMeter } from "./UsageMeter";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
}

interface ChatWindowProps {
  messages: Message[];
  isLoading?: boolean;
  onSend: (message: string) => void;
  onStop?: () => void;
  usage?: number;
  maxUsage?: number;
}

export default function ChatWindow({
  messages,
  isLoading = false,
  onSend,
  onStop,
  usage = 0,
  maxUsage = 100,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  return (
    <main className="flex flex-1 flex-col h-full min-w-0 bg-[#0b0d12] text-white">

      {/* Header */}
      <header className="h-14 border-b border-white/10 flex items-center justify-between px-6">
        <div>
          <h1 className="font-semibold text-sm">
            Luau AI Studio
          </h1>
          <p className="text-xs text-gray-500">
            AI Coding Assistant
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-green-400">
            ● Online
          </span>
        </div>
      </header>

      {/* Messages */}
      <section className="flex-1 overflow-y-auto px-4 md:px-10 py-8">

        {messages.length === 0 ? (
          <WelcomePanel />
        ) : (
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((message) => (
              <MessageItem
                key={message.id}
                message={message}
              />
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <span className="animate-pulse">
                  ●
                </span>
                Luau AI is thinking...
              </div>
            )}
          </div>
        )}

        <div ref={bottomRef} />
      </section>

      {/* Bottom */}
      <footer className="border-t border-white/10 p-4">
        <div className="max-w-4xl mx-auto">

          <ChatInput
            onSend={onSend}
            disabled={isLoading}
          />

          <div className="flex items-center justify-between mt-3">
            <UsageMeter
              usage={usage}
              maxUsage={maxUsage}
            />

            <span className="text-[10px] text-gray-600">
              Luau AI Studio
            </span>
          </div>

        </div>
      </footer>

    </main>
  );
}
