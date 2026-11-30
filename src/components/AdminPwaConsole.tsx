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
  BellBingBold,
  BoxBold,
  MagniferLinear,
  AddCircleBold,
  Pen2Linear,
  TrashBinTrashLinear,
  AltArrowLeftLinear,
} from "solar-icon-set";
import { MachineryItem } from "@/data/machinery";

const imgScreenshotTrent = "/figma-assets/0573e1610acc04d2a77892cad5e7a1f95c3b3f3c.png";

const MACHINERY_CATEGORY_OPTIONS: MachineryItem["category"][] = [
  "Wicket Cylinder Mowers",
  "Outfield & Surrounds Mowers",
  "Scarifiers & Renovators",
  "Rollers & Pitch Tools",
];

const IMAGE_PRESETS = [
  { label: "Wicket Mower", url: "/images/machinery/cricket-wicket-mower.jpg" },
  { label: "Outfield Mower", url: "/images/machinery/cricket-outfield-mower.jpg" },
  { label: "Turf Scarifier", url: "/images/machinery/cricket-turf-scarifier.jpg" },
  { label: "Pitch Roller", url: "/images/machinery/cricket-pitch-roller.jpg" },
  { label: "Clegg Lab Kit", url: "/images/machinery/cricket-clegg-hammer.jpg" },
];

type MainTab = "overview" | "inbox" | "bookings" | "quotes" | "fleet";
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
  machinery: MachineryItem[];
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

interface MachineFormState {
  slug?: string;
  name: string;
  modelCode: string;
  category: MachineryItem["category"];
  badge: string;
  image: string;
  shortDescription: string;
  fullDescription: string;
  trentNote: string;
  specs: Array<{ label: string; value: string }>;
}

const EMPTY_MACHINE_FORM: MachineFormState = {
  name: "",
  modelCode: "",
  category: "Wicket Cylinder Mowers",
  badge: "Commercial Spec",
  image: "/images/machinery/cricket-wicket-mower.jpg",
  shortDescription: "",
  fullDescription: "",
  trentNote: "",
  specs: [
    { label: "Cutting Width", value: "" },
    { label: "Application", value: "" },
  ],
};

function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function mergeLocalMirrorSessions(serverList: ConversationSession[]): ConversationSession[] {
  if (typeof window === "undefined") return serverList;
  try {
    const raw = window.localStorage.getItem("tk_live_sessions_v1");
    if (!raw) return serverList;
    const localMap = JSON.parse(raw) as Record<string, ConversationSession>;
    const merged = new Map<string, ConversationSession>();

    for (const s of serverList) merged.set(s.id, s);
    for (const [id, localSess] of Object.entries(localMap)) {
      const existing = merged.get(id);
      if (!existing || localSess.messages.length > existing.messages.length) {
        merged.set(id, { ...existing, ...localSess });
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

  // Fleet search, filter, and CRUD modal state
  const [fleetSearch, setFleetSearch] = useState("");
  const [fleetCategory, setFleetCategory] = useState<string>("All");
  const [machineModalOpen, setMachineModalOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [machineForm, setMachineForm] = useState<MachineFormState>(EMPTY_MACHINE_FORM);
  const [isSavingMachine, setIsSavingMachine] = useState(false);
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);

  // Mobile inbox detail drill-down
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);

  const [data, setData] = useState<AdminData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [replyText, setReplyText] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [quotePrices, setQuotePrices] = useState<Record<string, string>>({});
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Register Service Worker & PWA Install Prompt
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
    } catch {
      // Ignore transient poll errors
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview(false);
    const timer = setInterval(() => fetchOverview(true), 4000);
    return () => clearInterval(timer);
  }, [fetchOverview]);

  // Real-time BroadcastChannel sync with Website Chatbot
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

  const activeChat =
    inboxChannel === "chat" && openThreadId
      ? data?.conversations.find((c) => c.id === openThreadId) || null
      : null;
  const activeEmail =
    inboxChannel === "email" && openThreadId
      ? data?.emails.find((e) => e.id === openThreadId) || null
      : null;
  const activeLinkedIn =
    inboxChannel === "linkedin" && openThreadId
      ? data?.linkedin.find((l) => l.id === openThreadId) || null
      : null;

  useEffect(() => {
    chatScrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages.length, activeEmail?.messages.length, activeLinkedIn?.messages.length]);

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  // =========================================================================
  // INBOX HANDLERS
  // =========================================================================

  const handleSendLiveChatReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat || !replyText.trim() || isSendingReply) return;
    const text = replyText.trim();
    setIsSendingReply(true);

    try {
      await fetch(`/api/conversations/${encodeURIComponent(activeChat.id)}/reply`, {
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
          // Ignore
        }
      }

      setReplyText("");
      await fetchOverview(true);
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

  // =========================================================================
  // BOOKINGS & QUOTES HANDLERS
  // =========================================================================

  const handleUpdateBooking = async (bookingId: string, status: BookingRecord["status"]) => {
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

  // =========================================================================
  // MACHINERY FLEET CRUD HANDLERS
  // =========================================================================

  const openAddMachineModal = () => {
    setEditingSlug(null);
    setMachineForm(EMPTY_MACHINE_FORM);
    setMachineModalOpen(true);
  };

  const openEditMachineModal = (item: MachineryItem) => {
    setEditingSlug(item.slug);
    setMachineForm({
      slug: item.slug,
      name: item.name,
      modelCode: item.modelCode,
      category: item.category,
      badge: item.badge,
      image: item.image,
      shortDescription: item.shortDescription,
      fullDescription: item.fullDescription,
      trentNote: item.trentNote,
      specs:
        item.specs && item.specs.length > 0
          ? item.specs.map((s) => ({ ...s }))
          : [{ label: "Application", value: "" }],
    });
    setMachineModalOpen(true);
  };

  const handleSaveMachine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!machineForm.name.trim() || !machineForm.modelCode.trim() || isSavingMachine) return;
    setIsSavingMachine(true);
    try {
      const cleanSpecs = machineForm.specs.filter((s) => s.label.trim() && s.value.trim());
      const payload = {
        ...machineForm,
        specs:
          cleanSpecs.length > 0
            ? cleanSpecs
            : [{ label: "Application", value: "Cricket Turf Preparation" }],
      };

      const res = await fetch("/api/machinery", {
        method: editingSlug ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingSlug ? { ...payload, slug: editingSlug } : payload),
      });

      if (res.ok) {
        setMachineModalOpen(false);
        setEditingSlug(null);
        await fetchOverview(true);
      }
    } finally {
      setIsSavingMachine(false);
    }
  };

  const handleDeleteMachine = async (slug: string) => {
    await fetch(`/api/machinery?slug=${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    setConfirmDeleteSlug(null);
    await fetchOverview(true);
  };

  // =========================================================================
  // DERIVED DATA
  // =========================================================================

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

  const filteredMachinery = (data?.machinery || []).filter((m) => {
    const matchCat = fleetCategory === "All" || m.category === fleetCategory;
    const q = fleetSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.modelCode.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q) ||
      m.shortDescription.toLowerCase().includes(q) ||
      m.badge.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const navItems: Array<{
    id: MainTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: "overview", label: "Home", icon: <ChartSquareBold size={20} /> },
    {
      id: "inbox",
      label: "Inbox",
      icon: <InboxUnreadBold size={20} />,
      badge: data?.counters.needsReply || 0,
    },
    {
      id: "bookings",
      label: "Calls",
      icon: <CalendarMarkBold size={20} />,
      badge: data?.counters.activeBookings || 0,
    },
    {
      id: "quotes",
      label: "Quotes",
      icon: <BoxBold size={20} />,
      badge: data?.counters.newQuotes || 0,
    },
    { id: "fleet", label: "Fleet", icon: <SettingsMinimalisticBold size={20} /> },
  ];

  const isInsideMobileThread = activeTab === "inbox" && Boolean(openThreadId);

  return (
    <div className="min-h-dvh w-full bg-[#e4e4e7] flex justify-center">
      {/* =====================================================================
          MOBILE-ONLY PWA CONTAINER (430px native app shell)
         ===================================================================== */}
      <div className="w-full max-w-[430px] min-h-dvh bg-[#f4f4f5] text-[#121212] flex flex-col relative shadow-[0_0_50px_rgba(0,0,0,0.08)]">
        {/* Top App Header (hidden when inside a full-screen mobile chat thread) */}
        {!isInsideMobileThread && (
          <header className="sticky top-0 z-30 bg-[#f4f4f5]/90 backdrop-blur-md px-4 pt-3.5 pb-3 border-b border-zinc-200/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={imgScreenshotTrent}
                  alt="Trent Kelly"
                  className="size-9 rounded-full object-cover object-top border border-[#f8dc6c]"
                />
                <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-500 ring-2 ring-[#f4f4f5]" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-bold tracking-tight text-[#121212] truncate">
                  {activeTab === "overview" && "TK Turf Console"}
                  {activeTab === "inbox" && "Unified Inbox"}
                  {activeTab === "bookings" && "Consultation Calls"}
                  {activeTab === "quotes" && "POA Quote Requests"}
                  {activeTab === "fleet" && "Machinery Fleet"}
                </h1>
                <p className="text-[10px] font-mono text-zinc-500 truncate">
                  Live Mobile PWA · Adelaide ACDT
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {installPrompt && (
                <button
                  type="button"
                  onClick={handleInstallPwa}
                  className="px-2.5 py-1.5 rounded-full bg-[#121212] text-[#f8dc6c] text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <BellBingBold size={12} />
                  <span>Install</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => fetchOverview(false)}
                aria-label="Refresh data"
                className="size-8 rounded-full bg-white border border-zinc-200/80 flex items-center justify-center text-zinc-600 active:scale-95 transition-transform cursor-pointer"
              >
                <RestartBold size={15} className={isRefreshing ? "animate-spin" : ""} />
              </button>
              <Link
                href="/"
                className="px-2.5 py-1.5 rounded-full bg-white border border-zinc-200/80 text-[10px] font-semibold text-zinc-700"
              >
                Site ↗
              </Link>
            </div>
          </header>
        )}

        {/* Main Scrollable App Viewport */}
        <main className={`flex-1 ${isInsideMobileThread ? "" : "px-4 pt-4 pb-28"}`}>
          {isLoading || !data ? (
            <div className="py-24 text-center text-xs text-zinc-500">
              Loading TK Turf Console...
            </div>
          ) : (
            <>
              {/* =============================================================
                  TAB 1: OVERVIEW
                 ============================================================= */}
              {activeTab === "overview" && bucket && (
                <div className="space-y-4">
                  {/* Period Switcher */}
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#121212]">Traffic &amp; Leads</p>
                    <div className="inline-flex p-0.5 rounded-full bg-white border border-zinc-200/80">
                      <button
                        type="button"
                        onClick={() => setAnalyticsRange("today")}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                          analyticsRange === "today"
                            ? "bg-[#121212] text-white"
                            : "text-zinc-500"
                        }`}
                      >
                        Today
                      </button>
                      <button
                        type="button"
                        onClick={() => setAnalyticsRange("week")}
                        className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                          analyticsRange === "week"
                            ? "bg-[#121212] text-white"
                            : "text-zinc-500"
                        }`}
                      >
                        7 Days
                      </button>
                    </div>
                  </div>

                  {/* 2x2 KPI Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white rounded-2xl p-4 border border-zinc-200/70">
                      <div className="flex items-center justify-between text-zinc-400 mb-2">
                        <span className="text-[11px] font-medium">Visitors</span>
                        <EyeBold size={16} className="text-[#b45309]" />
                      </div>
                      <p className="text-2xl font-bold text-[#121212]">{bucket.uniqueVisitors}</p>
                      <p className="text-[10px] text-zinc-500 mt-0.5">
                        {bucket.pageViews} pageviews
                      </p>
                    </div>

                    <div className="bg-white rounded-2xl p-4 border border-zinc-200/70">
                      <div className="flex items-center justify-between text-zinc-400 mb-2">
                        <span className="text-[11px] font-medium">Contacts</span>
                        <GlobalBold size={16} className="text-[#b45309]" />
                      </div>
                      <p className="text-2xl font-bold text-[#121212]">
                        {data.counters.totalContacts}
                      </p>
                      <p className="text-[10px] text-zinc-500 mt-0.5">All channels</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab("inbox")}
                      className="bg-[#121212] text-white rounded-2xl p-4 text-left active:scale-[0.98] transition-transform cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-zinc-400 mb-2">
                        <span className="text-[11px] font-medium">Needs Reply</span>
                        <InboxUnreadBold size={16} className="text-[#f8dc6c]" />
                      </div>
                      <p className="text-2xl font-bold text-[#f8dc6c]">
                        {data.counters.needsReply}
                      </p>
                      <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
                        {data.counters.unreadChats} chat · {data.counters.unreadEmails} mail ·{" "}
                        {data.counters.unreadLinkedIn} LI
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("bookings")}
                      className="bg-white rounded-2xl p-4 border border-zinc-200/70 text-left active:scale-[0.98] transition-transform cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-zinc-400 mb-2">
                        <span className="text-[11px] font-medium">Calls Booked</span>
                        <CalendarMarkBold size={16} className="text-[#b45309]" />
                      </div>
                      <p className="text-2xl font-bold text-[#121212]">
                        {data.counters.activeBookings}
                      </p>
                      <p className="text-[10px] text-zinc-500 mt-0.5">
                        {data.machinery.length} fleet models
                      </p>
                    </button>
                  </div>

                  {/* Visitors by Country & Region */}
                  <div className="bg-white rounded-2xl p-4 border border-zinc-200/70 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-bold text-[#121212]">
                        Visitors by Country &amp; Region
                      </h2>
                      <span className="text-[10px] font-mono text-zinc-400 uppercase">Geo</span>
                    </div>
                    {bucket.topLocations.length === 0 ? (
                      <p className="text-xs text-zinc-400">No visits yet.</p>
                    ) : (
                      bucket.topLocations.slice(0, 5).map((loc) => (
                        <div key={loc.label} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-zinc-800 truncate pr-2">
                              {loc.label}
                            </span>
                            <span className="font-mono font-semibold text-zinc-500 shrink-0">
                              {loc.count}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#121212]"
                              style={{ width: `${(loc.count / maxLocCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Most Visited Pages */}
                  <div className="bg-white rounded-2xl p-4 border border-zinc-200/70 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-bold text-[#121212]">Most Visited Pages</h2>
                      <span className="text-[10px] font-mono text-zinc-400 uppercase">Routes</span>
                    </div>
                    {bucket.topPages.length === 0 ? (
                      <p className="text-xs text-zinc-400">No pageviews yet.</p>
                    ) : (
                      bucket.topPages.slice(0, 5).map((pg) => (
                        <div key={pg.label} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] gap-2">
                            <span className="font-mono text-zinc-700 truncate">{pg.label}</span>
                            <span className="font-mono font-semibold text-zinc-500 shrink-0">
                              {pg.count}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#f8dc6c]"
                              style={{ width: `${(pg.count / maxPageCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Next Consultation */}
                  <div className="bg-white rounded-2xl p-4 border border-zinc-200/70 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-bold text-[#121212]">Upcoming Schedule</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab("bookings")}
                        className="text-[11px] font-semibold text-[#b45309] cursor-pointer"
                      >
                        See all
                      </button>
                    </div>
                    {data.bookings.filter((b) => b.status === "confirmed").slice(0, 2).map((b) => (
                      <div
                        key={b.id}
                        className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/60 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#121212] truncate">{b.name}</p>
                          <p className="text-[10px] text-zinc-500 truncate">{b.organization}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[11px] font-mono font-bold text-[#121212]">{b.date}</p>
                          <p className="text-[10px] font-mono text-[#b45309]">{b.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 2: INBOX (MOBILE MASTER -> FULL-SCREEN THREAD DETAIL)
                 ============================================================= */}
              {activeTab === "inbox" && !openThreadId && (
                <div className="space-y-3">
                  {/* 3 Channel Pills */}
                  <div className="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-zinc-200/70">
                    <button
                      type="button"
                      onClick={() => setInboxChannel("chat")}
                      className={`py-2 px-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        inboxChannel === "chat"
                          ? "bg-[#121212] text-white"
                          : "text-zinc-600"
                      }`}
                    >
                      <ChatRoundDotsBold
                        size={14}
                        className={inboxChannel === "chat" ? "text-[#f8dc6c]" : ""}
                      />
                      <span>Chat ({data.conversations.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInboxChannel("email")}
                      className={`py-2 px-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        inboxChannel === "email"
                          ? "bg-[#121212] text-white"
                          : "text-zinc-600"
                      }`}
                    >
                      <LetterUnreadBold
                        size={14}
                        className={inboxChannel === "email" ? "text-[#f8dc6c]" : ""}
                      />
                      <span>Email ({data.emails.length})</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInboxChannel("linkedin")}
                      className={`py-2 px-2 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        inboxChannel === "linkedin"
                          ? "bg-[#121212] text-white"
                          : "text-zinc-600"
                      }`}
                    >
                      <GlobalBold
                        size={14}
                        className={inboxChannel === "linkedin" ? "text-[#f8dc6c]" : ""}
                      />
                      <span>LinkedIn ({data.linkedin.length})</span>
                    </button>
                  </div>

                  {/* Thread Cards List */}
                  <div className="space-y-2.5">
                    {inboxChannel === "chat" && (
                      <>
                        {data.conversations.length === 0 ? (
                          <div className="bg-white rounded-2xl p-6 text-center text-xs text-zinc-500 border border-zinc-200/70 space-y-2">
                            <p className="font-bold text-[#121212]">No active website chats yet</p>
                            <p>
                              Send a message in <strong>Ask Trent AI</strong> on the website and it
                              will appear here immediately to reply live.
                            </p>
                          </div>
                        ) : (
                          data.conversations.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                setOpenThreadId(c.id);
                                setReplyText("");
                              }}
                              className="w-full text-left bg-white rounded-2xl p-4 border border-zinc-200/70 active:scale-[0.99] transition-transform cursor-pointer space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#121212] truncate">
                                  {c.visitorName || `Website Visitor · ${c.id.slice(-5)}`}
                                </span>
                                <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                                  {timeAgo(c.updatedAt)}
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-500 line-clamp-2">
                                {c.messages[c.messages.length - 1]?.content || "Started chat"}
                              </p>
                              <div className="flex items-center gap-2 pt-1">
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
                          ))
                        )}
                      </>
                    )}

                    {inboxChannel === "email" &&
                      data.emails.map((em) => (
                        <button
                          key={em.id}
                          type="button"
                          onClick={() => {
                            setOpenThreadId(em.id);
                            setReplyText("");
                          }}
                          className="w-full text-left bg-white rounded-2xl p-4 border border-zinc-200/70 active:scale-[0.99] transition-transform cursor-pointer space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#121212] truncate">
                              {em.fromName}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-400">
                              {timeAgo(em.updatedAt)}
                            </span>
                          </div>
                          <p className="text-[11px] font-semibold text-zinc-700 truncate">
                            {em.subject}
                          </p>
                          <div className="flex items-center justify-between pt-1">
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
                          onClick={() => {
                            setOpenThreadId(li.id);
                            setReplyText("");
                          }}
                          className="w-full text-left bg-white rounded-2xl p-4 border border-zinc-200/70 active:scale-[0.99] transition-transform cursor-pointer space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#121212] truncate">
                              {li.senderName}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-400">
                              {timeAgo(li.updatedAt)}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-600 truncate">
                            {li.senderTitle} · {li.company}
                          </p>
                          <div className="pt-1">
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
                </div>
              )}

              {/* FULL-SCREEN MOBILE CONVERSATION DETAIL */}
              {isInsideMobileThread && (
                <div className="flex flex-col h-dvh bg-[#f4f4f5]">
                  {/* Thread Top Bar */}
                  <div className="bg-white border-b border-zinc-200/80 px-3 py-3 flex items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => setOpenThreadId(null)}
                        aria-label="Back to inbox"
                        className="size-8 rounded-full bg-zinc-100 flex items-center justify-center text-[#121212] shrink-0 cursor-pointer"
                      >
                        <AltArrowLeftLinear size={18} />
                      </button>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#121212] truncate">
                          {activeChat &&
                            (activeChat.visitorName || `Visitor · ${activeChat.id.slice(-5)}`)}
                          {activeEmail && activeEmail.fromName}
                          {activeLinkedIn && activeLinkedIn.senderName}
                        </p>
                        <p className="text-[10px] text-zinc-500 truncate">
                          {activeChat && (activeChat.visitorOrg || "Live Website Chat")}
                          {activeEmail && activeEmail.subject}
                          {activeLinkedIn && activeLinkedIn.company}
                        </p>
                      </div>
                    </div>

                    {activeChat && (
                      <button
                        type="button"
                        onClick={() => handleToggleTakeover(activeChat)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 cursor-pointer ${
                          activeChat.humanTakeover
                            ? "bg-[#f8dc6c] text-[#121212]"
                            : "bg-zinc-200 text-zinc-700"
                        }`}
                      >
                        {activeChat.humanTakeover ? "Manual" : "AI ON"}
                      </button>
                    )}

                    {activeLinkedIn && (
                      <a
                        href={activeLinkedIn.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-full bg-[#0A66C2] text-white text-[10px] font-semibold shrink-0"
                      >
                        LinkedIn ↗
                      </a>
                    )}
                  </div>

                  {/* Thread Messages */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
                    {activeChat &&
                      activeChat.messages.map((m) => {
                        const isVisitor = m.role === "user";
                        const isTrent = m.role === "trent";
                        return (
                          <div
                            key={m.id}
                            className={`flex flex-col ${isVisitor ? "items-start" : "items-end"}`}
                          >
                            <span className="text-[9px] font-mono text-zinc-400 mb-0.5 px-1">
                              {isVisitor ? "Visitor" : isTrent ? "Trent (You)" : "Trent AI"}
                            </span>
                            <div
                              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                                isVisitor
                                  ? "bg-white border border-zinc-200 text-[#121212]"
                                  : isTrent
                                  ? "bg-[#121212] text-white border border-[#f8dc6c]/40"
                                  : "bg-zinc-200/90 text-zinc-800"
                              }`}
                            >
                              {m.content}
                            </div>
                          </div>
                        );
                      })}

                    {activeEmail &&
                      activeEmail.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                            m.sender === "client"
                              ? "bg-white border border-zinc-200 text-[#121212] mr-6"
                              : "bg-[#121212] text-white ml-6"
                          }`}
                        >
                          <p className="text-[9px] font-mono opacity-60 mb-1">
                            {m.sender === "client" ? activeEmail.fromName : "Trent Kelly"} ·{" "}
                            {timeAgo(m.timestamp)}
                          </p>
                          <p className="whitespace-pre-wrap">{m.body}</p>
                        </div>
                      ))}

                    {activeLinkedIn &&
                      activeLinkedIn.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                            m.sender === "contact"
                              ? "bg-white border border-zinc-200 text-[#121212] mr-6"
                              : "bg-[#121212] text-white ml-6"
                          }`}
                        >
                          <p className="text-[9px] font-mono opacity-60 mb-1">
                            {m.sender === "contact" ? activeLinkedIn.senderName : "Trent Kelly"} ·{" "}
                            {timeAgo(m.timestamp)}
                          </p>
                          <p className="whitespace-pre-wrap">{m.body}</p>
                        </div>
                      ))}
                    <div ref={chatScrollRef} />
                  </div>

                  {/* Thread Reply Composer */}
                  <form
                    onSubmit={(e) => {
                      if (activeChat) handleSendLiveChatReply(e);
                      else if (activeEmail) handleReplyEmailOrLinkedIn(e, "email");
                      else if (activeLinkedIn) handleReplyEmailOrLinkedIn(e, "linkedin");
                    }}
                    className="p-3 bg-white border-t border-zinc-200/80 flex items-center gap-2 shrink-0"
                  >
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Type your reply as Trent..."
                      className="flex-1 bg-zinc-100 focus:bg-white border border-zinc-200 focus:border-[#121212] rounded-full px-4 py-2.5 text-xs outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!replyText.trim() || isSendingReply}
                      aria-label="Send reply"
                      className="size-10 rounded-full bg-[#121212] disabled:opacity-40 text-[#f8dc6c] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <PlainBold size={17} />
                    </button>
                  </form>
                </div>
              )}

              {/* =============================================================
                  TAB 3: BOOKINGS
                 ============================================================= */}
              {activeTab === "bookings" && (
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {(["all", "confirmed", "completed", "cancelled"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setBookingFilter(f)}
                        className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold capitalize shrink-0 cursor-pointer ${
                          bookingFilter === f
                            ? "bg-[#121212] text-white"
                            : "bg-white text-zinc-600 border border-zinc-200/80"
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    {filteredBookings.length === 0 ? (
                      <div className="bg-white rounded-2xl p-8 text-center text-xs text-zinc-400 border border-zinc-200/70">
                        No bookings in this status.
                      </div>
                    ) : (
                      filteredBookings.map((b) => (
                        <div
                          key={b.id}
                          className="bg-white rounded-2xl p-4 border border-zinc-200/70 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-zinc-100 text-[10px] font-mono font-bold text-[#121212]">
                              <ClockCircleLinear size={12} className="text-[#b45309]" />
                              {b.date} · {b.time}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full ${
                                b.status === "confirmed"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : b.status === "completed"
                                  ? "bg-zinc-100 text-zinc-600"
                                  : "bg-red-50 text-red-600"
                              }`}
                            >
                              {b.status}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#121212]">{b.name}</p>
                            <p className="text-[11px] text-zinc-500">
                              {b.organization} · {b.email}
                            </p>
                          </div>
                          <div className="text-[11px] bg-zinc-50 rounded-xl p-2.5 border border-zinc-200/50 space-y-0.5">
                            <p className="font-semibold text-zinc-800">{b.venueType}</p>
                            {b.notes && <p className="text-zinc-500">{b.notes}</p>}
                          </div>

                          {b.status === "confirmed" && (
                            <div className="grid grid-cols-2 gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => handleUpdateBooking(b.id, "completed")}
                                className="py-2 rounded-xl bg-[#121212] text-white text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <CheckCircleBold size={13} className="text-[#f8dc6c]" />
                                <span>Complete</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUpdateBooking(b.id, "cancelled")}
                                className="py-2 rounded-xl bg-zinc-100 text-zinc-700 text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <CloseCircleLinear size={13} />
                                <span>Cancel</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 4: QUOTES (POA REQUESTS)
                 ============================================================= */}
              {activeTab === "quotes" && (
                <div className="space-y-3">
                  {data.quotes.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center text-xs text-zinc-400 border border-zinc-200/70">
                      No equipment quote requests yet.
                    </div>
                  ) : (
                    data.quotes.map((q) => (
                      <div
                        key={q.id}
                        className="bg-white rounded-2xl p-4 border border-zinc-200/70 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#121212] truncate">
                            {q.name} · {q.organization}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                              q.status === "new"
                                ? "bg-[#f8dc6c] text-[#121212]"
                                : q.status === "won"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-zinc-100 text-zinc-600"
                            }`}
                          >
                            {q.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-500">{q.email}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {q.items.map((item) => (
                            <span
                              key={item}
                              className="px-2 py-1 rounded-lg bg-zinc-100 text-[10px] font-semibold text-[#121212]"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                        {q.notes && <p className="text-[11px] text-zinc-600">{q.notes}</p>}

                        <div className="pt-2 border-t border-zinc-100 space-y-2">
                          <input
                            type="text"
                            value={quotePrices[q.id] ?? q.quotedPrice ?? ""}
                            onChange={(e) =>
                              setQuotePrices((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder="Quoted POA e.g. $18,500 + GST"
                            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-[#121212]"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateQuote(q.id, "quoted", quotePrices[q.id] ?? q.quotedPrice)
                              }
                              className="py-2 rounded-xl bg-[#121212] text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Mark Quoted
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateQuote(q.id, "won", quotePrices[q.id] ?? q.quotedPrice)
                              }
                              className="py-2 rounded-xl bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Mark Won
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* =============================================================
                  TAB 5: FLEET (MACHINERY CRUD + SEARCH)
                 ============================================================= */}
              {activeTab === "fleet" && (
                <div className="space-y-3.5">
                  {/* Search Input + Add Machine Button */}
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <MagniferLinear
                        size={16}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                      />
                      <input
                        type="text"
                        value={fleetSearch}
                        onChange={(e) => setFleetSearch(e.target.value)}
                        placeholder="Search model, code, category..."
                        className="w-full bg-white border border-zinc-200/80 focus:border-[#121212] rounded-full pl-9 pr-4 py-2.5 text-xs outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={openAddMachineModal}
                      className="h-10 px-3.5 rounded-full bg-[#121212] text-[#f8dc6c] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 active:scale-95 transition-transform cursor-pointer"
                    >
                      <AddCircleBold size={16} />
                      <span>Add</span>
                    </button>
                  </div>

                  {/* Category Filter Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {["All", ...MACHINERY_CATEGORY_OPTIONS].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFleetCategory(cat)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                          fleetCategory === cat
                            ? "bg-[#121212] text-white"
                            : "bg-white text-zinc-600 border border-zinc-200/80"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <p className="text-[11px] font-mono text-zinc-500 px-1">
                    Showing {filteredMachinery.length} of {data.machinery.length} machines
                  </p>

                  {/* Machinery Cards */}
                  <div className="space-y-3">
                    {filteredMachinery.length === 0 ? (
                      <div className="bg-white rounded-2xl p-8 text-center text-xs text-zinc-400 border border-zinc-200/70">
                        No machinery matches &ldquo;{fleetSearch}&rdquo;.
                      </div>
                    ) : (
                      filteredMachinery.map((item) => (
                        <div
                          key={item.slug}
                          className="bg-white rounded-2xl p-3.5 border border-zinc-200/70 space-y-3"
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="size-16 rounded-xl object-cover bg-zinc-100 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-mono font-bold text-[#b45309]">
                                  {item.modelCode}
                                </span>
                                <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 truncate max-w-[140px]">
                                  {item.badge}
                                </span>
                              </div>
                              <h3 className="text-xs font-bold text-[#121212] mt-0.5 leading-snug">
                                {item.name}
                              </h3>
                              <p className="text-[11px] text-zinc-500 line-clamp-2 mt-1">
                                {item.shortDescription}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100">
                            <span className="text-[10px] text-zinc-400 truncate">
                              {item.category}
                            </span>

                            {confirmDeleteSlug === item.slug ? (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMachine(item.slug)}
                                  className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[10px] font-bold cursor-pointer"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteSlug(null)}
                                  className="px-2 py-1 rounded-lg bg-zinc-100 text-zinc-600 text-[10px] font-semibold cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openEditMachineModal(item)}
                                  className="px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-[#121212] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Pen2Linear size={13} />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteSlug(item.slug)}
                                  aria-label={`Delete ${item.name}`}
                                  className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                                >
                                  <TrashBinTrashLinear size={14} />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </main>

        {/* ===================================================================
            FLOATING MOBILE BOTTOM NAVIGATION BAR
           =================================================================== */}
        {!isInsideMobileThread && (
          <nav
            aria-label="PWA Navigation"
            className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-[404px] z-40 bg-[#121212]/95 backdrop-blur-xl text-white rounded-full p-1.5 shadow-[0_20px_44px_-8px_rgba(0,0,0,0.5)] border border-white/10 grid grid-cols-5 gap-0.5"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setOpenThreadId(null);
                  }}
                  className={`relative flex flex-col items-center justify-center py-2 rounded-full transition-all cursor-pointer ${
                    active ? "bg-[#f8dc6c] text-[#121212]" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {item.icon}
                  <span className="text-[9px] font-bold mt-0.5 tracking-tight">{item.label}</span>
                  {item.badge ? (
                    <span
                      className={`absolute top-1 right-2 min-w-4 h-4 px-1 rounded-full text-[9px] font-mono font-bold flex items-center justify-center ${
                        active ? "bg-[#121212] text-[#f8dc6c]" : "bg-[#f8dc6c] text-[#121212]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        )}

        {/* ===================================================================
            ADD / EDIT MACHINERY BOTTOM-SHEET MODAL
           =================================================================== */}
        {machineModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end justify-center"
            onClick={() => setMachineModalOpen(false)}
          >
            <div
              className="w-full max-w-[430px] bg-white rounded-t-3xl max-h-[88dvh] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-200"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-zinc-200/80 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#121212]">
                  {editingSlug ? "Edit Machinery Model" : "Add New Machinery"}
                </h2>
                <button
                  type="button"
                  onClick={() => setMachineModalOpen(false)}
                  aria-label="Close modal"
                  className="text-zinc-400 hover:text-black cursor-pointer"
                >
                  <CloseCircleLinear size={22} />
                </button>
              </div>

              <form onSubmit={handleSaveMachine} className="overflow-y-auto p-5 space-y-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                    Machine Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={machineForm.name}
                    onChange={(e) => setMachineForm({ ...machineForm, name: e.target.value })}
                    placeholder="e.g. MC22 Pro Wicket Cylinder Mower"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#121212]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                      Model Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={machineForm.modelCode}
                      onChange={(e) =>
                        setMachineForm({ ...machineForm, modelCode: e.target.value })
                      }
                      placeholder="e.g. TK-MC24-11B"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#121212]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                      Badge
                    </label>
                    <input
                      type="text"
                      value={machineForm.badge}
                      onChange={(e) => setMachineForm({ ...machineForm, badge: e.target.value })}
                      placeholder="Flagship Finisher"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#121212]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={machineForm.category}
                    onChange={(e) =>
                      setMachineForm({
                        ...machineForm,
                        category: e.target.value as MachineryItem["category"],
                      })
                    }
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-[#121212]"
                  >
                    {MACHINERY_CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                    Image URL or Preset
                  </label>
                  <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-none">
                    {IMAGE_PRESETS.map((p) => (
                      <button
                        key={p.url}
                        type="button"
                        onClick={() => setMachineForm({ ...machineForm, image: p.url })}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold shrink-0 cursor-pointer ${
                          machineForm.image === p.url
                            ? "bg-[#121212] text-[#f8dc6c]"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={machineForm.image}
                    onChange={(e) => setMachineForm({ ...machineForm, image: e.target.value })}
                    placeholder="/images/machinery/cricket-wicket-mower.jpg"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-[#121212]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                    Short Description *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={machineForm.shortDescription}
                    onChange={(e) =>
                      setMachineForm({ ...machineForm, shortDescription: e.target.value })
                    }
                    placeholder="Concise summary shown on cards..."
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs outline-none focus:border-[#121212] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                    Trent&apos;s Curatorial Note
                  </label>
                  <textarea
                    rows={2}
                    value={machineForm.trentNote}
                    onChange={(e) =>
                      setMachineForm({ ...machineForm, trentNote: e.target.value })
                    }
                    placeholder="Technical advice from Trent Kelly..."
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs outline-none focus:border-[#121212] resize-none"
                  />
                </div>

                {/* Specs Builder */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-zinc-700">
                      Technical Specs
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setMachineForm({
                          ...machineForm,
                          specs: [...machineForm.specs, { label: "", value: "" }],
                        })
                      }
                      className="text-[11px] font-semibold text-[#b45309] cursor-pointer"
                    >
                      + Add Spec
                    </button>
                  </div>
                  {machineForm.specs.map((sp, idx) => (
                    <div key={idx} className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={sp.label}
                        onChange={(e) => {
                          const next = [...machineForm.specs];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setMachineForm({ ...machineForm, specs: next });
                        }}
                        placeholder="Label (e.g. Width)"
                        className="bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-2 text-xs outline-none"
                      />
                      <input
                        type="text"
                        value={sp.value}
                        onChange={(e) => {
                          const next = [...machineForm.specs];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setMachineForm({ ...machineForm, specs: next });
                        }}
                        placeholder="Value (e.g. 560 mm)"
                        className="bg-zinc-50 border border-zinc-200 rounded-lg px-2.5 py-2 text-xs outline-none"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={isSavingMachine}
                  className="w-full py-3.5 rounded-2xl bg-[#121212] hover:bg-black disabled:opacity-50 text-[#f8dc6c] text-xs font-bold cursor-pointer transition-all"
                >
                  {isSavingMachine
                    ? "Saving..."
                    : editingSlug
                    ? "Save Changes"
                    : "Add Machine to Fleet"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
