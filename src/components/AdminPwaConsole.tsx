"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChartSquareBold,
  InboxUnreadBold,
  CalendarMarkBold,
  SettingsMinimalisticBold,
  ChatRoundDotsBold,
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
  StarsMinimalisticBold,
  AltArrowDownLinear,
  CheckCircleBold,
  DocumentTextBold,
  ArrowRightLinear,
  CloseCircleLinear,
  VolumeLoudBold,
  VolumeCrossLinear,
  StopBold,
  PlayBold,
  PauseBold,
  TrashBinMinimalisticBold,
} from "solar-icon-set";
import { MachineryItem } from "@/data/machinery";
import {
  LoadingButton,
  CopyButton,
  LiveActivityPill,
  SpringSheet,
} from "@/components/interior/MicroInteractions";

const imgScreenshotTrent = "/figma-assets/0573e1610acc04d2a77892cad5e7a1f95c3b3f3c.png";
const imgAiAvatar = "/images/trent-ai-avatar.jpg?v=6";
const imgAiAvatarLookingDown = "/images/trent-ai-avatar-down.jpg?v=6";

const MACHINERY_CATEGORY_OPTIONS: MachineryItem["category"][] = [
  "Wicket Cylinder Mowers",
  "Outfield & Surrounds Mowers",
  "Scarifiers & Renovators",
  "Rollers & Pitch Tools",
];

const IMAGE_PRESETS = [
  { label: "Wicket", url: "/images/machinery/cricket-wicket-mower.jpg" },
  { label: "Outfield", url: "/images/machinery/cricket-outfield-mower.jpg" },
  { label: "Scarifier", url: "/images/machinery/cricket-turf-scarifier.jpg" },
  { label: "Roller", url: "/images/machinery/cricket-pitch-roller.jpg" },
  { label: "Clegg Lab", url: "/images/machinery/cricket-clegg-hammer.jpg" },
];

const JOB_PHOTO_PRESETS = [
  { label: "Tournament", url: "/images/pitch-tournament.png" },
  { label: "Close-Up", url: "/images/pitch-close.png" },
  { label: "Aerial", url: "/images/oval-aerial.png" },
  { label: "Stadium", url: "/images/stadium-1.png" },
];

const TRENT_STATUS_PRESETS = [
  { id: "adelaide", label: "Adelaide", detail: "Available", tone: "available" as const },
  { id: "onsite", label: "On-Site", detail: "Replies evening", tone: "onsite" as const },
  { id: "regional", label: "Regional", detail: "Patchy signal", tone: "regional" as const },
  { id: "matchprep", label: "Match Prep", detail: "Limited", tone: "busy" as const },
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
  siteEditRequests: Array<{
    id: string;
    section: string;
    request: string;
    recipient: string;
    status: "sent" | "completed";
    createdAt: string;
  }>;
  dailyChecklist?: Array<{
    id: string;
    source: "chat" | "email" | "linkedin" | "booking" | "quote";
    sourceId: string;
    title: string;
    subtitle: string;
    priority: "urgent" | "later";
    done: boolean;
  }>;
  checklistSummary?: {
    total: number;
    done: number;
    remaining: number;
    urgentRemaining: number;
    pct: number;
  };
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
  specs: [{ label: "Application", value: "Cricket Turf" }],
};

function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "Now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function getNextWeekdays(count = 8): Array<{ iso: string; label: string }> {
  const list: Array<{ iso: string; label: string }> = [];
  const d = new Date();
  while (list.length < count) {
    if (d.getDay() !== 0 && d.getDay() !== 6) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric" });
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

  const [isOnline, setIsOnline] = useState(true);
  const [offlineReports, setOfflineReports] = useState<PitchReportRecord[]>([]);
  const [data, setData] = useState<AdminData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Full-Screen Floating AI Assistant state (opens FIRST on entering /admin!)
  const [aiModalOpen, setAiModalOpen] = useState(true);
  const [aiBubbleDismissed, setAiBubbleDismissed] = useState(false);
  const [aiCommandInput, setAiCommandInput] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [aiMessages, setAiMessages] = useState<
    Array<{
      id: string;
      role: "trent" | "ai";
      text: string;
      actions?: string[];
      handoff?: {
        sessionId: string;
        visitorName: string;
        lastMsg: string;
        handled?: "ai" | "user";
      };
    }>
  >([]);
  const seenChatUserCountRef = useRef<Record<string, number>>({});
  const chatWatcherInitRef = useRef(false);

  // Slack-style voice recorder state (idle -> recording -> review -> send/cancel)
  const [recordPhase, setRecordPhase] = useState<"idle" | "recording" | "review">("idle");
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [waveformBars, setWaveformBars] = useState<number[]>(
    () => [24, 38, 52, 30, 64, 44, 72, 40, 58, 34, 66, 48, 36, 54, 42, 28]
  );
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [isTranscribingVoice, setIsTranscribingVoice] = useState(false);
  const [recordError, setRecordError] = useState<string | null>(null);

  // PWA-safe neural audio playback & Slack recorder refs
  const aiAudioRef = useRef<HTMLAudioElement | null>(null);
  const pwaAudioUnlockedRef = useRef(false);
  const ttsAudioCacheRef = useRef<Map<string, string>>(new Map());
  const ttsAbortRef = useRef<AbortController | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const waveRafRef = useRef<number | null>(null);
  const analyserCtxRef = useRef<AudioContext | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const discardOnStopRef = useRef(false);

  // Inbox state
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [draftReply, setDraftReply] = useState("");
  const [isDrafting, setIsDrafting] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);

  // Fleet & Quotes state
  const [fleetSearch, setFleetSearch] = useState("");
  const [machineModalOpen, setMachineModalOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [machineForm, setMachineForm] = useState<MachineFormState>(EMPTY_MACHINE_FORM);
  const [quotePrices, setQuotePrices] = useState<Record<string, string>>({});

  // Field sheets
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

  // Bot & Site Edit Request (sent to Method & Motion)
  const [newRuleText, setNewRuleText] = useState("");
  const [siteEditSection, setSiteEditSection] = useState("Homepage");
  const [siteEditRequest, setSiteEditRequest] = useState("");

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);
  const [timeGreeting, setTimeGreeting] = useState<string>("Morning, Trent");
  const [upcomingWeekdays, setUpcomingWeekdays] = useState<Array<{ iso: string; label: string }>>([]);
  const [calendarStrip, setCalendarStrip] = useState<
    Array<{ iso: string; dayName: string; dayNum: string; isToday: boolean }>
  >([]);
  const [todayLabel, setTodayLabel] = useState<string>("");
  const [selectedCalDate, setSelectedCalDate] = useState<string>("");
  const [todayDateHeading, setTodayDateHeading] = useState<string>("Today");
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const aiScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setUpcomingWeekdays(getNextWeekdays(8));
    const strip: Array<{ iso: string; dayName: string; dayNum: string; isToday: boolean }> = [];
    const cur = new Date();
    const hour = cur.getHours();
    setTimeGreeting(
      hour < 12 ? "Morning, Trent" : hour < 18 ? "Afternoon, Trent" : "Evening, Trent"
    );
    setTodayDateHeading(
      cur.toLocaleDateString("en-AU", { weekday: "long", month: "short", day: "numeric" })
    );
    setTodayLabel(
      cur.toLocaleDateString("en-AU", { weekday: "long", month: "short", day: "numeric" })
    );
    for (let i = 0; i < 7; i++) {
      const iso = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, "0")}-${String(
        cur.getDate()
      ).padStart(2, "0")}`;
      strip.push({
        iso,
        dayName: cur.toLocaleDateString("en-AU", { weekday: "short" }).slice(0, 3),
        dayNum: String(cur.getDate()),
        isToday: i === 0,
      });
      cur.setDate(cur.getDate() + 1);
    }
    setCalendarStrip(strip);
    setTodayDateHeading(
      new Date().toLocaleDateString("en-AU", { weekday: "long", month: "short", day: "numeric" })
    );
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
      // Ignore offline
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

  useEffect(() => {
    aiScrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages.length, isAiThinking]);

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
      alert("Voice input works in Chrome or Safari.");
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

  // Unlock iOS Safari / Standalone PWA media playback synchronously inside a user tap gesture
  const unlockPwaAudio = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      const el = aiAudioRef.current;
      if (el && !pwaAudioUnlockedRef.current) {
        el.muted = true;
        el.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
        const p = el.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            el.pause();
            el.currentTime = 0;
            el.muted = false;
            pwaAudioUnlockedRef.current = true;
          }).catch(() => {
            el.muted = false;
          });
        }
      }
    } catch {
      // ignore unlock errors
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    const el = aiAudioRef.current;
    if (el) {
      try {
        el.pause();
        el.currentTime = 0;
      } catch {
        // ignore
      }
    }
    setIsGeneratingVoice(false);
    setIsAiSpeaking(false);
  }, []);

  // Natural human-like Australian English neural AI voice via /api/admin/tts (Gemini TTS)
  const speakText = useCallback(
    async (text: string, force = false) => {
      if (typeof window === "undefined") return;
      if (!voiceEnabled && !force) return;
      const clean = text.replace(/[*_`#>\[\]()]/g, " ").replace(/\s+/g, " ").trim();
      if (!clean) return;

      stopSpeaking();

      const playAudioUrl = async (url: string) => {
        const el = aiAudioRef.current;
        if (!el) return;
        el.muted = false;
        el.volume = 1;
        el.src = url;
        el.onplay = () => {
          setIsGeneratingVoice(false);
          setIsAiSpeaking(true);
        };
        el.onended = () => setIsAiSpeaking(false);
        el.onerror = () => {
          setIsGeneratingVoice(false);
          setIsAiSpeaking(false);
        };
        try {
          await el.play();
          pwaAudioUnlockedRef.current = true;
        } catch {
          setIsGeneratingVoice(false);
          setIsAiSpeaking(false);
        }
      };

      const cachedUrl = ttsAudioCacheRef.current.get(clean);
      if (cachedUrl) {
        await playAudioUrl(cachedUrl);
        return;
      }

      const controller = new AbortController();
      ttsAbortRef.current = controller;
      setIsGeneratingVoice(true);

      try {
        const res = await fetch("/api/admin/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: clean, voiceName: "Puck" }),
          signal: controller.signal,
        });
        if (!res.ok) {
          setIsGeneratingVoice(false);
          return;
        }
        const blob = await res.blob();
        if (controller.signal.aborted) return;
        const blobUrl = URL.createObjectURL(blob);
        ttsAudioCacheRef.current.set(clean, blobUrl);
        await playAudioUrl(blobUrl);
      } catch (err) {
        if ((err as { name?: string })?.name !== "AbortError") {
          setIsGeneratingVoice(false);
          setIsAiSpeaking(false);
        }
      }
    },
    [voiceEnabled, stopSpeaking]
  );

  // =========================================================================
  // SLACK-STYLE VOICE RECORDER (Record -> Stop -> Preview / Send / Cancel)
  // =========================================================================
  const cleanupRecordingHardware = useCallback(() => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (waveRafRef.current) {
      cancelAnimationFrame(waveRafRef.current);
      waveRafRef.current = null;
    }
    if (analyserCtxRef.current) {
      analyserCtxRef.current.close().catch(() => {});
      analyserCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  const cancelSlackRecording = useCallback(() => {
    discardOnStopRef.current = true;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    cleanupRecordingHardware();
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
    }
    if (recordedAudioUrl) {
      URL.revokeObjectURL(recordedAudioUrl);
    }
    audioChunksRef.current = [];
    setRecordedBlob(null);
    setRecordedAudioUrl(null);
    setIsPreviewPlaying(false);
    setRecordSeconds(0);
    setRecordError(null);
    setRecordPhase("idle");
  }, [cleanupRecordingHardware, recordedAudioUrl]);

  const startSlackRecording = async () => {
    if (typeof window === "undefined") return;
    unlockPwaAudio();
    stopSpeaking();
    setRecordError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRecordError("Microphone recording is not supported on this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      discardOnStopRef.current = false;

      // Pick best cross-platform MIME (iOS Safari/PWA prefers audio/mp4, Chrome/Android prefers audio/webm)
      const mimeCandidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];
      const chosenMime =
        typeof MediaRecorder !== "undefined" && typeof MediaRecorder.isTypeSupported === "function"
          ? mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || ""
          : "";

      const recorder = chosenMime
        ? new MediaRecorder(stream, { mimeType: chosenMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        cleanupRecordingHardware();
        if (discardOnStopRef.current) {
          discardOnStopRef.current = false;
          return;
        }
        const finalType = recorder.mimeType || chosenMime || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type: finalType });
        if (blob.size > 0) {
          const url = URL.createObjectURL(blob);
          setRecordedBlob(blob);
          setRecordedAudioUrl(url);
          setRecordPhase("review");
        } else {
          setRecordPhase("idle");
        }
      };

      // Live audio waveform visualizer using Web Audio AnalyserNode
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          analyserCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          const freqData = new Uint8Array(analyser.frequencyBinCount);

          const tickWave = () => {
            analyser.getByteFrequencyData(freqData);
            const bars: number[] = [];
            for (let i = 0; i < 16; i++) {
              const v = freqData[i % freqData.length] || 0;
              bars.push(Math.max(18, Math.min(100, Math.round((v / 255) * 100))));
            }
            setWaveformBars(bars);
            waveRafRef.current = requestAnimationFrame(tickWave);
          };
          waveRafRef.current = requestAnimationFrame(tickWave);
        }
      } catch {
        // fallback static bars if AudioContext unavailable
      }

      setRecordSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);

      recorder.start(250);
      setRecordPhase("recording");
    } catch {
      setRecordError("Please allow microphone access to record a voice message.");
      cleanupRecordingHardware();
    }
  };

  const stopSlackRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      discardOnStopRef.current = false;
      mediaRecorderRef.current.stop();
    } else {
      cleanupRecordingHardware();
      setRecordPhase("idle");
    }
  };

  const togglePreviewPlayback = () => {
    const el = previewAudioRef.current;
    if (!el || !recordedAudioUrl) return;
    if (isPreviewPlaying) {
      el.pause();
      setIsPreviewPlaying(false);
    } else {
      el.play()
        .then(() => setIsPreviewPlaying(true))
        .catch(() => setIsPreviewPlaying(false));
    }
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  useEffect(() => {
    if (!aiModalOpen) {
      stopSpeaking();
      cancelSlackRecording();
    }
  }, [aiModalOpen, stopSpeaking, cancelSlackRecording]);

  // Proactively summarize newly arriving website visitor messages in TRENT AI with 2 handoff buttons
  useEffect(() => {
    if (!data?.conversations) return;
    if (!chatWatcherInitRef.current) {
      const initial: Record<string, number> = {};
      for (const c of data.conversations) {
        initial[c.id] = c.messages.filter((m) => m.role === "user").length;
      }
      seenChatUserCountRef.current = initial;
      chatWatcherInitRef.current = true;
      return;
    }

    for (const conv of data.conversations) {
      const userMsgs = conv.messages.filter((m) => m.role === "user");
      const prevCount = seenChatUserCountRef.current[conv.id] ?? 0;
      if (userMsgs.length > prevCount) {
        seenChatUserCountRef.current[conv.id] = userMsgs.length;
        const latestUserMsg = userMsgs[userMsgs.length - 1]?.content?.trim() || "New enquiry";
        const visitorName = conv.visitorName || "Website Visitor";
        const shortSnippet =
          latestUserMsg.length > 110 ? `${latestUserMsg.slice(0, 107)}...` : latestUserMsg;
        const botCount = conv.messages.filter((m) => m.role === "assistant").length;
        const statusHint =
          botCount > 0 ? "I've already started chatting with them." : "They're waiting for a reply.";
        const summaryText = `New website chat from ${visitorName}: "${shortSnippet}" ${statusHint} Want me to keep replying, or jump in yourself?`;

        setAiMessages((prev) => [
          ...prev,
          {
            id: `chat_alert_${conv.id}_${userMsgs.length}`,
            role: "ai",
            text: summaryText,
            handoff: {
              sessionId: conv.id,
              visitorName,
              lastMsg: latestUserMsg,
            },
          },
        ]);

        if (aiModalOpen && voiceEnabled) {
          void speakText(
            `Heads up Trent, ${visitorName} just messaged on the website asking about ${shortSnippet}. Want me to keep replying or jump in yourself?`
          );
        }
      } else {
        seenChatUserCountRef.current[conv.id] = userMsgs.length;
      }
    }
  }, [data?.conversations, aiModalOpen, voiceEnabled, speakText]);

  const runPersonalAiCommand = async (overrideText?: string) => {
    const cmd = (overrideText ?? aiCommandInput).trim();
    if (!cmd || isAiThinking) return;
    unlockPwaAudio();
    stopSpeaking();
    const historySnapshot = aiMessages.slice(-6).map((m) => ({ role: m.role, text: m.text }));
    setAiMessages((prev) => [...prev, { id: `u_${Date.now()}`, role: "trent", text: cmd }]);
    if (!overrideText) setAiCommandInput("");
    setIsAiThinking(true);
    try {
      const res = await fetch("/api/admin/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "assistant_command",
          command: cmd,
          history: historySnapshot,
        }),
      });
      const json = await res.json();
      const replyText = json?.reply || "All sorted for you, Trent.";
      const actions: string[] = Array.isArray(json?.actionsExecuted) ? json.actionsExecuted : [];
      setAiMessages((prev) => [
        ...prev,
        { id: `a_${Date.now()}`, role: "ai", text: replyText, actions },
      ]);
      void speakText(replyText);
      if (actions.length > 0) {
        fetchOverview(true);
      }
    } catch {
      const fallback = "Signal is patchy right now — I'll sync as soon as you're back online.";
      setAiMessages((prev) => [...prev, { id: `e_${Date.now()}`, role: "ai", text: fallback }]);
      void speakText(fallback);
    } finally {
      setIsAiThinking(false);
    }
  };

  const sendSlackRecording = async () => {
    if (!recordedBlob || isTranscribingVoice || isAiThinking) return;
    unlockPwaAudio();
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      setIsPreviewPlaying(false);
    }
    setIsTranscribingVoice(true);
    setRecordError(null);
    try {
      const formData = new FormData();
      const ext = recordedBlob.type.includes("mp4") ? "m4a" : "webm";
      formData.append("audio", recordedBlob, `voice.${ext}`);
      const res = await fetch("/api/admin/transcribe", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as { ok?: boolean; transcript?: string };
      const transcript = (json.transcript || "").trim();
      if (!transcript) {
        setRecordError("Couldn't catch that — try speaking a bit closer to the mic.");
        setIsTranscribingVoice(false);
        return;
      }
      cancelSlackRecording();
      setIsTranscribingVoice(false);
      await runPersonalAiCommand(transcript);
    } catch {
      setRecordError("Failed to transcribe voice note. Please try again.");
      setIsTranscribingVoice(false);
    }
  };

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
        setDraftReply(`Hi ${senderName}, thanks for reaching out. Happy to chat this week.`);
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
    setAiModalOpen(false);
    setActiveTab("inbox");
    setInboxChannel(channel);
    setOpenThreadId(id);
    setDraftReply("");
    generateAiDraft(channel, senderName, latestText);
  };

  // =========================================================================
  // ACTIONS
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

  const handleToggleChecklistItem = async (
    source: "chat" | "email" | "linkedin" | "booking" | "quote",
    sourceId: string,
    done: boolean
  ) => {
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_checklist_item",
        source,
        sourceId,
        done,
      }),
    });
    await fetchOverview(true);
  };

  const handleSubmitSiteEditRequest = async () => {
    if (!siteEditRequest.trim()) return;
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_site_edit_request",
        section: siteEditSection,
        request: siteEditRequest.trim(),
      }),
    });
    setSiteEditRequest("");
    await fetchOverview(true);
  };

  const handleSaveMachine = async () => {
    if (!machineForm.name.trim() || !machineForm.modelCode.trim()) return;
    await fetch("/api/machinery", {
      method: editingSlug ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingSlug ? { ...machineForm, slug: editingSlug } : machineForm),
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
  // DERIVED STATE & DYNAMIC AI TO-DO SUGGESTIONS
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
    const q = fleetSearch.trim().toLowerCase();
    return (
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.modelCode.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q)
    );
  });

  const allPitchReports = [...offlineReports, ...(data?.pitchReports || [])];
  const latestReport = allPitchReports[0];
  const nextUnreadChat = data?.conversations.find((c) => c.unreadByTrent > 0);
  const nextUnreadEmail = data?.emails.find((e) => e.status === "unread") || data?.emails[0];
  const nextBooking = data?.bookings.find((b) => b.status === "confirmed");
  const nextQuote = data?.quotes.find((q) => q.status === "new");

  // Live smart to-do carousel cards: white fill + thin 1px matching stroke + agentic AI prompt
  const aiSuggestedTodos: Array<{
    id: string;
    tag: string;
    priority: "urgent" | "later";
    title: string;
    subtitle: string;
    cardStyle: string;
    ctaLabel: string;
    aiPrompt: string;
    onTap: () => void;
    secondaryCtaLabel?: string;
    onSecondaryTap?: () => void;
  }> = [];

  if (nextUnreadChat) {
    const visitorMsgs = nextUnreadChat.messages.filter((m) => m.role === "user");
    const lastVisitorMsg =
      visitorMsgs[visitorMsgs.length - 1]?.content?.trim() || "New website enquiry";
    const botReplied = nextUnreadChat.messages.some((m) => m.role === "assistant");
    const visitorLabel = nextUnreadChat.visitorName || "Website Visitor";
    const shortBrief = `${
      lastVisitorMsg.length > 78 ? `${lastVisitorMsg.slice(0, 75)}...` : lastVisitorMsg
    }${botReplied ? " · AI started chat" : ""}`;

    aiSuggestedTodos.push({
      id: "todo_chat",
      tag: "Live Chat",
      priority: "urgent",
      title: `Website Chat: ${visitorLabel}`,
      subtitle: shortBrief,
      cardStyle: "bg-white border border-red-400",
      ctaLabel: "Let AI Reply",
      aiPrompt: `Continue replying politely and concisely to website visitor ${visitorLabel} (session ${nextUnreadChat.id}) about: "${lastVisitorMsg}".`,
      onTap: () =>
        runPersonalAiCommand(
          `Continue replying politely and concisely to website visitor ${visitorLabel} (session ${nextUnreadChat.id}) about: "${lastVisitorMsg}".`
        ),
      secondaryCtaLabel: "Reply Myself",
      onSecondaryTap: () =>
        openThreadWithDraft("chat", nextUnreadChat.id, visitorLabel, lastVisitorMsg),
    });
  }
  if (nextUnreadEmail && nextUnreadEmail.status === "unread") {
    aiSuggestedTodos.push({
      id: "todo_email",
      tag: "Email",
      priority: "urgent",
      title: `Reply to ${nextUnreadEmail.fromName}`,
      subtitle: nextUnreadEmail.organization,
      cardStyle: "bg-white border border-red-400",
      ctaLabel: "Let AI Reply",
      aiPrompt: `Draft and send a friendly, concise email reply to ${nextUnreadEmail.fromName} (thread ${nextUnreadEmail.id}) about "${nextUnreadEmail.subject}" offering a 30-min call this week.`,
      onTap: () =>
        runPersonalAiCommand(
          `Draft and send a friendly, concise email reply to ${nextUnreadEmail.fromName} (thread ${nextUnreadEmail.id}) about "${nextUnreadEmail.subject}" offering a 30-min call this week.`
        ),
    });
  }
  if (data?.linkedin.find((l) => l.status === "unread")) {
    const li = data.linkedin.find((l) => l.status === "unread")!;
    aiSuggestedTodos.push({
      id: "todo_li",
      tag: "LinkedIn",
      priority: "urgent",
      title: `Reply to ${li.senderName}`,
      subtitle: li.company,
      cardStyle: "bg-white border border-red-400",
      ctaLabel: "Draft Reply",
      aiPrompt: `Draft a short LinkedIn reply I can copy for ${li.senderName} from ${li.company}.`,
      onTap: () =>
        runPersonalAiCommand(
          `Draft a short LinkedIn reply I can copy for ${li.senderName} from ${li.company}.`
        ),
    });
  }
  if (nextBooking) {
    aiSuggestedTodos.push({
      id: "todo_call",
      tag: "Schedule",
      priority: "urgent",
      title: `Call with ${nextBooking.name}`,
      subtitle: `${nextBooking.date} · ${nextBooking.time}`,
      cardStyle: "bg-white border border-red-400",
      ctaLabel: "Brief Me",
      aiPrompt: `Give me a quick 2-sentence prep brief for my upcoming call with ${nextBooking.name} from ${nextBooking.organization}.`,
      onTap: () =>
        runPersonalAiCommand(
          `Give me a quick 2-sentence prep brief for my upcoming call with ${nextBooking.name} from ${nextBooking.organization}.`
        ),
    });
  }
  if (nextQuote) {
    aiSuggestedTodos.push({
      id: "todo_quote",
      tag: "Quote",
      priority: "later",
      title: `POA Quote: ${nextQuote.organization}`,
      subtitle: nextQuote.items.join(", "),
      cardStyle: "bg-white border border-sky-400",
      ctaLabel: "Review Quote",
      aiPrompt: `Summarize the equipment quote request from ${nextQuote.name} at ${nextQuote.organization}.`,
      onTap: () =>
        runPersonalAiCommand(
          `Summarize the equipment quote request from ${nextQuote.name} at ${nextQuote.organization}.`
        ),
    });
  }

  const aiIdleQuickSuggestions = [
    {
      label: "Switch status to On-Site",
      prompt: "Set my live website status to On-Site (Replies evening).",
    },
    {
      label: "Check this week's schedule",
      prompt: "Give me a quick summary of my schedule and blocked dates this week.",
    },
    {
      label: "Request a site update",
      prompt: "Send a website update request to Method & Motion for the homepage banner.",
    },
  ];

  const urgentCount = aiSuggestedTodos.filter((t) => t.priority === "urgent").length;
  const laterCount = aiSuggestedTodos.filter((t) => t.priority === "later").length;

  const navItems: Array<{
    id: MainTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: "home", label: "Today", icon: <ChartSquareBold size={19} /> },
    {
      id: "inbox",
      label: "Inbox",
      icon: <InboxUnreadBold size={19} />,
      badge: data?.counters.needsReply || 0,
    },
    { id: "field", label: "Field", icon: <CameraAddBold size={19} /> },
    {
      id: "schedule",
      label: "Schedule",
      icon: <CalendarMarkBold size={19} />,
      badge: data?.counters.activeBookings || 0,
    },
    {
      id: "site",
      label: "Fleet",
      icon: <SettingsMinimalisticBold size={19} />,
      badge: data?.counters.newQuotes || 0,
    },
  ];

  return (
    <div className="min-h-dvh bg-[#F7F7F5] text-[#141414] flex flex-col lg:flex-row">
      {/* =====================================================================
          DESKTOP MINIMAL SIDEBAR (>= 1024px) — DOCKET LIGHT MODE
         ===================================================================== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-white border-r border-zinc-200/80 sticky top-0 h-screen p-5 justify-between shrink-0">
        <div className="space-y-6">
          {/* Avatar + Date + Greeting + Change Status Dropdown */}
          <div className="relative space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <img
                  src={imgScreenshotTrent}
                  alt="Trent Kelly"
                  className="size-11 rounded-full object-cover object-top ring-2 ring-[#F2F2F0]"
                />
                <span
                  className={`absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full ring-2 ring-white ${
                    data?.trentStatus.tone === "busy"
                      ? "bg-[#FFD23F]"
                      : data?.trentStatus.tone === "regional"
                      ? "bg-zinc-400"
                      : data?.trentStatus.tone === "onsite"
                      ? "bg-[#141414]"
                      : "bg-emerald-500"
                  }`}
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-zinc-400 leading-none truncate">
                  {todayDateHeading}
                </p>
                <p className="text-sm font-extrabold text-[#141414] leading-tight truncate mt-1">
                  Good morning, Trent
                </p>
                <p className="text-[11px] font-medium text-zinc-500 truncate mt-0.5">
                  {data?.trentStatus.label || "Adelaide"} · {data?.trentStatus.detail || "Available"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStatusMenuOpen((v) => !v)}
              className="w-full min-h-[36px] px-3.5 rounded-full bg-[#F5F5F3] hover:bg-[#EAEAE6] border border-zinc-200/70 text-xs font-bold text-[#141414] flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <span>Change status</span>
              <AltArrowDownLinear
                size={14}
                className={`text-[#141414] transition-transform ${
                  statusMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {statusMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.12)] border border-zinc-200/80 p-1.5 z-50 space-y-1"
                >
                  <p className="px-2.5 pt-1 pb-0.5 text-[10px] font-mono font-bold uppercase text-zinc-400">
                    Website Live Status
                  </p>
                  {TRENT_STATUS_PRESETS.map((preset) => {
                    const active = data?.trentStatus.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={async () => {
                          setStatusMenuOpen(false);
                          await handleSetTrentStatus(preset);
                        }}
                        className={`w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          active ? "bg-[#FFF3B8] text-[#141414]" : "hover:bg-[#F5F5F3] text-zinc-700"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{preset.label}</p>
                          <p className="text-[10px] opacity-70 truncate">{preset.detail}</p>
                        </div>
                        {active && <CheckCircleBold size={15} className="text-[#141414] shrink-0" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                    active ? "text-white" : "text-zinc-600 hover:bg-[#F5F5F3] hover:text-[#141414]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-bento-nav"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[#141414]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span
                      className={`relative z-10 text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        active ? "bg-[#FFD23F] text-[#141414]" : "bg-[#F2F2F0] text-[#141414]"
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

        <div className="space-y-2">
          <LiveActivityPill
            isOnline={isOnline}
            isSyncing={isRefreshing}
            pendingCount={offlineReports.length}
          />
          <Link
            href="/"
            className="w-full py-2.5 px-4 rounded-xl bg-[#F5F5F3] hover:bg-[#EAEAE6] text-xs font-semibold text-[#141414] flex items-center justify-between"
          >
            <span>Website</span>
            <ArrowRightLinear size={14} />
          </Link>
        </div>
      </aside>

      {/* =====================================================================
          MAIN VISUAL WORKSPACE — DOCKET LIGHT MODE
         ===================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Top Header: Left = Small Avatar + Time Greeting + Short Status & Change ->, Right = Inbox Icon + Count */}
        <header className="sticky top-0 z-30 bg-[#F7F7F5]/95 backdrop-blur-md px-4 sm:px-6 lg:px-8 pt-4 pb-3 flex items-center justify-between gap-3">
          {/* Left: Small Avatar + Morning/Afternoon/Evening Trent + Short Status + Change w/ Right Icon */}
          <div className="relative flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setStatusMenuOpen((v) => !v)}
              aria-label="Change status"
              className="relative size-9 rounded-full shrink-0 cursor-pointer group"
            >
              <img
                src={imgScreenshotTrent}
                alt="Trent Kelly"
                className="size-full rounded-full object-cover object-top ring-2 ring-white shadow-2xs group-hover:ring-[#FFD23F] transition-all"
              />
              <span
                className={`absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-white ${
                  data?.trentStatus.tone === "busy"
                    ? "bg-[#FFD23F]"
                    : data?.trentStatus.tone === "regional"
                    ? "bg-zinc-400"
                    : data?.trentStatus.tone === "onsite"
                    ? "bg-[#141414]"
                    : "bg-emerald-500"
                }`}
              />
            </button>

            <div className="min-w-0">
              <p className="text-sm font-extrabold tracking-tight text-[#141414] leading-tight truncate">
                {activeTab === "home"
                  ? timeGreeting
                  : activeTab === "site"
                  ? "Fleet & Quotes"
                  : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[11px] font-semibold text-zinc-500 truncate">
                  {data?.trentStatus.label || "Adelaide"}
                </span>
                <button
                  type="button"
                  onClick={() => setStatusMenuOpen((v) => !v)}
                  className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-white hover:bg-[#FFF3B8] border border-zinc-200/80 text-[10px] font-bold text-[#141414] transition-colors cursor-pointer shrink-0"
                >
                  <span>Change</span>
                  <ArrowRightLinear size={10} />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {statusMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="absolute left-0 top-full mt-2 w-60 bg-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.14)] border border-zinc-200/80 p-1.5 z-50 space-y-1"
                >
                  <p className="px-2.5 pt-1 pb-0.5 text-[10px] font-mono font-bold uppercase text-zinc-400">
                    Website Live Status
                  </p>
                  {TRENT_STATUS_PRESETS.map((preset) => {
                    const active = data?.trentStatus.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={async () => {
                          setStatusMenuOpen(false);
                          await handleSetTrentStatus(preset);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 cursor-pointer ${
                          active ? "bg-[#FFF3B8] text-[#141414]" : "hover:bg-[#F5F5F3] text-zinc-700"
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold">{preset.label}</p>
                          <p className="text-[10px] opacity-70">{preset.detail}</p>
                        </div>
                        {active && <CheckCircleBold size={15} className="text-[#141414] shrink-0" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Inbox Icon with Notification Count */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("inbox")}
              aria-label="Open Inbox notifications"
              className="relative h-10 px-3.5 rounded-full bg-white hover:bg-[#F5F5F3] border border-zinc-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.04)] inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <InboxUnreadBold size={18} className="text-[#141414]" />
              <span
                className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-mono font-extrabold inline-flex items-center justify-center tabular-nums ${
                  (data?.counters.needsReply || 0) > 0
                    ? "bg-[#EA2027] text-white"
                    : "bg-[#F2F2F0] text-zinc-500"
                }`}
              >
                {data?.counters.needsReply || 0}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 pb-28 lg:pb-24 pt-1 max-w-[1120px] w-full mx-auto">
          {isLoading || !data ? (
            <div className="py-24 text-center text-xs text-zinc-400">Loading...</div>
          ) : (
            <>
              {/* =============================================================
                  TAB 1: HOME (AI TODAY SUMMARY CARD -> CALENDAR -> TOP TASKS)
                 ============================================================= */}
              {activeTab === "home" && bucket && (
                <div className="space-y-4">
                  {/* AI Today Summary Card (Between Top Header & Calendar — Docket Light Mode Style) */}
                  {(() => {
                    const summary = data.checklistSummary || {
                      total: aiSuggestedTodos.length,
                      done: 0,
                      remaining: aiSuggestedTodos.length,
                      urgentRemaining: urgentCount,
                      pct: aiSuggestedTodos.length === 0 ? 100 : 0,
                    };
                    const clampedPct = Math.max(0, Math.min(100, summary.pct));
                    return (
                      <div className="bg-white rounded-[24px] border border-zinc-200/80 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 sm:p-5 space-y-4">
                        {/* Inner Soft Panel: AI Cricket Avatar + Today Summary Text */}
                        <button
                          type="button"
                          onClick={() => setAiModalOpen(true)}
                          className="w-full text-left bg-[#F7F7F5] hover:bg-[#F2F2EE] rounded-[18px] p-3.5 sm:p-4 flex items-center gap-3.5 sm:gap-4 transition-colors cursor-pointer"
                        >
                          <div className="size-14 sm:size-15 rounded-full bg-white ring-2 ring-[#FFD23F] shadow-xs overflow-hidden shrink-0">
                            <img
                              src={imgAiAvatar}
                              alt="Trent AI"
                              className="size-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="text-xs font-semibold text-zinc-400">Today Summary</p>
                            <p className="text-sm sm:text-base font-extrabold text-[#141414] leading-snug">
                              {summary.remaining > 0 ? (
                                <>
                                  {summary.remaining}{" "}
                                  {summary.remaining === 1 ? "task" : "tasks"} left today
                                  {summary.urgentRemaining > 0 ? (
                                    <>
                                      {" "}
                                      —{" "}
                                      <span className="text-red-600">
                                        {summary.urgentRemaining} urgent
                                      </span>{" "}
                                      to handle.
                                    </>
                                  ) : (
                                    " — nothing urgent right now."
                                  )}
                                </>
                              ) : (
                                `All ${summary.total} tasks completed today. Great work, Trent!`
                              )}
                            </p>
                          </div>
                        </button>

                        {/* Striped Progress Status Bar with Obsidian Handle */}
                        <div className="space-y-2 px-0.5">
                          <div className="relative h-6 rounded-xl bg-[#EFEFEB] flex items-center">
                            <div
                              className="h-full rounded-xl transition-all duration-500 ease-out"
                              style={{
                                width: `${clampedPct}%`,
                                backgroundImage:
                                  "repeating-linear-gradient(-45deg, #FFD23F, #FFD23F 7px, #FFE88A 7px, #FFE88A 13px)",
                              }}
                            />
                            {/* Vertical Pill Indicator Handle */}
                            <div
                              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-8 rounded-full bg-[#141414] ring-2 ring-white shadow-xs transition-all duration-500 ease-out"
                              style={{
                                left: `${Math.max(2, Math.min(98, clampedPct))}%`,
                              }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
                            <span>
                              {summary.done} of {summary.total} done
                            </span>
                            <span className="font-mono font-bold text-[#141414]">
                              {clampedPct}%
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* "Your day" Docket Timeline Bar + Interactive 7-Day Calendar Card */}
                  <div className="bg-white rounded-[22px] border border-zinc-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.025)] p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-zinc-500">Your day</span>
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-semibold text-[#141414]">
                          {data.counters.activeBookings} calls · {Math.max(0, 5 - data.blackoutDates.length)} open days
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab("schedule")}
                          className="text-[11px] font-bold text-zinc-400 hover:text-[#141414] cursor-pointer"
                        >
                          Manage
                        </button>
                      </div>
                    </div>

                    {/* Docket Horizontal Time-Block Track (8 .. 6) */}
                    <div className="space-y-2">
                      <div className="relative h-9 rounded-xl bg-[#F4F4F1] p-1 grid grid-cols-12 gap-1 items-center">
                        <div className="col-span-2 h-full rounded-lg bg-[#E4E4DF]" title="Morning calls" />
                        <div className="col-span-3 h-full rounded-lg bg-[#FFD23F]" title="Field & turf focus" />
                        <div className="col-span-1" />
                        <div className="col-span-2 h-full rounded-lg bg-[#141414]" title="Priority tasks" />
                        <div className="col-span-2 h-full rounded-lg bg-[#E4E4DF]" title="Afternoon slots" />
                        <div className="col-span-2" />
                        {/* Live vertical time needle */}
                        <div className="pointer-events-none absolute top-[-3px] bottom-[-3px] left-[36%] w-[2px] bg-[#141414] flex flex-col items-center">
                          <span className="size-2 rounded-full bg-[#141414] -mt-1" />
                        </div>
                      </div>
                      <div className="flex justify-between px-1 text-[10px] font-mono text-zinc-400">
                        <span>8</span>
                        <span>10</span>
                        <span>12</span>
                        <span>2</span>
                        <span>4</span>
                        <span>6</span>
                        <span>8</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 pt-0.5 text-[11px] font-medium text-zinc-500">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2 rounded-xs bg-[#D4D4CE]" />
                          {data.counters.activeBookings} calls
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2 rounded-xs bg-[#FFD23F]" />
                          Field focus
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2 rounded-xs bg-[#141414]" />
                          {aiSuggestedTodos.length} tasks
                        </span>
                      </div>
                    </div>

                    {/* Interactive 7-Day Strip */}
                    <div className="grid grid-cols-7 gap-1.5 pt-1 border-t border-zinc-100">
                      {calendarStrip.map((d) => {
                        const hasCall = data.bookings.some(
                          (b) => b.status === "confirmed" && b.date === d.iso
                        );
                        const isBlackout = data.blackoutDates.includes(d.iso);
                        const isSelected = selectedCalDate === d.iso;
                        return (
                          <button
                            key={d.iso}
                            type="button"
                            onClick={() =>
                              setSelectedCalDate((prev) => (prev === d.iso ? "" : d.iso))
                            }
                            className={`py-2 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                              isSelected
                                ? "bg-[#141414] text-white"
                                : d.isToday
                                ? "bg-[#FFD23F] text-[#141414]"
                                : "bg-[#F7F7F5] text-[#141414] hover:bg-[#EFEFEB]"
                            }`}
                          >
                            <span className="text-[9px] font-semibold opacity-70">
                              {d.dayName}
                            </span>
                            <span className="text-xs font-extrabold">{d.dayNum}</span>
                            <span
                              className={`size-1.5 rounded-full ${
                                isBlackout
                                  ? "bg-red-500"
                                  : hasCall
                                  ? isSelected
                                    ? "bg-[#FFD23F]"
                                    : "bg-[#141414]"
                                  : "bg-transparent"
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>

                    {/* Booked Calls for Selected Day */}
                    {data.bookings.filter(
                      (b) =>
                        b.status === "confirmed" &&
                        (!selectedCalDate || b.date === selectedCalDate)
                    ).length > 0 && (
                      <div className="space-y-1.5">
                        {data.bookings
                          .filter(
                            (b) =>
                              b.status === "confirmed" &&
                              (!selectedCalDate || b.date === selectedCalDate)
                          )
                          .slice(0, 3)
                          .map((b) => (
                            <div
                              key={b.id}
                              className="px-3 py-2.5 rounded-xl bg-[#F7F7F5] flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#141414] truncate">{b.name}</p>
                                <p className="text-[11px] text-zinc-500 truncate">{b.organization}</p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-[11px] font-mono font-bold text-[#141414]">{b.date}</p>
                                <p className="text-[10px] font-mono text-zinc-500">{b.time}</p>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* Signature Docket "Top 3 that move the day" Priority Task List */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between px-0.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#141414] text-white text-[11px] font-extrabold">
                          Top {Math.max(1, Math.min(3, aiSuggestedTodos.length || 3))}
                        </span>
                        <span className="text-xs font-medium text-zinc-500">
                          that move the day
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAiModalOpen(true)}
                        className="text-xs font-bold text-zinc-500 hover:text-[#141414] cursor-pointer"
                      >
                        Open AI
                      </button>
                    </div>

                    {(data.dailyChecklist && data.dailyChecklist.length > 0) ? (
                      <div className="space-y-2">
                        {data.dailyChecklist.slice(0, 5).map((item, idx) => (
                          <div
                            key={item.id}
                            className="bg-white hover:border-zinc-300 rounded-[20px] border border-zinc-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.02)] px-4 py-3.5 flex items-center justify-between gap-3 transition-colors"
                          >
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleChecklistItem(item.source, item.sourceId, !item.done)
                                }
                                aria-label={item.done ? "Mark undone" : "Mark done"}
                                className={`mt-0.5 size-5 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                  item.done
                                    ? "bg-[#141414] text-white"
                                    : "border-2 border-zinc-300 hover:border-[#141414]"
                                }`}
                              >
                                {item.done && <CheckCircleBold size={14} />}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (item.source === "chat" || item.source === "email" || item.source === "linkedin") {
                                    setActiveTab("inbox");
                                    setInboxChannel(item.source);
                                    setOpenThreadId(item.sourceId);
                                  } else if (item.source === "booking") {
                                    setActiveTab("schedule");
                                  } else if (item.source === "quote") {
                                    setActiveTab("site");
                                    setSiteSubTab("quotes");
                                  }
                                }}
                                className="min-w-0 flex-1 text-left space-y-1 cursor-pointer"
                              >
                                <p
                                  className={`text-sm font-bold leading-snug ${
                                    item.done ? "line-through text-zinc-400" : "text-[#141414]"
                                  }`}
                                >
                                  {idx === 0 && !item.done ? (
                                    <span className="bg-[#FFE266] px-1.5 py-0.5 rounded-md box-decoration-clone">
                                      {item.title}
                                    </span>
                                  ) : (
                                    item.title
                                  )}
                                </p>
                                <p className="text-[11px] text-zinc-500 flex items-center gap-1.5 truncate">
                                  <ClockCircleLinear size={12} className="shrink-0" />
                                  <span
                                    className={`size-1.5 rounded-full shrink-0 ${
                                      item.done
                                        ? "bg-emerald-500"
                                        : item.priority === "urgent"
                                        ? "bg-red-500"
                                        : "bg-[#FFD23F]"
                                    }`}
                                  />
                                  <span className="font-semibold text-zinc-600 capitalize">
                                    {item.source}
                                  </span>
                                  <span>·</span>
                                  <span className="truncate">{item.subtitle}</span>
                                </p>
                              </button>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold shrink-0 ${
                                item.done
                                  ? "bg-[#F2F2F0] text-zinc-400"
                                  : item.priority === "urgent"
                                  ? "bg-[#141414] text-white"
                                  : "bg-[#F2F2F0] text-zinc-600"
                              }`}
                            >
                              {item.done ? "Done" : item.priority === "urgent" ? "P1" : "P2"}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-white rounded-[20px] border border-zinc-200/80 px-4 py-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <CheckCircleBold size={20} className="text-[#141414]" />
                          <p className="text-sm font-bold text-[#141414]">
                            All caught up — no urgent tasks right now
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setAiModalOpen(true)}
                          className="text-xs font-bold text-zinc-500 hover:text-[#141414] cursor-pointer"
                        >
                          Ask AI
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Quick Field Actions — Clean White/Gold/Obsidian Docket Pills */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPostJobOpen(true)}
                      className="bg-white hover:border-zinc-300 border border-zinc-200/80 rounded-2xl p-2.5 pr-3.5 flex items-center justify-between gap-2 shadow-[0_2px_8px_rgba(0,0,0,0.02)] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="size-9 rounded-xl bg-[#FFD23F] text-[#141414] flex items-center justify-center shrink-0">
                          <CameraAddBold size={17} />
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#141414] truncate">
                          Post a Job
                        </span>
                      </span>
                      <ArrowRightLinear size={15} className="text-zinc-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setPitchReportOpen(true)}
                      className="bg-white hover:border-zinc-300 border border-zinc-200/80 rounded-2xl p-2.5 pr-3.5 flex items-center justify-between gap-2 shadow-[0_2px_8px_rgba(0,0,0,0.02)] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="size-9 rounded-xl bg-[#141414] text-white flex items-center justify-center shrink-0">
                          <DocumentTextBold size={17} />
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#141414] truncate">
                          Pitch Report
                        </span>
                      </span>
                      <ArrowRightLinear size={15} className="text-zinc-400 shrink-0" />
                    </button>
                  </div>

                  {/* Clean Docket Metric Tiles */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab("inbox")}
                      className="bg-white hover:border-zinc-300 rounded-[20px] border border-zinc-200/80 p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.02)] cursor-pointer transition-colors"
                    >
                      <p className="text-[11px] font-semibold text-zinc-500">Unread Messages</p>
                      <p className="text-2xl font-extrabold text-[#141414] mt-1">
                        {data.counters.needsReply}
                      </p>
                      <p className="text-[10px] text-zinc-400 mt-1">
                        {data.counters.unreadChats} chat · {data.counters.unreadEmails} mail ·{" "}
                        {data.counters.unreadLinkedIn} LI
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("schedule")}
                      className="bg-white hover:border-zinc-300 rounded-[20px] border border-zinc-200/80 p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.02)] cursor-pointer transition-colors"
                    >
                      <p className="text-[11px] font-semibold text-zinc-500">Upcoming Calls</p>
                      <p className="text-2xl font-extrabold text-[#141414] mt-1">
                        {data.counters.activeBookings}
                      </p>
                      <p className="text-[10px] text-zinc-400 mt-1">30-min consultations</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab("site");
                        setSiteSubTab("quotes");
                      }}
                      className="bg-white hover:border-zinc-300 rounded-[20px] border border-zinc-200/80 p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.02)] cursor-pointer transition-colors"
                    >
                      <p className="text-[11px] font-semibold text-zinc-500">Equipment Quotes</p>
                      <p className="text-2xl font-extrabold text-[#141414] mt-1">
                        {data.counters.newQuotes}
                      </p>
                      <p className="text-[10px] text-zinc-400 mt-1">
                        {data.machinery.length} models in fleet
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("field")}
                      className="bg-white hover:border-zinc-300 rounded-[20px] border border-zinc-200/80 p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.02)] cursor-pointer transition-colors"
                    >
                      <p className="text-[11px] font-semibold text-zinc-500">Latest Pitch Test</p>
                      <p className="text-2xl font-extrabold text-[#141414] mt-1">
                        {latestReport?.cleggCiv.replace(/\D/g, "") || "285"}{" "}
                        <span className="text-xs font-medium text-zinc-400">CIV</span>
                      </p>
                      <p className="text-[10px] text-zinc-400 mt-1">
                        Moisture {latestReport?.moisturePct || "24.5%"}
                      </p>
                    </button>
                  </div>

                  {/* Analytics Row — Docket Monochrome Bar Charts */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {/* Website Visitors Card (Docket "Tasks by day" Monochrome Bar Style) */}
                    <div className="bg-white rounded-[22px] border border-zinc-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.025)] p-5 flex flex-col justify-between gap-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-[#141414]">Website Visitors</p>
                          <p className="text-[11px] text-zinc-400">
                            {bucket.pageViews} page views
                          </p>
                        </div>
                        <div className="inline-flex p-0.5 rounded-full bg-[#F4F4F1]">
                          {(["today", "week"] as const).map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => setAnalyticsRange(r)}
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                                analyticsRange === r
                                  ? "bg-[#141414] text-white"
                                  : "text-zinc-500"
                              }`}
                            >
                              {r === "today" ? "24h" : "7d"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-extrabold tracking-tight text-[#141414]">
                          {bucket.uniqueVisitors}
                        </span>
                        <span className="text-xs font-semibold text-zinc-400">
                          unique visitors
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                          Top Regions
                        </p>
                        <div className="grid grid-cols-5 items-end gap-2.5 h-16">
                          {(bucket.topLocations.length > 0
                            ? bucket.topLocations.slice(0, 5)
                            : [{ label: "SA", count: 1 }]
                          ).map((loc) => {
                            const isPeak = loc.count === maxLocCount;
                            return (
                              <div
                                key={loc.label}
                                className="flex flex-col items-center gap-1.5 h-full justify-end"
                              >
                                <div
                                  className={`w-full rounded-lg ${
                                    isPeak ? "bg-[#141414]" : "bg-[#E8E8E4]"
                                  }`}
                                  style={{
                                    height: `${Math.max(24, (loc.count / maxLocCount) * 100)}%`,
                                  }}
                                />
                                <span className="text-[9px] font-mono text-zinc-500 truncate w-full text-center">
                                  {loc.label.split("·")[1]?.trim().slice(0, 6) ||
                                    loc.label.slice(0, 6)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Most Visited Pages — Clean Docket Progress Bars */}
                    <div className="bg-white rounded-[22px] border border-zinc-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.025)] p-5 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xs font-bold text-[#141414]">Most Visited Pages</h3>
                          <p className="text-[11px] text-zinc-400">
                            {analyticsRange === "today" ? "Today (24h)" : "Past 7 days"}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-[#FFF3B8] text-[#141414] text-[10px] font-bold">
                          Live
                        </span>
                      </div>
                      {bucket.topPages.slice(0, 5).map((pg, idx) => (
                        <div key={pg.label} className="space-y-1">
                          <div className="flex justify-between text-xs gap-2">
                            <span className="font-mono text-zinc-700 truncate">{pg.label}</span>
                            <span className="font-mono font-bold text-[#141414]">{pg.count}</span>
                          </div>
                          <div className="h-2 rounded-full bg-[#F4F4F1] overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                idx === 0 ? "bg-[#FFD23F]" : "bg-[#141414]"
                              }`}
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
                  TAB 2: INBOX
                 ============================================================= */}
              {activeTab === "inbox" && (
                <div className="space-y-4">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {[
                      { id: "chat" as const, label: `Chat (${data.conversations.length})` },
                      { id: "email" as const, label: `Email (${data.emails.length})` },
                      { id: "linkedin" as const, label: `LinkedIn (${data.linkedin.length})` },
                      { id: "bot" as const, label: "AI Rules" },
                    ].map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          setInboxChannel(ch.id);
                          setOpenThreadId(null);
                          setDraftReply("");
                        }}
                        className={`min-h-[40px] px-4 rounded-full text-xs font-bold shrink-0 cursor-pointer ${
                          inboxChannel === ch.id ? "bg-[#121212] text-white" : "bg-white text-zinc-700"
                        }`}
                      >
                        {ch.label}
                      </button>
                    ))}
                  </div>

                  {inboxChannel === "bot" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white border border-zinc-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.025)] rounded-[22px] p-5 space-y-3">
                        <h3 className="text-sm font-extrabold">Approved Answers</h3>
                        <ul className="space-y-2">
                          {data.botControls.approvedAnswers.map((ans, idx) => (
                            <li
                              key={idx}
                              className="p-3 rounded-2xl bg-white/85 text-xs flex justify-between gap-2"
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
                            placeholder="Add rule..."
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

                      <div className="bg-white rounded-[28px] p-5 space-y-3">
                        <h3 className="text-sm font-extrabold">Blocked Topics</h3>
                        <ul className="space-y-2">
                          {data.botControls.blockedTopics.map((topic, idx) => (
                            <li key={idx} className="p-3 rounded-2xl bg-red-50 text-xs text-red-900">
                              {topic}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div
                        className={`md:col-span-5 space-y-2.5 ${
                          openThreadId ? "hidden md:block" : "block"
                        }`}
                      >
                        {inboxChannel === "chat" &&
                          (data.conversations.length === 0 ? (
                            <div className="bg-white rounded-[24px] p-6 text-center text-xs text-zinc-400">
                              No chats yet.
                            </div>
                          ) : (
                            data.conversations.map((c) => {
                              const lastMsg = c.messages[c.messages.length - 1];
                              const name = c.visitorName || `Visitor · ${c.id.slice(-5)}`;
                              const isDone = c.unreadByTrent === 0;
                              return (
                                <div
                                  key={c.id}
                                  className={`w-full p-3.5 rounded-[20px] flex items-start gap-2.5 transition-colors ${
                                    openThreadId === c.id
                                      ? "bg-[#FFF3B8] border border-[#FFD23F]"
                                      : "bg-white border border-zinc-200/75"
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleChecklistItem("chat", c.id, !isDone)
                                    }
                                    aria-label={isDone ? "Mark chat unread" : "Mark chat done"}
                                    className={`mt-0.5 size-5 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                      isDone
                                        ? "bg-[#141414] text-white"
                                        : "border-2 border-zinc-300 hover:border-[#141414]"
                                    }`}
                                  >
                                    {isDone && <CheckCircleBold size={13} />}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openThreadWithDraft("chat", c.id, name, lastMsg?.content || "")
                                    }
                                    className="flex-1 min-w-0 text-left cursor-pointer"
                                  >
                                    <div className="flex justify-between gap-2">
                                      <span
                                        className={`text-xs font-bold truncate ${
                                          isDone ? "line-through text-zinc-400" : "text-[#141414]"
                                        }`}
                                      >
                                        {name}
                                      </span>
                                      <span className="text-[10px] font-mono text-zinc-400">
                                        {timeAgo(c.updatedAt)}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-zinc-500 line-clamp-1 mt-1">
                                      {lastMsg?.content || "Chat"}
                                    </p>
                                  </button>
                                </div>
                              );
                            })
                          ))}

                        {inboxChannel === "email" &&
                          data.emails.map((em) => {
                            const isDone = em.status === "replied";
                            return (
                              <div
                                key={em.id}
                                className={`w-full p-3.5 rounded-[20px] flex items-start gap-2.5 transition-colors ${
                                  openThreadId === em.id
                                    ? "bg-[#FFF3B8] border border-[#FFD23F]"
                                    : "bg-white border border-zinc-200/75"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleChecklistItem("email", em.id, !isDone)
                                  }
                                  aria-label={isDone ? "Mark email unread" : "Mark email done"}
                                  className={`mt-0.5 size-5 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                    isDone
                                      ? "bg-[#141414] text-white"
                                      : "border-2 border-zinc-300 hover:border-[#141414]"
                                  }`}
                                >
                                  {isDone && <CheckCircleBold size={13} />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openThreadWithDraft(
                                      "email",
                                      em.id,
                                      em.fromName,
                                      em.messages[em.messages.length - 1]?.body || em.subject
                                    )
                                  }
                                  className="flex-1 min-w-0 text-left cursor-pointer"
                                >
                                  <div className="flex justify-between gap-2">
                                    <span
                                      className={`text-xs font-bold truncate ${
                                        isDone ? "line-through text-zinc-400" : "text-[#141414]"
                                      }`}
                                    >
                                      {em.fromName}
                                    </span>
                                    <span className="text-[10px] font-mono text-zinc-400">
                                      {timeAgo(em.updatedAt)}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-zinc-600 truncate mt-0.5">
                                    {em.subject}
                                  </p>
                                </button>
                              </div>
                            );
                          })}

                        {inboxChannel === "linkedin" &&
                          data.linkedin.map((li) => {
                            const isDone = li.status === "replied";
                            return (
                              <div
                                key={li.id}
                                className={`w-full p-3.5 rounded-[20px] flex items-start gap-2.5 transition-colors ${
                                  openThreadId === li.id
                                    ? "bg-[#FFF3B8] border border-[#FFD23F]"
                                    : "bg-white border border-zinc-200/75"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleChecklistItem("linkedin", li.id, !isDone)
                                  }
                                  aria-label={isDone ? "Mark LinkedIn unread" : "Mark LinkedIn done"}
                                  className={`mt-0.5 size-5 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                    isDone
                                      ? "bg-[#141414] text-white"
                                      : "border-2 border-zinc-300 hover:border-[#141414]"
                                  }`}
                                >
                                  {isDone && <CheckCircleBold size={13} />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    openThreadWithDraft(
                                      "linkedin",
                                      li.id,
                                      li.senderName,
                                      li.messages[li.messages.length - 1]?.body || ""
                                    )
                                  }
                                  className="flex-1 min-w-0 text-left cursor-pointer"
                                >
                                  <div className="flex justify-between gap-2">
                                    <span
                                      className={`text-xs font-bold truncate ${
                                        isDone ? "line-through text-zinc-400" : "text-[#141414]"
                                      }`}
                                    >
                                      {li.senderName}
                                    </span>
                                    <span className="text-[10px] font-mono text-zinc-400">
                                      {timeAgo(li.updatedAt)}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-zinc-600 truncate mt-0.5">
                                    {li.company}
                                  </p>
                                </button>
                              </div>
                            );
                          })}
                      </div>

                      <div
                        className={`md:col-span-7 bg-white rounded-[28px] flex flex-col overflow-hidden min-h-[460px] ${
                          openThreadId ? "flex" : "hidden md:flex"
                        }`}
                      >
                        {!activeChat && !activeEmail && !activeLinkedIn ? (
                          <div className="flex-1 flex items-center justify-center p-8 text-xs text-zinc-400">
                            Select a conversation
                          </div>
                        ) : (
                          <>
                            <div className="px-4 py-3 border-b border-zinc-100 flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => setOpenThreadId(null)}
                                className="md:hidden size-9 rounded-full bg-[#F3F4F6] flex items-center justify-center cursor-pointer"
                              >
                                <AltArrowLeftLinear size={18} />
                              </button>
                              <p className="text-sm font-extrabold truncate">
                                {activeChat &&
                                  (activeChat.visitorName || `Visitor · ${activeChat.id.slice(-5)}`)}
                                {activeEmail && activeEmail.fromName}
                                {activeLinkedIn && activeLinkedIn.senderName}
                              </p>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#F7F8FA] max-h-[280px]">
                              {activeChat?.messages.map((m) => (
                                <div
                                  key={m.id}
                                  className={`p-3 rounded-2xl text-xs ${
                                    m.role === "user"
                                      ? "bg-white mr-8"
                                      : m.role === "trent"
                                      ? "bg-[#121212] text-white ml-8"
                                      : "bg-[#FFF3B8] ml-8"
                                  }`}
                                >
                                  {m.content}
                                </div>
                              ))}
                              {activeEmail?.messages.map((m) => (
                                <div
                                  key={m.id}
                                  className={`p-3 rounded-2xl text-xs ${
                                    m.sender === "client"
                                      ? "bg-white mr-6"
                                      : "bg-[#121212] text-white ml-6"
                                  }`}
                                >
                                  {m.body}
                                </div>
                              ))}
                              {activeLinkedIn?.messages.map((m) => (
                                <div
                                  key={m.id}
                                  className={`p-3 rounded-2xl text-xs ${
                                    m.sender === "contact"
                                      ? "bg-white mr-6"
                                      : "bg-[#121212] text-white ml-6"
                                  }`}
                                >
                                  {m.body}
                                </div>
                              ))}
                              <div ref={chatScrollRef} />
                            </div>

                            <div className="p-4 bg-[#F7F7F5] border-t border-zinc-200/70 space-y-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-extrabold inline-flex items-center gap-1">
                                  <MagicStick3Bold size={13} />
                                  <span>{isDrafting ? "Drafting..." : "AI Draft"}</span>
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
                                        "Shorter"
                                      );
                                    }}
                                    className="px-2.5 py-1 rounded-full bg-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <RestartBold size={12} className={isDrafting ? "animate-spin" : ""} />
                                    <span>Retry</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      startVoiceDictation((t) =>
                                        setDraftReply((prev) => (prev ? `${prev} ${t}` : t))
                                      )
                                    }
                                    className="px-2.5 py-1 rounded-full bg-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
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
                                className="w-full bg-white rounded-2xl p-3 text-xs outline-none resize-none"
                              />

                              {activeLinkedIn ? (
                                <CopyButton
                                  text={draftReply}
                                  label="Copy & Open LinkedIn ↗"
                                  copiedLabel="Copied!"
                                  onAfterCopy={() => {
                                    handleSendReply();
                                    window.open(activeLinkedIn.profileUrl, "_blank", "noopener");
                                  }}
                                  className="w-full !rounded-full"
                                />
                              ) : (
                                <LoadingButton
                                  onClick={handleSendReply}
                                  idleLabel="Send"
                                  loadingLabel="Sending..."
                                  successLabel="Sent!"
                                  icon={<PlainBold size={15} />}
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
                  TAB 3: FIELD
                 ============================================================= */}
              {activeTab === "field" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setPostJobOpen(true)}
                      className="bg-white border border-zinc-200/80 hover:border-[#141414] shadow-[0_2px_8px_rgba(0,0,0,0.02)] rounded-[20px] p-4 text-left space-y-2 cursor-pointer transition-colors"
                    >
                      <div className="size-10 rounded-full bg-white flex items-center justify-center">
                        <CameraAddBold size={19} />
                      </div>
                      <p className="text-sm font-extrabold">Post a Job</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPitchReportOpen(true)}
                      className="bg-white border border-zinc-200/80 hover:border-[#141414] shadow-[0_2px_8px_rgba(0,0,0,0.02)] rounded-[20px] p-4 text-left space-y-2 cursor-pointer transition-colors"
                    >
                      <div className="size-10 rounded-full bg-white flex items-center justify-center">
                        <DocumentTextBold size={19} />
                      </div>
                      <p className="text-sm font-extrabold">Pitch Report</p>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {allPitchReports.map((rep) => (
                      <div key={rep.id} className="bg-white rounded-[24px] p-4 space-y-3">
                        <div className="flex justify-between gap-2">
                          <p className="text-sm font-extrabold">{rep.venue}</p>
                          <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#F4F4F1] font-bold">
                            {rep.offlinePending ? "Queued" : rep.date}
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
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 4: SCHEDULE
                 ============================================================= */}
              {activeTab === "schedule" && (
                <div className="space-y-4">
                  <div className="bg-white border border-zinc-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.025)] rounded-[22px] p-5 space-y-3">
                    <h3 className="text-sm font-extrabold">Blackout Dates</h3>
                    <div className="flex flex-wrap gap-2">
                      {upcomingWeekdays.map((day) => {
                        const isBlocked = data.blackoutDates.includes(day.iso);
                        return (
                          <button
                            key={day.iso}
                            type="button"
                            onClick={() => handleToggleBlackout(day.iso)}
                            className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold cursor-pointer ${
                              isBlocked
                                ? "bg-red-600 text-white line-through"
                                : "bg-white text-[#121212]"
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

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {filteredBookings.map((b) => {
                      const isDone = b.status === "completed";
                      return (
                      <div key={b.id} className="bg-white border border-zinc-200/80 rounded-[22px] p-4 space-y-3">
                        <div className="flex justify-between items-center gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {b.status !== "cancelled" && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleChecklistItem("booking", b.id, !isDone)
                                }
                                aria-label={isDone ? "Mark call confirmed" : "Mark call completed"}
                                className={`size-5 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                  isDone
                                    ? "bg-[#141414] text-white"
                                    : "border-2 border-zinc-300 hover:border-[#141414]"
                                }`}
                              >
                                {isDone && <CheckCircleBold size={13} />}
                              </button>
                            )}
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F3] text-xs font-mono font-bold truncate">
                              <ClockCircleLinear size={13} />
                              {b.date} · {b.time}
                            </span>
                          </div>
                          <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-[#FFF3B8] shrink-0">
                            {b.status}
                          </span>
                        </div>
                        <div>
                          <p className={`text-sm font-extrabold ${isDone ? "line-through text-zinc-400" : "text-[#141414]"}`}>
                            {b.name}
                          </p>
                          <p className="text-xs text-zinc-500">{b.organization}</p>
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
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDialog({
                                  title: "Cancel Booking?",
                                  message: `Cancel the consultation with ${b.name} (${b.date} · ${b.time})? This will reopen the time slot.`,
                                  confirmLabel: "Yes, Cancel",
                                  onConfirm: async () => {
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
                                  },
                                })
                              }
                              className="min-h-[46px] px-4 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold text-xs sm:text-sm cursor-pointer transition-colors"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 5: FLEET, QUOTES & SITE
                 ============================================================= */}
              {activeTab === "site" && (
                <div className="space-y-4">
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {[
                      { id: "fleet" as const, label: `Fleet (${data.machinery.length})` },
                      { id: "quotes" as const, label: `Quotes (${data.quotes.length})` },
                      { id: "content" as const, label: "Site Edit" },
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
                    <div className="space-y-3.5">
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
                            placeholder="Search machinery..."
                            className="w-full min-h-[44px] bg-white rounded-full pl-10 pr-4 text-xs outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSlug(null);
                            setMachineForm(EMPTY_MACHINE_FORM);
                            setMachineModalOpen(true);
                          }}
                          className="min-h-[44px] px-4 rounded-full bg-[#FFD23F] text-[#121212] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <AddCircleBold size={17} />
                          <span>Add</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {filteredMachinery.map((item) => (
                          <div key={item.slug} className="bg-white rounded-[24px] p-4 space-y-3">
                            <div className="flex items-start gap-3">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="size-16 rounded-2xl object-cover shrink-0 bg-[#F3F4F6]"
                              />
                              <div className="min-w-0">
                                <span className="text-[10px] font-mono text-zinc-500">
                                  {item.modelCode}
                                </span>
                                <h4 className="text-xs sm:text-sm font-extrabold">{item.name}</h4>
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
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDialog({
                                    title: "Delete Machinery?",
                                    message: `Remove "${item.name}" (${item.modelCode}) from your fleet catalog and website showroom?`,
                                    confirmLabel: "Yes, Delete",
                                    onConfirm: () => handleDeleteMachine(item.slug),
                                  })
                                }
                                className="min-h-[40px] px-4 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold cursor-pointer transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {siteSubTab === "quotes" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {data.quotes.map((q) => (
                        <div key={q.id} className="bg-white rounded-[24px] p-4 space-y-3">
                          <div className="flex justify-between">
                            <p className="text-sm font-extrabold">{q.name}</p>
                            <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#FFD23F]">
                              {q.status}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-500">{q.organization}</p>
                          <input
                            type="text"
                            value={quotePrices[q.id] ?? q.quotedPrice ?? ""}
                            onChange={(e) =>
                              setQuotePrices((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder="POA price..."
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
                              idleLabel="Quoted"
                              successLabel="Saved"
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
                    <div className="space-y-4">
                      <div className="bg-white rounded-[28px] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] space-y-4">
                        <div>
                          <h3 className="text-base font-extrabold text-[#121212]">
                            Request a Site Edit
                          </h3>
                          <p className="text-xs text-zinc-500 mt-0.5">
                            Send your change request directly to Method &amp; Motion.
                          </p>
                        </div>

                        {/* Section Pills */}
                        <div className="flex flex-wrap gap-1.5">
                          {["Homepage", "Bio & Career", "Machinery", "Contact", "Other"].map(
                            (sec) => (
                              <button
                                key={sec}
                                type="button"
                                onClick={() => setSiteEditSection(sec)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                                  siteEditSection === sec
                                    ? "bg-[#121212] text-white"
                                    : "bg-[#F3F4F6] text-zinc-700 hover:bg-zinc-200"
                                }`}
                              >
                                {sec}
                              </button>
                            )
                          )}
                        </div>

                        {/* Request Input + Speak Button */}
                        <div className="relative">
                          <textarea
                            rows={4}
                            value={siteEditRequest}
                            onChange={(e) => setSiteEditRequest(e.target.value)}
                            placeholder="Describe what you'd like Method & Motion to update..."
                            className="w-full bg-[#F3F4F6] focus:bg-white border border-transparent focus:border-[#121212] rounded-2xl p-4 pr-14 text-xs sm:text-sm outline-none resize-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              startVoiceDictation((t) =>
                                setSiteEditRequest((prev) => (prev ? `${prev} ${t}` : t))
                              )
                            }
                            aria-label="Speak request"
                            className={`absolute right-3 top-3 size-10 rounded-full flex items-center justify-center cursor-pointer ${
                              isListeningVoice
                                ? "bg-red-500 text-white"
                                : "bg-[#FFD23F] text-[#121212]"
                            }`}
                          >
                            <MicrophoneBold size={18} />
                          </button>
                        </div>

                        <LoadingButton
                          onClick={handleSubmitSiteEditRequest}
                          idleLabel="Send to Method & Motion"
                          loadingLabel="Sending..."
                          successLabel="Sent to Method & Motion!"
                          icon={<PlainBold size={16} />}
                          variant="primary"
                          disabled={!siteEditRequest.trim()}
                          className="w-full !rounded-full"
                        />
                      </div>

                      {/* Submitted Requests Log */}
                      {(data.siteEditRequests || []).length > 0 && (
                        <div className="space-y-2.5">
                          <p className="text-xs font-extrabold text-zinc-500 uppercase tracking-wider px-1">
                            Sent to Method &amp; Motion ({data.siteEditRequests.length})
                          </p>
                          {data.siteEditRequests.map((req) => (
                            <div
                              key={req.id}
                              className="bg-white rounded-[22px] p-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#FFF3B8] text-[#1E3A1E]">
                                  {req.section} · Sent
                                </span>
                                <span className="text-[10px] font-mono text-zinc-400">
                                  {timeAgo(req.createdAt)}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-[#121212] leading-relaxed">
                                {req.request}
                              </p>
                            </div>
                          ))}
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
          DISMISSIBLE FLOATING PWA INSTALL BAR (Above Bottom Dock)
         ===================================================================== */}
      <AnimatePresence>
        {installPrompt && !installBannerDismissed && !aiModalOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="fixed bottom-[86px] inset-x-0 z-30 px-4 flex justify-center pointer-events-none"
          >
            <div className="pointer-events-auto w-full max-w-[380px] bg-[#141414] text-white rounded-full pl-4 pr-2 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.24)] flex items-center justify-between gap-2.5">
              <div className="min-w-0">
                <p className="text-xs font-extrabold truncate">Install Trent Admin App</p>
                <p className="text-[10px] text-zinc-400 truncate">Add to Home Screen for quick access</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    await installPrompt.prompt();
                    await installPrompt.userChoice;
                    setInstallPrompt(null);
                  }}
                  className="px-3.5 py-1.5 rounded-full bg-[#FFD23F] hover:bg-[#f6c524] text-[#141414] text-xs font-extrabold cursor-pointer transition-colors"
                >
                  Install
                </button>
                <button
                  type="button"
                  onClick={() => setInstallBannerDismissed(true)}
                  aria-label="Hide install banner"
                  className="size-8 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                >
                  <CloseCircleLinear size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          FLOATING DARK PILL BOTTOM DOCK (DOCKET STYLE!) + AI AVATAR BUTTON
         ===================================================================== */}
      <div className="fixed bottom-4 inset-x-0 z-40 px-4 flex items-center justify-center lg:justify-end lg:px-7 pointer-events-none">
        <div className="flex items-center gap-2.5 w-full max-w-[420px] lg:w-auto pointer-events-auto">
          {/* Signature Docket Dark Obsidian Floating Pill Bottom Nav */}
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden flex-1 bg-[#18181B] text-white rounded-full px-1.5 py-1.5 shadow-[0_14px_38px_-6px_rgba(0,0,0,0.28)] flex items-center justify-between gap-1"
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
                  className={`relative h-11 rounded-full flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    active ? "px-3.5 text-[#141414]" : "flex-1 text-zinc-400 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-docket-nav-pill"
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                      className="absolute inset-0 rounded-full bg-white shadow-xs"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {item.icon}
                    {active && <span className="text-xs font-extrabold">{item.label}</span>}
                  </span>
                  {item.badge && !active ? (
                    <span className="absolute top-1 right-2 z-20 min-w-4 h-4 px-1 rounded-full bg-[#FFD23F] text-[#141414] text-[9px] font-mono font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Prominent Floating AI Assistant Avatar Button + Greeting Chat Bubble */}
          <div className="relative shrink-0 flex items-center">
            <AnimatePresence>
              {!aiModalOpen && !aiBubbleDismissed && aiSuggestedTodos.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className="absolute bottom-[68px] right-0 w-[236px] sm:w-[260px] bg-white rounded-2xl rounded-br-sm p-3 pr-7 shadow-[0_14px_36px_rgba(0,0,0,0.14)] border border-zinc-200/80 text-left"
                >
                  <button
                    type="button"
                    onClick={() => setAiBubbleDismissed(true)}
                    aria-label="Dismiss greeting"
                    className="absolute top-2 right-2 text-zinc-400 hover:text-black cursor-pointer"
                  >
                    <CloseCircleLinear size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiModalOpen(true)}
                    className="w-full text-left space-y-1 cursor-pointer"
                  >
                    <p className="text-xs font-extrabold text-[#141414] leading-snug">
                      Hi Trent! {aiSuggestedTodos.length} tasks today
                    </p>
                    <p className="text-[11px] text-zinc-500 leading-snug">
                      <span className="font-bold text-red-600">{urgentCount} urgent</span> ·{" "}
                      <span className="font-medium text-zinc-500">{laterCount} can wait</span>
                    </p>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.93 }}
              onClick={() => setAiModalOpen(true)}
              aria-label="Open Personal AI Assistant"
              className="relative size-14 rounded-full p-0.5 bg-[#FFD23F] shadow-[0_12px_28px_-4px_rgba(20,20,20,0.28),0_0_0_3px_rgba(255,255,255,0.95)] cursor-pointer"
            >
              <span className="block size-full rounded-full overflow-hidden bg-white">
                <img
                  src={imgAiAvatar}
                  alt="Trent AI Assistant"
                  className="size-full object-cover"
                />
              </span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* Persistent PWA-safe HTMLAudio elements (always mounted so iOS/Android gesture unlock persists) */}
      <audio ref={aiAudioRef} playsInline preload="auto" className="hidden" />
      <audio
        ref={previewAudioRef}
        src={recordedAudioUrl || undefined}
        playsInline
        onEnded={() => setIsPreviewPlaying(false)}
        className="hidden"
      />

      {/* =====================================================================
          FULL-SCREEN PERSONAL AI ASSISTANT (DOCKET LIGHT MODE — OPENS FIRST!)
          Centered Cricket Avatar + Horizontal Swipe Cards + Neural Aussie Voice
         ===================================================================== */}
      <AnimatePresence>
        {aiModalOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-[#F7F7F5] flex flex-col"
          >
            {/* Top Bar: Voice TTS Toggle (Left) + Close to Dashboard Button (Right) */}
            <div className="px-4 sm:px-8 pt-4 pb-2 flex items-center justify-between max-w-3xl w-full mx-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  unlockPwaAudio();
                  if (voiceEnabled) stopSpeaking();
                  setVoiceEnabled((v) => !v);
                }}
                className={`h-10 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs border transition-colors cursor-pointer ${
                  voiceEnabled
                    ? "bg-[#141414] border-[#141414] text-white"
                    : "bg-white border-zinc-200 text-zinc-500"
                }`}
              >
                {voiceEnabled ? (
                  <VolumeLoudBold size={16} className="text-[#FFD23F]" />
                ) : (
                  <VolumeCrossLinear size={16} />
                )}
                <span>
                  {voiceEnabled
                    ? isGeneratingVoice
                      ? "Preparing voice..."
                      : isAiSpeaking
                      ? "Speaking..."
                      : "Aussie Voice On"
                    : "Muted"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  cancelSlackRecording();
                  setAiModalOpen(false);
                }}
                aria-label="Close AI Assistant"
                className="size-10 rounded-full bg-white hover:bg-zinc-100 border border-zinc-200/80 shadow-2xs flex items-center justify-center text-[#141414] cursor-pointer"
              >
                <CloseCircleLinear size={22} />
              </button>
            </div>

            {/* Scrollable Center Body */}
            <div className="flex-1 overflow-y-auto flex flex-col">
              {/* JAMIE-Style Centered Hero Title, Looking-Down Cricket AI Avatar & Greeting */}
              <div className="flex flex-col items-center text-center px-6 pt-1 pb-3 shrink-0">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-[#121212]">
                  TRENT AI
                </h2>

                {/* Big Centered Cricket Player Avatar (Eyes Looking Down Toward Cards) */}
                <button
                  type="button"
                  onClick={() => {
                    unlockPwaAudio();
                    if (isAiSpeaking || isGeneratingVoice) {
                      stopSpeaking();
                    } else if (aiMessages.length > 0) {
                      const lastAi = [...aiMessages].reverse().find((m) => m.role === "ai");
                      if (lastAi) void speakText(lastAi.text, true);
                    } else if (aiSuggestedTodos.length > 0) {
                      void speakText(
                        `G'day Trent, you have ${aiSuggestedTodos.length} ${
                          aiSuggestedTodos.length === 1 ? "task" : "tasks"
                        } today, including ${urgentCount} urgent. Tap any card below or send me a voice note.`,
                        true
                      );
                    } else {
                      void speakText(
                        `G'day Trent, you have no urgent tasks today. Send me a voice note if you want to update your status or check your schedule.`,
                        true
                      );
                    }
                  }}
                  aria-label="Tap to hear AI voice"
                  className="relative mt-3 cursor-pointer group"
                >
                  <motion.div
                    animate={
                      isAiSpeaking
                        ? { scale: [1, 1.1, 1], opacity: [0.88, 1, 0.88] }
                        : isGeneratingVoice
                        ? { scale: [1, 1.04, 1], opacity: [0.92, 1, 0.92] }
                        : { scale: 1, opacity: 1 }
                    }
                    transition={
                      isAiSpeaking || isGeneratingVoice
                        ? { repeat: Infinity, duration: 1.15, ease: "easeInOut" }
                        : {}
                    }
                    className="size-32 sm:size-36 rounded-[44%_56%_52%_48%/48%_44%_56%_52%] bg-[#FFF3B8] flex items-center justify-center p-2.5 shadow-[0_14px_34px_-10px_rgba(255,210,63,0.45)]"
                  >
                    <img
                      src={imgAiAvatarLookingDown}
                      alt="Trent AI Cricket Assistant"
                      className="size-full rounded-full object-cover bg-white ring-4 ring-white shadow-md group-hover:scale-105 transition-transform"
                    />
                  </motion.div>
                </button>

                {/* Greeting directly below Avatar, between Avatar and Cards */}
                <div className="mt-4 max-w-md space-y-1">
                  <p className="text-base sm:text-lg font-extrabold text-[#121212] leading-snug">
                    {isAiThinking
                      ? "Handling that for you, Trent..."
                      : isGeneratingVoice
                      ? "Preparing Aussie voice..."
                      : isAiSpeaking
                      ? "Speaking to you..."
                      : aiSuggestedTodos.length > 0
                      ? `Hi Trent, you have ${aiSuggestedTodos.length} ${
                          aiSuggestedTodos.length === 1 ? "item" : "items"
                        } today`
                      : "Hi Trent, you have no tasks today"}
                  </p>
                  {!isAiThinking && !isAiSpeaking && !isGeneratingVoice && aiSuggestedTodos.length > 0 && (
                    <p className="text-xs font-semibold text-zinc-500">
                      {urgentCount > 0 && (
                        <span className="text-red-600 font-bold">{urgentCount} urgent</span>
                      )}
                      {urgentCount > 0 && laterCount > 0 && " · "}
                      {laterCount > 0 && <span>{laterCount} can wait</span>}
                    </p>
                  )}
                </div>
              </div>

              {/* HORIZONTAL SWIPEABLE TASK CAROUSEL (White Fill + Thin Colored Stroke) OR Compact Empty Suggestions */}
              {aiSuggestedTodos.length > 0 ? (
                <div className="w-full max-w-4xl mx-auto pb-3">
                  <div className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory px-6 sm:px-10 py-2 scrollbar-none">
                    {aiSuggestedTodos.map((todo) => (
                      <div
                        key={todo.id}
                        className={`snap-center shrink-0 w-[245px] sm:w-[270px] rounded-[26px] p-5 flex flex-col justify-between min-h-[186px] shadow-[0_8px_24px_-12px_rgba(0,0,0,0.08)] ${todo.cardStyle}`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                                todo.priority === "urgent"
                                  ? "bg-red-600 text-white"
                                  : todo.tag === "Quote"
                                  ? "bg-sky-600 text-white"
                                  : "bg-emerald-600 text-white"
                              }`}
                            >
                              {todo.priority === "urgent" ? "Urgent" : "Can Wait"}
                            </span>
                            <span className="text-[10px] font-bold uppercase text-zinc-500">
                              {todo.tag}
                            </span>
                          </div>

                          <p className="text-base font-extrabold text-[#121212] leading-snug">
                            {todo.title}
                          </p>
                          <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                            {todo.subtitle}
                          </p>
                        </div>

                        {todo.secondaryCtaLabel && todo.onSecondaryTap ? (
                          <div className="mt-4 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={todo.onTap}
                              disabled={isAiThinking}
                              className="min-h-[42px] px-2.5 rounded-full bg-[#121212] hover:bg-black disabled:opacity-50 text-white text-[11px] font-bold cursor-pointer active:scale-95 transition-transform"
                            >
                              {todo.ctaLabel}
                            </button>
                            <button
                              type="button"
                              onClick={todo.onSecondaryTap}
                              className="min-h-[42px] px-2.5 rounded-full bg-white hover:bg-[#F3F4F6] border border-[#121212]/25 text-[#121212] text-[11px] font-bold cursor-pointer active:scale-95 transition-transform"
                            >
                              {todo.secondaryCtaLabel}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={todo.onTap}
                            disabled={isAiThinking}
                            className="mt-4 w-full min-h-[42px] rounded-full bg-[#121212] hover:bg-black disabled:opacity-50 text-white text-xs font-bold cursor-pointer active:scale-95 transition-transform"
                          >
                            {todo.ctaLabel}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-md mx-auto px-6 pb-4 text-center space-y-2">
                  <p className="text-[11px] font-semibold text-zinc-400">
                    Nothing urgent right now — a few quick things we can do:
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {aiIdleQuickSuggestions.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        disabled={isAiThinking}
                        onClick={() => runPersonalAiCommand(item.prompt)}
                        className="px-3.5 py-2 rounded-full bg-white border border-zinc-200 hover:border-[#121212] text-xs font-semibold text-[#121212] shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Agentic Chat Conversation & Voice Replay Bubbles */}
              {aiMessages.length > 0 && (
                <div className="px-4 sm:px-8 pb-5 max-w-2xl w-full mx-auto space-y-2.5">
                  {aiMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-[88%] rounded-[22px] px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                        m.role === "trent"
                          ? "bg-[#121212] text-white ml-auto"
                          : "bg-white text-[#121212] shadow-2xs border border-zinc-200/70 space-y-2"
                      }`}
                    >
                      {m.actions && m.actions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {m.actions.map((act, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFF3B8] text-[#1E3A1E] text-[10px] font-extrabold"
                            >
                              <CheckCircleBold size={12} />
                              <span>{act}</span>
                            </span>
                          ))}
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{m.text}</p>
                      {m.handoff && (
                        <div className="pt-1">
                          {m.handoff.handled ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF3B8] text-[#1E3A1E] text-[10px] font-extrabold">
                              <CheckCircleBold size={12} />
                              <span>
                                {m.handoff.handled === "ai"
                                  ? "AI continuing reply"
                                  : "Opened chat to reply"}
                              </span>
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                disabled={isAiThinking}
                                onClick={() => {
                                  const h = m.handoff!;
                                  setAiMessages((prev) =>
                                    prev.map((msg) =>
                                      msg.id === m.id && msg.handoff
                                        ? { ...msg, handoff: { ...msg.handoff, handled: "ai" } }
                                        : msg
                                    )
                                  );
                                  runPersonalAiCommand(
                                    `Continue replying politely and concisely to website visitor ${h.visitorName} (session ${h.sessionId}) about: "${h.lastMsg}".`
                                  );
                                }}
                                className="min-h-[36px] px-3.5 rounded-full bg-[#121212] hover:bg-black disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition-colors"
                              >
                                Let AI Reply
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const h = m.handoff!;
                                  setAiMessages((prev) =>
                                    prev.map((msg) =>
                                      msg.id === m.id && msg.handoff
                                        ? { ...msg, handoff: { ...msg.handoff, handled: "user" } }
                                        : msg
                                    )
                                  );
                                  openThreadWithDraft("chat", h.sessionId, h.visitorName, h.lastMsg);
                                }}
                                className="min-h-[36px] px-3.5 rounded-full bg-white hover:bg-[#F3F4F6] border border-[#121212]/25 text-[#121212] text-xs font-bold cursor-pointer transition-colors"
                              >
                                Reply Myself
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                      {m.role === "ai" && (
                        <button
                          type="button"
                          onClick={() => {
                            unlockPwaAudio();
                            void speakText(m.text, true);
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-zinc-500 hover:text-[#121212] cursor-pointer"
                        >
                          <VolumeLoudBold size={13} />
                          <span>Play voice</span>
                        </button>
                      )}
                    </div>
                  ))}
                  {isAiThinking && (
                    <div className="inline-block rounded-[22px] px-4 py-3 bg-white text-xs text-zinc-500">
                      Handling it...
                    </div>
                  )}
                  <div ref={aiScrollRef} />
                </div>
              )}
            </div>

            {/* Bottom Input Bar: Text Input OR Slack-Style Voice Recorder (Record -> Stop -> Send / Cancel) */}
            <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-white border-t border-zinc-200/70 shrink-0">
              <div className="max-w-2xl mx-auto space-y-2">
                {recordError && (
                  <p className="text-[11px] font-semibold text-red-600 text-center">{recordError}</p>
                )}

                {recordPhase === "idle" && (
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
                      placeholder="Tell AI to reply, block Friday, set status..."
                      className="flex-1 min-h-[48px] bg-[#F3F4F6] focus:bg-white border border-transparent focus:border-[#121212] rounded-full px-5 text-sm outline-none"
                    />
                    <button
                      type="button"
                      onClick={startSlackRecording}
                      disabled={isAiThinking}
                      aria-label="Record voice message"
                      className="size-12 rounded-full bg-[#FFD23F] hover:bg-[#f9db63] disabled:opacity-40 text-[#121212] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    >
                      <MicrophoneBold size={20} />
                    </button>
                    <button
                      type="submit"
                      disabled={!aiCommandInput.trim() || isAiThinking}
                      aria-label="Send"
                      className="size-12 rounded-full bg-[#121212] disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <PlainBold size={19} />
                    </button>
                  </form>
                )}

                {recordPhase === "recording" && (
                  <div className="min-h-[52px] rounded-full bg-red-50 border border-red-200 px-2.5 py-1.5 flex items-center gap-3">
                    {/* Cancel recording */}
                    <button
                      type="button"
                      onClick={cancelSlackRecording}
                      aria-label="Cancel recording"
                      className="size-10 rounded-full bg-white hover:bg-red-100 text-zinc-600 hover:text-red-600 border border-zinc-200/80 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    >
                      <TrashBinMinimalisticBold size={18} />
                    </button>

                    {/* Live red dot + timer + Slack-style reactive audio waveform */}
                    <div className="flex-1 min-w-0 flex items-center gap-2.5">
                      <span className="size-2.5 rounded-full bg-red-500 animate-pulse shrink-0" />
                      <span className="text-xs font-mono font-extrabold text-red-700 tabular-nums shrink-0">
                        {formatTimer(recordSeconds)}
                      </span>
                      <div className="flex-1 flex items-center justify-center gap-1 h-7 overflow-hidden">
                        {waveformBars.map((level, idx) => (
                          <span
                            key={idx}
                            style={{ height: `${Math.max(20, level)}%` }}
                            className="w-1 rounded-full bg-red-500/80 transition-[height] duration-75"
                          />
                        ))}
                      </div>
                    </div>

                    {/* Stop recording button */}
                    <button
                      type="button"
                      onClick={stopSlackRecording}
                      aria-label="Stop recording"
                      className="h-10 px-4 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs transition-colors"
                    >
                      <StopBold size={15} />
                      <span>Stop</span>
                    </button>
                  </div>
                )}

                {recordPhase === "review" && (
                  <div className="min-h-[52px] rounded-full bg-[#F3F4F6] border border-zinc-200 px-2.5 py-1.5 flex items-center gap-2.5">
                    {/* Cancel / discard recorded clip */}
                    <button
                      type="button"
                      onClick={cancelSlackRecording}
                      disabled={isTranscribingVoice}
                      aria-label="Discard voice note"
                      className="size-10 rounded-full bg-white hover:bg-red-50 text-zinc-600 hover:text-red-600 border border-zinc-200/80 disabled:opacity-40 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    >
                      <TrashBinMinimalisticBold size={18} />
                    </button>

                    {/* Play / Pause preview + clip duration */}
                    <button
                      type="button"
                      onClick={togglePreviewPlayback}
                      disabled={isTranscribingVoice}
                      className="flex-1 min-w-0 h-10 px-3 rounded-full bg-white border border-zinc-200/70 flex items-center gap-2.5 text-left cursor-pointer disabled:opacity-50"
                    >
                      <span className="size-7 rounded-full bg-[#121212] text-white flex items-center justify-center shrink-0">
                        {isPreviewPlaying ? <PauseBold size={13} /> : <PlayBold size={13} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#121212] truncate">
                          {isTranscribingVoice
                            ? "Transcribing voice..."
                            : isPreviewPlaying
                            ? "Playing preview..."
                            : "Voice note ready"}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-zinc-500 tabular-nums shrink-0">
                        {formatTimer(recordSeconds)}
                      </span>
                    </button>

                    {/* Send voice note to AI */}
                    <button
                      type="button"
                      onClick={sendSlackRecording}
                      disabled={isTranscribingVoice || isAiThinking}
                      aria-label="Send voice note"
                      className="h-10 px-4 rounded-full bg-[#121212] hover:bg-black disabled:opacity-40 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                    >
                      <PlainBold size={15} />
                      <span>{isTranscribingVoice ? "Sending..." : "Send"}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          SPRING SHEETS (POST A JOB / PITCH REPORT / MACHINERY)
         ===================================================================== */}
      <SpringSheet open={postJobOpen} onClose={() => setPostJobOpen(false)} title="Post a Job">
        <div className="space-y-3.5">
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
              placeholder="Field notes..."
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
              className="absolute right-2.5 top-2.5 size-9 rounded-full bg-[#FFD23F] flex items-center justify-center cursor-pointer"
            >
              <MicrophoneBold size={16} />
            </button>
          </div>
          <LoadingButton
            onClick={handleGenerateJobWriteup}
            idleLabel="AI Write-Up"
            loadingLabel="Writing..."
            successLabel="Ready!"
            variant="outline"
            disabled={!jobForm.venue.trim() && !jobForm.voiceNotes.trim()}
            className="w-full !rounded-full"
          />
          {(jobForm.title || jobForm.summary) && (
            <div className="p-3.5 rounded-2xl bg-[#F7F7F5] border border-zinc-200/80 space-y-2">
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
          <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FFF3B8]/70 cursor-pointer">
            <input
              type="checkbox"
              checked={jobForm.venuePermissionConfirmed}
              onChange={(e) =>
                setJobForm({ ...jobForm, venuePermissionConfirmed: e.target.checked })
              }
              className="size-5 accent-[#121212]"
            />
            <span className="text-xs font-semibold">Venue photo permission confirmed</span>
          </label>
          <LoadingButton
            onClick={handlePublishJob}
            idleLabel="Publish Live"
            loadingLabel="Publishing..."
            successLabel="Published!"
            disabled={!jobForm.venuePermissionConfirmed || !jobForm.venue.trim()}
            variant="gold"
            className="w-full !rounded-full"
          />
        </div>
      </SpringSheet>

      {/* =====================================================================
          CONFIRM POPUP MODAL (Replaces all Hold-to-Cancel / Hold-to-Delete)
         ===================================================================== */}
      <AnimatePresence>
        {confirmDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            role="dialog"
            aria-modal="true"
            onClick={() => setConfirmDialog(null)}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              transition={{ type: "spring", stiffness: 460, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white rounded-[28px] p-6 shadow-2xl border border-zinc-200/80 space-y-4"
            >
              <div className="space-y-1.5">
                <h3 className="text-base font-extrabold text-[#121212]">
                  {confirmDialog.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  {confirmDialog.message}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmDialog(null)}
                  className="min-h-[46px] rounded-full bg-[#F3F4F6] hover:bg-zinc-200 text-xs sm:text-sm font-bold text-[#121212] cursor-pointer transition-colors"
                >
                  Back
                </button>
                <LoadingButton
                  onClick={async () => {
                    await confirmDialog.onConfirm();
                    setConfirmDialog(null);
                  }}
                  idleLabel={confirmDialog.confirmLabel}
                  loadingLabel="Working..."
                  successLabel="Done"
                  variant="danger"
                  className="!rounded-full"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SpringSheet open={pitchReportOpen} onClose={() => setPitchReportOpen(false)} title="Pitch Report">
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
            placeholder="Notes..."
            className="w-full bg-[#F3F4F6] rounded-2xl p-3.5 text-xs outline-none resize-none"
          />
          <LoadingButton
            onClick={handleSavePitchReport}
            idleLabel={isOnline ? "Save Report" : "Save Offline"}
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
            idleLabel="Save"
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
