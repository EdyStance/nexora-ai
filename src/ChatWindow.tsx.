import { useEffect, useRef, useState } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface ChatWindowProps {
  messages: Message[];
  onSend: (message: string) => void;
  loading?: boolean;
}

export default function ChatWindow({
  messages,
  onSend,
  loading = false,
}: ChatWindowProps) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const text = input.trim();

    if (!text || loading) return;

    onSend(text);
    setInput("");
  }

  return (
    <div className="min-h-screen bg-[#080b12] text-white flex flex-col">
      <header className="h-16 border-b border-white/10 flex items-center justify-between px-6">
        <h1 className="text-xl font-bold">
          nexora<span className="text-blue-500">-ai</span>
        </h1>

        <span className="text-green-400 text-sm">
          ● Online
        </span>
      </header>

      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto">
          {messages.length === 0 && (
            <div className="text-center mt-32">
              <h2 className="text-4xl font-bold mb-4">
                Welcome to Nexora AI
              </h2>

              <p className="text-gray-400">
                What would you like to create today?
              </p>
            </div>
          )}

          <div className="space-y-6 mt-8">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`p-4 rounded-xl max-w-[85%] ${
                  message.role === "user"
                    ? "bg-blue-600 ml-auto"
                    : "bg-[#151c29] mr-auto"
                }`}
              >
                <p className="text-xs opacity-60 mb-2">
                  {message.role === "user"
                    ? "You"
                    : "Nexora AI"}
                </p>

                <p className="whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              </div>
            ))}

            {loading && (
              <div className="bg-[#151c29] p-4 rounded-xl max-w-[85%]">
                <p className="text-sm text-gray-400">
                  Nexora AI is thinking...
                </p>
              </div>
            )}
          </div>

          <div ref={bottomRef} />
        </div>
      </main>

      <footer className="p-5 border-t border-white/10">
        <form
          onSubmit={handleSubmit}
          className="max-w-3xl mx-auto flex gap-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onChangeCapture={() => {}}
            placeholder="Message Nexora AI..."
            disabled={loading}
            className="flex-1 min-w-0 bg-[#151c29] border border-white/10 rounded-xl px-5 py-4 outline-none focus:border-blue-500 disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-7 rounded-xl font-semibold"
          >
            Send
          </button>
        </form>

        <p className="text-center text-gray-600 text-xs mt-3">
          Nexora AI can make mistakes.
        </p>
      </footer>
    </div>
  );
}
