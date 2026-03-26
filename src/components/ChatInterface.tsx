"use client";

import { useState, useRef, useEffect } from "react";
import {
  Send,
  Bot,
  User,
  Loader2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
  highlightedNodes?: string[];
}

interface ChatInterfaceProps {
  onSendMessage: (message: string) => Promise<void>;
  messages: Message[];
  isLoading: boolean;
  onExampleClick?: (example: string) => void;
  onClearChat?: () => void;
}

const EXAMPLE_QUERIES = [
  { query: "Which products have the most billing documents?", icon: "📊" },
  { query: "Trace the full flow of billing document BILL001", icon: "🔍" },
  { query: "Find sales orders with incomplete flows", icon: "⚠️" },
  { query: "Show me all deliveries from plant1", icon: "🚚" },
  { query: "What is the total revenue from Acme Corp?", icon: "💰" },
];

export default function ChatInterface({
  onSendMessage,
  messages,
  isLoading,
  onExampleClick,
  onClearChat,
}: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const message = input.trim();
    setInput("");
    await onSendMessage(message);
  };

  const handleExampleClick = (example: string) => {
    onExampleClick?.(example);
    setInput(example);
  };

  // Get the LAST asked question from user messages
  const lastAskedQuestion =
    messages
      .filter((m) => m.role === "user")
      .slice(-1)[0]
      ?.content.trim()
      .toLowerCase() || "";

  // Filter out ONLY the last asked question (show the other 4)
  const availableQueries = EXAMPLE_QUERIES.filter(
    ({ query }) => query.toLowerCase() !== lastAskedQuestion,
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/10 bg-gradient-to-r from-slate-800/50 to-slate-900/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-lg blur opacity-50"></div>
              <div className="relative p-2 bg-gradient-to-br from-emerald-500 to-cyan-600 rounded-lg">
                <Bot className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-white flex items-center gap-2">
                Query Assistant
                <Sparkles className="w-4 h-4 text-yellow-500" />
              </h3>
              <p className="text-xs text-slate-400">
                Ask questions about your business data
              </p>
            </div>
          </div>
          {messages.length > 0 && (
            <button
              onClick={onClearChat}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-all flex items-center gap-1.5 text-xs"
              title="Clear chat"
            >
              <RotateCcw className="w-4 h-4" />
              <span>New Chat</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-gradient-to-b from-slate-900/50 to-slate-800/30">
        {messages.length === 0 && (
          <div className="space-y-4">
            <div className="text-center py-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center border border-white/10">
                <Sparkles className="w-8 h-8 text-cyan-400" />
              </div>
              <h4 className="text-lg font-semibold text-white mb-2">
                Start Exploring
              </h4>
              <p className="text-sm text-slate-400 max-w-xs mx-auto">
                Ask questions about orders, deliveries, billing, and more
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider px-1">
                Suggested Queries
              </p>
              {EXAMPLE_QUERIES.map(({ query, icon }, index) => (
                <button
                  key={index}
                  onClick={() => handleExampleClick(query)}
                  className="group w-full text-left p-3 text-sm bg-slate-800/30 hover:bg-slate-800/60 rounded-xl transition-all duration-200 text-slate-300 border border-white/5 hover:border-white/10 flex items-center gap-3"
                >
                  <span className="text-lg">{icon}</span>
                  <span className="flex-1">{query}</span>
                  <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg ${
                message.role === "user"
                  ? "bg-gradient-to-br from-blue-500 to-cyan-600"
                  : "bg-gradient-to-br from-emerald-500 to-cyan-600"
              }`}
            >
              {message.role === "user" ? (
                <User className="w-4 h-4 text-white" />
              ) : (
                <Bot className="w-4 h-4 text-white" />
              )}
            </div>
            <div
              className={`max-w-[85%] rounded-2xl p-4 shadow-lg ${
                message.role === "user"
                  ? "bg-gradient-to-r from-blue-500 to-cyan-600 text-white"
                  : message.isError
                    ? "bg-red-500/10 text-red-300 border border-red-500/20"
                    : "bg-slate-800/60 text-slate-200 border border-white/5"
              }`}
            >
              {message.isError && (
                <div className="flex items-center gap-2 mb-2 text-red-400">
                  <AlertCircle className="w-4 h-4" />
                  <span className="font-medium text-sm">Error</span>
                </div>
              )}
              <p className="text-sm whitespace-pre-wrap leading-relaxed">
                {message.content}
              </p>
              {message.highlightedNodes &&
                message.highlightedNodes.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-white/10">
                    <p className="text-xs text-slate-400 mb-2 font-medium">
                      Referenced Nodes
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {message.highlightedNodes.map((nodeId) => (
                        <span
                          key={nodeId}
                          className="px-2.5 py-1 bg-cyan-500/20 text-cyan-300 text-xs rounded-lg font-mono border border-cyan-500/20"
                        >
                          {nodeId}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center flex-shrink-0 shadow-lg">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-slate-800/60 rounded-2xl p-4 flex items-center gap-3 border border-white/5">
              <div className="flex gap-1">
                <div
                  className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0ms" }}
                ></div>
                <div
                  className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"
                  style={{ animationDelay: "150ms" }}
                ></div>
                <div
                  className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"
                  style={{ animationDelay: "300ms" }}
                ></div>
              </div>
              <span className="text-sm text-slate-400">Analyzing data...</span>
            </div>
          </div>
        )}

        {/* Show follow-up suggestions after messages - show other 4 questions */}
        {messages.length > 0 && !isLoading && (
          <div className="pt-2 border-t border-white/5">
            <p className="text-xs text-slate-500 mb-2 px-1">
              Ask another question:
            </p>
            <div className="flex flex-wrap gap-2">
              {availableQueries.map(({ query, icon }, index) => (
                <button
                  key={index}
                  onClick={() => handleExampleClick(query)}
                  className="px-3 py-1.5 text-xs bg-slate-800/50 hover:bg-slate-700/50 rounded-lg transition-all text-slate-300 border border-white/5 hover:border-white/10 flex items-center gap-1.5"
                >
                  <span>{icon}</span>
                  <span>
                    {query.length > 30 ? query.slice(0, 30) + "..." : query}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-white/10 bg-slate-900/50"
      >
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about orders, deliveries, billing..."
              className="w-full px-4 py-3 bg-slate-800/50 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 text-sm text-white placeholder-slate-500 transition-all"
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-5 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl hover:from-blue-600 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-cyan-500/20 disabled:shadow-none"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-3 text-center">
          Powered by AI • Only answers questions about the business dataset
        </p>
      </form>
    </div>
  );
}
