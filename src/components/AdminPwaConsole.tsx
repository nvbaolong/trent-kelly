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
  ClockCircleLinear,
  PlainBold,
  RestartBold,
  BellBingBold,
  MagniferLinear,
  AddCircleBold,
  Pen2Linear,
  AltArrowLeftLinear,
  CameraAddBold,
  MicrophoneBold,
  MagicStick3Bold,
  DocumentTextBold,
  ArrowRightLinear,
  CloseCircleLinear,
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
    detail: "Available for calls",
    tone: "available" as const,
  },
  {
    id: "onsite",
    label: "On-Site Curating",
    detail: "Replies this evening",
    tone: "onsite" as const,
  },
  {
    id: "regional",
    label: "Regional / Interstate",
    detail: "Patchy signal · AI active",
    tone: "regional" as const,
  },
  {
    id: "matchprep",
    label: "Match Prep Week",
    detail: "Limited calls",
    tone: "busy" as const,
  },
];

const AI_QUICK_COMMANDS = [
  "Give me my 30-second daily briefing",
  "Who is waiting for my reply right now?",
  "Summarize upcoming calls & open quotes",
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

  // Personal AI Assistant conversation state
  const [aiCommandInput, setAiCommandInput] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [aiMessages, setAiMessages] = useState<
    Array<{ id: string; role: "trent" | "ai"; text: string }>
  >([
    {
      id: "ai_init",
      role: "ai",
      text: "Morning Trent — I'm watching your site, inbox, and bookings. Ask me for a 30-second briefing, or tap any pastel card to act in 2 taps.",
    },
  ]);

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

  // Phase 2: "Post a Job" & Offline Pitch Report Capture Sheets
  const [postJobOpen, setPostJobOpen] = useState(false);
  const [jobForm, setJobForm] = useState({
    venue: "",
    voiceNotes: "",
    title: "",
    summary: "",
    photo: "/images/pitch-tournament.png",
    venuePermissionConfirmed: false,
  });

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

  // Bot Controls & "Ask for a Change"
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
      // Ignore offline errors
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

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

  useEffect(() => {
    if (typeof window === "undefined" || !("BroadcastChannel" in window)) return;
    const bc = new BroadcastChannel("tk_live_chat_sync");
    bc.onmessage = (event) => {
      if (event.data?.type === "session_updated") fetchOverview(true);
    };
    return () => bc.close();
  }, [fetchOverview]);

  // Voice Dictation helper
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

  // Personal AI Assistant command runner
  const runPersonalAiCommand = async (overrideText?: string) => {
    const cmd = (overrideText ?? aiCommandInput).trim();
    if (!cmd || isAiThinking) return;
    setAiMessages((prev) => [...prev, { id: `u_${Date.now()}`, role: "trent", text: cmd }]);
    if (!overrideText) setAiCommandInput("");
    setIsAiThinking(true);
    try {
      const res = await fetch("/api/admin/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "assistant_command", command: cmd }),
      });
      const json = await res.json();
      setAiMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "ai",
          text:
            json?.reply ||
            "I've synced your latest inbox and bookings — tap any card to review or approve.",
        },
      ]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: "ai",
          text: "Signal is patchy right now — your offline pitch reports and drafts are safely stored locally.",
        },
      ]);
    } finally {
      setIsAiThinking(false);
    }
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
    setActiveTab("inbox");
    setInboxChannel(channel);
    setOpenThreadId(id);
    setDraftReply("");
    generateAiDraft(channel, senderName, latestText);
  };

  // =========================================================================
  // MUTATIONS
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
      body: JSON.stringify({ mode: "job_writeup", venue: jobForm.venue, notes: jobForm.voiceNotes }),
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
  const latestReport = allPitchReports[0];
  const nextUnreadEmail = data?.emails.find((e) => e.status === "unread") || data?.emails[0];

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
      label: "Fleet",
      icon: <SettingsMinimalisticBold size={20} />,
      badge: data?.counters.newQuotes || 0,
    },
  ];

  // =========================================================================
  // RENDER — BRIGHT PASTEL BENTO PERSONAL AI ASSISTANT (MOBILE + DESKTOP)
  // =========================================================================
  return (
    <div className="min-h-dvh bg-[#F7F8FA] text-[#121212] flex flex-col lg:flex-row">
      {/* =====================================================================
          DESKTOP LIGHT BENTO SIDEBAR (>= 1024px)
         ===================================================================== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-zinc-200/70 sticky top-0 h-screen p-5 justify-between shrink-0">
        <div className="space-y-6">
          {/* Greeting Pill matching reference */}
          <div className="flex items-center gap-2.5 bg-[#F3F4F6] rounded-full p-1.5 pr-4">
            <img
              src={imgScreenshotTrent}
              alt="Trent Kelly"
              className="size-10 rounded-full object-cover object-top"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#121212] truncate">Hello, Trent!</p>
              <p className="text-[10px] text-zinc-500 truncate">TK Personal AI</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
                    active ? "text-white" : "text-zinc-600 hover:bg-[#F3F4F6] hover:text-[#121212]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-bento-nav"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-2xl bg-[#121212]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span
                      className={`relative z-10 text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        active ? "bg-[#FCE588] text-[#121212]" : "bg-[#D7EBC8] text-[#1E3A1E]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5">
          <div className="p-3 rounded-2xl bg-[#D7EBC8]/70 space-y-2">
            <p className="text-[10px] font-mono font-bold uppercase text-[#1E3A1E]">
              Live Site Status
            </p>
            <p className="text-xs font-bold text-[#121212]">{data?.trentStatus.label}</p>
            <LiveActivityPill
              isOnline={isOnline}
              isSyncing={isRefreshing}
              pendingCount={offlineReports.length}
            />
          </div>

          <Link
            href="/"
            className="w-full py-2.5 px-4 rounded-2xl bg-[#F3F4F6] hover:bg-zinc-200 text-xs font-semibold text-[#121212] flex items-center justify-between transition-colors"
          >
            <span>Public Website</span>
            <ArrowRightLinear size={14} />
          </Link>
        </div>
      </aside>

      {/* =====================================================================
          CENTER VISUAL BENTO WORKSPACE
         ===================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Bright Header (matching reference's "Hello, Jacob!" + bell icon) */}
        <header className="sticky top-0 z-30 bg-[#F7F8FA]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8 pt-4 pb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 bg-white rounded-full p-1 pr-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] lg:hidden">
            <img
              src={imgScreenshotTrent}
              alt="Trent Kelly"
              className="size-9 rounded-full object-cover object-top"
            />
            <span className="text-xs font-bold text-[#121212]">Hello, Trent!</span>
          </div>

          <div className="hidden lg:block">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#121212]">
              {activeTab === "home" && "Turf Command & AI"}
              {activeTab === "inbox" && "AI-Drafted Inbox"}
              {activeTab === "field" && "Field Capture"}
              {activeTab === "schedule" && "Schedule & Availability"}
              {activeTab === "site" && "Fleet, Quotes & Site"}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="lg:hidden">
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
                className="px-3 py-2 rounded-full bg-[#FCE588] text-[#121212] text-[11px] font-bold cursor-pointer"
              >
                Install App
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab("inbox")}
              aria-label="Notifications"
              className="relative size-10 rounded-full bg-white shadow-[0_2px_12px_rgba(0,0,0,0.05)] flex items-center justify-center text-[#121212] cursor-pointer"
            >
              <BellBingBold size={18} />
              {(data?.counters.needsReply || 0) > 0 && (
                <span className="absolute top-2 right-2.5 size-2 rounded-full bg-red-500" />
              )}
            </button>
          </div>
        </header>

        {/* Main Content Grid */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-10 pt-2 max-w-[1100px] w-full mx-auto">
          {isLoading || !data ? (
            <div className="py-24 text-center text-xs text-zinc-500">
              Waking up Trent&apos;s Personal AI...
            </div>
          ) : (
            <>
              {/* =============================================================
                  TAB 1: HOME (PASTEL BENTO VISUALS + AI-FIRST COMMAND)
                 ============================================================= */}
              {activeTab === "home" && bucket && (
                <div className="space-y-4">
                  {/* Display Title on Mobile (matching "Tracking your heart" / "Heart Health") */}
                  <div className="lg:hidden px-1">
                    <h1 className="text-[28px] font-extrabold tracking-tight leading-[1.1] text-[#121212]">
                      Your Turf AI <br />Assistant
                    </h1>
                  </div>

                  {/* MOBILE AI-FIRST BRIEFING CARD (Hidden on XL desktop where right rail is persistent) */}
                  <div className="xl:hidden bg-white rounded-[28px] p-4 shadow-[0_8px_30px_rgba(0,0,0,0.04)] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D7EBC8] text-[#1E3A1E] text-[11px] font-bold">
                        <MagicStick3Bold size={13} />
                        <span>Personal AI · Live</span>
                      </span>
                      <span className="text-[11px] text-zinc-400 font-medium">
                        Under 30m / week
                      </span>
                    </div>

                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {aiMessages.slice(-2).map((m) => (
                        <div
                          key={m.id}
                          className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                            m.role === "trent"
                              ? "bg-[#121212] text-white ml-8"
                              : "bg-[#F3F4F6] text-[#121212]"
                          }`}
                        >
                          {m.text}
                        </div>
                      ))}
                      {isAiThinking && (
                        <div className="rounded-2xl px-3.5 py-2 bg-[#F3F4F6] text-xs text-zinc-500">
                          Thinking...
                        </div>
                      )}
                    </div>

                    {/* Quick AI Chips */}
                    <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
                      {AI_QUICK_COMMANDS.map((cmd) => (
                        <button
                          key={cmd}
                          type="button"
                          onClick={() => runPersonalAiCommand(cmd)}
                          className="px-3 py-1.5 rounded-full bg-[#F3F4F6] hover:bg-[#FCE588] text-[11px] font-semibold text-[#121212] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                        >
                          {cmd}
                        </button>
                      ))}
                    </div>

                    {/* AI Prompt Input + Voice Mic */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        runPersonalAiCommand();
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={aiCommandInput}
                        onChange={(e) => setAiCommandInput(e.target.value)}
                        placeholder="Ask AI or give a command..."
                        className="flex-1 min-h-[44px] bg-[#F3F4F6] focus:bg-white border border-transparent focus:border-[#121212] rounded-full px-4 text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => startVoiceDictation((t) => runPersonalAiCommand(t))}
                        aria-label="Speak to AI"
                        className={`size-11 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                          isListeningVoice
                            ? "bg-red-500 text-white"
                            : "bg-[#FCE588] text-[#121212]"
                        }`}
                      >
                        <MicrophoneBold size={18} />
                      </button>
                      <button
                        type="submit"
                        disabled={!aiCommandInput.trim() || isAiThinking}
                        aria-label="Send to AI"
                        className="size-11 rounded-full bg-[#121212] disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <PlainBold size={17} />
                      </button>
                    </form>
                  </div>

                  {/* BENTO HERO ROW (Sage Green Status Card + Sky Blue Traffic Diagnostics Card) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* SAGE GREEN BENTO CARD (matching reference's green "Health" card!) */}
                    <div className="bg-[#D7EBC8] rounded-[28px] p-5 flex flex-col justify-between gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1.5">
                          <div className="size-10 rounded-full bg-white flex items-center justify-center text-[#121212]">
                            <GlobalBold size={19} />
                          </div>
                          <h2 className="text-lg font-extrabold text-[#121212] pt-1">
                            {data.trentStatus.label}
                          </h2>
                          <p className="text-xs text-[#1E3A1E]/80">{data.trentStatus.detail}</p>
                        </div>

                        <span className="px-3 py-1 rounded-full border border-[#121212]/25 text-[11px] font-bold text-[#121212] bg-white/40 shrink-0">
                          Live Banner
                        </span>
                      </div>

                      {/* 1-Tap Status Pills */}
                      <div className="grid grid-cols-2 gap-1.5">
                        {TRENT_STATUS_PRESETS.map((preset) => {
                          const active = data.trentStatus.id === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => handleSetTrentStatus(preset)}
                              className={`min-h-[38px] px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer truncate ${
                                active
                                  ? "bg-[#121212] text-white"
                                  : "bg-white/70 hover:bg-white text-[#121212]"
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* SKY BLUE BENTO DIAGNOSTICS CARD (matching reference's blue "Heartbeat 82 bpm" card!) */}
                    <div className="bg-[#C6E7F5] rounded-[28px] p-5 flex flex-col justify-between gap-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="size-10 rounded-full bg-white flex items-center justify-center text-[#121212]">
                            <ChartSquareBold size={19} />
                          </div>
                          <span className="text-sm font-bold text-[#121212]">Site Traffic</span>
                        </div>
                        <div className="inline-flex p-0.5 rounded-full bg-white/70">
                          {(["today", "week"] as const).map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => setAnalyticsRange(r)}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                                analyticsRange === r ? "bg-[#121212] text-white" : "text-zinc-700"
                              }`}
                            >
                              {r === "today" ? "24h" : "7d"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-baseline justify-between gap-4">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-5xl font-extrabold tracking-tight text-[#121212]">
                            {bucket.uniqueVisitors}
                          </span>
                          <span className="text-xs font-semibold text-[#0F3547]/70">
                            visitors · {bucket.pageViews} views
                          </span>
                        </div>
                      </div>

                      {/* Crisp Mini Visual Bar Chart */}
                      <div className="grid grid-cols-5 items-end gap-2 h-12 pt-1">
                        {(bucket.topLocations.length > 0
                          ? bucket.topLocations.slice(0, 5)
                          : [{ label: "SA", count: 1 }]
                        ).map((loc) => (
                          <div key={loc.label} className="flex flex-col items-center gap-1 h-full justify-end">
                            <div
                              className="w-full rounded-full bg-[#121212]/80 transition-all"
                              style={{ height: `${Math.max(24, (loc.count / maxLocCount) * 100)}%` }}
                            />
                            <span className="text-[9px] font-mono text-[#0F3547] truncate w-full text-center">
                              {loc.label.split("·")[1]?.trim().slice(0, 6) || loc.label.slice(0, 6)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 2 NEUTRAL CLOUD METRIC TILES (matching reference's "123 / 80" & "67 / min" cards!) */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab("inbox")}
                      className="bg-white rounded-[24px] p-4 text-left shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:scale-[1.01] transition-transform cursor-pointer"
                    >
                      <div className="size-9 rounded-full bg-[#F3F4F6] flex items-center justify-center text-[#121212] mb-3">
                        <InboxUnreadBold size={17} />
                      </div>
                      <p className="text-[11px] font-medium text-zinc-500">Needs Tap</p>
                      <p className="text-2xl font-extrabold text-[#121212] mt-0.5">
                        {data.counters.needsReply}{" "}
                        <span className="text-xs font-medium text-zinc-400">/ msgs</span>
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("schedule")}
                      className="bg-white rounded-[24px] p-4 text-left shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:scale-[1.01] transition-transform cursor-pointer"
                    >
                      <div className="size-9 rounded-full bg-[#F3F4F6] flex items-center justify-center text-[#121212] mb-3">
                        <CalendarMarkBold size={17} />
                      </div>
                      <p className="text-[11px] font-medium text-zinc-500">Calls Booked</p>
                      <p className="text-2xl font-extrabold text-[#121212] mt-0.5">
                        {data.counters.activeBookings}{" "}
                        <span className="text-xs font-medium text-zinc-400">/ calls</span>
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("field")}
                      className="bg-white rounded-[24px] p-4 text-left shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:scale-[1.01] transition-transform cursor-pointer"
                    >
                      <div className="size-9 rounded-full bg-[#F3F4F6] flex items-center justify-center text-[#121212] mb-3">
                        <DocumentTextBold size={17} />
                      </div>
                      <p className="text-[11px] font-medium text-zinc-500">Latest Clegg</p>
                      <p className="text-2xl font-extrabold text-[#121212] mt-0.5">
                        {latestReport?.cleggCiv.replace(/\D/g, "") || "285"}{" "}
                        <span className="text-xs font-medium text-zinc-400">/ CIV</span>
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("site")}
                      className="bg-white rounded-[24px] p-4 text-left shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:scale-[1.01] transition-transform cursor-pointer"
                    >
                      <div className="size-9 rounded-full bg-[#F3F4F6] flex items-center justify-center text-[#121212] mb-3">
                        <SettingsMinimalisticBold size={17} />
                      </div>
                      <p className="text-[11px] font-medium text-zinc-500">Machinery</p>
                      <p className="text-2xl font-extrabold text-[#121212] mt-0.5">
                        {data.machinery.length}{" "}
                        <span className="text-xs font-medium text-zinc-400">/ models</span>
                      </p>
                    </button>
                  </div>

                  {/* BUTTER YELLOW PRIORITY CONTACT CARD (matching reference's "Robert Fox" yellow pill card!) */}
                  {nextUnreadEmail && (
                    <div className="bg-[#FCE588] rounded-[28px] p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="size-12 rounded-full bg-white text-[#121212] font-extrabold text-sm flex items-center justify-center shrink-0">
                          {nextUnreadEmail.fromName.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-[#121212] truncate">
                            {nextUnreadEmail.fromName}
                          </p>
                          <p className="text-xs text-[#121212]/70 truncate">
                            {nextUnreadEmail.organization} · {nextUnreadEmail.subject}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            openThreadWithDraft(
                              "email",
                              nextUnreadEmail.id,
                              nextUnreadEmail.fromName,
                              nextUnreadEmail.messages[0]?.body || nextUnreadEmail.subject
                            )
                          }
                          aria-label="Open AI draft reply"
                          className="size-11 rounded-full bg-white hover:scale-105 transition-transform flex items-center justify-center text-[#121212] cursor-pointer shadow-xs"
                        >
                          <ChatRoundDotsBold size={19} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPostJobOpen(true)}
                          aria-label="Post a Job"
                          className="size-11 rounded-full bg-white hover:scale-105 transition-transform flex items-center justify-center text-[#121212] cursor-pointer shadow-xs"
                        >
                          <CameraAddBold size={19} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* YELLOW PILL ACTION BAR (matching reference's "Connect >>>" pill!) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPostJobOpen(true)}
                      className="bg-[#FCE588] hover:bg-[#f8dc6c] rounded-full p-2 flex items-center justify-between gap-3 transition-transform active:scale-[0.98] cursor-pointer"
                    >
                      <span className="size-10 rounded-full bg-white flex items-center justify-center text-[#121212]">
                        <CameraAddBold size={18} />
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-[#121212] tracking-tight">
                        Post a Job &nbsp;&rsaquo;&rsaquo;&rsaquo;
                      </span>
                      <span className="size-10 rounded-full bg-white flex items-center justify-center text-[#121212]">
                        <ArrowRightLinear size={17} />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPitchReportOpen(true)}
                      className="bg-[#D7EBC8] hover:bg-[#c8e4b4] rounded-full p-2 flex items-center justify-between gap-3 transition-transform active:scale-[0.98] cursor-pointer"
                    >
                      <span className="size-10 rounded-full bg-white flex items-center justify-center text-[#121212]">
                        <DocumentTextBold size={18} />
                      </span>
                      <span className="text-xs sm:text-sm font-extrabold text-[#121212] tracking-tight">
                        Pitch Report &nbsp;&rsaquo;&rsaquo;&rsaquo;
                      </span>
                      <span className="size-10 rounded-full bg-white flex items-center justify-center text-[#121212]">
                        <ArrowRightLinear size={17} />
                      </span>
                    </button>
                  </div>

                  {/* Top Pages & Geo Breakdown Card */}
                  <div className="bg-white rounded-[28px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#121212]">Most Visited Pages</h3>
                      <span className="text-[11px] font-mono text-zinc-400">
                        {analyticsRange === "today" ? "Last 24h" : "Last 7 days"}
                      </span>
                    </div>
                    {bucket.topPages.slice(0, 4).map((pg) => (
                      <div key={pg.label} className="space-y-1">
                        <div className="flex justify-between text-xs gap-2">
                          <span className="font-mono text-zinc-700 truncate">{pg.label}</span>
                          <span className="font-mono font-bold text-[#121212]">{pg.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F3F4F6] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#C6E7F5]"
                            style={{ width: `${(pg.count / maxPageCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 2: INBOX (AI REPLY DRAFT CARD + LINKEDIN COPY & OPEN + BOT CONTROLS)
                 ============================================================= */}
              {activeTab === "inbox" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {[
                      { id: "chat" as const, label: `Chat (${data.conversations.length})` },
                      { id: "email" as const, label: `Email (${data.emails.length})` },
                      { id: "linkedin" as const, label: `LinkedIn (${data.linkedin.length})` },
                      { id: "bot" as const, label: "AI Bot Rules" },
                    ].map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setInboxChannel(ch.id);
                          setOpenThreadId(null);
                          setDraftReply("");
                        }}
                        className={`min-h-[42px] px-4 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                          inboxChannel === ch.id
                            ? "bg-[#121212] text-white"
                            : "bg-white text-zinc-700 shadow-2xs"
                        }`}
                      >
                        {ch.label}
                      </button>
                    ))}
                  </div>

                  {inboxChannel === "bot" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-[#D7EBC8] rounded-[28px] p-5 space-y-3">
                        <h3 className="text-sm font-extrabold text-[#121212]">Approved Answers</h3>
                        <ul className="space-y-2">
                          {data.botControls.approvedAnswers.map((ans, idx) => (
                            <li
                              key={idx}
                              className="p-3 rounded-2xl bg-white/85 text-xs text-[#121212] flex items-start justify-between gap-2"
                            >
                              <span>{ans}</span>
                              <button
                                type="button"
                                onClick={async () => {
                                  const next = data.botControls.approvedAnswers.filter(
                                    (_, i) => i !== idx
                                  );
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
                                className="text-zinc-400 hover:text-red-600 cursor-pointer shrink-0"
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
                            placeholder="Add approved answer..."
                            className="flex-1 bg-white rounded-full px-4 py-2.5 text-xs outline-none"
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
                            className="!rounded-full"
                          />
                        </div>
                      </div>

                      <div className="bg-white rounded-[28px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3">
                        <h3 className="text-sm font-extrabold text-[#121212]">Blocked Topics</h3>
                        <ul className="space-y-2">
                          {data.botControls.blockedTopics.map((topic, idx) => (
                            <li
                              key={idx}
                              className="p-3 rounded-2xl bg-red-50 text-xs text-red-900 font-medium"
                            >
                              {topic}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      {/* Thread List */}
                      <div
                        className={`md:col-span-5 space-y-2.5 ${
                          openThreadId ? "hidden md:block" : "block"
                        }`}
                      >
                        {inboxChannel === "chat" &&
                          (data.conversations.length === 0 ? (
                            <div className="bg-white rounded-[24px] p-6 text-center text-xs text-zinc-500">
                              No website chats yet. Messages from <strong>Quick Chat</strong> sync
                              here automatically.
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
                                  className={`w-full text-left p-4 rounded-[24px] transition-all cursor-pointer ${
                                    openThreadId === c.id
                                      ? "bg-[#FCE588]"
                                      : "bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]"
                                  }`}
                                >
                                  <div className="flex justify-between gap-2">
                                    <span className="text-xs font-bold truncate">{name}</span>
                                    <span className="text-[10px] font-mono text-zinc-500">
                                      {timeAgo(c.updatedAt)}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-zinc-600 line-clamp-2 mt-1">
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
                              className={`w-full text-left p-4 rounded-[24px] transition-all cursor-pointer ${
                                openThreadId === em.id
                                  ? "bg-[#FCE588]"
                                  : "bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]"
                              }`}
                            >
                              <div className="flex justify-between gap-2">
                                <span className="text-xs font-bold truncate">{em.fromName}</span>
                                <span className="text-[10px] font-mono text-zinc-500">
                                  {timeAgo(em.updatedAt)}
                                </span>
                              </div>
                              <p className="text-[11px] font-semibold text-zinc-700 truncate mt-0.5">
                                {em.subject}
                              </p>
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
                              className={`w-full text-left p-4 rounded-[24px] transition-all cursor-pointer ${
                                openThreadId === li.id
                                  ? "bg-[#C6E7F5]"
                                  : "bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]"
                              }`}
                            >
                              <div className="flex justify-between gap-2">
                                <span className="text-xs font-bold truncate">{li.senderName}</span>
                                <span className="text-[10px] font-mono text-zinc-500">
                                  {timeAgo(li.updatedAt)}
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-600 truncate mt-0.5">
                                {li.senderTitle} · {li.company}
                              </p>
                            </button>
                          ))}
                      </div>

                      {/* Thread Detail + AI Reply Draft Card */}
                      <div
                        className={`md:col-span-7 bg-white rounded-[28px] shadow-[0_6px_28px_rgba(0,0,0,0.04)] flex flex-col overflow-hidden min-h-[480px] ${
                          openThreadId ? "flex" : "hidden md:flex"
                        }`}
                      >
                        {!activeChat && !activeEmail && !activeLinkedIn ? (
                          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-xs text-zinc-400">
                            <InboxUnreadBold size={28} className="mb-2 text-zinc-300" />
                            <p>Tap any thread — AI will draft the reply for your 1-tap approval.</p>
                          </div>
                        ) : (
                          <>
                            <div className="px-4 py-3.5 border-b border-zinc-100 flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => setOpenThreadId(null)}
                                className="md:hidden size-9 rounded-full bg-[#F3F4F6] flex items-center justify-center cursor-pointer"
                              >
                                <AltArrowLeftLinear size={18} />
                              </button>
                              <div className="min-w-0">
                                <p className="text-sm font-extrabold truncate">
                                  {activeChat &&
                                    (activeChat.visitorName || `Visitor · ${activeChat.id.slice(-5)}`)}
                                  {activeEmail && activeEmail.fromName}
                                  {activeLinkedIn && activeLinkedIn.senderName}
                                </p>
                                <p className="text-[11px] text-zinc-500 truncate">
                                  {activeChat && "Live Website Chat"}
                                  {activeEmail && activeEmail.subject}
                                  {activeLinkedIn && activeLinkedIn.company}
                                </p>
                              </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#F7F8FA] max-h-[300px]">
                              {activeChat?.messages.map((m) => (
                                <div
                                  key={m.id}
                                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                                    m.role === "user"
                                      ? "bg-white mr-8"
                                      : m.role === "trent"
                                      ? "bg-[#121212] text-white ml-8"
                                      : "bg-[#D7EBC8] text-[#121212] ml-8"
                                  }`}
                                >
                                  <p className="whitespace-pre-wrap">{m.content}</p>
                                </div>
                              ))}
                              {activeEmail?.messages.map((m) => (
                                <div
                                  key={m.id}
                                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                                    m.sender === "client"
                                      ? "bg-white mr-6"
                                      : "bg-[#121212] text-white ml-6"
                                  }`}
                                >
                                  <p className="whitespace-pre-wrap">{m.body}</p>
                                </div>
                              ))}
                              {activeLinkedIn?.messages.map((m) => (
                                <div
                                  key={m.id}
                                  className={`p-3 rounded-2xl text-xs leading-relaxed ${
                                    m.sender === "contact"
                                      ? "bg-white mr-6"
                                      : "bg-[#121212] text-white ml-6"
                                  }`}
                                >
                                  <p className="whitespace-pre-wrap">{m.body}</p>
                                </div>
                              ))}
                              <div ref={chatScrollRef} />
                            </div>

                            {/* Pastel Yellow AI Reply Draft Card */}
                            <div className="p-4 bg-[#FCE588]/60 space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-extrabold text-[#121212] inline-flex items-center gap-1.5">
                                  <MagicStick3Bold size={14} />
                                  <span>{isDrafting ? "AI Drafting..." : "AI Reply Draft"}</span>
                                </span>
                                <div className="flex gap-1.5">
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
                                        "Shorter and warmer"
                                      );
                                    }}
                                    className="px-2.5 py-1 rounded-full bg-white text-[11px] font-bold text-[#121212] inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <RestartBold size={12} className={isDrafting ? "animate-spin" : ""} />
                                    <span>Regenerate</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      startVoiceDictation((t) =>
                                        setDraftReply((prev) => (prev ? `${prev} ${t}` : t))
                                      )
                                    }
                                    className="px-2.5 py-1 rounded-full bg-white text-[11px] font-bold text-[#121212] inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <MicrophoneBold size={12} />
                                    <span>Speak</span>
                                  </button>
                                </div>
                              </div>

                              <textarea
                                rows={3}
                                value={draftReply}
                                onChange={(e) => setDraftReply(e.target.value)}
                                placeholder="Edit draft or tap Speak..."
                                className="w-full bg-white rounded-2xl p-3 text-xs outline-none resize-none"
                              />

                              {activeLinkedIn ? (
                                <CopyButton
                                  text={draftReply}
                                  label="Copy Draft & Open LinkedIn ↗"
                                  copiedLabel="Copied — Opening LinkedIn!"
                                  onAfterCopy={() => {
                                    handleSendReply();
                                    window.open(activeLinkedIn.profileUrl, "_blank", "noopener");
                                  }}
                                  className="w-full !rounded-full"
                                />
                              ) : (
                                <LoadingButton
                                  onClick={handleSendReply}
                                  idleLabel="Approve & Send Reply"
                                  loadingLabel="Sending..."
                                  successLabel="Sent!"
                                  icon={<PlainBold size={16} />}
                                  variant="primary"
                                  disabled={!draftReply.trim()}
                                  className="w-full !rounded-full"
                                />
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
                  TAB 3: FIELD (POST A JOB + PITCH REPORTS)
                 ============================================================= */}
              {activeTab === "field" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-[#FCE588] rounded-[28px] p-5 flex flex-col justify-between gap-4">
                      <div>
                        <span className="px-2.5 py-1 rounded-full bg-white/70 text-[10px] font-bold">
                          Phone → Website Showcase
                        </span>
                        <h3 className="text-xl font-extrabold text-[#121212] mt-2">Post a Job</h3>
                        <p className="text-xs text-[#121212]/75 mt-1">
                          Photos, voice note, AI write-up, venue permission check, and hold to
                          publish.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPostJobOpen(true)}
                        className="min-h-[48px] rounded-full bg-[#121212] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <CameraAddBold size={17} />
                        <span>Start Post a Job</span>
                      </button>
                    </div>

                    <div className="bg-[#D7EBC8] rounded-[28px] p-5 flex flex-col justify-between gap-4">
                      <div>
                        <span className="px-2.5 py-1 rounded-full bg-white/70 text-[10px] font-bold">
                          Works Offline · Printable PDF
                        </span>
                        <h3 className="text-xl font-extrabold text-[#121212] mt-2">Pitch Report</h3>
                        <p className="text-xs text-[#1E3A1E]/80 mt-1">
                          Capture Clay Moisture %, Clegg CIV, Cut Height &amp; Rolling Weight on the
                          square.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPitchReportOpen(true)}
                        className="min-h-[48px] rounded-full bg-[#121212] text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <DocumentTextBold size={17} />
                        <span>New Pitch Report</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allPitchReports.map((rep) => (
                      <div
                        key={rep.id}
                        className="bg-white rounded-[24px] p-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3"
                      >
                        <div className="flex justify-between gap-2">
                          <p className="text-sm font-extrabold">{rep.venue}</p>
                          <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#C6E7F5] text-[#0F3547] font-bold">
                            {rep.offlinePending ? "Queued Offline" : rep.date}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-center">
                          <div className="bg-[#F3F4F6] rounded-2xl p-2">
                            <p className="text-[9px] text-zinc-500">Moisture</p>
                            <p className="text-xs font-extrabold">{rep.moisturePct}</p>
                          </div>
                          <div className="bg-[#F3F4F6] rounded-2xl p-2">
                            <p className="text-[9px] text-zinc-500">Clegg</p>
                            <p className="text-xs font-extrabold">{rep.cleggCiv}</p>
                          </div>
                          <div className="bg-[#F3F4F6] rounded-2xl p-2">
                            <p className="text-[9px] text-zinc-500">Cut</p>
                            <p className="text-xs font-extrabold">{rep.cutHeightMm}</p>
                          </div>
                          <div className="bg-[#F3F4F6] rounded-2xl p-2">
                            <p className="text-[9px] text-zinc-500">Roller</p>
                            <p className="text-xs font-extrabold truncate">{rep.rollingWeight}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          className="text-xs font-bold text-[#121212] underline cursor-pointer"
                        >
                          Print / Save PDF ↗
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 4: SCHEDULE (BLACKOUT DATES + BOOKINGS)
                 ============================================================= */}
              {activeTab === "schedule" && (
                <div className="space-y-5">
                  <div className="bg-[#C6E7F5] rounded-[28px] p-5 space-y-3">
                    <h3 className="text-sm font-extrabold text-[#121212]">
                      Blackout Dates (1 Tap to Block Day)
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {upcomingWeekdays.map((day) => {
                        const isBlocked = data.blackoutDates.includes(day.iso);
                        return (
                          <button
                            key={day.iso}
                            type="button"
                            onClick={() => handleToggleBlackout(day.iso)}
                            className={`min-h-[40px] px-3.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                              isBlocked
                                ? "bg-red-600 text-white line-through"
                                : "bg-white text-[#121212] hover:bg-[#121212] hover:text-white"
                            }`}
                          >
                            {day.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {(["all", "confirmed", "completed", "cancelled"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setBookingFilter(f)}
                        className={`px-4 py-2 rounded-full text-xs font-bold capitalize cursor-pointer ${
                          bookingFilter === f ? "bg-[#121212] text-white" : "bg-white text-zinc-600"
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
                        className="bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3"
                      >
                        <div className="flex justify-between items-center">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F3F4F6] text-xs font-mono font-bold">
                            <ClockCircleLinear size={13} />
                            {b.date} · {b.time}
                          </span>
                          <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#D7EBC8] text-[#1E3A1E]">
                            {b.status}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-extrabold">{b.name}</p>
                          <p className="text-xs text-zinc-500">
                            {b.organization} · {b.email}
                          </p>
                        </div>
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
                              className="!rounded-full"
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
                              label="Hold Cancel"
                              holdingLabel="Cancelling..."
                              confirmedLabel="Cancelled"
                              variant="danger"
                              className="!rounded-full"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 5: SITE & FLEET (MACHINERY CRUD + QUOTES + ASK FOR A CHANGE)
                 ============================================================= */}
              {activeTab === "site" && (
                <div className="space-y-4">
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {[
                      { id: "fleet" as const, label: `Machinery (${data.machinery.length})` },
                      { id: "quotes" as const, label: `Quotes (${data.quotes.length})` },
                      { id: "content" as const, label: "Ask for a Change" },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSiteSubTab(st.id)}
                        className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 cursor-pointer ${
                          siteSubTab === st.id ? "bg-[#121212] text-white" : "bg-white text-zinc-700"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  {siteSubTab === "fleet" && (
                    <div className="space-y-4">
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <MagniferLinear
                            size={16}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"
                          />
                          <input
                            type="text"
                            value={fleetSearch}
                            onChange={(e) => setFleetSearch(e.target.value)}
                            placeholder="Search machinery, code..."
                            className="w-full min-h-[46px] bg-white rounded-full pl-10 pr-4 text-xs shadow-2xs outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSlug(null);
                            setMachineForm(EMPTY_MACHINE_FORM);
                            setMachineModalOpen(true);
                          }}
                          className="min-h-[46px] px-4 rounded-full bg-[#FCE588] text-[#121212] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <AddCircleBold size={17} />
                          <span>Add</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {filteredMachinery.map((item) => (
                          <div
                            key={item.slug}
                            className="bg-white rounded-[24px] p-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3"
                          >
                            <div className="flex items-start gap-3">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="size-16 rounded-2xl object-cover shrink-0 bg-[#F3F4F6]"
                              />
                              <div className="min-w-0">
                                <span className="text-[10px] font-mono font-bold text-zinc-500">
                                  {item.modelCode}
                                </span>
                                <h4 className="text-xs sm:text-sm font-extrabold">{item.name}</h4>
                                <p className="text-[11px] text-zinc-500 line-clamp-2 mt-0.5">
                                  {item.shortDescription}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2">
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
                                className="min-h-[40px] flex-1 rounded-full bg-[#F3F4F6] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
                                className="!min-h-[40px] !rounded-full !px-3.5 !text-xs"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {siteSubTab === "quotes" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {data.quotes.map((q) => (
                        <div
                          key={q.id}
                          className="bg-white rounded-[24px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-3"
                        >
                          <div className="flex justify-between">
                            <p className="text-sm font-extrabold">
                              {q.name} · {q.organization}
                            </p>
                            <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#FCE588]">
                              {q.status}
                            </span>
                          </div>
                          <input
                            type="text"
                            value={quotePrices[q.id] ?? q.quotedPrice ?? ""}
                            onChange={(e) =>
                              setQuotePrices((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder="Quoted POA e.g. $18,500 + GST"
                            className="w-full min-h-[42px] bg-[#F3F4F6] rounded-full px-4 text-xs outline-none"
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
                              className="!rounded-full"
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
                              idleLabel="Won"
                              successLabel="Won!"
                              variant="gold"
                              className="!rounded-full"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {siteSubTab === "content" && (
                    <div className="bg-white rounded-[28px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
                      <div>
                        <h3 className="text-base font-extrabold">Ask for a Site Change</h3>
                        <p className="text-xs text-zinc-500">
                          Type or speak what you want updated — review Before / After and approve.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={askChangeInput}
                          onChange={(e) => setAskChangeInput(e.target.value)}
                          placeholder="e.g. Add my drop-in wicket calibration work in Dallas"
                          className="flex-1 min-h-[46px] bg-[#F3F4F6] rounded-full px-4 text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => startVoiceDictation((t) => setAskChangeInput(t))}
                          className="size-11 rounded-full bg-[#FCE588] flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <MicrophoneBold size={18} />
                        </button>
                      </div>
                      <LoadingButton
                        onClick={handleAskForChange}
                        idleLabel="Preview Before / After"
                        loadingLabel="Drafting..."
                        successLabel="Ready"
                        variant="primary"
                        disabled={!askChangeInput.trim()}
                        className="w-full !rounded-full"
                      />
                      {changeProposal && (
                        <div className="p-4 rounded-[24px] bg-[#D7EBC8]/60 space-y-2.5">
                          <p className="text-xs font-bold">{changeProposal.reason}</p>
                          <div className="p-3 rounded-2xl bg-white/80 text-xs text-red-700 line-through">
                            {changeProposal.before}
                          </div>
                          <div className="p-3 rounded-2xl bg-white text-xs text-[#121212] font-semibold">
                            {changeProposal.after}
                          </div>
                          <LoadingButton
                            onClick={handleApproveSiteChange}
                            idleLabel="Approve & Update Site"
                            successLabel="Live!"
                            variant="primary"
                            className="w-full !rounded-full"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* =====================================================================
          PERSISTENT RIGHT-HAND PERSONAL AI ASSISTANT RAIL (XL DESKTOP >= 1280px)
         ===================================================================== */}
      <aside className="hidden xl:flex xl:flex-col xl:w-96 bg-white border-l border-zinc-200/70 sticky top-0 h-screen p-5 shrink-0">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
          <div className="flex items-center gap-2.5">
            <span className="size-10 rounded-full bg-[#D7EBC8] flex items-center justify-center text-[#121212]">
              <MagicStick3Bold size={19} />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[#121212]">Personal AI</p>
              <p className="text-[11px] text-zinc-500">Chief of Staff · Live CRM</p>
            </div>
          </div>
          <span className="size-2.5 rounded-full bg-emerald-500" />
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {aiMessages.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                m.role === "trent"
                  ? "bg-[#121212] text-white ml-8"
                  : "bg-[#F3F4F6] text-[#121212] mr-4"
              }`}
            >
              {m.text}
            </div>
          ))}
          {isAiThinking && (
            <div className="rounded-2xl px-4 py-3 bg-[#F3F4F6] text-xs text-zinc-500">
              Checking your inbox &amp; schedule...
            </div>
          )}
        </div>

        <div className="space-y-2.5 pt-3 border-t border-zinc-100">
          <div className="flex flex-wrap gap-1.5">
            {AI_QUICK_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => runPersonalAiCommand(cmd)}
                className="px-3 py-1.5 rounded-full bg-[#F3F4F6] hover:bg-[#FCE588] text-[11px] font-semibold text-[#121212] transition-colors cursor-pointer"
              >
                {cmd}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runPersonalAiCommand();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={aiCommandInput}
              onChange={(e) => setAiCommandInput(e.target.value)}
              placeholder="Ask your AI assistant..."
              className="flex-1 min-h-[44px] bg-[#F3F4F6] focus:bg-white border border-transparent focus:border-[#121212] rounded-full px-4 text-xs outline-none"
            />
            <button
              type="button"
              onClick={() => startVoiceDictation((t) => runPersonalAiCommand(t))}
              aria-label="Speak"
              className="size-11 rounded-full bg-[#FCE588] text-[#121212] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <MicrophoneBold size={17} />
            </button>
            <button
              type="submit"
              disabled={!aiCommandInput.trim() || isAiThinking}
              aria-label="Send"
              className="size-11 rounded-full bg-[#121212] disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <PlainBold size={16} />
            </button>
          </form>
        </div>
      </aside>

      {/* =====================================================================
          FLOATING WHITE PILL MOBILE BOTTOM NAV (EXACT REFERENCE STYLE!)
         ===================================================================== */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[390px] z-40 bg-white/95 backdrop-blur-xl rounded-full px-2 py-2 shadow-[0_14px_38px_-6px_rgba(0,0,0,0.16)] border border-zinc-200/70 grid grid-cols-5 items-center"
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
              aria-label={item.label}
              className="relative flex flex-col items-center justify-center h-12 cursor-pointer"
            >
              {active && (
                <motion.span
                  layoutId="mobile-white-nav-circle"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  className="absolute size-12 rounded-full bg-[#121212]"
                />
              )}
              <span
                className={`relative z-10 transition-colors ${
                  active ? "text-white" : "text-zinc-500"
                }`}
              >
                {item.icon}
              </span>
              {item.badge ? (
                <span className="absolute top-1 right-3 z-20 min-w-4 h-4 px-1 rounded-full bg-[#FCE588] text-[#121212] text-[9px] font-mono font-bold flex items-center justify-center shadow-2xs">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          SPRING SHEETS (POST A JOB / PITCH REPORT / MACHINERY CRUD)
         ===================================================================== */}
      <SpringSheet
        open={postJobOpen}
        onClose={() => setPostJobOpen(false)}
        title="Post a Job"
        subtitle="Photos → Voice Note → AI Write-Up → Venue Permission → Publish"
      >
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {JOB_PHOTO_PRESETS.map((p) => (
              <button
                key={p.url}
                type="button"
                onClick={() => setJobForm({ ...jobForm, photo: p.url })}
                className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer ${
                  jobForm.photo === p.url ? "bg-[#121212] text-white" : "bg-[#F3F4F6] text-zinc-700"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={jobForm.venue}
            onChange={(e) => setJobForm({ ...jobForm, venue: e.target.value })}
            placeholder="Venue Name *"
            className="w-full min-h-[44px] bg-[#F3F4F6] rounded-2xl px-4 text-xs outline-none"
          />
          <div className="relative">
            <textarea
              rows={3}
              value={jobForm.voiceNotes}
              onChange={(e) => setJobForm({ ...jobForm, voiceNotes: e.target.value })}
              placeholder="Tap Speak or type rough field notes..."
              className="w-full bg-[#F3F4F6] rounded-2xl p-3.5 pr-12 text-xs outline-none resize-none"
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
              className="absolute right-2.5 top-2.5 size-9 rounded-full bg-[#FCE588] flex items-center justify-center cursor-pointer"
            >
              <MicrophoneBold size={16} />
            </button>
          </div>
          <LoadingButton
            onClick={handleGenerateJobWriteup}
            idleLabel="Generate AI Case Study"
            loadingLabel="Writing..."
            successLabel="Ready!"
            variant="outline"
            disabled={!jobForm.venue.trim() && !jobForm.voiceNotes.trim()}
            className="w-full !rounded-full"
          />
          {(jobForm.title || jobForm.summary) && (
            <div className="p-3.5 rounded-2xl bg-[#D7EBC8]/60 space-y-2">
              <input
                type="text"
                value={jobForm.title}
                onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                className="w-full bg-white rounded-xl px-3 py-2 text-xs font-bold outline-none"
              />
              <textarea
                rows={3}
                value={jobForm.summary}
                onChange={(e) => setJobForm({ ...jobForm, summary: e.target.value })}
                className="w-full bg-white rounded-xl p-2.5 text-xs outline-none resize-none"
              />
            </div>
          )}
          <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FCE588]/50 cursor-pointer">
            <input
              type="checkbox"
              checked={jobForm.venuePermissionConfirmed}
              onChange={(e) =>
                setJobForm({ ...jobForm, venuePermissionConfirmed: e.target.checked })
              }
              className="mt-0.5 size-5 accent-[#121212]"
            />
            <span className="text-xs text-[#121212]">
              <strong>Venue Photo Permission Confirmed</strong> — approved to publish publicly.
            </span>
          </label>
          <HoldToConfirm
            onConfirm={handlePublishJob}
            label="Hold to Publish Live"
            holdingLabel="Publishing..."
            confirmedLabel="Published!"
            disabled={!jobForm.venuePermissionConfirmed || !jobForm.venue.trim()}
            variant="gold"
            className="w-full !rounded-full"
          />
        </div>
      </SpringSheet>

      <SpringSheet
        open={pitchReportOpen}
        onClose={() => setPitchReportOpen(false)}
        title="Pitch Report Capture"
        subtitle={isOnline ? "Saves live & prints to PDF" : "Offline — queues & auto-syncs"}
      >
        <div className="space-y-3">
          <input
            type="text"
            value={reportForm.venue}
            onChange={(e) => setReportForm({ ...reportForm, venue: e.target.value })}
            placeholder="Venue / Square *"
            className="w-full min-h-[44px] bg-[#F3F4F6] rounded-2xl px-4 text-xs outline-none"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={reportForm.moisturePct}
              onChange={(e) => setReportForm({ ...reportForm, moisturePct: e.target.value })}
              placeholder="Moisture %"
              className="min-h-[44px] bg-[#F3F4F6] rounded-2xl px-4 text-xs outline-none"
            />
            <input
              type="text"
              value={reportForm.cleggCiv}
              onChange={(e) => setReportForm({ ...reportForm, cleggCiv: e.target.value })}
              placeholder="Clegg CIV"
              className="min-h-[44px] bg-[#F3F4F6] rounded-2xl px-4 text-xs outline-none"
            />
            <input
              type="text"
              value={reportForm.cutHeightMm}
              onChange={(e) => setReportForm({ ...reportForm, cutHeightMm: e.target.value })}
              placeholder="Cut Height"
              className="min-h-[44px] bg-[#F3F4F6] rounded-2xl px-4 text-xs outline-none"
            />
            <input
              type="text"
              value={reportForm.rollingWeight}
              onChange={(e) => setReportForm({ ...reportForm, rollingWeight: e.target.value })}
              placeholder="Roller Weight"
              className="min-h-[44px] bg-[#F3F4F6] rounded-2xl px-4 text-xs outline-none"
            />
          </div>
          <textarea
            rows={3}
            value={reportForm.notes}
            onChange={(e) => setReportForm({ ...reportForm, notes: e.target.value })}
            placeholder="Agronomic notes..."
            className="w-full bg-[#F3F4F6] rounded-2xl p-3.5 text-xs outline-none resize-none"
          />
          <LoadingButton
            onClick={handleSavePitchReport}
            idleLabel={isOnline ? "Save Pitch Report" : "Queue Offline"}
            loadingLabel="Saving..."
            successLabel="Saved!"
            variant="primary"
            disabled={!reportForm.venue.trim()}
            className="w-full !rounded-full"
          />
        </div>
      </SpringSheet>

      <SpringSheet
        open={machineModalOpen}
        onClose={() => setMachineModalOpen(false)}
        title={editingSlug ? "Edit Machinery" : "Add Machinery"}
        subtitle="Syncs live to /machinery & AI Chatbot"
      >
        <div className="space-y-3">
          <input
            type="text"
            value={machineForm.name}
            onChange={(e) => setMachineForm({ ...machineForm, name: e.target.value })}
            placeholder="Machine Name *"
            className="w-full min-h-[44px] bg-[#F3F4F6] rounded-2xl px-4 text-xs outline-none"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={machineForm.modelCode}
              onChange={(e) => setMachineForm({ ...machineForm, modelCode: e.target.value })}
              placeholder="Model Code *"
              className="min-h-[44px] bg-[#F3F4F6] rounded-2xl px-4 text-xs outline-none"
            />
            <input
              type="text"
              value={machineForm.badge}
              onChange={(e) => setMachineForm({ ...machineForm, badge: e.target.value })}
              placeholder="Badge"
              className="min-h-[44px] bg-[#F3F4F6] rounded-2xl px-4 text-xs outline-none"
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
            className="w-full min-h-[44px] bg-[#F3F4F6] rounded-2xl px-4 text-xs outline-none"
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
                className={`px-3 py-1 rounded-full text-[10px] font-bold shrink-0 cursor-pointer ${
                  machineForm.image === p.url ? "bg-[#121212] text-white" : "bg-[#F3F4F6] text-zinc-700"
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
            className="w-full bg-[#F3F4F6] rounded-2xl p-3.5 text-xs outline-none resize-none"
          />
          <LoadingButton
            onClick={handleSaveMachine}
            idleLabel={editingSlug ? "Save Changes" : "Add to Fleet"}
            loadingLabel="Saving..."
            successLabel="Saved!"
            variant="primary"
            disabled={!machineForm.name.trim() || !machineForm.modelCode.trim()}
            className="w-full !rounded-full"
          />
        </div>
      </SpringSheet>
    </div>
  );
}
