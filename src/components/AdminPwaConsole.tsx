"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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
  CameraAddBold,
  MicrophoneBold,
  MagicStick3Bold,
  DocumentTextBold,
  ArrowRightLinear,
} from "solar-icon-set";
import { MachineryItem } from "@/data/machinery";
import {
  LoadingButton,
  HoldToConfirm,
  CopyButton,
  LiveActivityPill,
  SpringSheet,
} from "@/components/interior/MicroInteractions";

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

const JOB_PHOTO_PRESETS = [
  { label: "Tournament Pitch", url: "/images/pitch-tournament.png" },
  { label: "Close-Up Surface", url: "/images/pitch-close.png" },
  { label: "Oval Aerial", url: "/images/oval-aerial.png" },
  { label: "Stadium Square", url: "/images/stadium-1.png" },
];

const TRENT_STATUS_PRESETS = [
  {
    id: "adelaide",
    label: "In Adelaide, SA",
    detail: "Available for pitch consultations",
    tone: "available" as const,
  },
  {
    id: "onsite",
    label: "On-Site Curating",
    detail: "Replies sent this evening",
    tone: "onsite" as const,
  },
  {
    id: "regional",
    label: "Regional / Interstate",
    detail: "Patchy signal · AI logging calls",
    tone: "regional" as const,
  },
  {
    id: "matchprep",
    label: "Match Prep Week",
    detail: "Limited calls · Urgent inquiries only",
    tone: "busy" as const,
  },
];

type MainTab = "home" | "inbox" | "field" | "schedule" | "site";
type InboxChannel = "chat" | "email" | "linkedin" | "bot";
type SiteSubTab = "fleet" | "quotes" | "content";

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
  messages: Array<{ id: string; sender: "client" | "trent"; body: string; timestamp: string }>;
}

interface LinkedInThread {
  id: string;
  senderName: string;
  senderTitle: string;
  company: string;
  profileUrl: string;
  status: "unread" | "replied";
  updatedAt: string;
  messages: Array<{ id: string; sender: "contact" | "trent"; body: string; timestamp: string }>;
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

interface TrentStatus {
  id: string;
  label: string;
  detail: string;
  tone: "available" | "onsite" | "regional" | "busy";
  updatedAt: string;
}

interface FieldJobRecord {
  id: string;
  venue: string;
  title: string;
  summary: string;
  voiceNotes: string;
  photo: string;
  venuePermissionConfirmed: boolean;
  year: string;
  publishedAt: string;
}

interface PitchReportRecord {
  id: string;
  venue: string;
  date: string;
  moisturePct: string;
  cleggCiv: string;
  cutHeightMm: string;
  rollingWeight: string;
  notes: string;
  createdAt: string;
  offlinePending?: boolean;
}

interface BotControls {
  approvedAnswers: string[];
  blockedTopics: string[];
  flaggedMessageIds: string[];
}

interface SiteContentConfig {
  bio: string;
  contactEmail: string;
  contactLocation: string;
  heroTagline: string;
  updatedAt: string;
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
  trentStatus: TrentStatus;
  blackoutDates: string[];
  fieldJobs: FieldJobRecord[];
  pitchReports: PitchReportRecord[];
  botControls: BotControls;
  siteContent: SiteContentConfig;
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

function getNextWeekdays(count = 10): Array<{ iso: string; label: string }> {
  const list: Array<{ iso: string; label: string }> = [];
  const d = new Date();
  while (list.length < count) {
    if (d.getDay() !== 0 && d.getDay() !== 6) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-AU", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });
      list.push({ iso, label });
    }
    d.setDate(d.getDate() + 1);
  }
  return list;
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
  const [activeTab, setActiveTab] = useState<MainTab>("home");
  const [inboxChannel, setInboxChannel] = useState<InboxChannel>("chat");
  const [siteSubTab, setSiteSubTab] = useState<SiteSubTab>("fleet");
  const [analyticsRange, setAnalyticsRange] = useState<"today" | "week">("week");
  const [bookingFilter, setBookingFilter] = useState<"all" | "confirmed" | "completed" | "cancelled">("all");

  // Online / Offline / Syncing outdoor states
  const [isOnline, setIsOnline] = useState(true);
  const [offlineReports, setOfflineReports] = useState<PitchReportRecord[]>([]);

  // Core data
  const [data, setData] = useState<AdminData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Inbox selection + AI Reply Draft Card state
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [draftReply, setDraftReply] = useState("");
  const [isDrafting, setIsDrafting] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);

  // Fleet CRUD state
  const [fleetSearch, setFleetSearch] = useState("");
  const [fleetCategory, setFleetCategory] = useState<string>("All");
  const [machineModalOpen, setMachineModalOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [machineForm, setMachineForm] = useState<MachineFormState>(EMPTY_MACHINE_FORM);
  const [quotePrices, setQuotePrices] = useState<Record<string, string>>({});

  // Phase 2: "Post a Job" Bottom Sheet state
  const [postJobOpen, setPostJobOpen] = useState(false);
  const [jobForm, setJobForm] = useState({
    venue: "",
    voiceNotes: "",
    title: "",
    summary: "",
    photo: "/images/pitch-tournament.png",
    venuePermissionConfirmed: false,
  });

  // Phase 2: Offline Pitch Report Capture Sheet state
  const [pitchReportOpen, setPitchReportOpen] = useState(false);
  const [reportForm, setReportForm] = useState({
    venue: "",
    date: "",
    moisturePct: "24%",
    cleggCiv: "285 CIV",
    cutHeightMm: "4.0 mm",
    rollingWeight: "1,200 kg",
    notes: "",
  });

  // Phase 1: Bot Controls & "Ask for a Change" state
  const [newRuleText, setNewRuleText] = useState("");
  const [askChangeInput, setAskChangeInput] = useState("");
  const [changeProposal, setChangeProposal] = useState<{
    field: "bio" | "heroTagline";
    before: string;
    after: string;
    reason: string;
  } | null>(null);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [upcomingWeekdays, setUpcomingWeekdays] = useState<Array<{ iso: string; label: string }>>([]);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Initialize client dates, Service Worker, Online/Offline listeners, and Offline Queue
  useEffect(() => {
    if (typeof window === "undefined") return;
    setUpcomingWeekdays(getNextWeekdays(10));
    setReportForm((prev) => ({
      ...prev,
      date: prev.date || new Date().toISOString().slice(0, 10),
    }));

    setIsOnline(navigator.onLine);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);

    try {
      const savedQueue = window.localStorage.getItem("tk_offline_pitch_reports");
      if (savedQueue) setOfflineReports(JSON.parse(savedQueue));
    } catch {
      // Ignore
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);

    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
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
      // Ignore offline/transient errors
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Auto-sync queued offline Pitch Reports when signal returns
  useEffect(() => {
    if (!isOnline || offlineReports.length === 0) return;
    let cancelled = false;
    (async () => {
      for (const rep of offlineReports) {
        try {
          await fetch("/api/admin/actions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "create_pitch_report", ...rep }),
          });
        } catch {
          return;
        }
      }
      if (!cancelled) {
        setOfflineReports([]);
        window.localStorage.removeItem("tk_offline_pitch_reports");
        fetchOverview(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isOnline, offlineReports, fetchOverview]);

  useEffect(() => {
    fetchOverview(false);
    const timer = setInterval(() => fetchOverview(true), 5000);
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

  // Web Speech API Voice Dictation helper ("Speak" button from brief)
  const startVoiceDictation = (onTranscript: (text: string) => void) => {
    if (typeof window === "undefined") return;
    interface MinimalSpeechRecognition {
      lang: string;
      interimResults: boolean;
      onresult: ((event: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    }
    type SpeechCtor = new () => MinimalSpeechRecognition;
    const win = window as unknown as {
      SpeechRecognition?: SpeechCtor;
      webkitSpeechRecognition?: SpeechCtor;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SR) {
      alert("Voice dictation is supported in Chrome / Safari mobile browsers.");
      return;
    }

    const recognition = new SR();
    recognition.lang = "en-AU";
    recognition.interimResults = false;
    setIsListeningVoice(true);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) onTranscript(transcript);
    };
    recognition.onerror = () => setIsListeningVoice(false);
    recognition.onend = () => setIsListeningVoice(false);
    recognition.start();
  };

  // Active threads
  const activeChat =
    inboxChannel === "chat"
      ? data?.conversations.find((c) => c.id === openThreadId) || null
      : null;
  const activeEmail =
    inboxChannel === "email"
      ? data?.emails.find((e) => e.id === openThreadId) || null
      : null;
  const activeLinkedIn =
    inboxChannel === "linkedin"
      ? data?.linkedin.find((l) => l.id === openThreadId) || null
      : null;

  // Auto-generate AI Reply Draft whenever Trent opens a thread
  const generateAiDraft = useCallback(
    async (
      channel: "chat" | "email" | "linkedin",
      senderName: string,
      context: string,
      toneHint = ""
    ) => {
      setIsDrafting(true);
      try {
        const res = await fetch("/api/admin/ai-assist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "draft_reply", channel, senderName, context, toneHint }),
        });
        const json = await res.json();
        if (json?.draft) setDraftReply(json.draft);
      } catch {
        setDraftReply(
          `Hi ${senderName}, thanks for reaching out. Happy to walk through your pitch setup — let me know a weekday slot that works best.`
        );
      } finally {
        setIsDrafting(false);
      }
    },
    []
  );

  const openThreadWithDraft = (
    channel: "chat" | "email" | "linkedin",
    id: string,
    senderName: string,
    latestText: string
  ) => {
    setInboxChannel(channel);
    setOpenThreadId(id);
    setDraftReply("");
    generateAiDraft(channel, senderName, latestText);
  };

  // =========================================================================
  // MUTATION ACTIONS
  // =========================================================================

  const handleSetTrentStatus = async (preset: (typeof TRENT_STATUS_PRESETS)[number]) => {
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "set_status", ...preset }),
    });
    await fetchOverview(true);
  };

  const handleSendReply = async () => {
    if (!draftReply.trim()) return;
    const text = draftReply.trim();

    if (activeChat) {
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
    } else if (activeEmail) {
      await fetch("/api/admin/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reply_email", threadId: activeEmail.id, body: text }),
      });
    } else if (activeLinkedIn) {
      await fetch("/api/admin/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reply_linkedin", threadId: activeLinkedIn.id, body: text }),
      });
    }

    setDraftReply("");
    await fetchOverview(true);
  };

  const handleGenerateJobWriteup = async () => {
    if (!jobForm.venue.trim() && !jobForm.voiceNotes.trim()) return;
    const res = await fetch("/api/admin/ai-assist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "job_writeup",
        venue: jobForm.venue,
        notes: jobForm.voiceNotes,
      }),
    });
    const json = await res.json();
    if (json?.ok) {
      setJobForm((prev) => ({
        ...prev,
        title: json.title || prev.title,
        summary: json.summary || prev.summary,
      }));
    }
  };

  const handlePublishJob = async () => {
    if (!jobForm.venuePermissionConfirmed) return;
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "publish_job", ...jobForm }),
    });
    setPostJobOpen(false);
    setJobForm({
      venue: "",
      voiceNotes: "",
      title: "",
      summary: "",
      photo: "/images/pitch-tournament.png",
      venuePermissionConfirmed: false,
    });
    await fetchOverview(true);
  };

  const handleSavePitchReport = async () => {
    if (!reportForm.venue.trim()) return;
    if (!isOnline) {
      const queued: PitchReportRecord = {
        ...reportForm,
        id: `offline_${Date.now()}`,
        createdAt: new Date().toISOString(),
        offlinePending: true,
      };
      const next = [queued, ...offlineReports];
      setOfflineReports(next);
      window.localStorage.setItem("tk_offline_pitch_reports", JSON.stringify(next));
      setPitchReportOpen(false);
      return;
    }

    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_pitch_report", ...reportForm }),
    });
    setPitchReportOpen(false);
    setReportForm({
      venue: "",
      date: new Date().toISOString().slice(0, 10),
      moisturePct: "24%",
      cleggCiv: "285 CIV",
      cutHeightMm: "4.0 mm",
      rollingWeight: "1,200 kg",
      notes: "",
    });
    await fetchOverview(true);
  };

  const handleToggleBlackout = async (isoDate: string) => {
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_blackout", date: isoDate }),
    });
    await fetchOverview(true);
  };

  const handleAskForChange = async () => {
    if (!askChangeInput.trim() || !data) return;
    const res = await fetch("/api/admin/ai-assist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "ask_change",
        request: askChangeInput.trim(),
        currentBio: data.siteContent.bio,
        currentTagline: data.siteContent.heroTagline,
      }),
    });
    const json = await res.json();
    if (json?.proposal) setChangeProposal(json.proposal);
  };

  const handleApproveSiteChange = async () => {
    if (!changeProposal) return;
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_site_content",
        [changeProposal.field]: changeProposal.after,
      }),
    });
    setChangeProposal(null);
    setAskChangeInput("");
    await fetchOverview(true);
  };

  const handleSaveMachine = async () => {
    if (!machineForm.name.trim() || !machineForm.modelCode.trim()) return;
    const cleanSpecs = machineForm.specs.filter((s) => s.label.trim() && s.value.trim());
    const payload = {
      ...machineForm,
      specs:
        cleanSpecs.length > 0
          ? cleanSpecs
          : [{ label: "Application", value: "Cricket Turf Preparation" }],
    };
    await fetch("/api/machinery", {
      method: editingSlug ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingSlug ? { ...payload, slug: editingSlug } : payload),
    });
    setMachineModalOpen(false);
    setEditingSlug(null);
    await fetchOverview(true);
  };

  const handleDeleteMachine = async (slug: string) => {
    await fetch(`/api/machinery?slug=${encodeURIComponent(slug)}`, { method: "DELETE" });
    await fetchOverview(true);
  };

  // =========================================================================
  // DERIVED STATE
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
      m.shortDescription.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const allPitchReports = [...offlineReports, ...(data?.pitchReports || [])];

  const navItems: Array<{
    id: MainTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: "home", label: "Home", icon: <ChartSquareBold size={20} /> },
    {
      id: "inbox",
      label: "Inbox",
      icon: <InboxUnreadBold size={20} />,
      badge: data?.counters.needsReply || 0,
    },
    { id: "field", label: "Field", icon: <CameraAddBold size={20} /> },
    {
      id: "schedule",
      label: "Schedule",
      icon: <CalendarMarkBold size={20} />,
      badge: data?.counters.activeBookings || 0,
    },
    {
      id: "site",
      label: "Site",
      icon: <SettingsMinimalisticBold size={20} />,
      badge: data?.counters.newQuotes || 0,
    },
  ];

  // =========================================================================
  // RENDER
  // =========================================================================
  return (
    <div className="min-h-dvh bg-[#f4f4f5] text-[#121212] flex flex-col lg:flex-row">
      {/* =====================================================================
          DESKTOP EXECUTIVE SIDEBAR (>= 1024px)
         ===================================================================== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 bg-[#121212] text-white shrink-0 border-r border-zinc-800/80 sticky top-0 h-screen">
        <div className="p-6 border-b border-zinc-800/80 flex items-center gap-3">
          <img
            src={imgScreenshotTrent}
            alt="Trent Kelly"
            className="size-11 rounded-full object-cover object-top border border-[#f8dc6c]/70"
          />
          <div className="min-w-0">
            <p className="font-bold text-sm tracking-tight truncate">TK Turf Console</p>
            <p className="text-[11px] font-mono text-[#f8dc6c] truncate">
              {data?.trentStatus?.label || "Adelaide, SA"}
            </p>
          </div>
        </div>

        {/* 1-Tap Quick Field Actions on Desktop Sidebar */}
        <div className="p-4 border-b border-zinc-800/80 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setPostJobOpen(true)}
            className="py-2.5 px-3 rounded-xl bg-[#f8dc6c] hover:bg-[#ffdc50] text-[#121212] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
          >
            <CameraAddBold size={15} />
            <span>Post Job</span>
          </button>
          <button
            type="button"
            onClick={() => setPitchReportOpen(true)}
            className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
          >
            <DocumentTextBold size={15} className="text-[#f8dc6c]" />
            <span>Report</span>
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  active ? "text-[#121212]" : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="desktop-nav-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-[#f8dc6c]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span
                    className={`relative z-10 text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${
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
          <div className="flex items-center justify-between px-1">
            <LiveActivityPill
              isOnline={isOnline}
              isSyncing={isRefreshing}
              pendingCount={offlineReports.length}
            />
          </div>
          {installPrompt && (
            <button
              type="button"
              onClick={async () => {
                await installPrompt.prompt();
                await installPrompt.userChoice;
                setInstallPrompt(null);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-[#f8dc6c] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <BellBingBold size={15} />
              <span>Install PWA App</span>
            </button>
          )}
          <Link
            href="/"
            className="w-full py-2.5 px-4 rounded-xl border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white text-xs font-medium flex items-center justify-between"
          >
            <span>Open Public Website</span>
            <ArrowRightLinear size={14} />
          </Link>
        </div>
      </aside>

      {/* =====================================================================
          MAIN WORKSPACE (Responsive Mobile 390px-first + Desktop Dashboard)
         ===================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-zinc-200/80 px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={imgScreenshotTrent}
              alt="Trent Kelly"
              className="size-9 rounded-full object-cover object-top border border-[#f8dc6c] lg:hidden shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-bold tracking-tight text-[#121212] truncate">
                {activeTab === "home" && "Trent's Command Console"}
                {activeTab === "inbox" && "AI-Assisted Inbox"}
                {activeTab === "field" && "Field Jobs & Pitch Reports"}
                {activeTab === "schedule" && "Schedule & Blackout Dates"}
                {activeTab === "site" && "Site Content, Fleet & Quotes"}
              </h1>
              <p className="text-[10px] sm:text-xs text-zinc-500 truncate">
                Nothing goes out without your tap · 2-tap approval workflow
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="lg:hidden">
              <LiveActivityPill
                isOnline={isOnline}
                isSyncing={isRefreshing}
                pendingCount={offlineReports.length}
              />
            </div>
            <button
              type="button"
              onClick={() => fetchOverview(false)}
              aria-label="Sync now"
              className="size-9 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-700 cursor-pointer"
            >
              <RestartBold size={16} className={isRefreshing ? "animate-spin" : ""} />
            </button>
            <Link
              href="/"
              className="lg:hidden px-3 py-1.5 rounded-full bg-[#121212] text-[#f8dc6c] text-[11px] font-bold"
            >
              Site ↗
            </Link>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-28 lg:pb-10 max-w-[1440px] w-full mx-auto">
          {isLoading || !data ? (
            <div className="py-24 text-center text-xs sm:text-sm text-zinc-500">
              Syncing TK Turf Services console...
            </div>
          ) : (
            <>
              {/* =============================================================
                  TAB 1: HOME (WHERE'S TRENT + 2-TAP ACTION QUEUE + ANALYTICS)
                 ============================================================= */}
              {activeTab === "home" && bucket && (
                <div className="space-y-6">
                  {/* "Where's Trent" Live Status Picker (updates public homepage banner) */}
                  <div className="bg-[#121212] text-white rounded-2xl p-4 sm:p-6 space-y-3.5 border border-zinc-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-widest text-[#f8dc6c]">
                          Where&apos;s Trent · Live Site Banner
                        </span>
                        <h2 className="text-base sm:text-lg font-bold mt-0.5">
                          {data.trentStatus.label} —{" "}
                          <span className="text-zinc-300 font-normal">{data.trentStatus.detail}</span>
                        </h2>
                      </div>
                      <span className="text-[10px] font-mono text-zinc-400">
                        1 tap updates homepage
                      </span>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                      {TRENT_STATUS_PRESETS.map((preset) => {
                        const isCurrent = data.trentStatus.id === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleSetTrentStatus(preset)}
                            className={`min-h-[48px] px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer border ${
                              isCurrent
                                ? "bg-[#f8dc6c] text-[#121212] border-[#f8dc6c] font-bold"
                                : "bg-white/5 hover:bg-white/15 text-zinc-200 border-white/10"
                            }`}
                          >
                            <p className="text-xs font-bold leading-tight">{preset.label}</p>
                            <p
                              className={`text-[10px] mt-0.5 truncate ${
                                isCurrent ? "text-[#121212]/80" : "text-zinc-400"
                              }`}
                            >
                              {preset.detail}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mobile 1-Tap Field Quick Launch */}
                  <div className="grid grid-cols-2 gap-3 lg:hidden">
                    <button
                      type="button"
                      onClick={() => setPostJobOpen(true)}
                      className="min-h-[54px] px-4 py-3 rounded-2xl bg-[#f8dc6c] text-[#121212] font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-transform cursor-pointer shadow-xs"
                    >
                      <CameraAddBold size={18} />
                      <span>Post a Job</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPitchReportOpen(true)}
                      className="min-h-[54px] px-4 py-3 rounded-2xl bg-white border border-zinc-300 text-[#121212] font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-transform cursor-pointer"
                    >
                      <DocumentTextBold size={18} className="text-[#b45309]" />
                      <span>Pitch Report</span>
                    </button>
                  </div>

                  {/* KPI Row + Period Toggle */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-[#121212]">
                        Weekly Pulse &amp; Action Queue
                      </h3>
                      <div className="inline-flex p-1 rounded-full bg-white border border-zinc-200/80">
                        {(["today", "week"] as const).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setAnalyticsRange(r)}
                            className={`px-3.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                              analyticsRange === r
                                ? "bg-[#121212] text-white"
                                : "text-zinc-600 hover:text-black"
                            }`}
                          >
                            {r === "today" ? "Today" : "7 Days"}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200/80">
                        <div className="flex items-center justify-between text-zinc-500 mb-2">
                          <span className="text-xs font-medium">Visitors</span>
                          <EyeBold size={17} className="text-[#b45309]" />
                        </div>
                        <p className="text-2xl sm:text-3xl font-bold">{bucket.uniqueVisitors}</p>
                        <p className="text-[11px] text-zinc-500 mt-0.5">{bucket.pageViews} views</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveTab("inbox")}
                        className="bg-[#121212] text-white rounded-2xl p-4 sm:p-5 text-left hover:bg-black transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-zinc-400 mb-2">
                          <span className="text-xs font-medium">Needs Approval</span>
                          <InboxUnreadBold size={17} className="text-[#f8dc6c]" />
                        </div>
                        <p className="text-2xl sm:text-3xl font-bold text-[#f8dc6c]">
                          {data.counters.needsReply}
                        </p>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          {data.counters.unreadChats} chat · {data.counters.unreadEmails} email ·{" "}
                          {data.counters.unreadLinkedIn} LI
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("schedule")}
                        className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200/80 text-left hover:border-zinc-400 cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-zinc-500 mb-2">
                          <span className="text-xs font-medium">Calls Booked</span>
                          <CalendarMarkBold size={17} className="text-[#b45309]" />
                        </div>
                        <p className="text-2xl sm:text-3xl font-bold">
                          {data.counters.activeBookings}
                        </p>
                        <p className="text-[11px] text-zinc-500 mt-0.5">
                          {data.blackoutDates.length} blackout day(s)
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("site");
                          setSiteSubTab("quotes");
                        }}
                        className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200/80 text-left hover:border-zinc-400 cursor-pointer"
                      >
                        <div className="flex items-center justify-between text-zinc-500 mb-2">
                          <span className="text-xs font-medium">Open Quotes</span>
                          <BoxBold size={17} className="text-[#b45309]" />
                        </div>
                        <p className="text-2xl sm:text-3xl font-bold">{data.counters.newQuotes}</p>
                        <p className="text-[11px] text-zinc-500 mt-0.5">
                          {data.machinery.length} fleet models
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Analytics Breakdown (Geo + Top Pages) */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="bg-white rounded-2xl p-5 border border-zinc-200/80 space-y-3">
                      <h4 className="text-xs sm:text-sm font-bold text-[#121212]">
                        Visitors by Country &amp; Region
                      </h4>
                      {bucket.topLocations.slice(0, 5).map((loc) => (
                        <div key={loc.label} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-zinc-800">{loc.label}</span>
                            <span className="font-mono text-zinc-500">{loc.count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#121212]"
                              style={{ width: `${(loc.count / maxLocCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-zinc-200/80 space-y-3">
                      <h4 className="text-xs sm:text-sm font-bold text-[#121212]">
                        Most Visited Pages
                      </h4>
                      {bucket.topPages.slice(0, 5).map((pg) => (
                        <div key={pg.label} className="space-y-1">
                          <div className="flex justify-between text-xs gap-2">
                            <span className="font-mono text-zinc-800 truncate">{pg.label}</span>
                            <span className="font-mono text-zinc-500 shrink-0">{pg.count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#f8dc6c]"
                              style={{ width: `${(pg.count / maxPageCount) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 2: INBOX (AI DRAFT CARD + LINKEDIN COPY & OPEN + BOT CONTROLS)
                 ============================================================= */}
              {activeTab === "inbox" && (
                <div className="space-y-4">
                  {/* Channel Switcher */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {[
                      { id: "chat" as const, label: `Live Chat (${data.conversations.length})`, icon: <ChatRoundDotsBold size={15} /> },
                      { id: "email" as const, label: `Email (${data.emails.length})`, icon: <LetterUnreadBold size={15} /> },
                      { id: "linkedin" as const, label: `LinkedIn (${data.linkedin.length})`, icon: <GlobalBold size={15} /> },
                      { id: "bot" as const, label: "AI Bot Controls", icon: <MagicStick3Bold size={15} /> },
                    ].map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setInboxChannel(ch.id);
                          setOpenThreadId(null);
                          setDraftReply("");
                        }}
                        className={`min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors ${
                          inboxChannel === ch.id
                            ? "bg-[#121212] text-[#f8dc6c]"
                            : "bg-white text-zinc-700 border border-zinc-200/80 hover:border-zinc-400"
                        }`}
                      >
                        {ch.icon}
                        <span>{ch.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* AI BOT CONTROLS SUB-TAB */}
                  {inboxChannel === "bot" ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="bg-white rounded-2xl p-5 border border-zinc-200/80 space-y-3">
                        <h3 className="text-sm font-bold text-[#121212]">
                          Approved Answers (AI Must Follow)
                        </h3>
                        <ul className="space-y-2">
                          {data.botControls.approvedAnswers.map((ans, idx) => (
                            <li
                              key={idx}
                              className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/70 text-xs text-emerald-950 flex items-start justify-between gap-2"
                            >
                              <span>{ans}</span>
                              <button
                                type="button"
                                onClick={async () => {
                                  const next = data.botControls.approvedAnswers.filter((_, i) => i !== idx);
                                  await fetch("/api/admin/actions", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                      action: "update_bot_controls",
                                      approvedAnswers: next,
                                    }),
                                  });
                                  fetchOverview(true);
                                }}
                                className="text-emerald-700 hover:text-red-600 cursor-pointer shrink-0"
                              >
                                <CloseCircleLinear size={16} />
                              </button>
                            </li>
                          ))}
                        </ul>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newRuleText}
                            onChange={(e) => setNewRuleText(e.target.value)}
                            placeholder="Add an approved answer or rule..."
                            className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-[#121212]"
                          />
                          <LoadingButton
                            onClick={async () => {
                              if (!newRuleText.trim()) return;
                              await fetch("/api/admin/actions", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  action: "update_bot_controls",
                                  approvedAnswers: [
                                    ...data.botControls.approvedAnswers,
                                    newRuleText.trim(),
                                  ],
                                }),
                              });
                              setNewRuleText("");
                              await fetchOverview(true);
                            }}
                            idleLabel="Add"
                            successLabel="Added"
                            variant="primary"
                          />
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl p-5 border border-zinc-200/80 space-y-3">
                        <h3 className="text-sm font-bold text-[#121212]">
                          Blocked Topics (Guardrails)
                        </h3>
                        <ul className="space-y-2">
                          {data.botControls.blockedTopics.map((topic, idx) => (
                            <li
                              key={idx}
                              className="p-3 rounded-xl bg-red-50 border border-red-200/70 text-xs text-red-900"
                            >
                              {topic}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : (
                    /* SPLIT VIEW ON DESKTOP, MASTER->DETAIL ON MOBILE */
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      {/* Thread List (hidden on mobile when a thread is open) */}
                      <div
                        className={`lg:col-span-4 space-y-2.5 ${
                          openThreadId ? "hidden lg:block" : "block"
                        }`}
                      >
                        {inboxChannel === "chat" &&
                          (data.conversations.length === 0 ? (
                            <div className="bg-white rounded-2xl p-6 text-center text-xs text-zinc-500 border border-zinc-200/80">
                              No website chats yet. Messages from <strong>Quick Chat</strong> appear
                              here live.
                            </div>
                          ) : (
                            data.conversations.map((c) => {
                              const lastMsg = c.messages[c.messages.length - 1];
                              const name = c.visitorName || `Visitor · ${c.id.slice(-5)}`;
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() =>
                                    openThreadWithDraft("chat", c.id, name, lastMsg?.content || "")
                                  }
                                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                                    openThreadId === c.id
                                      ? "bg-[#fffbeb] border-[#f8dc6c]"
                                      : "bg-white border-zinc-200/80 hover:border-zinc-400"
                                  }`}
                                >
                                  <div className="flex justify-between gap-2">
                                    <span className="text-xs font-bold truncate">{name}</span>
                                    <span className="text-[10px] font-mono text-zinc-400">
                                      {timeAgo(c.updatedAt)}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-zinc-500 line-clamp-2 mt-1">
                                    {lastMsg?.content || "Started chat"}
                                  </p>
                                </button>
                              );
                            })
                          ))}

                        {inboxChannel === "email" &&
                          data.emails.map((em) => (
                            <button
                              key={em.id}
                              type="button"
                              onClick={() =>
                                openThreadWithDraft(
                                  "email",
                                  em.id,
                                  em.fromName,
                                  em.messages[em.messages.length - 1]?.body || em.subject
                                )
                              }
                              className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                                openThreadId === em.id
                                  ? "bg-[#fffbeb] border-[#f8dc6c]"
                                  : "bg-white border-zinc-200/80 hover:border-zinc-400"
                              }`}
                            >
                              <div className="flex justify-between gap-2">
                                <span className="text-xs font-bold truncate">{em.fromName}</span>
                                <span className="text-[10px] font-mono text-zinc-400">
                                  {timeAgo(em.updatedAt)}
                                </span>
                              </div>
                              <p className="text-[11px] font-semibold text-zinc-700 truncate mt-0.5">
                                {em.subject}
                              </p>
                              <span
                                className={`inline-block mt-1.5 text-[10px] font-mono px-2 py-0.5 rounded-full ${
                                  em.status === "unread"
                                    ? "bg-[#121212] text-[#f8dc6c] font-bold"
                                    : "bg-emerald-50 text-emerald-700"
                                }`}
                              >
                                {em.status}
                              </span>
                            </button>
                          ))}

                        {inboxChannel === "linkedin" &&
                          data.linkedin.map((li) => (
                            <button
                              key={li.id}
                              type="button"
                              onClick={() =>
                                openThreadWithDraft(
                                  "linkedin",
                                  li.id,
                                  li.senderName,
                                  li.messages[li.messages.length - 1]?.body || ""
                                )
                              }
                              className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                                openThreadId === li.id
                                  ? "bg-[#fffbeb] border-[#f8dc6c]"
                                  : "bg-white border-zinc-200/80 hover:border-zinc-400"
                              }`}
                            >
                              <div className="flex justify-between gap-2">
                                <span className="text-xs font-bold truncate">{li.senderName}</span>
                                <span className="text-[10px] font-mono text-zinc-400">
                                  {timeAgo(li.updatedAt)}
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-600 truncate mt-0.5">
                                {li.senderTitle} · {li.company}
                              </p>
                              <span className="inline-block mt-1.5 text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#0A66C2]/10 text-[#0A66C2] font-bold">
                                Copy &amp; Open LinkedIn
                              </span>
                            </button>
                          ))}
                      </div>

                      {/* Right Column: Active Thread + AI Reply Draft Card */}
                      <div
                        className={`lg:col-span-8 bg-white rounded-2xl border border-zinc-200/80 flex flex-col overflow-hidden min-h-[520px] ${
                          openThreadId ? "flex" : "hidden lg:flex"
                        }`}
                      >
                        {!activeChat && !activeEmail && !activeLinkedIn ? (
                          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-xs text-zinc-400">
                            <InboxUnreadBold size={28} className="mb-2 text-zinc-300" />
                            <p>Select any thread to see the AI-drafted reply ready for your tap.</p>
                          </div>
                        ) : (
                          <>
                            {/* Thread Header */}
                            <div className="px-4 py-3 border-b border-zinc-200/80 flex items-center justify-between gap-2 bg-zinc-50">
                              <div className="flex items-center gap-2 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => setOpenThreadId(null)}
                                  className="lg:hidden size-9 rounded-full bg-white border border-zinc-200 flex items-center justify-center shrink-0 cursor-pointer"
                                >
                                  <AltArrowLeftLinear size={18} />
                                </button>
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-[#121212] truncate">
                                    {activeChat &&
                                      (activeChat.visitorName || `Visitor · ${activeChat.id.slice(-5)}`)}
                                    {activeEmail && activeEmail.fromName}
                                    {activeLinkedIn && activeLinkedIn.senderName}
                                  </p>
                                  <p className="text-[11px] text-zinc-500 truncate">
                                    {activeChat && (activeChat.visitorOrg || "Live Website Chat")}
                                    {activeEmail && activeEmail.subject}
                                    {activeLinkedIn &&
                                      `${activeLinkedIn.senderTitle} · ${activeLinkedIn.company}`}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Messages History */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f4f4f5]/60 max-h-[340px]">
                              {activeChat?.messages.map((m) => (
                                <div
                                  key={m.id}
                                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                                    m.role === "user"
                                      ? "bg-white border border-zinc-200 mr-8"
                                      : m.role === "trent"
                                      ? "bg-[#121212] text-white ml-8"
                                      : "bg-zinc-200/80 text-zinc-800 ml-8"
                                  }`}
                                >
                                  <p className="text-[9px] font-mono opacity-60 mb-1">
                                    {m.role === "user"
                                      ? "Visitor"
                                      : m.role === "trent"
                                      ? "Trent (You)"
                                      : "AI Assistant"}
                                  </p>
                                  <p className="whitespace-pre-wrap">{m.content}</p>
                                </div>
                              ))}
                              {activeEmail?.messages.map((m) => (
                                <div
                                  key={m.id}
                                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                                    m.sender === "client"
                                      ? "bg-white border border-zinc-200 mr-6"
                                      : "bg-[#121212] text-white ml-6"
                                  }`}
                                >
                                  <p className="text-[9px] font-mono opacity-60 mb-1">
                                    {m.sender === "client" ? activeEmail.fromName : "Trent Kelly"}
                                  </p>
                                  <p className="whitespace-pre-wrap">{m.body}</p>
                                </div>
                              ))}
                              {activeLinkedIn?.messages.map((m) => (
                                <div
                                  key={m.id}
                                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                                    m.sender === "contact"
                                      ? "bg-white border border-zinc-200 mr-6"
                                      : "bg-[#121212] text-white ml-6"
                                  }`}
                                >
                                  <p className="text-[9px] font-mono opacity-60 mb-1">
                                    {m.sender === "contact"
                                      ? activeLinkedIn.senderName
                                      : "Trent Kelly"}
                                  </p>
                                  <p className="whitespace-pre-wrap">{m.body}</p>
                                </div>
                              ))}
                              <div ref={chatScrollRef} />
                            </div>

                            {/* AI REPLY DRAFT CARD (Send / Edit / Regenerate / Speak — per brief!) */}
                            <div className="p-4 bg-[#fffbeb] border-t border-[#f8dc6c] space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#92400e]">
                                  <MagicStick3Bold size={14} />
                                  <span>
                                    {isDrafting ? "Writing AI Draft..." : "AI Reply Draft · Ready for Your Tap"}
                                  </span>
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const sender =
                                        activeChat?.visitorName ||
                                        activeEmail?.fromName ||
                                        activeLinkedIn?.senderName ||
                                        "Client";
                                      const ctx =
                                        activeChat?.messages[activeChat.messages.length - 1]?.content ||
                                        activeEmail?.messages[activeEmail.messages.length - 1]?.body ||
                                        activeLinkedIn?.messages[activeLinkedIn.messages.length - 1]?.body ||
                                        "";
                                      generateAiDraft(
                                        inboxChannel as "chat" | "email" | "linkedin",
                                        sender,
                                        ctx,
                                        "Make it slightly shorter and warmer"
                                      );
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-white border border-zinc-300 text-[11px] font-semibold text-zinc-700 hover:text-black inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <RestartBold size={13} className={isDrafting ? "animate-spin" : ""} />
                                    <span>Regenerate</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      startVoiceDictation((t) =>
                                        setDraftReply((prev) => (prev ? `${prev} ${t}` : t))
                                      )
                                    }
                                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                                      isListeningVoice
                                        ? "bg-red-600 text-white border-red-600"
                                        : "bg-white border-zinc-300 text-zinc-700 hover:text-black"
                                    }`}
                                  >
                                    <MicrophoneBold size={13} />
                                    <span>{isListeningVoice ? "Listening..." : "Speak"}</span>
                                  </button>
                                </div>
                              </div>

                              <textarea
                                rows={3}
                                value={draftReply}
                                onChange={(e) => setDraftReply(e.target.value)}
                                placeholder="Edit the AI draft or tap Speak to dictate..."
                                className="w-full bg-white border border-zinc-300 focus:border-[#121212] rounded-xl p-3 text-xs sm:text-sm outline-none resize-none"
                              />

                              {/* LinkedIn uses "Copy & Open LinkedIn" flow; Chat & Email send directly */}
                              {activeLinkedIn ? (
                                <div className="flex flex-wrap items-center gap-2">
                                  <CopyButton
                                    text={draftReply}
                                    label="Copy Draft & Open LinkedIn ↗"
                                    copiedLabel="Copied — Opening LinkedIn!"
                                    onAfterCopy={() => {
                                      handleSendReply();
                                      window.open(activeLinkedIn.profileUrl, "_blank", "noopener");
                                    }}
                                    className="flex-1"
                                  />
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <LoadingButton
                                    onClick={handleSendReply}
                                    idleLabel="Approve & Send Reply"
                                    loadingLabel="Sending..."
                                    successLabel="Sent!"
                                    icon={<PlainBold size={16} />}
                                    variant="primary"
                                    disabled={!draftReply.trim()}
                                    className="flex-1"
                                  />
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* =============================================================
                  TAB 3: FIELD (POST A JOB + OFFLINE PITCH REPORTS)
                 ============================================================= */}
              {activeTab === "field" && (
                <div className="space-y-6">
                  {/* Action Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-[#121212] text-white rounded-2xl p-5 flex flex-col justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#f8dc6c]">
                          Phase 2 · Showcase Builder
                        </span>
                        <h3 className="text-lg font-bold mt-1">Post a Job</h3>
                        <p className="text-xs text-zinc-400 mt-1">
                          Snap phone photos, speak quick field notes, let AI draft the write-up,
                          confirm venue permission, and publish live to Surfaces.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPostJobOpen(true)}
                        className="min-h-[48px] w-full rounded-xl bg-[#f8dc6c] hover:bg-[#ffdc50] text-[#121212] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <CameraAddBold size={18} />
                        <span>Start &ldquo;Post a Job&rdquo;</span>
                      </button>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-zinc-200/80 flex flex-col justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#b45309]">
                          Offline-Capable Field Capture
                        </span>
                        <h3 className="text-lg font-bold mt-1 text-[#121212]">
                          Pitch Report Capture
                        </h3>
                        <p className="text-xs text-zinc-500 mt-1">
                          Log Clay Moisture %, Clegg CIV, Cut Height &amp; Rolling Weight right on
                          the square — queues safely offline in regional areas.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPitchReportOpen(true)}
                        className="min-h-[48px] w-full rounded-xl bg-[#121212] hover:bg-black text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <DocumentTextBold size={18} className="text-[#f8dc6c]" />
                        <span>New Pitch Report</span>
                      </button>
                    </div>
                  </div>

                  {/* Published Field Jobs + Recent Pitch Reports */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-[#121212]">
                        Published Field Jobs ({data.fieldJobs.length})
                      </h4>
                      {data.fieldJobs.length === 0 ? (
                        <div className="bg-white rounded-2xl p-6 text-center text-xs text-zinc-500 border border-zinc-200/80">
                          No jobs published yet. Tap <strong>Start &ldquo;Post a Job&rdquo;</strong>{" "}
                          above to publish directly to your homepage Surfaces gallery.
                        </div>
                      ) : (
                        data.fieldJobs.map((job) => (
                          <div
                            key={job.id}
                            className="bg-white rounded-2xl p-4 border border-zinc-200/80 flex gap-3.5"
                          >
                            <img
                              src={job.photo}
                              alt={job.venue}
                              className="size-20 rounded-xl object-cover shrink-0 bg-zinc-100"
                            />
                            <div className="min-w-0">
                              <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                Live · Permission Verified
                              </span>
                              <p className="text-sm font-bold text-[#121212] mt-1">{job.venue}</p>
                              <p className="text-xs font-semibold text-[#b45309]">{job.title}</p>
                              <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{job.summary}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-sm font-bold text-[#121212]">
                        Pitch Reports ({allPitchReports.length})
                      </h4>
                      {allPitchReports.map((rep) => (
                        <div
                          key={rep.id}
                          className="bg-white rounded-2xl p-4 border border-zinc-200/80 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-[#121212]">{rep.venue}</p>
                            <span
                              className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                                rep.offlinePending
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-zinc-100 text-zinc-600"
                              }`}
                            >
                              {rep.offlinePending ? "Queued Offline" : rep.date}
                            </span>
                          </div>
                          <div className="grid grid-cols-4 gap-2 text-center">
                            <div className="bg-zinc-50 rounded-xl p-2">
                              <p className="text-[9px] text-zinc-500 uppercase">Moisture</p>
                              <p className="text-xs font-bold">{rep.moisturePct}</p>
                            </div>
                            <div className="bg-zinc-50 rounded-xl p-2">
                              <p className="text-[9px] text-zinc-500 uppercase">Clegg</p>
                              <p className="text-xs font-bold">{rep.cleggCiv}</p>
                            </div>
                            <div className="bg-zinc-50 rounded-xl p-2">
                              <p className="text-[9px] text-zinc-500 uppercase">Cut</p>
                              <p className="text-xs font-bold">{rep.cutHeightMm}</p>
                            </div>
                            <div className="bg-zinc-50 rounded-xl p-2">
                              <p className="text-[9px] text-zinc-500 uppercase">Roller</p>
                              <p className="text-xs font-bold truncate">{rep.rollingWeight}</p>
                            </div>
                          </div>
                          {rep.notes && <p className="text-xs text-zinc-600">{rep.notes}</p>}
                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="text-[11px] font-semibold text-[#b45309] hover:underline cursor-pointer"
                          >
                            Export / Print PDF Report ↗
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 4: SCHEDULE (BOOKINGS + BLACKOUT DATES)
                 ============================================================= */}
              {activeTab === "schedule" && (
                <div className="space-y-6">
                  {/* Blackout Dates Picker */}
                  <div className="bg-white rounded-2xl p-5 border border-zinc-200/80 space-y-3">
                    <div>
                      <h3 className="text-sm font-bold text-[#121212]">
                        Quick Blackout Dates (1 Tap to Block Day)
                      </h3>
                      <p className="text-xs text-zinc-500">
                        Blocked dates immediately disappear from both the Website Booking Modal and
                        AI Chatbot.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {upcomingWeekdays.map((day) => {
                        const isBlocked = data.blackoutDates.includes(day.iso);
                        return (
                          <button
                            key={day.iso}
                            type="button"
                            onClick={() => handleToggleBlackout(day.iso)}
                            className={`min-h-[42px] px-3.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                              isBlocked
                                ? "bg-red-600 text-white border-red-600 line-through"
                                : "bg-zinc-50 hover:bg-[#f8dc6c]/40 text-[#121212] border-zinc-200"
                            }`}
                          >
                            {day.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bookings List */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {(["all", "confirmed", "completed", "cancelled"] as const).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setBookingFilter(f)}
                          className={`min-h-[38px] px-4 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                            bookingFilter === f
                              ? "bg-[#121212] text-white"
                              : "bg-white border border-zinc-200 text-zinc-600"
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredBookings.map((b) => (
                        <div
                          key={b.id}
                          className="bg-white rounded-2xl p-4 sm:p-5 border border-zinc-200/80 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 text-[11px] font-mono font-bold">
                              <ClockCircleLinear size={13} className="text-[#b45309]" />
                              {b.date} · {b.time}
                            </span>
                            <span className="text-[10px] font-mono uppercase font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                              {b.status}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-bold">{b.name}</p>
                            <p className="text-xs text-zinc-500">
                              {b.organization} · {b.email}
                            </p>
                          </div>
                          <p className="text-xs text-zinc-600 bg-zinc-50 p-3 rounded-xl">
                            {b.venueType}
                            {b.notes ? ` — ${b.notes}` : ""}
                          </p>
                          {b.status === "confirmed" && (
                            <div className="grid grid-cols-2 gap-2">
                              <LoadingButton
                                onClick={async () => {
                                  await fetch("/api/admin/actions", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                      action: "update_booking",
                                      bookingId: b.id,
                                      status: "completed",
                                    }),
                                  });
                                  await fetchOverview(true);
                                }}
                                idleLabel="Complete"
                                successLabel="Done"
                                variant="primary"
                              />
                              <HoldToConfirm
                                onConfirm={async () => {
                                  await fetch("/api/admin/actions", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                      action: "update_booking",
                                      bookingId: b.id,
                                      status: "cancelled",
                                    }),
                                  });
                                  await fetchOverview(true);
                                }}
                                label="Hold to Cancel"
                                holdingLabel="Cancelling..."
                                confirmedLabel="Cancelled"
                                variant="danger"
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 5: SITE & FLEET (MACHINERY CRUD + QUOTES + ASK FOR A CHANGE)
                 ============================================================= */}
              {activeTab === "site" && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {[
                      { id: "fleet" as const, label: `Machinery Fleet (${data.machinery.length})` },
                      { id: "quotes" as const, label: `POA Quotes (${data.quotes.length})` },
                      { id: "content" as const, label: "Site Content & Ask for a Change" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSiteSubTab(st.id)}
                        className={`min-h-[42px] px-4 rounded-full text-xs font-semibold shrink-0 cursor-pointer ${
                          siteSubTab === st.id
                            ? "bg-[#121212] text-[#f8dc6c]"
                            : "bg-white border border-zinc-200 text-zinc-700"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {/* SUB-TAB A: MACHINERY FLEET CRUD + SEARCH */}
                  {siteSubTab === "fleet" && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <div className="relative flex-1 min-w-[200px]">
                          <MagniferLinear
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
                          />
                          <input
                            type="text"
                            value={fleetSearch}
                            onChange={(e) => setFleetSearch(e.target.value)}
                            placeholder="Search model, code, category..."
                            className="w-full min-h-[46px] bg-white border border-zinc-200 focus:border-[#121212] rounded-full pl-10 pr-4 text-xs sm:text-sm outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSlug(null);
                            setMachineForm(EMPTY_MACHINE_FORM);
                            setMachineModalOpen(true);
                          }}
                          className="min-h-[46px] px-5 rounded-full bg-[#121212] text-[#f8dc6c] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <AddCircleBold size={17} />
                          <span>Add Machine</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                        {["All", ...MACHINERY_CATEGORY_OPTIONS].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setFleetCategory(cat)}
                            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                              fleetCategory === cat
                                ? "bg-[#121212] text-white"
                                : "bg-white border border-zinc-200 text-zinc-600"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredMachinery.map((item) => (
                          <div
                            key={item.slug}
                            className="bg-white rounded-2xl p-4 border border-zinc-200/80 flex flex-col justify-between gap-3"
                          >
                            <div className="flex items-start gap-3">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="size-16 rounded-xl object-cover bg-zinc-100 shrink-0"
                              />
                              <div className="min-w-0">
                                <span className="text-[10px] font-mono font-bold text-[#b45309]">
                                  {item.modelCode}
                                </span>
                                <h4 className="text-xs sm:text-sm font-bold text-[#121212] leading-snug">
                                  {item.name}
                                </h4>
                                <p className="text-[11px] text-zinc-500 line-clamp-2 mt-1">
                                  {item.shortDescription}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pt-2 border-t border-zinc-100">
                              <button
                                type="button"
                                onClick={() => {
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
                                    specs: item.specs.map((s) => ({ ...s })),
                                  });
                                  setMachineModalOpen(true);
                                }}
                                className="min-h-[42px] flex-1 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Pen2Linear size={14} />
                                <span>Edit</span>
                              </button>
                              <HoldToConfirm
                                onConfirm={() => handleDeleteMachine(item.slug)}
                                label="Hold Delete"
                                holdingLabel="Deleting..."
                                confirmedLabel="Deleted"
                                variant="danger"
                                className="!min-h-[42px] !px-3 !text-xs"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SUB-TAB B: POA QUOTES */}
                  {siteSubTab === "quotes" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {data.quotes.map((q) => (
                        <div
                          key={q.id}
                          className="bg-white rounded-2xl p-5 border border-zinc-200/80 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-bold">
                              {q.name} · {q.organization}
                            </p>
                            <span className="text-[10px] font-mono uppercase font-bold px-2.5 py-0.5 rounded-full bg-[#f8dc6c] text-[#121212]">
                              {q.status}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-500">{q.email}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {q.items.map((it) => (
                              <span
                                key={it}
                                className="px-2.5 py-1 rounded-lg bg-zinc-100 text-[11px] font-semibold"
                              >
                                {it}
                              </span>
                            ))}
                          </div>
                          <input
                            type="text"
                            value={quotePrices[q.id] ?? q.quotedPrice ?? ""}
                            onChange={(e) =>
                              setQuotePrices((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder="Quoted POA e.g. $18,500 + GST"
                            className="w-full min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3 text-xs outline-none focus:border-[#121212]"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <LoadingButton
                              onClick={async () => {
                                await fetch("/api/admin/actions", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    action: "update_quote",
                                    quoteId: q.id,
                                    status: "quoted",
                                    quotedPrice: quotePrices[q.id] ?? q.quotedPrice,
                                  }),
                                });
                                await fetchOverview(true);
                              }}
                              idleLabel="Mark Quoted"
                              successLabel="Quoted"
                              variant="primary"
                            />
                            <LoadingButton
                              onClick={async () => {
                                await fetch("/api/admin/actions", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    action: "update_quote",
                                    quoteId: q.id,
                                    status: "won",
                                    quotedPrice: quotePrices[q.id] ?? q.quotedPrice,
                                  }),
                                });
                                await fetchOverview(true);
                              }}
                              idleLabel="Mark Won"
                              successLabel="Won!"
                              variant="gold"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* SUB-TAB C: SITE CONTENT & "ASK FOR A CHANGE" (BEFORE / AFTER DIFF) */}
                  {siteSubTab === "content" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      <div className="bg-white rounded-2xl p-5 border border-zinc-200/80 space-y-4">
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[#b45309]">
                            AI Site Editor · Before / After Approval
                          </span>
                          <h3 className="text-base font-bold mt-0.5">Ask for a Change</h3>
                          <p className="text-xs text-zinc-500 mt-1">
                            Type or speak what you want updated on your website. You&apos;ll see a
                            before/after preview before anything goes live.
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={askChangeInput}
                            onChange={(e) => setAskChangeInput(e.target.value)}
                            placeholder="e.g. Mention my drop-in wicket work in Dallas in my bio"
                            className="flex-1 min-h-[46px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs outline-none focus:border-[#121212]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              startVoiceDictation((t) => setAskChangeInput(t))
                            }
                            aria-label="Speak change request"
                            className="size-[46px] rounded-xl bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <MicrophoneBold size={18} />
                          </button>
                        </div>

                        <LoadingButton
                          onClick={handleAskForChange}
                          idleLabel="Generate Before / After Preview"
                          loadingLabel="Drafting Change..."
                          successLabel="Preview Ready"
                          icon={<MagicStick3Bold size={16} />}
                          variant="primary"
                          disabled={!askChangeInput.trim()}
                          className="w-full"
                        />

                        {changeProposal && (
                          <div className="p-4 rounded-2xl bg-[#fffbeb] border border-[#f8dc6c] space-y-3">
                            <p className="text-xs font-bold text-[#121212]">
                              Proposed Change ({changeProposal.field}) — {changeProposal.reason}
                            </p>
                            <div className="space-y-2 text-xs">
                              <div className="p-3 rounded-xl bg-red-50 text-red-900 line-through">
                                {changeProposal.before}
                              </div>
                              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-950 font-medium">
                                {changeProposal.after}
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <LoadingButton
                                onClick={handleApproveSiteChange}
                                idleLabel="Approve & Apply"
                                successLabel="Updated!"
                                variant="gold"
                              />
                              <button
                                type="button"
                                onClick={() => setChangeProposal(null)}
                                className="min-h-[46px] rounded-xl bg-white border border-zinc-300 text-xs font-semibold cursor-pointer"
                              >
                                Discard
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="bg-white rounded-2xl p-5 border border-zinc-200/80 space-y-3">
                        <h3 className="text-base font-bold">Live Site Fields</h3>
                        <div className="space-y-2 text-xs">
                          <div>
                            <p className="font-mono text-[10px] text-zinc-400 uppercase">
                              Hero Tagline
                            </p>
                            <p className="font-semibold text-[#121212] mt-0.5">
                              {data.siteContent.heroTagline}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-zinc-100">
                            <p className="font-mono text-[10px] text-zinc-400 uppercase">Bio</p>
                            <p className="text-zinc-700 leading-relaxed mt-0.5">
                              {data.siteContent.bio}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-zinc-100">
                            <p className="font-mono text-[10px] text-zinc-400 uppercase">
                              Contact &amp; Location
                            </p>
                            <p className="text-zinc-700 mt-0.5">
                              {data.siteContent.contactEmail} · {data.siteContent.contactLocation}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* =====================================================================
          FLOATING MOBILE BOTTOM NAVIGATION (< 1024px)
         ===================================================================== */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-[410px] z-40 bg-[#121212]/95 backdrop-blur-xl text-white rounded-full p-1.5 shadow-[0_20px_44px_-8px_rgba(0,0,0,0.5)] border border-white/10 grid grid-cols-5 gap-0.5"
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
              className={`relative flex flex-col items-center justify-center py-2 rounded-full transition-colors cursor-pointer ${
                active ? "text-[#121212]" : "text-zinc-400 hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-floating-nav-pill"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  className="absolute inset-0 rounded-full bg-[#f8dc6c]"
                />
              )}
              <span className="relative z-10">{item.icon}</span>
              <span className="relative z-10 text-[9px] font-bold mt-0.5 tracking-tight">
                {item.label}
              </span>
              {item.badge ? (
                <span
                  className={`absolute top-1 right-2 z-20 min-w-4 h-4 px-1 rounded-full text-[9px] font-mono font-bold flex items-center justify-center ${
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

      {/* =====================================================================
          SPRING SHEET 1: "POST A JOB" (Photos -> Voice -> AI Write-Up -> Permission -> Hold to Publish)
         ===================================================================== */}
      <SpringSheet
        open={postJobOpen}
        onClose={() => setPostJobOpen(false)}
        title="Post a Job to Website"
        subtitle="Photos → Voice Note → AI Write-Up → Venue Permission → Publish"
      >
        <div className="space-y-4">
          {/* Step 1: Photo */}
          <div>
            <label className="block text-xs font-bold text-[#121212] mb-1.5">
              1. Phone Photo
            </label>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
              {JOB_PHOTO_PRESETS.map((p) => (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => setJobForm({ ...jobForm, photo: p.url })}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${
                    jobForm.photo === p.url
                      ? "bg-[#121212] text-[#f8dc6c]"
                      : "bg-zinc-100 text-zinc-700"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === "string") {
                    setJobForm((prev) => ({ ...prev, photo: reader.result as string }));
                  }
                };
                reader.readAsDataURL(file);
              }}
              className="w-full text-xs text-zinc-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-zinc-100 file:font-semibold"
            />
          </div>

          {/* Step 2: Venue & Voice Note */}
          <div>
            <label className="block text-xs font-bold text-[#121212] mb-1">
              2. Venue Name &amp; Field Notes
            </label>
            <input
              type="text"
              value={jobForm.venue}
              onChange={(e) => setJobForm({ ...jobForm, venue: e.target.value })}
              placeholder="e.g. St Peter's College 1st XI Square"
              className="w-full min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs mb-2 outline-none focus:border-[#121212]"
            />
            <div className="relative">
              <textarea
                rows={3}
                value={jobForm.voiceNotes}
                onChange={(e) => setJobForm({ ...jobForm, voiceNotes: e.target.value })}
                placeholder="Tap Speak or type quick notes (e.g. scarified 4mm thatch, rolled 1200kg, moisture 24%, true carry)..."
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 pr-12 text-xs outline-none focus:border-[#121212] resize-none"
              />
              <button
                type="button"
                onClick={() =>
                  startVoiceDictation((t) =>
                    setJobForm((prev) => ({
                      ...prev,
                      voiceNotes: prev.voiceNotes ? `${prev.voiceNotes} ${t}` : t,
                    }))
                  )
                }
                aria-label="Speak field notes"
                className="absolute right-2.5 top-2.5 size-9 rounded-xl bg-[#121212] text-[#f8dc6c] flex items-center justify-center cursor-pointer"
              >
                <MicrophoneBold size={16} />
              </button>
            </div>
          </div>

          {/* Step 3: AI Write-Up */}
          <LoadingButton
            onClick={handleGenerateJobWriteup}
            idleLabel="Generate AI Case Study Write-Up"
            loadingLabel="Writing..."
            successLabel="Write-Up Ready"
            icon={<MagicStick3Bold size={16} />}
            variant="outline"
            disabled={!jobForm.venue.trim() && !jobForm.voiceNotes.trim()}
            className="w-full"
          />

          {(jobForm.title || jobForm.summary) && (
            <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 space-y-2">
              <input
                type="text"
                value={jobForm.title}
                onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                placeholder="Case study title"
                className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-xs font-bold outline-none"
              />
              <textarea
                rows={3}
                value={jobForm.summary}
                onChange={(e) => setJobForm({ ...jobForm, summary: e.target.value })}
                className="w-full bg-white border border-zinc-200 rounded-lg p-2.5 text-xs outline-none resize-none"
              />
            </div>
          )}

          {/* Step 4: Venue Permission Step (Explicitly required per brief) */}
          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 cursor-pointer">
            <input
              type="checkbox"
              checked={jobForm.venuePermissionConfirmed}
              onChange={(e) =>
                setJobForm({ ...jobForm, venuePermissionConfirmed: e.target.checked })
              }
              className="mt-0.5 size-5 accent-[#121212]"
            />
            <span className="text-xs text-amber-950 leading-snug">
              <strong>Venue Photo Permission Confirmed:</strong> I have permission from the club or
              venue to publish these photos publicly on TK Turf Services.
            </span>
          </label>

          <HoldToConfirm
            onConfirm={handlePublishJob}
            label="Hold to Publish Live to Website"
            holdingLabel="Publishing..."
            confirmedLabel="Published Live!"
            disabled={!jobForm.venuePermissionConfirmed || !jobForm.venue.trim()}
            variant="gold"
            className="w-full"
          />
        </div>
      </SpringSheet>

      {/* =====================================================================
          SPRING SHEET 2: OFFLINE-CAPABLE PITCH REPORT CAPTURE
         ===================================================================== */}
      <SpringSheet
        open={pitchReportOpen}
        onClose={() => setPitchReportOpen(false)}
        title="Capture Pitch Report"
        subtitle={
          isOnline
            ? "Saves directly to console · Printable PDF"
            : "Offline mode — will queue locally & auto-sync"
        }
      >
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={reportForm.venue}
              onChange={(e) => setReportForm({ ...reportForm, venue: e.target.value })}
              placeholder="Venue / Square (e.g. Oval 1 Pitch 3) *"
              className="w-full min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs outline-none focus:border-[#121212]"
            />
            <input
              type="date"
              value={reportForm.date}
              onChange={(e) => setReportForm({ ...reportForm, date: e.target.value })}
              className="w-full min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs outline-none focus:border-[#121212]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={reportForm.moisturePct}
              onChange={(e) => setReportForm({ ...reportForm, moisturePct: e.target.value })}
              placeholder="Moisture % (e.g. 24%)"
              className="min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs outline-none"
            />
            <input
              type="text"
              value={reportForm.cleggCiv}
              onChange={(e) => setReportForm({ ...reportForm, cleggCiv: e.target.value })}
              placeholder="Clegg CIV (e.g. 285 CIV)"
              className="min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs outline-none"
            />
            <input
              type="text"
              value={reportForm.cutHeightMm}
              onChange={(e) => setReportForm({ ...reportForm, cutHeightMm: e.target.value })}
              placeholder="Cut Height (e.g. 4.0 mm)"
              className="min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs outline-none"
            />
            <input
              type="text"
              value={reportForm.rollingWeight}
              onChange={(e) => setReportForm({ ...reportForm, rollingWeight: e.target.value })}
              placeholder="Roller Weight (e.g. 1200 kg)"
              className="min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs outline-none"
            />
          </div>

          <textarea
            rows={3}
            value={reportForm.notes}
            onChange={(e) => setReportForm({ ...reportForm, notes: e.target.value })}
            placeholder="Agronomic notes, cracking, seam grip, next 48h rolling plan..."
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs outline-none resize-none"
          />

          <LoadingButton
            onClick={handleSavePitchReport}
            idleLabel={isOnline ? "Save Pitch Report" : "Queue Offline (Auto-Syncs)"}
            loadingLabel="Saving..."
            successLabel="Report Saved!"
            variant="primary"
            disabled={!reportForm.venue.trim()}
            className="w-full"
          />
        </div>
      </SpringSheet>

      {/* =====================================================================
          SPRING SHEET 3: ADD / EDIT MACHINERY
         ===================================================================== */}
      <SpringSheet
        open={machineModalOpen}
        onClose={() => setMachineModalOpen(false)}
        title={editingSlug ? "Edit Machinery Model" : "Add Machinery to Fleet"}
        subtitle="Syncs live to /machinery showroom & AI assistant"
      >
        <div className="space-y-3.5">
          <input
            type="text"
            value={machineForm.name}
            onChange={(e) => setMachineForm({ ...machineForm, name: e.target.value })}
            placeholder="Machine Name *"
            className="w-full min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs outline-none focus:border-[#121212]"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={machineForm.modelCode}
              onChange={(e) => setMachineForm({ ...machineForm, modelCode: e.target.value })}
              placeholder="Model Code *"
              className="min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs outline-none"
            />
            <input
              type="text"
              value={machineForm.badge}
              onChange={(e) => setMachineForm({ ...machineForm, badge: e.target.value })}
              placeholder="Badge"
              className="min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs outline-none"
            />
          </div>
          <select
            value={machineForm.category}
            onChange={(e) =>
              setMachineForm({
                ...machineForm,
                category: e.target.value as MachineryItem["category"],
              })
            }
            className="w-full min-h-[44px] bg-zinc-50 border border-zinc-200 rounded-xl px-3.5 text-xs outline-none"
          >
            {MACHINERY_CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {IMAGE_PRESETS.map((p) => (
              <button
                key={p.url}
                type="button"
                onClick={() => setMachineForm({ ...machineForm, image: p.url })}
                className={`px-3 py-1 rounded-full text-[10px] font-semibold shrink-0 cursor-pointer ${
                  machineForm.image === p.url
                    ? "bg-[#121212] text-[#f8dc6c]"
                    : "bg-zinc-100 text-zinc-600"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            value={machineForm.shortDescription}
            onChange={(e) => setMachineForm({ ...machineForm, shortDescription: e.target.value })}
            placeholder="Short description *"
            className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs outline-none resize-none"
          />
          <LoadingButton
            onClick={handleSaveMachine}
            idleLabel={editingSlug ? "Save Changes" : "Add to Fleet"}
            loadingLabel="Saving..."
            successLabel="Saved!"
            variant="primary"
            disabled={!machineForm.name.trim() || !machineForm.modelCode.trim()}
            className="w-full"
          />
        </div>
      </SpringSheet>
    </div>
  );
}
