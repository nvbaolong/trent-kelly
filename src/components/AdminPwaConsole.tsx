"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  ChartSquareBold,
  InboxUnreadBold,
  CalendarMarkBold,
  SettingsMinimalisticBold,
  ChatRoundDotsBold,
  LetterUnreadBold,
  GlobalBold,
  EyeBold,
  CheckCircleBold,
  CloseCircleLinear,
  ClockCircleLinear,
  PlainBold,
  RestartBold,
  ArrowRightLinear,
  BellBingBold,
  BoxBold,
} from "solar-icon-set";
import { MACHINERY_CATALOG } from "@/data/machinery";

const imgScreenshotTrent = "/figma-assets/0573e1610acc04d2a77892cad5e7a1f95c3b3f3c.png";

type MainTab = "overview" | "inbox" | "bookings" | "quotes";
type InboxChannel = "chat" | "email" | "linkedin";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "trent";
  content: string;
  timestamp: string;
}

interface ConversationSession {
  id: string;
  visitorName?: string;
  visitorEmail?: string;
  visitorOrg?: string;
  humanTakeover: boolean;
  unreadByTrent: number;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

interface EmailThread {
  id: string;
  fromName: string;
  fromEmail: string;
  organization: string;
  subject: string;
  status: "unread" | "replied";
  createdAt: string;
  updatedAt: string;
  messages: Array<{
    id: string;
    sender: "client" | "trent";
    body: string;
    timestamp: string;
  }>;
}

interface LinkedInThread {
  id: string;
  senderName: string;
  senderTitle: string;
  company: string;
  profileUrl: string;
  status: "unread" | "replied";
  updatedAt: string;
  messages: Array<{
    id: string;
    sender: "contact" | "trent";
    body: string;
    timestamp: string;
  }>;
}

interface BookingRecord {
  id: string;
  date: string;
  time: string;
  name: string;
  email: string;
  phone?: string;
  organization: string;
  venueType: string;
  notes?: string;
  source: "chatbot" | "booking_modal" | "pwa";
  status: "confirmed" | "completed" | "cancelled";
  createdAt: string;
}

interface QuoteRecord {
  id: string;
  name: string;
  email: string;
  organization: string;
  items: string[];
  notes?: string;
  quotedPrice?: string;
  source: "chatbot" | "machinery_page";
  status: "new" | "quoted" | "won" | "archived";
  createdAt: string;
}

interface AnalyticsBucket {
  pageViews: number;
  uniqueVisitors: number;
  topPages: Array<{ label: string; count: number }>;
  topLocations: Array<{ label: string; count: number }>;
}

interface AdminData {
  analytics: {
    storageMode: "cloud-redis" | "local-json";
    today: AnalyticsBucket;
    week: AnalyticsBucket;
  };
  conversations: ConversationSession[];
  emails: EmailThread[];
  linkedin: LinkedInThread[];
  bookings: BookingRecord[];
  quotes: QuoteRecord[];
  counters: {
    totalContacts: number;
    needsReply: number;
    unreadChats: number;
    unreadEmails: number;
    unreadLinkedIn: number;
    activeBookings: number;
    newQuotes: number;
  };
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function mergeLocalMirrorSessions(serverList: ConversationSession[]): ConversationSession[] {
  if (typeof window === "undefined") return serverList;
  try {
    const raw = window.localStorage.getItem("tk_live_sessions_v1");
    if (!raw) return serverList;
    const localMap = JSON.parse(raw) as Record<string, ConversationSession>;
    const merged = new Map<string, ConversationSession>();

    for (const s of serverList) {
      merged.set(s.id, s);
    }
    for (const [id, localSess] of Object.entries(localMap)) {
      const existing = merged.get(id);
      if (!existing || localSess.messages.length > existing.messages.length) {
        merged.set(id, {
          ...existing,
          ...localSess,
        });
      }
    }
    return Array.from(merged.values()).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  } catch {
    return serverList;
  }
}

export default function AdminPwaConsole() {
  const [activeTab, setActiveTab] = useState<MainTab>("overview");
  const [inboxChannel, setInboxChannel] = useState<InboxChannel>("chat");
  const [analyticsRange, setAnalyticsRange] = useState<"today" | "week">("week");
  const [bookingFilter, setBookingFilter] = useState<"all" | "confirmed" | "completed" | "cancelled">("all");

  const [data, setData] = useState<AdminData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [selectedLinkedInId, setSelectedLinkedInId] = useState<string | null>(null);

  const [replyText, setReplyText] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [quotePrices, setQuotePrices] = useState<Record<string, string>>({});
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Register Service Worker & listen for PWA Install prompt
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const fetchOverview = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as AdminData;
      const mergedConversations = mergeLocalMirrorSessions(json.conversations || []);
      const unreadChats = mergedConversations.filter((c) => c.unreadByTrent > 0).length;

      setData({
        ...json,
        conversations: mergedConversations,
        counters: {
          ...json.counters,
          unreadChats,
          needsReply: unreadChats + json.counters.unreadEmails + json.counters.unreadLinkedIn,
        },
      });

      setSelectedChatId((prev) => prev || mergedConversations[0]?.id || null);
      setSelectedEmailId((prev) => prev || json.emails[0]?.id || null);
      setSelectedLinkedInId((prev) => prev || json.linkedin[0]?.id || null);
    } catch {
      // Ignore transient poll errors
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Initial load + 4s live polling
  useEffect(() => {
    fetchOverview(false);
    const timer = setInterval(() => fetchOverview(true), 4000);
    return () => clearInterval(timer);
  }, [fetchOverview]);

  // Listen to BroadcastChannel from Website Chatbot for instant sync
  useEffect(() => {
    if (typeof window === "undefined" || !("BroadcastChannel" in window)) return;
    const bc = new BroadcastChannel("tk_live_chat_sync");
    bc.onmessage = (event) => {
      if (event.data?.type === "session_updated") {
        fetchOverview(true);
      }
    };
    return () => bc.close();
  }, [fetchOverview]);

  const activeChat = data?.conversations.find((c) => c.id === selectedChatId) || null;
  const activeEmail = data?.emails.find((e) => e.id === selectedEmailId) || null;
  const activeLinkedIn = data?.linkedin.find((l) => l.id === selectedLinkedInId) || null;

  useEffect(() => {
    chatScrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages.length, activeEmail?.messages.length, activeLinkedIn?.messages.length]);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const handleSendLiveChatReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !replyText.trim() || isSendingReply) return;
    const text = replyText.trim();
    setIsSendingReply(true);

    try {
      const res = await fetch(`/api/conversations/${encodeURIComponent(activeChat.id)}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, humanTakeover: true }),
      });

      const newMsg: ChatMessage = {
        id: `trent_${Date.now()}`,
        role: "trent",
        content: text,
        timestamp: new Date().toISOString(),
      };

      const updatedMsgs = [...activeChat.messages, newMsg];

      // Mirror & Broadcast immediately so website chatbot tab receives it in <10ms
      if (typeof window !== "undefined") {
        try {
          const raw = window.localStorage.getItem("tk_live_sessions_v1");
          const map = raw ? JSON.parse(raw) : {};
          map[activeChat.id] = {
            ...activeChat,
            humanTakeover: true,
            unreadByTrent: 0,
            updatedAt: newMsg.timestamp,
            messages: updatedMsgs,
          };
          window.localStorage.setItem("tk_live_sessions_v1", JSON.stringify(map));
          if ("BroadcastChannel" in window) {
            const bc = new BroadcastChannel("tk_live_chat_sync");
            bc.postMessage({
              type: "trent_reply",
              sessionId: activeChat.id,
              humanTakeover: true,
              messages: updatedMsgs,
            });
            bc.close();
          }
        } catch {
          // Ignore storage errors
        }
      }

      if (res.ok) {
        await fetchOverview(true);
      } else {
        await fetchOverview(true);
      }
      setReplyText("");
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleToggleTakeover = async (session: ConversationSession) => {
    const nextState = !session.humanTakeover;
    await fetch(`/api/conversations/${encodeURIComponent(session.id)}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ humanTakeover: nextState }),
    }).catch(() => {});

    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem("tk_live_sessions_v1");
        const map = raw ? JSON.parse(raw) : {};
        if (map[session.id]) {
          map[session.id].humanTakeover = nextState;
          window.localStorage.setItem("tk_live_sessions_v1", JSON.stringify(map));
        }
        if ("BroadcastChannel" in window) {
          const bc = new BroadcastChannel("tk_live_chat_sync");
          bc.postMessage({
            type: "trent_reply",
            sessionId: session.id,
            humanTakeover: nextState,
            messages: session.messages,
          });
          bc.close();
        }
      } catch {
        // Ignore
      }
    }
    await fetchOverview(true);
  };

  const handleReplyEmailOrLinkedIn = async (e: React.FormEvent, channel: "email" | "linkedin") => {
    e.preventDefault();
    const threadId = channel === "email" ? activeEmail?.id : activeLinkedIn?.id;
    if (!threadId || !replyText.trim() || isSendingReply) return;
    setIsSendingReply(true);
    try {
      await fetch("/api/admin/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: channel === "email" ? "reply_email" : "reply_linkedin",
          threadId,
          body: replyText.trim(),
        }),
      });
      setReplyText("");
      await fetchOverview(true);
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleUpdateBooking = async (
    bookingId: string,
    status: BookingRecord["status"]
  ) => {
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_booking", bookingId, status }),
    });
    await fetchOverview(true);
  };

  const handleUpdateQuote = async (
    quoteId: string,
    status: QuoteRecord["status"],
    quotedPrice?: string
  ) => {
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_quote", quoteId, status, quotedPrice }),
    });
    await fetchOverview(true);
  };

  const navItems: Array<{
    id: MainTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: "overview", label: "Overview", icon: <ChartSquareBold size={20} /> },
    {
      id: "inbox",
      label: "Inbox",
      icon: <InboxUnreadBold size={20} />,
      badge: data?.counters.needsReply || 0,
    },
    {
      id: "bookings",
      label: "Bookings",
      icon: <CalendarMarkBold size={20} />,
      badge: data?.counters.activeBookings || 0,
    },
    {
      id: "quotes",
      label: "Quotes & Fleet",
      icon: <SettingsMinimalisticBold size={20} />,
      badge: data?.counters.newQuotes || 0,
    },
  ];

  const bucket = data
    ? analyticsRange === "today"
      ? data.analytics.today
      : data.analytics.week
    : null;

  const maxLocCount = Math.max(1, ...(bucket?.topLocations.map((l) => l.count) || [1]));
  const maxPageCount = Math.max(1, ...(bucket?.topPages.map((p) => p.count) || [1]));

  const filteredBookings = (data?.bookings || []).filter((b) =>
    bookingFilter === "all" ? true : b.status === bookingFilter
  );

  return (
    <div className="min-h-screen bg-[#f4f4f5] text-[#121212] flex flex-col lg:flex-row pb-20 lg:pb-0">
      {/* =====================================================================
          DESKTOP SIDEBAR
         ===================================================================== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 bg-[#121212] text-white shrink-0 border-r border-zinc-800/80 sticky top-0 h-screen">
        <div className="p-6 border-b border-zinc-800/80 flex items-center gap-3">
          <img
            src={imgScreenshotTrent}
            alt="Trent Kelly"
            className="size-11 rounded-full object-cover object-top border border-[#f8dc6c]/60"
          />
          <div className="min-w-0">
            <p className="font-bold text-sm tracking-tight truncate">TK Turf Console</p>
            <p className="text-[11px] font-mono text-[#f8dc6c] flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>PWA Live Sync</span>
            </p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-[#f8dc6c] text-[#121212]"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span
                    className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      active ? "bg-[#121212] text-[#f8dc6c]" : "bg-white/15 text-[#f8dc6c]"
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-zinc-800/80 space-y-2.5">
          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-[#f8dc6c] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <BellBingBold size={15} />
              <span>Install PWA App</span>
            </button>
          )}
          <Link
            href="/"
            className="w-full py-2.5 px-4 rounded-xl border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white text-xs font-medium flex items-center justify-between transition-colors"
          >
            <span>Open Public Website</span>
            <ArrowRightLinear size={14} />
          </Link>
        </div>
      </aside>

      {/* =====================================================================
          MAIN WORKSPACE
         ===================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white/90 backdrop-blur-md border-b border-zinc-200/70 px-4 sm:px-8 py-3.5 sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={imgScreenshotTrent}
              alt="Trent Kelly"
              className="size-9 rounded-full object-cover object-top border border-[#f8dc6c] lg:hidden"
            />
            <div>
              <h1 className="text-base sm:text-xl font-bold tracking-tight text-[#121212] capitalize">
                {activeTab === "quotes" ? "Quotes & Machinery Fleet" : activeTab}
              </h1>
              <p className="text-[11px] text-zinc-500 hidden sm:block">
                TK Turf Services · Real-Time Operations Console
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="lg:hidden px-3 py-1.5 rounded-full bg-[#121212] text-[#f8dc6c] text-[11px] font-semibold cursor-pointer"
              >
                Install App
              </button>
            )}
            <button
              type="button"
              onClick={() => fetchOverview(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-xs font-medium text-zinc-700 transition-colors cursor-pointer"
            >
              <RestartBold size={14} className={isRefreshing ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link
              href="/"
              className="lg:hidden px-3 py-1.5 rounded-full border border-zinc-200 text-xs font-medium text-zinc-700"
            >
              Site
            </Link>
          </div>
        </header>

        {/* Body Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">
          {isLoading || !data ? (
            <div className="py-24 text-center text-sm text-zinc-500">
              Loading TK Turf Services console...
            </div>
          ) : (
            <>
              {/* =============================================================
                  TAB 1: OVERVIEW
                 ============================================================= */}
              {activeTab === "overview" && bucket && (
                <div className="space-y-6">
                  {/* Period Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                        Live Traffic &amp; Lead Pulse
                      </p>
                      <h2 className="text-xl sm:text-2xl font-bold text-[#121212]">
                        Good to see you, Trent.
                      </h2>
                    </div>

                    <div className="inline-flex p-1 rounded-xl bg-white border border-zinc-200/80">
                      <button
                        type="button"
                        onClick={() => setAnalyticsRange("today")}
                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          analyticsRange === "today"
                            ? "bg-[#121212] text-white"
                            : "text-zinc-600 hover:text-black"
                        }`}
                      >
                        Today (24h)
                      </button>
                      <button
                        type="button"
                        onClick={() => setAnalyticsRange("week")}
                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          analyticsRange === "week"
                            ? "bg-[#121212] text-white"
                            : "text-zinc-600 hover:text-black"
                        }`}
                      >
                        This Week (7d)
                      </button>
                    </div>
                  </div>

                  {/* 4 KPI Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl p-5 border border-zinc-200/70">
                      <div className="flex items-center justify-between text-zinc-500 mb-3">
                        <span className="text-xs font-medium">Website Visitors</span>
                        <EyeBold size={18} className="text-[#b45309]" />
                      </div>
                      <p className="text-3xl font-bold text-[#121212]">{bucket.uniqueVisitors}</p>
                      <p className="text-[11px] text-zinc-500 mt-1">
                        {bucket.pageViews} pageviews ({analyticsRange === "today" ? "24h" : "7 days"})
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-zinc-200/70">
                      <div className="flex items-center justify-between text-zinc-500 mb-3">
                        <span className="text-xs font-medium">Total Contacts</span>
                        <GlobalBold size={18} className="text-[#b45309]" />
                      </div>
                      <p className="text-3xl font-bold text-[#121212]">
                        {data.counters.totalContacts}
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-1">
                        Chats, emails, bookings &amp; quotes
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab("inbox")}
                      className="bg-[#121212] text-white rounded-2xl p-5 border border-zinc-800 text-left hover:bg-black transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-zinc-400 mb-3">
                        <span className="text-xs font-medium">Needs Reply</span>
                        <InboxUnreadBold size={18} className="text-[#f8dc6c]" />
                      </div>
                      <p className="text-3xl font-bold text-[#f8dc6c]">
                        {data.counters.needsReply}
                      </p>
                      <p className="text-[11px] text-zinc-400 mt-1">
                        {data.counters.unreadChats} chat · {data.counters.unreadEmails} email ·{" "}
                        {data.counters.unreadLinkedIn} LinkedIn
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("bookings")}
                      className="bg-white rounded-2xl p-5 border border-zinc-200/70 text-left hover:border-zinc-400 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-zinc-500 mb-3">
                        <span className="text-xs font-medium">Confirmed Calls</span>
                        <CalendarMarkBold size={18} className="text-[#b45309]" />
                      </div>
                      <p className="text-3xl font-bold text-[#121212]">
                        {data.counters.activeBookings}
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-1">
                        {data.counters.newQuotes} new equipment quote(s)
                      </p>
                    </button>
                  </div>

                  {/* Analytics Breakdown Grid: Countries/Regions + Top Pages */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {/* Countries & Regions */}
                    <div className="bg-white rounded-2xl p-6 border border-zinc-200/70">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-base text-[#121212]">
                          Visitors by Country &amp; Region
                        </h3>
                        <span className="text-[11px] font-mono text-zinc-500 uppercase">
                          Geo Insights
                        </span>
                      </div>
                      <div className="space-y-3">
                        {bucket.topLocations.length === 0 ? (
                          <p className="text-xs text-zinc-500">No visits recorded in this period.</p>
                        ) : (
                          bucket.topLocations.map((loc) => (
                            <div key={loc.label} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-medium text-zinc-800">{loc.label}</span>
                                <span className="font-mono font-semibold text-zinc-600">
                                  {loc.count} views
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-zinc-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#121212]"
                                  style={{ width: `${(loc.count / maxLocCount) * 100}%` }}
                                />
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Top Pages */}
                    <div className="bg-white rounded-2xl p-6 border border-zinc-200/70">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-base text-[#121212]">
                          Most Visited Pages
                        </h3>
                        <span className="text-[11px] font-mono text-zinc-500 uppercase">
                          Top Routes
                        </span>
                      </div>
                      <div className="space-y-3">
                        {bucket.topPages.length === 0 ? (
                          <p className="text-xs text-zinc-500">No pageviews recorded yet.</p>
                        ) : (
                          bucket.topPages.map((pg) => (
                            <div key={pg.label} className="space-y-1">
                              <div className="flex items-center justify-between text-xs gap-3">
                                <span className="font-mono text-zinc-800 truncate">{pg.label}</span>
                                <span className="font-mono font-semibold text-zinc-600 shrink-0">
                                  {pg.count}
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-zinc-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#f8dc6c]"
                                  style={{ width: `${(pg.count / maxPageCount) * 100}%` }}
                                />
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: Upcoming Schedule + Recent Conversations */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="bg-white rounded-2xl p-6 border border-zinc-200/70">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-base text-[#121212]">
                          Upcoming Consultations
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab("bookings")}
                          className="text-xs font-semibold text-[#b45309] hover:underline cursor-pointer"
                        >
                          Manage Schedule →
                        </button>
                      </div>
                      <div className="space-y-3">
                        {data.bookings
                          .filter((b) => b.status === "confirmed")
                          .slice(0, 4)
                          .map((b) => (
                            <div
                              key={b.id}
                              className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200/60 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-bold text-[#121212] truncate">
                                  {b.name} · {b.organization}
                                </p>
                                <p className="text-[11px] text-zinc-500 truncate">{b.venueType}</p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-xs font-mono font-bold text-[#121212]">{b.date}</p>
                                <p className="text-[11px] font-mono text-[#b45309]">{b.time}</p>
                              </div>
                            </div>
                          ))}
                        {data.bookings.filter((b) => b.status === "confirmed").length === 0 && (
                          <p className="text-xs text-zinc-500">No upcoming bookings yet.</p>
                        )}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 border border-zinc-200/70">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-base text-[#121212]">
                          Latest Messages Needing Attention
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab("inbox")}
                          className="text-xs font-semibold text-[#b45309] hover:underline cursor-pointer"
                        >
                          Open Inbox →
                        </button>
                      </div>
                      <div className="space-y-2.5">
                        {data.conversations.slice(0, 2).map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setActiveTab("inbox");
                              setInboxChannel("chat");
                              setSelectedChatId(c.id);
                            }}
                            className="w-full text-left p-3.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 border border-zinc-200/60 flex items-center justify-between gap-3 cursor-pointer transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#121212] flex items-center gap-2">
                                <span className="size-2 rounded-full bg-emerald-500" />
                                <span>{c.visitorName || `Website Visitor (${c.id.slice(-5)})`}</span>
                              </p>
                              <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                                {c.messages[c.messages.length - 1]?.content || "New chat session"}
                              </p>
                            </div>
                            <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                              {timeAgo(c.updatedAt)}
                            </span>
                          </button>
                        ))}
                        {data.emails.slice(0, 2).map((em) => (
                          <button
                            key={em.id}
                            type="button"
                            onClick={() => {
                              setActiveTab("inbox");
                              setInboxChannel("email");
                              setSelectedEmailId(em.id);
                            }}
                            className="w-full text-left p-3.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 border border-zinc-200/60 flex items-center justify-between gap-3 cursor-pointer transition-colors"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#121212] truncate">
                                Email · {em.fromName} ({em.organization})
                              </p>
                              <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                                {em.subject}
                              </p>
                            </div>
                            <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                              {timeAgo(em.updatedAt)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 2: UNIFIED INBOX (LIVE CHAT / EMAIL / LINKEDIN)
                 ============================================================= */}
              {activeTab === "inbox" && (
                <div className="space-y-4">
                  {/* Channel Sub-tabs */}
                  <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-zinc-200/70 w-fit">
                    <button
                      type="button"
                      onClick={() => {
                        setInboxChannel("chat");
                        setReplyText("");
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        inboxChannel === "chat"
                          ? "bg-[#121212] text-white"
                          : "text-zinc-600 hover:bg-zinc-100"
                      }`}
                    >
                      <ChatRoundDotsBold size={15} className={inboxChannel === "chat" ? "text-[#f8dc6c]" : ""} />
                      <span>Website Live Chat</span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-white/15">
                        {data.conversations.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setInboxChannel("email");
                        setReplyText("");
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        inboxChannel === "email"
                          ? "bg-[#121212] text-white"
                          : "text-zinc-600 hover:bg-zinc-100"
                      }`}
                    >
                      <LetterUnreadBold size={15} className={inboxChannel === "email" ? "text-[#f8dc6c]" : ""} />
                      <span>Email Inbox</span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-zinc-200 text-zinc-800">
                        {data.emails.length}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setInboxChannel("linkedin");
                        setReplyText("");
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        inboxChannel === "linkedin"
                          ? "bg-[#121212] text-white"
                          : "text-zinc-600 hover:bg-zinc-100"
                      }`}
                    >
                      <GlobalBold size={15} className={inboxChannel === "linkedin" ? "text-[#f8dc6c]" : ""} />
                      <span>LinkedIn Inbox</span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-full bg-zinc-200 text-zinc-800">
                        {data.linkedin.length}
                      </span>
                    </button>
                  </div>

                  {/* 2-Column Split Inbox View */}
                  <div className="bg-white rounded-2xl border border-zinc-200/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
                    {/* Left Thread List */}
                    <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-zinc-200/70 divide-y divide-zinc-100 max-h-[300px] lg:max-h-[640px] overflow-y-auto">
                      {inboxChannel === "chat" && (
                        <>
                          {data.conversations.length === 0 ? (
                            <div className="p-6 text-center text-xs text-zinc-500 space-y-2">
                              <p className="font-semibold text-zinc-700">No live chats yet</p>
                              <p>
                                Open the public website and send a message in{" "}
                                <strong>Ask Trent AI</strong> — it will appear here instantly so you
                                can jump in and reply.
                              </p>
                            </div>
                          ) : (
                            data.conversations.map((c) => {
                              const selected = c.id === selectedChatId;
                              const lastMsg = c.messages[c.messages.length - 1];
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => setSelectedChatId(c.id)}
                                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                                    selected ? "bg-[#fffbeb]" : "hover:bg-zinc-50"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-[#121212] truncate">
                                      {c.visitorName || `Visitor · ${c.id.slice(-5)}`}
                                    </span>
                                    <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                                      {timeAgo(c.updatedAt)}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-zinc-500 truncate mt-1">
                                    {lastMsg?.content || "Started chat"}
                                  </p>
                                  <div className="flex items-center gap-2 mt-2">
                                    <span
                                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                                        c.humanTakeover
                                          ? "bg-[#f8dc6c] text-[#121212] font-bold"
                                          : "bg-zinc-100 text-zinc-600"
                                      }`}
                                    >
                                      {c.humanTakeover ? "Trent Live" : "AI Active"}
                                    </span>
                                    {c.unreadByTrent > 0 && (
                                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#121212] text-[#f8dc6c]">
                                        {c.unreadByTrent} new
                                      </span>
                                    )}
                                  </div>
                                </button>
                              );
                            })
                          )}
                        </>
                      )}

                      {inboxChannel === "email" &&
                        data.emails.map((em) => (
                          <button
                            key={em.id}
                            type="button"
                            onClick={() => setSelectedEmailId(em.id)}
                            className={`w-full text-left p-4 transition-colors cursor-pointer ${
                              em.id === selectedEmailId ? "bg-[#fffbeb]" : "hover:bg-zinc-50"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#121212] truncate">
                                {em.fromName}
                              </span>
                              <span className="text-[10px] font-mono text-zinc-400">
                                {timeAgo(em.updatedAt)}
                              </span>
                            </div>
                            <p className="text-[11px] font-medium text-zinc-700 truncate mt-0.5">
                              {em.subject}
                            </p>
                            <div className="flex items-center justify-between mt-1.5">
                              <span className="text-[10px] text-zinc-400 truncate">
                                {em.organization}
                              </span>
                              <span
                                className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                                  em.status === "unread"
                                    ? "bg-[#121212] text-[#f8dc6c] font-bold"
                                    : "bg-emerald-50 text-emerald-700"
                                }`}
                              >
                                {em.status}
                              </span>
                            </div>
                          </button>
                        ))}

                      {inboxChannel === "linkedin" &&
                        data.linkedin.map((li) => (
                          <button
                            key={li.id}
                            type="button"
                            onClick={() => setSelectedLinkedInId(li.id)}
                            className={`w-full text-left p-4 transition-colors cursor-pointer ${
                              li.id === selectedLinkedInId ? "bg-[#fffbeb]" : "hover:bg-zinc-50"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#121212] truncate">
                                {li.senderName}
                              </span>
                              <span className="text-[10px] font-mono text-zinc-400">
                                {timeAgo(li.updatedAt)}
                              </span>
                            </div>
                            <p className="text-[11px] text-zinc-600 truncate mt-0.5">
                              {li.senderTitle} · {li.company}
                            </p>
                            <div className="mt-1.5">
                              <span
                                className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                                  li.status === "unread"
                                    ? "bg-[#121212] text-[#f8dc6c] font-bold"
                                    : "bg-emerald-50 text-emerald-700"
                                }`}
                              >
                                {li.status}
                              </span>
                            </div>
                          </button>
                        ))}
                    </div>

                    {/* Right Active Thread View */}
                    <div className="lg:col-span-8 flex flex-col h-[540px] lg:h-[640px]">
                      {/* LIVE CHAT CONVERSATION */}
                      {inboxChannel === "chat" && (
                        <>
                          {activeChat ? (
                            <>
                              <div className="px-5 py-3.5 border-b border-zinc-200/70 flex flex-wrap items-center justify-between gap-3 bg-zinc-50/70">
                                <div>
                                  <p className="text-sm font-bold text-[#121212]">
                                    {activeChat.visitorName || `Website Visitor (${activeChat.id})`}
                                  </p>
                                  <p className="text-[11px] text-zinc-500">
                                    {activeChat.visitorOrg || "Active Website Chat Thread"}
                                    {activeChat.visitorEmail ? ` · ${activeChat.visitorEmail}` : ""}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleToggleTakeover(activeChat)}
                                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                                    activeChat.humanTakeover
                                      ? "bg-[#f8dc6c] text-[#121212]"
                                      : "bg-zinc-200 text-zinc-700 hover:bg-zinc-300"
                                  }`}
                                >
                                  {activeChat.humanTakeover
                                    ? "Manual Mode (Click to Resume AI)"
                                    : "AI Auto-Reply ON (Click to Take Over)"}
                                </button>
                              </div>

                              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#f4f4f5]/50">
                                {activeChat.messages.map((m) => {
                                  const isVisitor = m.role === "user";
                                  const isTrent = m.role === "trent";
                                  return (
                                    <div
                                      key={m.id}
                                      className={`flex flex-col ${
                                        isVisitor ? "items-start" : "items-end"
                                      }`}
                                    >
                                      <span className="text-[10px] font-mono text-zinc-400 mb-1 px-1">
                                        {isVisitor
                                          ? "Visitor"
                                          : isTrent
                                          ? "Trent Kelly (You)"
                                          : "Trent AI Assistant"}
                                      </span>
                                      <div
                                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                                          isVisitor
                                            ? "bg-white border border-zinc-200 text-[#121212]"
                                            : isTrent
                                            ? "bg-[#121212] text-white border border-[#f8dc6c]/50"
                                            : "bg-zinc-200/80 text-zinc-800"
                                        }`}
                                      >
                                        {m.content}
                                      </div>
                                    </div>
                                  );
                                })}
                                <div ref={chatScrollRef} />
                              </div>

                              <form
                                onSubmit={handleSendLiveChatReply}
                                className="p-3.5 border-t border-zinc-200/70 bg-white flex items-center gap-2"
                              >
                                <input
                                  type="text"
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  placeholder="Reply directly as Trent Kelly (syncs live to visitor's chat)..."
                                  className="flex-1 bg-zinc-100 focus:bg-white border border-zinc-200 focus:border-[#121212] rounded-xl px-4 py-2.5 text-xs sm:text-sm outline-none"
                                />
                                <button
                                  type="submit"
                                  disabled={!replyText.trim() || isSendingReply}
                                  className="px-4 py-2.5 rounded-xl bg-[#121212] hover:bg-black disabled:opacity-40 text-[#f8dc6c] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <span>Send</span>
                                  <PlainBold size={15} />
                                </button>
                              </form>
                            </>
                          ) : (
                            <div className="flex-1 flex items-center justify-center text-xs text-zinc-400 p-6">
                              Select a website chat thread to view or reply live.
                            </div>
                          )}
                        </>
                      )}

                      {/* EMAIL CONVERSATION */}
                      {inboxChannel === "email" && activeEmail && (
                        <>
                          <div className="px-5 py-3.5 border-b border-zinc-200/70 bg-zinc-50/70">
                            <p className="text-sm font-bold text-[#121212]">
                              {activeEmail.subject}
                            </p>
                            <p className="text-[11px] text-zinc-500">
                              From: {activeEmail.fromName} &lt;{activeEmail.fromEmail}&gt; ·{" "}
                              {activeEmail.organization}
                            </p>
                          </div>
                          <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#f4f4f5]/50">
                            {activeEmail.messages.map((m) => (
                              <div
                                key={m.id}
                                className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                                  m.sender === "client"
                                    ? "bg-white border border-zinc-200 text-[#121212]"
                                    : "bg-[#121212] text-white ml-8"
                                }`}
                              >
                                <p className="text-[10px] font-mono opacity-60 mb-1.5">
                                  {m.sender === "client" ? activeEmail.fromName : "Trent Kelly"} ·{" "}
                                  {timeAgo(m.timestamp)}
                                </p>
                                <p className="whitespace-pre-wrap">{m.body}</p>
                              </div>
                            ))}
                            <div ref={chatScrollRef} />
                          </div>
                          <form
                            onSubmit={(e) => handleReplyEmailOrLinkedIn(e, "email")}
                            className="p-3.5 border-t border-zinc-200/70 bg-white flex items-center gap-2"
                          >
                            <input
                              type="text"
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder={`Reply to ${activeEmail.fromEmail}...`}
                              className="flex-1 bg-zinc-100 focus:bg-white border border-zinc-200 focus:border-[#121212] rounded-xl px-4 py-2.5 text-xs sm:text-sm outline-none"
                            />
                            <button
                              type="submit"
                              disabled={!replyText.trim() || isSendingReply}
                              className="px-4 py-2.5 rounded-xl bg-[#121212] hover:bg-black disabled:opacity-40 text-[#f8dc6c] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>Reply</span>
                              <PlainBold size={15} />
                            </button>
                          </form>
                        </>
                      )}

                      {/* LINKEDIN CONVERSATION */}
                      {inboxChannel === "linkedin" && activeLinkedIn && (
                        <>
                          <div className="px-5 py-3.5 border-b border-zinc-200/70 bg-zinc-50/70 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-bold text-[#121212]">
                                {activeLinkedIn.senderName}
                              </p>
                              <p className="text-[11px] text-zinc-500">
                                {activeLinkedIn.senderTitle} · {activeLinkedIn.company}
                              </p>
                            </div>
                            <a
                              href={activeLinkedIn.profileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 rounded-full bg-[#0A66C2] text-white text-[11px] font-semibold hover:opacity-90"
                            >
                              Open LinkedIn ↗
                            </a>
                          </div>
                          <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#f4f4f5]/50">
                            {activeLinkedIn.messages.map((m) => (
                              <div
                                key={m.id}
                                className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                                  m.sender === "contact"
                                    ? "bg-white border border-zinc-200 text-[#121212]"
                                    : "bg-[#121212] text-white ml-8"
                                }`}
                              >
                                <p className="text-[10px] font-mono opacity-60 mb-1.5">
                                  {m.sender === "contact"
                                    ? activeLinkedIn.senderName
                                    : "Trent Kelly"}{" "}
                                  · {timeAgo(m.timestamp)}
                                </p>
                                <p className="whitespace-pre-wrap">{m.body}</p>
                              </div>
                            ))}
                            <div ref={chatScrollRef} />
                          </div>
                          <form
                            onSubmit={(e) => handleReplyEmailOrLinkedIn(e, "linkedin")}
                            className="p-3.5 border-t border-zinc-200/70 bg-white flex items-center gap-2"
                          >
                            <input
                              type="text"
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder={`Draft & log LinkedIn reply to ${activeLinkedIn.senderName}...`}
                              className="flex-1 bg-zinc-100 focus:bg-white border border-zinc-200 focus:border-[#121212] rounded-xl px-4 py-2.5 text-xs sm:text-sm outline-none"
                            />
                            <button
                              type="submit"
                              disabled={!replyText.trim() || isSendingReply}
                              className="px-4 py-2.5 rounded-xl bg-[#121212] hover:bg-black disabled:opacity-40 text-[#f8dc6c] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>Send</span>
                              <PlainBold size={15} />
                            </button>
                          </form>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 3: BOOKINGS & CONSULTATION SCHEDULE
                 ============================================================= */}
              {activeTab === "bookings" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-[#121212]">
                        Consultation Schedule (Adelaide ACDT)
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Synced live with both the Website Booking Modal and Trent AI Chatbot.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-zinc-200/80">
                      {(["all", "confirmed", "completed", "cancelled"] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setBookingFilter(f)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                            bookingFilter === f
                              ? "bg-[#121212] text-white"
                              : "text-zinc-600 hover:text-black"
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredBookings.length === 0 ? (
                      <div className="md:col-span-2 bg-white rounded-2xl p-10 text-center text-xs text-zinc-500 border border-zinc-200/70">
                        No bookings match this filter.
                      </div>
                    ) : (
                      filteredBookings.map((b) => (
                        <div
                          key={b.id}
                          className="bg-white rounded-2xl p-5 border border-zinc-200/70 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 text-[11px] font-mono font-bold text-[#121212]">
                                <ClockCircleLinear size={13} className="text-[#b45309]" />
                                {b.date} · {b.time}
                              </span>
                              <span
                                className={`text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full ${
                                  b.status === "confirmed"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : b.status === "completed"
                                    ? "bg-zinc-100 text-zinc-700"
                                    : "bg-red-50 text-red-600"
                                }`}
                              >
                                {b.status}
                              </span>
                            </div>

                            <div>
                              <h3 className="text-base font-bold text-[#121212]">{b.name}</h3>
                              <p className="text-xs text-zinc-600">
                                {b.organization} · {b.email}
                              </p>
                            </div>

                            <div className="text-xs text-zinc-700 bg-zinc-50 rounded-xl p-3 border border-zinc-200/50 space-y-1">
                              <p className="font-semibold">{b.venueType}</p>
                              {b.notes && <p className="text-zinc-500">{b.notes}</p>}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100">
                            <span className="text-[10px] font-mono uppercase text-zinc-400">
                              Source: {b.source.replace("_", " ")}
                            </span>
                            <div className="flex items-center gap-2">
                              {b.status === "confirmed" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateBooking(b.id, "completed")}
                                    className="px-3 py-1.5 rounded-lg bg-[#121212] hover:bg-black text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <CheckCircleBold size={13} className="text-[#f8dc6c]" />
                                    <span>Complete</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateBooking(b.id, "cancelled")}
                                    className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-red-50 text-zinc-600 hover:text-red-600 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <CloseCircleLinear size={13} />
                                    <span>Cancel</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 4: QUOTES & MACHINERY FLEET
                 ============================================================= */}
              {activeTab === "quotes" && (
                <div className="space-y-8">
                  {/* Commercial Quote Pipeline */}
                  <div className="space-y-4">
                    <div>
                      <h2 className="text-xl font-bold text-[#121212]">
                        Commercial Equipment Quote Requests (POA)
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Track MowMaster B2B inquiries from the Machinery Showroom and AI Chatbot.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {data.quotes.map((q) => (
                        <div
                          key={q.id}
                          className="bg-white rounded-2xl p-5 border border-zinc-200/70 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#121212]">
                              {q.name} · {q.organization}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full ${
                                q.status === "new"
                                  ? "bg-[#f8dc6c] text-[#121212]"
                                  : q.status === "won"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-zinc-100 text-zinc-700"
                              }`}
                            >
                              {q.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-500">{q.email}</p>

                          <div className="flex flex-wrap gap-1.5">
                            {q.items.map((item) => (
                              <span
                                key={item}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 text-[11px] font-semibold text-[#121212]"
                              >
                                <BoxBold size={12} className="text-[#b45309]" />
                                {item}
                              </span>
                            ))}
                          </div>

                          {q.notes && <p className="text-xs text-zinc-600">{q.notes}</p>}

                          <div className="pt-2 border-t border-zinc-100 flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={quotePrices[q.id] ?? q.quotedPrice ?? ""}
                              onChange={(e) =>
                                setQuotePrices((prev) => ({ ...prev, [q.id]: e.target.value }))
                              }
                              placeholder="Quoted POA e.g. $18,500 + GST"
                              className="flex-1 min-w-[160px] bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-1.5 text-xs outline-none focus:border-[#121212]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateQuote(q.id, "quoted", quotePrices[q.id] ?? q.quotedPrice)
                              }
                              className="px-3 py-1.5 rounded-lg bg-[#121212] text-white text-xs font-semibold cursor-pointer"
                            >
                              Mark Quoted
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateQuote(q.id, "won", quotePrices[q.id] ?? q.quotedPrice)
                              }
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Won
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Active Machinery Fleet Catalog */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold text-[#121212]">
                        Active MowMaster &amp; Diagnostic Fleet ({MACHINERY_CATALOG.length} Models)
                      </h3>
                      <Link
                        href="/machinery"
                        className="text-xs font-semibold text-[#b45309] hover:underline"
                      >
                        Open Public Showroom →
                      </Link>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {MACHINERY_CATALOG.map((m) => (
                        <Link
                          key={m.slug}
                          href={`/machinery/${m.slug}`}
                          className="bg-white rounded-2xl p-4 border border-zinc-200/70 hover:border-[#121212] transition-colors flex items-center gap-3.5"
                        >
                          <img
                            src={m.image}
                            alt={m.name}
                            className="size-16 rounded-xl object-cover shrink-0 bg-zinc-100"
                          />
                          <div className="min-w-0">
                            <p className="text-[10px] font-mono text-zinc-500">{m.modelCode}</p>
                            <p className="text-xs font-bold text-[#121212] truncate">{m.name}</p>
                            <p className="text-[11px] text-zinc-500 truncate">{m.category}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* =====================================================================
          MOBILE PWA BOTTOM TAB BAR
         ===================================================================== */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#121212] text-white border-t border-zinc-800 px-2 py-2 grid grid-cols-4 gap-1">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold transition-colors cursor-pointer ${
                active ? "text-[#f8dc6c] bg-white/10" : "text-zinc-400"
              }`}
            >
              {item.icon}
              <span className="mt-0.5 truncate">{item.label.split(" ")[0]}</span>
              {item.badge ? (
                <span className="absolute top-1 right-3 min-w-4 h-4 px-1 rounded-full bg-[#f8dc6c] text-[#121212] text-[9px] font-mono font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
