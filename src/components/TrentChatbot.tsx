"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChatRoundDotsBold,
  CloseCircleLinear,
  PlainBold,
  RestartBold,
  CalendarMarkBold,
  CheckCircleBold,
  ClockCircleLinear,
  SettingsMinimalisticBold,
  ArrowRightLinear,
} from "solar-icon-set";

const imgScreenshotTrent = "/figma-assets/0573e1610acc04d2a77892cad5e7a1f95c3b3f3c.png";

interface BookingSummary {
  id: string;
  date: string;
  time: string;
  name: string;
  email: string;
  organization: string;
  venueType: string;
}

interface QuoteSummary {
  id: string;
  name: string;
  organization: string;
  items: string[];
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "trent";
  content: string;
  timestamp: string;
  metadata?: {
    booking?: BookingSummary;
    quote?: QuoteSummary;
  };
}

const QUICK_PROMPTS = [
  "Recommend a wicket mower for my club",
  "Book a 30-min call with Trent",
  "Our pitch is slow & two-paced — advice?",
  "Soil audit & renovation consulting",
];

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "G'day! I'm **Trent Kelly's AI Turf Assistant**. I can help you choose MowMaster cricket machinery, answer pitch & soil curation questions, or book a 30-minute consultation directly into Trent's live calendar.\n\nHow can I help your venue today?",
  timestamp: "",
};

function createSessionId(): string {
  return `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// Lightweight safe inline markdown renderer (bold + links + line breaks)
function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const trimmed = line.trim();
    if (trimmed === "---" || trimmed === "***") {
      return <hr key={lineIdx} className="my-2 border-zinc-200/80" />;
    }

    const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
    const isBullet = trimmed.startsWith("- ") || trimmed.startsWith("* ");
    const contentLine = headingMatch
      ? headingMatch[1]
      : isBullet
      ? trimmed.slice(2)
      : line;

    // Parse links [label](url), bold **text**, and inline `code`
    const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
    const parts = contentLine.split(tokenRegex);

    const renderedParts = parts.map((part, idx) => {
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        if (href.startsWith("/")) {
          return (
            <Link
              key={idx}
              href={href}
              className="font-semibold text-[#b45309] underline decoration-[#f8dc6c] decoration-2 underline-offset-2 hover:text-black transition-colors"
            >
              {label}
            </Link>
          );
        }
        return (
          <a
            key={idx}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#b45309] underline underline-offset-2 hover:text-black"
          >
            {label}
          </a>
        );
      }

      const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
      if (boldMatch) {
        return (
          <strong key={idx} className="font-semibold text-inherit">
            {boldMatch[1]}
          </strong>
        );
      }

      const codeMatch = part.match(/^`([^`]+)`$/);
      if (codeMatch) {
        return (
          <code key={idx} className="font-mono text-[11px] bg-zinc-100 text-zinc-800 px-1 py-0.5 rounded">
            {codeMatch[1]}
          </code>
        );
      }

      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });

    if (headingMatch) {
      return (
        <p key={lineIdx} className="font-bold text-[#121212] pt-1.5">
          {renderedParts}
        </p>
      );
    }

    if (isBullet) {
      return (
        <div key={lineIdx} className="flex items-start gap-2 my-0.5">
          <span className="size-1.5 rounded-full bg-[#f8dc6c] mt-2 shrink-0" />
          <span>{renderedParts}</span>
        </div>
      );
    }

    if (trimmed === "") {
      return <div key={lineIdx} className="h-1.5" />;
    }

    return (
      <p key={lineIdx} className="leading-relaxed">
        {renderedParts}
      </p>
    );
  });
}

export default function TrentChatbot() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [humanTakeover, setHumanTakeover] = useState(false);
  const [hasUnreadBadge, setHasUnreadBadge] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const mirrorToLocalBus = useCallback(
    (sid: string, msgs: ChatMessage[], takeover: boolean) => {
      if (typeof window === "undefined" || !sid) return;
      const realMsgs = msgs.filter((m) => m.id !== "welcome");
      if (realMsgs.length === 0) return;
      try {
        const raw = window.localStorage.getItem("tk_live_sessions_v1");
        const map = raw ? JSON.parse(raw) : {};
        map[sid] = {
          id: sid,
          humanTakeover: takeover,
          unreadByTrent: realMsgs.filter((m) => m.role === "user").length,
          createdAt: map[sid]?.createdAt || realMsgs[0]?.timestamp || new Date().toISOString(),
          updatedAt: realMsgs[realMsgs.length - 1]?.timestamp || new Date().toISOString(),
          messages: realMsgs,
        };
        window.localStorage.setItem("tk_live_sessions_v1", JSON.stringify(map));
        if ("BroadcastChannel" in window) {
          const bc = new BroadcastChannel("tk_live_chat_sync");
          bc.postMessage({ type: "session_updated", sessionId: sid, session: map[sid] });
          bc.close();
        }
      } catch {
        // Ignore storage quota errors
      }
    },
    []
  );

  // Initialize or restore sessionId on client mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    let stored = window.localStorage.getItem("tk_chat_session_id");
    if (!stored) {
      stored = createSessionId();
      window.localStorage.setItem("tk_chat_session_id", stored);
    }
    setSessionId(stored);

    // Restore mirrored session if server restarted
    try {
      const raw = window.localStorage.getItem("tk_live_sessions_v1");
      if (raw) {
        const map = JSON.parse(raw);
        if (map[stored]?.messages?.length > 0) {
          setMessages([WELCOME_MESSAGE, ...map[stored].messages]);
          setHumanTakeover(Boolean(map[stored].humanTakeover));
        }
      }
    } catch {
      // Ignore
    }
  }, []);

  // Listen for instant replies from /admin PWA via BroadcastChannel
  useEffect(() => {
    if (typeof window === "undefined" || !sessionId || !("BroadcastChannel" in window)) return;
    const bc = new BroadcastChannel("tk_live_chat_sync");
    bc.onmessage = (event) => {
      if (event.data?.type === "trent_reply" && event.data.sessionId === sessionId) {
        const incoming: ChatMessage[] = event.data.messages || [];
        setHumanTakeover(Boolean(event.data.humanTakeover));
        if (incoming.length > 0) {
          setMessages([WELCOME_MESSAGE, ...incoming]);
        }
      }
    };
    return () => bc.close();
  }, [sessionId]);

  const syncConversation = useCallback(async (sid: string) => {
    if (!sid) return;
    try {
      const res = await fetch(`/api/chat?sessionId=${encodeURIComponent(sid)}`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.messages) && data.messages.length > 0) {
        setHumanTakeover(Boolean(data.humanTakeover));
        setMessages((prev) => {
          const prevReal = prev.filter((m) => m.id !== "welcome");
          if (data.messages.length >= prevReal.length) {
            return [WELCOME_MESSAGE, ...data.messages];
          }
          return prev;
        });
      }
    } catch {
      // Ignore transient network errors during background sync
    }
  }, []);

  // Load history when opening + poll every 4s for manual PWA replies from Trent
  useEffect(() => {
    if (!isOpen || !sessionId) return;
    syncConversation(sessionId);
    const interval = setInterval(() => {
      syncConversation(sessionId);
    }, 4000);
    return () => clearInterval(interval);
  }, [isOpen, sessionId, syncConversation]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setHasUnreadBadge(false);
      setTimeout(() => inputRef.current?.focus(), 180);
    }
  }, [isOpen]);

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || isLoading || !sessionId) return;

    const optimisticUser: ChatMessage = {
      id: `local_${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const withUser = [...messages, optimisticUser];
    setMessages(withUser);
    mirrorToLocalBus(sessionId, withUser, humanTakeover);
    if (!textOverride) setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, message: trimmed }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Chat request failed");
      }

      const nextTakeover = Boolean(data.humanTakeover);
      setHumanTakeover(nextTakeover);

      setMessages((prev) => {
        const cleaned = prev.filter((m) => m.id !== optimisticUser.id);
        const nextList = data.assistantMessage
          ? [...cleaned, data.userMessage || optimisticUser, data.assistantMessage]
          : [...cleaned, data.userMessage || optimisticUser];
        mirrorToLocalBus(sessionId, nextList, nextTakeover);
        return nextList;
      });
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          content: `Sorry, I couldn't connect right now (${errMsg}). You can also book directly using the **Book A Call** button in the top menu.`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    const newId = createSessionId();
    if (typeof window !== "undefined") {
      window.localStorage.setItem("tk_chat_session_id", newId);
    }
    setSessionId(newId);
    setHumanTakeover(false);
    setMessages([WELCOME_MESSAGE]);
  };

  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      {/* Floating Chat Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Trent Kelly AI Turf Assistant"
          className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[min(620px,calc(100vh-7.5rem))] bg-white rounded-3xl border border-zinc-200/80 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.22)] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          {/* Header */}
          <div className="bg-[#121212] text-white px-4 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={imgScreenshotTrent}
                  alt="Trent Kelly AI"
                  className="size-10 rounded-full object-cover object-top border border-[#f8dc6c]/60"
                />
                <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-emerald-400 border-2 border-[#121212]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-bold tracking-tight truncate">
                    Trent Kelly AI
                  </p>
                  <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#f8dc6c]/15 text-[#f8dc6c] border border-[#f8dc6c]/30 shrink-0">
                    {humanTakeover ? "Live" : "24/7"}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 truncate">
                  {humanTakeover
                    ? "Trent is replying directly"
                    : "Turf Agronomy · Machinery · Booking"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="Start new conversation"
                aria-label="Start new conversation"
                className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RestartBold size={17} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <CloseCircleLinear size={20} />
              </button>
            </div>
          </div>

          {/* Standing AI Notice Banner (per brief: clear AI disclosure) */}
          <div className="bg-[#fffbeb] border-b border-[#f8dc6c]/60 px-4 py-1.5 text-[10px] font-medium text-[#78350f] flex items-center gap-1.5 shrink-0">
            <span className="size-1.5 rounded-full bg-[#b45309] shrink-0" />
            <span>
              AI Assistant — not Trent directly. Trent reviews &amp; approves all follow-ups.
            </span>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#f4f4f5]/70">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              const isTrentDirect = msg.role === "trent";

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  {isTrentDirect && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#b45309] mb-1 ml-1">
                      <span className="size-1.5 rounded-full bg-[#f8dc6c]" />
                      Trent Kelly · Direct Reply
                    </span>
                  )}

                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] ${
                      isUser
                        ? "bg-[#121212] text-white rounded-br-sm"
                        : isTrentDirect
                        ? "bg-[#fffbeb] text-[#121212] border border-[#f8dc6c] rounded-bl-sm shadow-2xs"
                        : "bg-white text-[#18181b] border border-zinc-200/70 rounded-bl-sm shadow-2xs"
                    }`}
                  >
                    <div className="space-y-1">{renderFormattedText(msg.content)}</div>

                    {/* Visual Booking Confirmation Card */}
                    {msg.metadata?.booking && (
                      <div className="mt-3 p-3 rounded-xl bg-zinc-950 text-white border border-zinc-800 space-y-2">
                        <div className="flex items-center gap-2 text-[#f8dc6c]">
                          <CheckCircleBold size={16} />
                          <span className="text-[11px] font-mono font-bold uppercase tracking-wider">
                            Consultation Confirmed
                          </span>
                        </div>
                        <div className="space-y-1 text-xs text-zinc-200">
                          <div className="flex items-center gap-2">
                            <CalendarMarkBold size={14} className="text-[#f8dc6c] shrink-0" />
                            <span className="font-semibold">{msg.metadata.booking.date}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <ClockCircleLinear size={14} className="text-[#f8dc6c] shrink-0" />
                            <span>{msg.metadata.booking.time} (ACDT · 30 min)</span>
                          </div>
                          <p className="text-[11px] text-zinc-400 pt-1 border-t border-zinc-800">
                            {msg.metadata.booking.name} · {msg.metadata.booking.organization}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Visual Quote Confirmation Card */}
                    {msg.metadata?.quote && (
                      <div className="mt-3 p-3 rounded-xl bg-zinc-100 text-[#121212] border border-zinc-200 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-[#121212]">
                          <SettingsMinimalisticBold size={15} className="text-[#b45309]" />
                          <span className="text-[11px] font-mono font-bold uppercase tracking-wider">
                            Quote Request Logged
                          </span>
                        </div>
                        <p className="text-xs font-medium">
                          {msg.metadata.quote.items.join(", ")}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {msg.metadata.quote.name} · {msg.metadata.quote.organization}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Starter Quick Prompts (show only before first user message) */}
            {messages.length === 1 && !isLoading && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="text-left text-[11px] font-medium px-3 py-1.5 rounded-full bg-white hover:bg-[#121212] text-zinc-700 hover:text-white border border-zinc-200/80 hover:border-[#121212] transition-all cursor-pointer inline-flex items-center gap-1 group"
                  >
                    <span>{q}</span>
                    <ArrowRightLinear
                      size={11}
                      className="text-zinc-400 group-hover:text-[#f8dc6c] transition-colors"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex items-start">
                <div className="bg-white border border-zinc-200/70 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5 shadow-2xs">
                  <span className="size-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:0ms]" />
                  <span className="size-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:150ms]" />
                  <span className="size-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-zinc-200/70 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about pitches, machinery, or book a call..."
              className="flex-1 bg-zinc-100/80 focus:bg-white border border-zinc-200/80 focus:border-[#121212] rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] text-[#121212] placeholder:text-zinc-400 outline-none transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="size-10 rounded-xl bg-[#121212] hover:bg-black disabled:opacity-40 text-[#f8dc6c] flex items-center justify-center transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              <PlainBold size={18} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close Quick Chat" : "Open Quick Chat"}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 h-12 sm:h-14 px-4 sm:px-5 rounded-full bg-[#121212] hover:bg-black text-white border border-zinc-800 shadow-[0_14px_34px_-6px_rgba(0,0,0,0.35)] flex items-center gap-2.5 transition-all duration-200 active:scale-95 cursor-pointer group"
      >
        <span className="relative flex items-center justify-center text-[#f8dc6c]">
          {isOpen ? <CloseCircleLinear size={22} /> : <ChatRoundDotsBold size={22} />}
          {!isOpen && hasUnreadBadge && (
            <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-emerald-400 ring-2 ring-[#121212]" />
          )}
        </span>
        <span className="text-xs sm:text-sm font-semibold tracking-tight pr-0.5">
          {isOpen ? "Close" : "Quick Chat"}
        </span>
      </button>
    </>
  );
}
