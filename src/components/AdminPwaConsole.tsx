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
  AltArrowRightLinear,
  MenuDotsBold,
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
  Home2Bold,
  CopyLinear,
  ChecklistMinimalisticBold,
  CaseRoundMinimalisticBold,
  UserCircleBold,
  Tuning2Bold,
} from "solar-icon-set";
import { MachineryItem } from "@/data/machinery";
import {
  LoadingButton,
  CopyButton,
  LiveActivityPill,
  SpringSheet,
  useBodyScrollLock,
} from "@/components/interior/MicroInteractions";

const imgScreenshotTrent = "/figma-assets/0573e1610acc04d2a77892cad5e7a1f95c3b3f3c.png";
const imgAiAvatar = "/images/trent-ai-avatar.png?v=7";
const imgAiAvatarLookingDown = "/images/trent-ai-avatar-down.png?v=7";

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

type CompanyWorkspaceId = "tk_turf" | "tk_machinery" | "tk_academy" | "tk_rentals";

interface CompanyWorkspace {
  id: CompanyWorkspaceId;
  name: string;
  shortName: string;
  tagline: string;
  logoBg: string;
  logoAccent: string;
  analyticsScale: number;
  analyticsPages: Array<{ label: string; count: number }>;
  analyticsLocations: Array<{ label: string; count: number }>;
}

const COMPANY_WORKSPACES: CompanyWorkspace[] = [
  {
    id: "tk_turf",
    name: "TK Turf Services",
    shortName: "TK",
    tagline: "Turf Agronomy & Pitch Advisory",
    logoBg: "bg-[#1E1D1B]",
    logoAccent: "#F2C94C",
    analyticsScale: 1,
    analyticsPages: [
      { label: "/", count: 14 },
      { label: "/agronomy", count: 9 },
      { label: "/pitch-testing", count: 7 },
      { label: "/contact", count: 5 },
      { label: "/case-studies", count: 4 },
    ],
    analyticsLocations: [
      { label: "SA · Adelaide", count: 12 },
      { label: "VIC · Melbourne", count: 7 },
      { label: "NSW · Sydney", count: 5 },
      { label: "WA · Perth", count: 4 },
      { label: "UK · London", count: 3 },
    ],
  },
  {
    id: "tk_machinery",
    name: "TK Turf Machinery",
    shortName: "TM",
    tagline: "Commercial Mowers & Fleet Supply",
    logoBg: "bg-[#1F5E3B]",
    logoAccent: "#A3E6B8",
    analyticsScale: 0.78,
    analyticsPages: [
      { label: "/machinery", count: 18 },
      { label: "/machinery/mc22-pro-wicket-cylinder-mower", count: 12 },
      { label: "/machinery/mc26-wide-table-cylinder-mower", count: 9 },
      { label: "/machinery/sc18-pro-turf-scarifier-verticutter", count: 6 },
      { label: "/quotes", count: 5 },
    ],
    analyticsLocations: [
      { label: "VIC · Geelong", count: 11 },
      { label: "SA · Barossa", count: 9 },
      { label: "NSW · Newcastle", count: 6 },
      { label: "QLD · Brisbane", count: 4 },
      { label: "US · Dallas", count: 3 },
    ],
  },
  {
    id: "tk_academy",
    name: "22 Yards Consulting",
    shortName: "22Y",
    tagline: "Drop-In & Tournament Wickets",
    logoBg: "bg-[#1F4A78]",
    logoAccent: "#F8DC6C",
    analyticsScale: 0.62,
    analyticsPages: [
      { label: "/drop-in-wickets", count: 15 },
      { label: "/tournament-prep", count: 10 },
      { label: "/clegg-diagnostics", count: 8 },
      { label: "/international-advisory", count: 5 },
      { label: "/book-call", count: 4 },
    ],
    analyticsLocations: [
      { label: "VIC · Melbourne", count: 10 },
      { label: "WA · Perth", count: 8 },
      { label: "UK · London", count: 6 },
      { label: "US · New York", count: 5 },
      { label: "SA · Adelaide", count: 4 },
    ],
  },
  {
    id: "tk_rentals",
    name: "Kelly Rentals",
    shortName: "KR",
    tagline: "Property & Tenants · SA",
    logoBg: "bg-[#6C3722]",
    logoAccent: "#F2C94C",
    analyticsScale: 0,
    analyticsPages: [],
    analyticsLocations: [{ label: "SA · Adelaide", count: 3 }],
  },
];

function CompanyLogoMark({
  companyId,
  size = "md",
}: {
  companyId: CompanyWorkspaceId;
  size?: "sm" | "md" | "lg";
}) {
  const dim =
    size === "sm"
      ? "size-8 rounded-[10px]"
      : size === "lg"
      ? "size-11 rounded-[14px]"
      : "size-10 rounded-[12px]";
  const src =
    companyId === "tk_machinery"
      ? "/images/logos/logo-tk-machinery.svg"
      : companyId === "tk_academy"
      ? "/images/logos/logo-22-yards.svg"
      : companyId === "tk_rentals"
      ? "/images/logo-tk-rentals.png"
      : "/images/logos/logo-tk-turf.svg";
  const alt =
    companyId === "tk_machinery"
      ? "TK Turf Machinery"
      : companyId === "tk_academy"
      ? "22 Yards Consulting"
      : companyId === "tk_rentals"
      ? "Kelly Rentals"
      : "TK Turf Services";

  return (
    <img
      src={src}
      alt={alt}
      className={`${dim} object-cover shrink-0 shadow-[0_3px_10px_rgba(28,26,23,0.14)] ring-1 ring-black/[0.06] select-none`}
    />
  );
}

const TRENT_STATUS_PRESETS = [
  { id: "adelaide", label: "Adelaide", detail: "Available", tone: "available" as const },
  { id: "onsite", label: "On-Site", detail: "Replies evening", tone: "onsite" as const },
  { id: "regional", label: "Regional", detail: "Patchy signal", tone: "regional" as const },
  { id: "matchprep", label: "Match Prep", detail: "Limited", tone: "busy" as const },
];

type MainTab = "home" | "inbox" | "schedule" | "business" | "settings" | "notifications";
type InboxChannel = "chat" | "email" | "linkedin" | "sms";
type BusinessSubTab = "jobs" | "pitch" | "quotes" | "fleet";
type SettingsSubTab = "ai" | "user" | "suggest";
type TodoFilter = "all" | "pending" | "urgent" | "done";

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
  companyId?: CompanyWorkspaceId;
  fromName: string;
  fromEmail: string;
  organization: string;
  subject: string;
  status: "unread" | "replied";
  createdAt: string;
  updatedAt: string;
  messages: Array<{ id: string; sender: "client" | "trent"; body: string; timestamp: string }>;
}

interface TenantMessageThread {
  id: string;
  companyId?: CompanyWorkspaceId;
  tenantName: string;
  phone: string;
  property: string;
  status: "unread" | "replied";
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
  companyId?: CompanyWorkspaceId;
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
  aiCategories?: string[];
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
  googleAuth?: {
    configured: boolean;
    connected: boolean;
    email: string | null;
    name: string | null;
    picture: string | null;
    connectedAt: string | null;
    liveGmailCount: number;
  };
  linkedin: LinkedInThread[];
  tenantMessages?: TenantMessageThread[];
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
  projects?: ProjectRecord[];
  rentalRepairs?: Array<{
    id: string;
    property: string;
    tenantName: string;
    title: string;
    tradie: string;
    costAud: number;
    status: "open" | "booked" | "done";
    createdAt: string;
  }>;
  rentalExpenses?: Array<{
    id: string;
    property: string;
    category: "SA Water" | "Council Rates" | "Insurance" | "Repairs" | "Strata / ESL" | "Other";
    title: string;
    amountAud: number;
    date: string;
  }>;
  rentalUsers?: Array<{
    id: string;
    name: string;
    role: "owner" | "accountant" | "tradie" | "tenant";
    roleLabel: string;
    phone: string;
    email: string;
    property?: string;
    accessActive: boolean;
  }>;
  dailyChecklist?: Array<{
    id: string;
    companyId?: CompanyWorkspaceId;
    source: "chat" | "email" | "linkedin" | "sms" | "booking" | "quote" | "custom";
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
    unreadTenantSms?: number;
    activeBookings: number;
    newQuotes: number;
  };
}

interface ProjectRecord {
  id: string;
  companyId?: CompanyWorkspaceId;
  code: string;
  name: string;
  clientName: string;
  contactName: string;
  venue: string;
  startDate: string;
  targetEndDate: string;
  contractType:
    | "Season Retainer"
    | "Fixed Contract"
    | "Advisory + Supply"
    | "Tournament Prep"
    | "Fixed Lease"
    | "Periodic Lease";
  contractValueAud: number;
  invoicedAud: number;
  status: "proposal" | "active" | "completed";
  scopeSummary: string;
  wicketsCount: number;
  cleggCiv: number;
  moisturePct: number;
  cutHeightMm: number;
  visitsCompleted: number;
  visitsPlanned: number;
  equipmentAssigned: string;
  rentAmountAud?: number;
  rentPeriod?: "wk" | "fn" | "mo";
  nextDueDate?: string;
  rentStatus?: "paid" | "due_soon" | "overdue";
  bondAud?: number;
  rentHistory?: Array<{
    id: string;
    date: string;
    amountAud: number;
    method: string;
    status: "paid" | "late";
  }>;
  photos?: string[];
  milestones: Array<{ id: string; label: string; done: boolean }>;
  notes: Array<{ id: string; body: string; createdAt: string }>;
  updatedAt: string;
}

const EMPTY_PROJECT_FORM = {
  name: "",
  clientName: "",
  contactName: "",
  venue: "",
  startDate: "",
  targetEndDate: "",
  contractType: "Season Retainer" as ProjectRecord["contractType"],
  contractValueAud: "35000",
  invoicedAud: "0",
  status: "active" as ProjectRecord["status"],
  scopeSummary: "",
  wicketsCount: "6",
  cleggCiv: "325",
  moisturePct: "24",
  cutHeightMm: "7.5",
  visitsCompleted: "0",
  visitsPlanned: "10",
  equipmentAssigned: "MC22 Pro Wicket Mower",
  rentAmountAud: "620",
  rentPeriod: "wk" as "wk" | "fn" | "mo",
  nextDueDate: "",
  rentStatus: "paid" as "paid" | "due_soon" | "overdue",
  bondAud: "2480",
  photos: [] as string[],
};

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
  const [businessSubTab, setBusinessSubTab] = useState<BusinessSubTab>("jobs");
  const [settingsSubTab, setSettingsSubTab] = useState<SettingsSubTab>("ai");
  const [todoFilter, setTodoFilter] = useState<TodoFilter>("all");
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [newTodoCategory, setNewTodoCategory] = useState("Field Operations");
  const [newTodoPriority, setNewTodoPriority] = useState<"later" | "urgent">("later");
  const [newTodoDate, setNewTodoDate] = useState("");
  const [newTodoAllDay, setNewTodoAllDay] = useState(false);
  const [newTodoTime, setNewTodoTime] = useState("09:00");
  const [newTodoNotes, setNewTodoNotes] = useState("");
  const [newCategoryText, setNewCategoryText] = useState("");
  const [profileForm, setProfileForm] = useState({
    contactEmail: "",
    contactLocation: "",
    heroTagline: "",
    bio: "",
  });
  const profileInitRef = useRef(false);
  const [analyticsRange, setAnalyticsRange] = useState<"today" | "week">("week");
  const [bookingFilter, setBookingFilter] = useState<"all" | "confirmed" | "completed" | "cancelled">("all");

  const [isOnline, setIsOnline] = useState(true);
  const [offlineReports, setOfflineReports] = useState<PitchReportRecord[]>([]);
  const [data, setData] = useState<AdminData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Onboarding + Google OAuth + Bottom Bar Quick "+" Add Menu
  const [onboardingDismissed, setOnboardingDismissed] = useState(true);
  const [oauthNotice, setOauthNotice] = useState<string | null>(null);
  const [disconnectingGoogle, setDisconnectingGoogle] = useState(false);
  const [showQuickAddMenu, setShowQuickAddMenu] = useState(false);

  // Context-Aware Page AI Assistant Sheet (available on every non-Home page & sub-page)
  const [pageAiOpen, setPageAiOpen] = useState(false);
  const [pageAiInput, setPageAiInput] = useState("");
  const [pageAiLoading, setPageAiLoading] = useState(false);
  const [pageAiHistory, setPageAiHistory] = useState<
    Array<{ id: string; role: "trent" | "ai"; text: string }>
  >([]);
  const suggestSwipeStartXRef = useRef<number | null>(null);
  const suggestDidSwipeRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const oauth = params.get("oauth");
    if (oauth === "connected") {
      window.localStorage.setItem("tk_onboarding_done", "1");
      setOnboardingDismissed(true);
      const emailParam = params.get("email");
      setOauthNotice(
        emailParam ? `Connected Gmail: ${emailParam}` : "Google account connected!"
      );
      window.history.replaceState({}, "", window.location.pathname);
    } else if (oauth === "not_configured") {
      setOauthNotice(
        "Google OAuth needs GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in Vercel env vars."
      );
      window.history.replaceState({}, "", window.location.pathname);
    } else if (oauth === "cancelled") {
      setOauthNotice("Google sign-in was cancelled.");
      window.history.replaceState({}, "", window.location.pathname);
    } else if (oauth === "error") {
      setOauthNotice("Google sign-in failed. Please check your OAuth redirect URI.");
      window.history.replaceState({}, "", window.location.pathname);
    } else {
      const done = window.localStorage.getItem("tk_onboarding_done") === "1";
      setOnboardingDismissed(done);
    }
  }, []);

  useEffect(() => {
    if (!oauthNotice) return;
    const t = setTimeout(() => setOauthNotice(null), 5000);
    return () => clearTimeout(t);
  }, [oauthNotice]);

  // Full-Screen Floating AI Assistant state (opens FIRST on entering /admin!)
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiBubbleDismissed, setAiBubbleDismissed] = useState(false);
  const [aiCommandInput, setAiCommandInput] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [aiMessages, setAiMessages] = useState<
    Array<{
      id: string;
      role: "trent" | "ai";
      text: string;
      actions?: string[];
      suggestedDrafts?: Array<{
        channel: "email" | "chat";
        threadId: string;
        recipient: string;
        subject?: string;
        body: string;
      }>;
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
  const [inboxMenuOpen, setInboxMenuOpen] = useState(false);
  const [linkedInCopied, setLinkedInCopied] = useState(false);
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
  const [aiSuggestionIdx, setAiSuggestionIdx] = useState<number>(0);
  const [upcomingWeekdays, setUpcomingWeekdays] = useState<Array<{ iso: string; label: string }>>([]);
  const [calendarStrip, setCalendarStrip] = useState<
    Array<{ iso: string; dayName: string; dayNum: string; isToday: boolean }>
  >([]);
  const [todayLabel, setTodayLabel] = useState<string>("");
  const [selectedCalDate, setSelectedCalDate] = useState<string>("");
  const [baseTodayIso, setBaseTodayIso] = useState<string>("");
  const [calMonthOffset, setCalMonthOffset] = useState<number>(0);
  const [fullCalExpanded, setFullCalExpanded] = useState<boolean>(false);
  const [showAddTaskDrawer, setShowAddTaskDrawer] = useState<boolean>(false);
  const [editingQuote, setEditingQuote] = useState<QuoteRecord | null>(null);
  const [quoteModalStatus, setQuoteModalStatus] = useState<"new" | "quoted" | "won">("quoted");
  const [projectFilter, setProjectFilter] = useState<
    "all" | "active" | "proposal" | "completed" | "paid" | "due_soon" | "overdue"
  >("all");
  const [rentalSubTab, setRentalSubTab] = useState<"leases" | "repairs" | "finance" | "users">("leases");
  const [rentalTaxRate, setRentalTaxRate] = useState<number>(0.37);
  const [rentalFy, setRentalFy] = useState<"FY2025-26" | "FY2026-27">("FY2026-27");
  const [taxSubPageOpen, setTaxSubPageOpen] = useState(false);
  const [rentalLoanInterest, setRentalLoanInterest] = useState<string>("0");
  const [rentalDepreciation, setRentalDepreciation] = useState<string>("0");
  const [rentalSiteValueSa, setRentalSiteValueSa] = useState<string>("720000");
  const [invoiceTenant, setInvoiceTenant] = useState<ProjectRecord | null>(null);
  const [invoiceKind, setInvoiceKind] = useState<"rent" | "water">("rent");
  const [invoiceAmount, setInvoiceAmount] = useState<string>("");
  const [showAddRepair, setShowAddRepair] = useState(false);
  const [repairForm, setRepairForm] = useState({ property: "", title: "", tradie: "", costAud: "" });
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [expenseForm, setExpenseForm] = useState<{
    property: string;
    category: "SA Water" | "Council Rates" | "Insurance" | "Repairs" | "Strata / ESL" | "Other";
    title: string;
    amountAud: string;
  }>({ property: "All Properties", category: "SA Water", title: "", amountAud: "" });
  const [showAddUser, setShowAddUser] = useState(false);
  const [userForm, setUserForm] = useState<{
    name: string;
    role: "owner" | "accountant" | "tradie" | "tenant";
    roleLabel: string;
    phone: string;
    email: string;
  }>({ name: "", role: "tradie", roleLabel: "", phone: "", email: "" });
  const [csvCopied, setCsvCopied] = useState(false);
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);
  const [projectModalOpen, setProjectModalOpen] = useState<boolean>(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [projectNoteInput, setProjectNoteInput] = useState<string>("");
  const [projectAiChatOpen, setProjectAiChatOpen] = useState<boolean>(false);
  const [projectAiMessages, setProjectAiMessages] = useState<
    Array<{ id: string; role: "trent" | "ai"; text: string }>
  >([
    {
      id: "proj_ai_welcome",
      role: "ai",
      text: "Tell me about the project (client, contract value, start date, wickets, equipment) and I'll fill the form for you.",
    },
  ]);
  const [projectAiInput, setProjectAiInput] = useState<string>("");
  const [projectAiBusy, setProjectAiBusy] = useState<boolean>(false);
  const [projectVoiceRecording, setProjectVoiceRecording] = useState<boolean>(false);
  const [projectVoiceBusy, setProjectVoiceBusy] = useState<boolean>(false);
  const [projectVoicePopupOpen, setProjectVoicePopupOpen] = useState<boolean>(false);
  const [projectVoiceSeconds, setProjectVoiceSeconds] = useState<number>(0);
  const [projectDetailMenuOpen, setProjectDetailMenuOpen] = useState<boolean>(false);
  const [projectFillBanner, setProjectFillBanner] = useState<string | null>(null);
  const projectPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const projectRecorderRef = useRef<MediaRecorder | null>(null);
  const projectChunksRef = useRef<Blob[]>([]);
  const projectStreamRef = useRef<MediaStream | null>(null);
  const projectVoiceDiscardRef = useRef<boolean>(false);
  const projectVoiceTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const showProjectBanner = useCallback((msg: string) => {
    setProjectFillBanner(msg);
    setTimeout(() => {
      setProjectFillBanner((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const applyProjectAiExtraction = useCallback(
    async (instruction: string, fromChat = false) => {
      const clean = instruction.trim();
      if (!clean) return;
      if (fromChat) {
        setProjectAiMessages((prev) => [
          ...prev,
          { id: `pu_${Date.now()}`, role: "trent", text: clean },
        ]);
        setProjectAiInput("");
      }
      setProjectAiBusy(true);
      try {
        const isDetailMode = !projectModalOpen && Boolean(openProjectId);
        const detailProj = isDetailMode
          ? (data?.projects || []).find((p) => p.id === openProjectId) || null
          : null;

        const res = await fetch("/api/admin/ai-assist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "extract_project",
            companyId: activeCompanyId,
            instruction: clean,
            currentForm: detailProj
              ? { ...detailProj, photos: undefined, notes: undefined }
              : {
                  ...projectForm,
                  photos: undefined,
                },
          }),
        });
        const json = await res.json();
        const fields = (json?.fields || {}) as Record<string, unknown>;
        const updatedKeys: string[] = [];

        if (isDetailMode && detailProj) {
          const patch: Record<string, unknown> = {};
          const textKeys = [
            "name",
            "clientName",
            "contactName",
            "venue",
            "startDate",
            "targetEndDate",
            "scopeSummary",
            "equipmentAssigned",
            "nextDueDate",
          ] as const;
          for (const k of textKeys) {
            if (fields[k] !== undefined && fields[k] !== null && String(fields[k]).trim() !== "") {
              patch[k] = String(fields[k]).trim();
              updatedKeys.push(k);
            }
          }
          const numKeys = [
            "contractValueAud",
            "invoicedAud",
            "wicketsCount",
            "cleggCiv",
            "moisturePct",
            "cutHeightMm",
            "visitsCompleted",
            "visitsPlanned",
            "rentAmountAud",
            "bondAud",
          ] as const;
          for (const k of numKeys) {
            if (fields[k] !== undefined && fields[k] !== null && String(fields[k]).trim() !== "") {
              const n = Number(fields[k]);
              if (!Number.isNaN(n)) {
                patch[k] = n;
                updatedKeys.push(k);
              }
            }
          }
          if (fields.rentPeriod === "wk" || fields.rentPeriod === "fn" || fields.rentPeriod === "mo") {
            patch.rentPeriod = fields.rentPeriod;
            updatedKeys.push("rentPeriod");
          }
          if (
            fields.rentStatus === "paid" ||
            fields.rentStatus === "due_soon" ||
            fields.rentStatus === "overdue"
          ) {
            patch.rentStatus = fields.rentStatus;
            updatedKeys.push("rentStatus");
          }
          if (
            fields.contractType === "Season Retainer" ||
            fields.contractType === "Fixed Contract" ||
            fields.contractType === "Advisory + Supply" ||
            fields.contractType === "Tournament Prep"
          ) {
            patch.contractType = fields.contractType;
            updatedKeys.push("contractType");
          }
          if (updatedKeys.length > 0) {
            await fetch("/api/admin/actions", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "update_project",
                projectId: detailProj.id,
                patch,
              }),
            });
            await fetchOverview(true);
          } else {
            // If no structured fields matched on detail page, log it as a field note
            await fetch("/api/admin/actions", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                action: "add_project_note",
                projectId: detailProj.id,
                body: clean,
              }),
            });
            updatedKeys.push("note");
            await fetchOverview(true);
          }
        } else {
          setProjectForm((prev) => {
            const next = { ...prev };
            const strKeys = [
              "name",
              "clientName",
              "contactName",
              "venue",
              "startDate",
              "targetEndDate",
              "contractValueAud",
              "invoicedAud",
              "scopeSummary",
              "wicketsCount",
              "cleggCiv",
              "moisturePct",
              "cutHeightMm",
              "visitsCompleted",
              "visitsPlanned",
              "equipmentAssigned",
              "rentAmountAud",
              "nextDueDate",
              "bondAud",
            ] as const;
            for (const k of strKeys) {
              if (
                fields[k] !== undefined &&
                fields[k] !== null &&
                String(fields[k]).trim() !== ""
              ) {
                next[k] = String(fields[k]).trim();
                updatedKeys.push(k);
              }
            }
            if (
              fields.contractType === "Season Retainer" ||
              fields.contractType === "Fixed Contract" ||
              fields.contractType === "Advisory + Supply" ||
              fields.contractType === "Tournament Prep"
            ) {
              next.contractType = fields.contractType;
              updatedKeys.push("contractType");
            }
            if (
              fields.status === "proposal" ||
              fields.status === "active" ||
              fields.status === "completed"
            ) {
              next.status = fields.status;
              updatedKeys.push("status");
            }
            if (fields.rentPeriod === "wk" || fields.rentPeriod === "fn" || fields.rentPeriod === "mo") {
              next.rentPeriod = fields.rentPeriod;
              updatedKeys.push("rentPeriod");
            }
            if (
              fields.rentStatus === "paid" ||
              fields.rentStatus === "due_soon" ||
              fields.rentStatus === "overdue"
            ) {
              next.rentStatus = fields.rentStatus;
              updatedKeys.push("rentStatus");
            }
            return next;
          });
        }

        const aiReply =
          json?.reply ||
          (updatedKeys.includes("note")
            ? "Logged that as a field note on this project."
            : updatedKeys.length > 0
            ? `Updated ${updatedKeys.length} project fields for you.`
            : "Got it — tell me any client, contract, or turf details to update.");

        if (fromChat) {
          setProjectAiMessages((prev) => [
            ...prev,
            { id: `pa_${Date.now()}`, role: "ai", text: aiReply },
          ]);
        }
        if (updatedKeys.includes("note")) {
          showProjectBanner("Logged your voice note to this project");
        } else if (updatedKeys.length > 0) {
          showProjectBanner(`AI updated ${updatedKeys.length} fields`);
        } else if (!fromChat) {
          showProjectBanner("Heard you — try mentioning client, price, or metrics");
        }
      } catch {
        if (fromChat) {
          setProjectAiMessages((prev) => [
            ...prev,
            {
              id: `pe_${Date.now()}`,
              role: "ai",
              text: "Signal is patchy right now — try again in a moment.",
            },
          ]);
        } else {
          showProjectBanner("Couldn't reach AI right now");
        }
      } finally {
        setProjectAiBusy(false);
      }
    },
    [projectForm, showProjectBanner]
  );

  const stopProjectVoiceTimer = useCallback(() => {
    if (projectVoiceTimerRef.current) {
      clearInterval(projectVoiceTimerRef.current);
      projectVoiceTimerRef.current = null;
    }
  }, []);

  const cancelProjectVoicePopup = useCallback(() => {
    projectVoiceDiscardRef.current = true;
    stopProjectVoiceTimer();
    setProjectVoiceRecording(false);
    setProjectVoiceBusy(false);
    setProjectVoicePopupOpen(false);
    setProjectVoiceSeconds(0);
    const rec = projectRecorderRef.current;
    if (rec && rec.state !== "inactive") {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    }
    if (projectStreamRef.current) {
      projectStreamRef.current.getTracks().forEach((t) => t.stop());
      projectStreamRef.current = null;
    }
  }, [stopProjectVoiceTimer]);

  const toggleProjectVoiceAutoFill = useCallback(async () => {
    if (projectVoiceBusy || projectAiBusy) return;

    // Stop active recording -> transcribe -> AI extract into form
    if (projectVoiceRecording) {
      projectVoiceDiscardRef.current = false;
      stopProjectVoiceTimer();
      setProjectVoiceRecording(false);
      const rec = projectRecorderRef.current;
      if (rec && rec.state !== "inactive") {
        rec.stop();
      }
      return;
    }

    // Open responsive voice popup immediately & start recording
    projectVoiceDiscardRef.current = false;
    setProjectVoiceSeconds(0);
    setProjectVoicePopupOpen(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      projectStreamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/mp4")
        ? "audio/mp4"
        : "";
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      projectChunksRef.current = [];
      projectRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) projectChunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stopProjectVoiceTimer();
        stream.getTracks().forEach((t) => t.stop());
        projectStreamRef.current = null;
        if (projectVoiceDiscardRef.current) {
          projectChunksRef.current = [];
          return;
        }
        const blob = new Blob(projectChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        projectChunksRef.current = [];
        if (blob.size < 400) {
          setProjectVoicePopupOpen(false);
          return;
        }

        setProjectVoiceBusy(true);
        try {
          const formData = new FormData();
          const ext = blob.type.includes("mp4") ? "m4a" : "webm";
          formData.append("audio", blob, `project-voice.${ext}`);
          const res = await fetch("/api/admin/transcribe", {
            method: "POST",
            body: formData,
          });
          const json = (await res.json()) as { transcript?: string };
          const transcript = (json.transcript || "").trim();
          if (transcript) {
            await applyProjectAiExtraction(transcript, false);
          } else {
            showProjectBanner("Didn't catch that — try speaking closer to the mic");
          }
        } catch {
          showProjectBanner("Voice transcription failed — try again");
        } finally {
          setProjectVoiceBusy(false);
          setProjectVoicePopupOpen(false);
        }
      };

      recorder.start(250);
      setProjectVoiceRecording(true);
      projectVoiceTimerRef.current = setInterval(() => {
        setProjectVoiceSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setProjectVoicePopupOpen(false);
      showProjectBanner("Please allow microphone access to speak");
    }
  }, [
    projectVoiceRecording,
    projectVoiceBusy,
    projectAiBusy,
    applyProjectAiExtraction,
    showProjectBanner,
    stopProjectVoiceTimer,
  ]);

  const handleProjectPhotoFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const urls: string[] = [];
    for (const file of Array.from(files).slice(0, 6)) {
      if (!file.type.startsWith("image/")) continue;
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              const maxW = 1000;
              const scale = img.width > maxW ? maxW / img.width : 1;
              const w = Math.round(img.width * scale);
              const h = Math.round(img.height * scale);
              const canvas = document.createElement("canvas");
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext("2d");
              if (!ctx) return resolve(String(reader.result || ""));
              ctx.drawImage(img, 0, 0, w, h);
              resolve(canvas.toDataURL("image/jpeg", 0.78));
            };
            img.onerror = () => resolve(String(reader.result || ""));
            img.src = String(reader.result || "");
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        if (dataUrl) urls.push(dataUrl);
      } catch {
        // ignore bad file
      }
    }
    if (urls.length > 0) {
      setProjectForm((prev) => ({
        ...prev,
        photos: [...prev.photos, ...urls].slice(0, 8),
      }));
    }
  }, []);
  const [activeCompanyId, setActiveCompanyId] = useState<CompanyWorkspaceId>("tk_turf");
  const [companyMenuOpen, setCompanyMenuOpen] = useState<boolean>(false);
  const [companySwitchToast, setCompanySwitchToast] = useState<string | null>(null);
  const logoSwipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const logoDidSwipeRef = useRef<boolean>(false);

  const activeCompany =
    COMPANY_WORKSPACES.find((c) => c.id === activeCompanyId) || COMPANY_WORKSPACES[0];

  const isRentalWorkspace = activeCompanyId === "tk_rentals";

  const switchCompany = useCallback((nextId: CompanyWorkspaceId, showToast = false) => {
    setActiveCompanyId(nextId);
    setCompanyMenuOpen(false);
    setOpenProjectId(null);
    setProjectModalOpen(false);
    setOpenThreadId(null);
    setProjectFilter("all");
    setInboxChannel((prev) => {
      if (nextId === "tk_rentals") {
        return prev === "email" || prev === "sms" ? prev : "sms";
      }
      return prev === "sms" ? "email" : prev;
    });
    if (showToast) {
      const found = COMPANY_WORKSPACES.find((c) => c.id === nextId);
      if (found) {
        setCompanySwitchToast(found.name);
        setTimeout(() => {
          setCompanySwitchToast((prev) => (prev === found.name ? null : prev));
        }, 1600);
      }
    }
  }, []);

  const cycleCompany = useCallback(
    (delta: 1 | -1) => {
      const idx = COMPANY_WORKSPACES.findIndex((c) => c.id === activeCompanyId);
      const nextIdx = (idx + delta + COMPANY_WORKSPACES.length) % COMPANY_WORKSPACES.length;
      switchCompany(COMPANY_WORKSPACES[nextIdx].id, true);
    },
    [activeCompanyId, switchCompany]
  );
  const [showBlackoutDrawer, setShowBlackoutDrawer] = useState<boolean>(false);
  const [tasksExpanded, setTasksExpanded] = useState<boolean>(true);
  const [todayDateHeading, setTodayDateHeading] = useState<string>("Today");
  const [currentTimeInfo, setCurrentTimeInfo] = useState<{
    hour: number;
    minute: number;
    label: string;
  }>({ hour: 10, minute: 0, label: "10:00" });
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // Lock outer document scroll for the entire /admin PWA app shell so inner views scroll cleanly
  // without background bleed or clipping.
  useBodyScrollLock(true);
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const aiScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setUpcomingWeekdays(getNextWeekdays(8));
    const strip: Array<{ iso: string; dayName: string; dayNum: string; isToday: boolean }> = [];
    const cur = new Date();
    const todayIsoStr = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(cur.getDate()).padStart(2, "0")}`;
    setBaseTodayIso(todayIsoStr);
    setSelectedCalDate((prev) => prev || todayIsoStr);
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

    const updateNow = () => {
      const n = new Date();
      const h = n.getHours();
      const m = n.getMinutes();
      setCurrentTimeInfo({
        hour: h,
        minute: m,
        label: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
      });
    };
    updateNow();
    const nowTicker = setInterval(updateNow, 60_000);

    // Prevent pinch-zoom & gesture zoom on iOS Safari / standalone PWA
    const preventGesture = (e: Event) => e.preventDefault();
    document.addEventListener("gesturestart", preventGesture, { passive: false });
    document.addEventListener("gesturechange", preventGesture, { passive: false });
    document.addEventListener("gestureend", preventGesture, { passive: false });

    return () => {
      clearInterval(nowTicker);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      document.removeEventListener("gesturestart", preventGesture);
      document.removeEventListener("gesturechange", preventGesture);
      document.removeEventListener("gestureend", preventGesture);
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
    setSpeakingMsgId(null);
  }, []);

  // Natural human-like Australian English neural AI voice via /api/admin/tts (on-demand via Read aloud)
  const speakText = useCallback(
    async (text: string, force = false, msgId?: string) => {
      if (typeof window === "undefined") return;
      if (!voiceEnabled && !force) return;
      const clean = text.replace(/[*_`#>\[\]()]/g, " ").replace(/\s+/g, " ").trim();
      if (!clean) return;

      stopSpeaking();
      if (msgId) setSpeakingMsgId(msgId);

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
        el.onended = () => {
          setIsAiSpeaking(false);
          setSpeakingMsgId(null);
        };
        el.onerror = () => {
          setIsGeneratingVoice(false);
          setIsAiSpeaking(false);
          setSpeakingMsgId(null);
        };
        try {
          await el.play();
          pwaAudioUnlockedRef.current = true;
        } catch {
          setIsGeneratingVoice(false);
          setIsAiSpeaking(false);
          setSpeakingMsgId(null);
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
      } else {
        seenChatUserCountRef.current[conv.id] = userMsgs.length;
      }
    }
  }, [data?.conversations]);

  const runPersonalAiCommand = async (overrideText?: string) => {
    const cmd = (overrideText ?? aiCommandInput).trim();
    if (!cmd || isAiThinking) return;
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
      const suggestedDrafts = Array.isArray(json?.suggestedDrafts) ? json.suggestedDrafts : [];
      setAiMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "ai",
          text: replyText,
          actions,
          suggestedDrafts: suggestedDrafts.length > 0 ? suggestedDrafts : undefined,
        },
      ]);
      if (actions.length > 0) {
        fetchOverview(true);
      }
    } catch {
      const fallback = "Signal is patchy right now — I'll sync as soon as you're back online.";
      setAiMessages((prev) => [...prev, { id: `e_${Date.now()}`, role: "ai", text: fallback }]);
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
    !isRentalWorkspace && inboxChannel === "chat"
      ? data?.conversations.find((c) => c.id === openThreadId) || null
      : null;
  const activeEmail =
    inboxChannel === "email"
      ? data?.emails.find((e) => e.id === openThreadId) || null
      : null;
  const activeLinkedIn =
    !isRentalWorkspace && inboxChannel === "linkedin"
      ? data?.linkedin.find((l) => l.id === openThreadId) || null
      : null;
  const activeTenantSms =
    isRentalWorkspace && inboxChannel === "sms"
      ? (data?.tenantMessages || []).find((s) => s.id === openThreadId) || null
      : null;

  const generateAiDraft = useCallback(
    async (
      channel: "chat" | "email" | "linkedin" | "sms",
      senderName: string,
      context: string,
      toneHint = "",
      currentDraft = ""
    ) => {
      setIsDrafting(true);
      try {
        const res = await fetch("/api/admin/ai-assist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "draft_reply",
            channel,
            senderName,
            context,
            toneHint,
            currentDraft: toneHint ? currentDraft : "",
          }),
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

  const openInboxThread = (channel: "chat" | "email" | "linkedin" | "sms", id: string) => {
    setAiModalOpen(false);
    setActiveTab("inbox");
    setInboxChannel(channel);
    setOpenThreadId(id);
    setDraftReply("");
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
    } else if (activeTenantSms) {
      await fetch("/api/admin/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reply_tenant_sms", threadId: activeTenantSms.id, body: text }),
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
    source: "chat" | "email" | "linkedin" | "sms" | "booking" | "quote" | "custom",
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

  const handleAddCustomTodo = async () => {
    if (!newTodoTitle.trim()) return;
    const dateVal = newTodoDate || baseTodayIso || "";
    const scheduleTag = dateVal
      ? newTodoAllDay
        ? `${dateVal} · All day`
        : `${dateVal} · ${newTodoTime || "09:00"}`
      : "";
    const fullCategory = scheduleTag ? `${newTodoCategory} · ${scheduleTag}` : newTodoCategory;
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_custom_todo",
        companyId: activeCompanyId,
        title: newTodoTitle.trim(),
        category: fullCategory,
        priority: newTodoPriority,
      }),
    });
    setNewTodoTitle("");
    setNewTodoNotes("");
    await fetchOverview(true);
  };

  const handleDeleteCustomTodo = async (todoId: string) => {
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "delete_custom_todo",
        todoId,
      }),
    });
    await fetchOverview(true);
  };

  const handleSaveProfileSettings = async () => {
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_site_content",
        ...profileForm,
      }),
    });
    await fetchOverview(true);
  };

  useEffect(() => {
    if (data?.siteContent && !profileInitRef.current) {
      profileInitRef.current = true;
      setProfileForm({
        contactEmail: data.siteContent.contactEmail || "",
        contactLocation: data.siteContent.contactLocation || "",
        heroTagline: data.siteContent.heroTagline || "",
        bio: data.siteContent.bio || "",
      });
    }
  }, [data?.siteContent]);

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

  const rawBucket = data
    ? analyticsRange === "today"
      ? data.analytics.today
      : data.analytics.week
    : null;
  const bucket = rawBucket
    ? activeCompanyId === "tk_turf"
      ? rawBucket
      : {
          uniqueVisitors: Math.max(
            4,
            Math.round(rawBucket.uniqueVisitors * activeCompany.analyticsScale)
          ),
          pageViews: Math.max(
            9,
            Math.round(rawBucket.pageViews * activeCompany.analyticsScale)
          ),
          topLocations: activeCompany.analyticsLocations.map((loc) => ({
            label: loc.label,
            count:
              analyticsRange === "today"
                ? Math.max(1, Math.round(loc.count * 0.45))
                : loc.count,
          })),
          topPages: activeCompany.analyticsPages.map((pg) => ({
            label: pg.label,
            count:
              analyticsRange === "today"
                ? Math.max(1, Math.round(pg.count * 0.45))
                : pg.count,
          })),
        }
    : null;
  const maxLocCount = Math.max(1, ...(bucket?.topLocations.map((l) => l.count) || [1]));
  const maxPageCount = Math.max(1, ...(bucket?.topPages.map((p) => p.count) || [1]));

  const workspaceProjects = (data?.projects || []).filter(
    (p) => (p.companyId || "tk_turf") === activeCompanyId
  );

  const workspaceEmails = (data?.emails || []).filter((e) =>
    isRentalWorkspace
      ? e.companyId === "tk_rentals" || e.id.startsWith("gmail_")
      : e.companyId !== "tk_rentals"
  );

  const workspaceTenantSms = data?.tenantMessages || [];

  const workspaceBookings = (data?.bookings || []).filter((b) =>
    isRentalWorkspace ? b.companyId === "tk_rentals" : b.companyId !== "tk_rentals"
  );

  const workspaceChecklist = (data?.dailyChecklist || []).filter((i) =>
    isRentalWorkspace ? i.companyId === "tk_rentals" : i.companyId !== "tk_rentals"
  );

  const isSubPageWithBack =
    activeTab === "notifications" ||
    (activeTab === "inbox" && Boolean(activeChat || activeEmail || activeLinkedIn || activeTenantSms)) ||
    (activeTab === "business" && (Boolean(openProjectId) || projectModalOpen || taxSubPageOpen));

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

  // Live smart to-do carousel cards: tapping any card navigates directly to that exact page/thread
  const aiSuggestedTodos: Array<{
    id: string;
    tag: string;
    priority: "urgent" | "later";
    title: string;
    subtitle: string;
    cardStyle: string;
    ctaLabel: string;
    onTap: () => void;
  }> = [];

  if (isRentalWorkspace) {
    const overdueTenant = workspaceProjects.find((p) => p.rentStatus === "overdue");
    const unreadSms = workspaceTenantSms.find((s) => s.status === "unread");
    const unreadRentalEm = workspaceEmails.find((e) => e.status === "unread");
    const upcomingRentalVisit = workspaceBookings.find((b) => b.status === "confirmed");

    if (overdueTenant) {
      aiSuggestedTodos.push({
        id: `todo_rent_${overdueTenant.id}`,
        tag: "Rent Overdue",
        priority: "urgent",
        title: `${overdueTenant.clientName} · $${overdueTenant.rentAmountAud || 0}/${overdueTenant.rentPeriod || "wk"}`,
        subtitle: `${overdueTenant.venue || overdueTenant.name} · Due ${overdueTenant.nextDueDate || "now"}`,
        cardStyle: "bg-white border border-black/[0.04]",
        ctaLabel: "Open Tenant",
        onTap: () => {
          setAiModalOpen(false);
          setActiveTab("business");
          setOpenProjectId(overdueTenant.id);
        },
      });
    }
    if (unreadSms) {
      aiSuggestedTodos.push({
        id: `todo_sms_${unreadSms.id}`,
        tag: "Tenant SMS",
        priority: "urgent",
        title: `Message ${unreadSms.tenantName}`,
        subtitle: unreadSms.property,
        cardStyle: "bg-white border border-black/[0.04]",
        ctaLabel: "Open Message",
        onTap: () => openInboxThread("sms", unreadSms.id),
      });
    }
    if (unreadRentalEm) {
      aiSuggestedTodos.push({
        id: `todo_rem_${unreadRentalEm.id}`,
        tag: "Email",
        priority: "urgent",
        title: `Reply to ${unreadRentalEm.fromName}`,
        subtitle: unreadRentalEm.subject,
        cardStyle: "bg-white border border-black/[0.04]",
        ctaLabel: "Open Email",
        onTap: () => openInboxThread("email", unreadRentalEm.id),
      });
    }
    if (upcomingRentalVisit) {
      aiSuggestedTodos.push({
        id: `todo_rvisit_${upcomingRentalVisit.id}`,
        tag: "Calendar",
        priority: "later",
        title: upcomingRentalVisit.name,
        subtitle: `${upcomingRentalVisit.date} · ${upcomingRentalVisit.time}`,
        cardStyle: "bg-white border border-black/[0.04]",
        ctaLabel: "View Calendar",
        onTap: () => {
          setAiModalOpen(false);
          setActiveTab("schedule");
          setSelectedCalDate(upcomingRentalVisit.date);
        },
      });
    }
  } else {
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
      cardStyle: "bg-white border border-black/[0.04]",
      ctaLabel: "Open Chat",
      onTap: () => openInboxThread("chat", nextUnreadChat.id),
    });
  }
  if (nextUnreadEmail && nextUnreadEmail.status === "unread") {
    aiSuggestedTodos.push({
      id: "todo_email",
      tag: "Email",
      priority: "urgent",
      title: `Reply to ${nextUnreadEmail.fromName}`,
      subtitle: nextUnreadEmail.organization,
      cardStyle: "bg-white border border-black/[0.04]",
      ctaLabel: "Open Email",
      onTap: () => openInboxThread("email", nextUnreadEmail.id),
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
      cardStyle: "bg-white border border-black/[0.04]",
      ctaLabel: "Open Message",
      onTap: () => openInboxThread("linkedin", li.id),
    });
  }
  if (nextBooking) {
    aiSuggestedTodos.push({
      id: "todo_call",
      tag: "Schedule",
      priority: "urgent",
      title: `Call with ${nextBooking.name}`,
      subtitle: `${nextBooking.date} · ${nextBooking.time}`,
      cardStyle: "bg-white border border-black/[0.04]",
      ctaLabel: "View Schedule",
      onTap: () => {
        setAiModalOpen(false);
        setActiveTab("schedule");
        setSelectedCalDate(nextBooking.date);
      },
    });
  }
  if (nextQuote) {
    aiSuggestedTodos.push({
      id: "todo_quote",
      tag: "Quote",
      priority: "later",
      title: `POA Quote: ${nextQuote.organization}`,
      subtitle: nextQuote.items.join(", "),
      cardStyle: "bg-white border border-black/[0.04]",
      ctaLabel: "View Quote",
      onTap: () => {
        setAiModalOpen(false);
        setActiveTab("business");
        setBusinessSubTab("quotes");
      },
    });
  }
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

  // Cross-workspace contextual AI "What to do next" suggestions (covers ALL 3 businesses)
  const allWorkspaceAiSuggestions = (() => {
    const list: Array<{
      id: string;
      tag: string;
      text: string;
      prompt: string;
      onOpen: () => void;
    }> = [];
    const allProjects = data?.projects || [];
    const workspaceNameOf = (cid?: CompanyWorkspaceId) =>
      cid === "tk_machinery"
        ? "TK Machinery"
        : cid === "tk_academy"
        ? "22 Yards"
        : cid === "tk_rentals"
        ? "Kelly Rentals"
        : "TK Turf";

    if (isRentalWorkspace) {
      const overdueTenant = workspaceProjects.find((p) => p.rentStatus === "overdue");
      if (overdueTenant) {
        list.push({
          id: `sug_rent_ov_${overdueTenant.id}`,
          tag: "Overdue Rent",
          text: `${overdueTenant.clientName} · $${overdueTenant.rentAmountAud || overdueTenant.contractValueAud}/${overdueTenant.rentPeriod || "wk"} overdue`,
          prompt: `Draft a polite SMS reminder to ${overdueTenant.clientName} about their $${overdueTenant.rentAmountAud || overdueTenant.contractValueAud} overdue rent.`,
          onOpen: () => {
            setOpenProjectId(overdueTenant.id);
            setActiveTab("business");
          },
        });
      }
      const unreadSms = workspaceTenantSms.find((s) => s.status === "unread");
      if (unreadSms) {
        list.push({
          id: `sug_rent_sms_${unreadSms.id}`,
          tag: "Tenant SMS",
          text: `Reply to ${unreadSms.tenantName} (${unreadSms.property.split(",")[0]})`,
          prompt: `Draft a quick reply to ${unreadSms.tenantName}'s SMS.`,
          onOpen: () => openInboxThread("sms", unreadSms.id),
        });
      }
      const nextInsp = workspaceBookings.find((b) => b.status === "confirmed");
      if (nextInsp) {
        list.push({
          id: `sug_rent_bk_${nextInsp.id}`,
          tag: "Calendar",
          text: `${nextInsp.name} · ${nextInsp.date} ${nextInsp.time}`,
          prompt: `Summarize upcoming rental inspection: ${nextInsp.name}.`,
          onOpen: () => {
            setActiveTab("schedule");
            setSelectedCalDate(nextInsp.date);
          },
        });
      }
      return list;
    }

    // 1. Weather / high-moisture pitch check context across all turf projects
    const wetProject = allProjects.find(
      (p) => p.status === "active" && (p.moisturePct >= 28 || p.name.toLowerCase().includes("drainage"))
    );
    if (wetProject) {
      list.push({
        id: `sug_weather_${wetProject.id}`,
        tag: `Weather · ${workspaceNameOf(wetProject.companyId)}`,
        text: `Rain & ${wetProject.moisturePct}% moisture — check ${wetProject.clientName.split(" ")[0]} pitch`,
        prompt: `Rain forecast and ${wetProject.moisturePct}% square moisture at ${wetProject.venue}. Help me reschedule the pitch inspection for ${wetProject.clientName}.`,
        onOpen: () => {
          setActiveCompanyId(wetProject.companyId || "tk_turf");
          setActiveTab("business");
          setOpenProjectId(wetProject.id);
        },
      });
    } else {
      list.push({
        id: "sug_weather_default",
        tag: "Weather · TK Turf",
        text: "Showers forecast — shift morning pitch check to afternoon",
        prompt: "Rain is forecast this morning. Help me reschedule today's outdoor pitch inspection.",
        onOpen: () => {
          setActiveTab("schedule");
        },
      });
    }

    // 2. Urgent inbox enquiry (Live Chat / Email across all businesses)
    if (nextUnreadChat) {
      const name = nextUnreadChat.visitorName || "website visitor";
      list.push({
        id: `sug_chat_${nextUnreadChat.id}`,
        tag: "Live Chat · Urgent",
        text: `Reply to ${name} in live chat while they're active`,
        prompt: `Draft a quick, helpful reply to ${name} in website live chat.`,
        onOpen: () => openInboxThread("chat", nextUnreadChat.id),
      });
    }
    if (nextUnreadEmail && nextUnreadEmail.status === "unread") {
      list.push({
        id: `sug_email_${nextUnreadEmail.id}`,
        tag: "Email · Urgent",
        text: `Answer ${nextUnreadEmail.fromName} (${nextUnreadEmail.organization})`,
        prompt: `Draft a concise reply to ${nextUnreadEmail.fromName} from ${nextUnreadEmail.organization} regarding "${nextUnreadEmail.subject}".`,
        onOpen: () => openInboxThread("email", nextUnreadEmail.id),
      });
    }

    // 3. TK Machinery pending POA quote or proposal
    if (nextQuote) {
      list.push({
        id: `sug_quote_${nextQuote.id}`,
        tag: "TK Machinery",
        text: `Send POA pricing to ${nextQuote.organization} for ${nextQuote.items[0] || "equipment"}`,
        prompt: `Help me prepare and send a POA equipment quote for ${nextQuote.organization} (${nextQuote.items.join(", ")}).`,
        onOpen: () => {
          setActiveCompanyId("tk_machinery");
          setActiveTab("business");
        },
      });
    } else {
      const proposalProj = allProjects.find((p) => p.status === "proposal");
      if (proposalProj) {
        list.push({
          id: `sug_prop_${proposalProj.id}`,
          tag: workspaceNameOf(proposalProj.companyId),
          text: `Follow up $${Math.round(proposalProj.contractValueAud / 1000)}k proposal with ${proposalProj.clientName}`,
          prompt: `Draft a short follow-up to ${proposalProj.contactName || proposalProj.clientName} on the ${proposalProj.name} proposal.`,
          onOpen: () => {
            setActiveCompanyId(proposalProj.companyId || "tk_turf");
            setActiveTab("business");
            setOpenProjectId(proposalProj.id);
          },
        });
      }
    }

    // 4. Upcoming booked consultation
    if (nextBooking) {
      list.push({
        id: `sug_call_${nextBooking.id}`,
        tag: "Schedule · Call",
        text: `Prep 2-min brief before ${nextBooking.name} call (${nextBooking.time})`,
        prompt: `Give me a quick 2-sentence prep brief for my call with ${nextBooking.name} from ${nextBooking.organization} at ${nextBooking.time}.`,
        onOpen: () => {
          setActiveTab("schedule");
          setSelectedCalDate(nextBooking.date);
        },
      });
    }

    // 5. Next incomplete milestone across 22 Yards / TK Machinery / TK Turf projects
    for (const proj of allProjects.filter((p) => p.status === "active")) {
      const nextMs = proj.milestones?.find((m) => !m.done);
      if (nextMs && proj.id !== wetProject?.id) {
        list.push({
          id: `sug_proj_${proj.id}`,
          tag: workspaceNameOf(proj.companyId),
          text: `${proj.clientName.split(" ")[0]}: ${nextMs.label}`,
          prompt: `Help me plan the next step for ${proj.name} (${proj.clientName}): ${nextMs.label}.`,
          onOpen: () => {
            setActiveCompanyId(proj.companyId || "tk_turf");
            setActiveTab("business");
            setOpenProjectId(proj.id);
          },
        });
      }
      if (list.length >= 6) break;
    }

    return list;
  })();

  useEffect(() => {
    if (allWorkspaceAiSuggestions.length <= 1) return;
    const timer = setInterval(() => {
      setAiSuggestionIdx((prev) => (prev + 1) % allWorkspaceAiSuggestions.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [allWorkspaceAiSuggestions.length]);

  // Warm white cards with restrained red / amber / green accents ONLY on vertical bars & label pills
  const getTaskPastelTheme = (
    source: "chat" | "email" | "linkedin" | "sms" | "booking" | "quote" | "custom",
    priority: "urgent" | "later",
    done: boolean
  ) => {
    if (done) {
      return {
        card: "bg-white/85 border-black/[0.03]",
        bar: "bg-[#2FA05E]",
        chip: "bg-[#ECF8F0] text-[#1F7A46]",
      };
    }
    if (priority === "urgent") {
      return {
        card: "bg-white border-black/[0.04]",
        bar: "bg-[#E54D3E]",
        chip: "bg-[#FEF2F2] text-[#D93D2E]",
      };
    }
    if (source === "booking" || source === "quote") {
      return {
        card: "bg-white border-black/[0.04]",
        bar: "bg-[#E5A00D]",
        chip: "bg-[#FEF9E7] text-[#B47808]",
      };
    }
    return {
      card: "bg-white border-black/[0.04]",
      bar: "bg-[#2FA05E]",
      chip: "bg-[#ECF8F0] text-[#1F7A46]",
    };
  };

  const navItems: Array<{
    id: MainTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: "home", label: "Home", icon: <Home2Bold size={19} /> },
    {
      id: "inbox",
      label: "Inbox",
      icon: <InboxUnreadBold size={19} />,
      badge: isRentalWorkspace
        ? workspaceTenantSms.filter((s) => s.status === "unread").length +
          workspaceEmails.filter((e) => e.status === "unread").length
        : data?.counters.needsReply || 0,
    },
    {
      id: "schedule",
      label: "Schedule",
      icon: <CalendarMarkBold size={19} />,
      badge: workspaceChecklist.filter((i) => !i.done).length,
    },
    {
      id: "business",
      label: isRentalWorkspace ? "Tenants" : "Projects",
      icon: <CaseRoundMinimalisticBold size={19} />,
      badge: isRentalWorkspace
        ? workspaceProjects.filter((p) => p.rentStatus === "overdue" || p.rentStatus === "due_soon").length
        : workspaceProjects.filter((p) => p.status === "active").length,
    },
  ];

  // Live Notifications feed (complete actionable alerts with direct deep-link navigation)
  const notificationItems: Array<{
    id: string;
    category:
      | "Email"
      | "Tenant SMS"
      | "Rent"
      | "Live Chat"
      | "LinkedIn"
      | "Schedule"
      | "Urgent Task"
      | "Project"
      | "Quote"
      | "Website Edit";
    title: string;
    subtitle: string;
    actionLabel: string;
    time: string;
    accentBg: string;
    accentText: string;
    dotColor: string;
    onOpen: () => void;
  }> = [];

  if (data) {
    if (isRentalWorkspace) {
      // Rentals notifications: Overdue Rent, Unread Tenant SMS, Unread Rental Emails, Upcoming Property Visits
      for (const proj of workspaceProjects.filter((p) => p.rentStatus === "overdue" || p.rentStatus === "due_soon")) {
        const isOver = proj.rentStatus === "overdue";
        notificationItems.push({
          id: `notif_rent_${proj.id}`,
          category: "Rent",
          title: `${proj.clientName} · $${(proj.rentAmountAud || 0).toLocaleString()}/${proj.rentPeriod || "wk"}`,
          subtitle: `${proj.venue || proj.name} · ${isOver ? "Overdue" : "Due"} ${proj.nextDueDate || ""}`,
          actionLabel: "Open tenant",
          time: proj.updatedAt || proj.startDate,
          accentBg: isOver ? "bg-[#FDECEB]" : "bg-[#FFF7DC]",
          accentText: isOver ? "text-[#C53929]" : "text-[#8A6412]",
          dotColor: isOver ? "bg-[#E54D3E]" : "bg-[#E5A00D]",
          onOpen: () => {
            setOpenThreadId(null);
            setProjectModalOpen(false);
            setActiveTab("business");
            setOpenProjectId(proj.id);
          },
        });
      }
      for (const sms of workspaceTenantSms.filter((s) => s.status === "unread")) {
        const lastMsg = sms.messages[sms.messages.length - 1]?.body || sms.property;
        notificationItems.push({
          id: `notif_sms_${sms.id}`,
          category: "Tenant SMS",
          title: `${sms.tenantName} · ${sms.property}`,
          subtitle: lastMsg,
          actionLabel: "Reply to message",
          time: sms.updatedAt,
          accentBg: "bg-[#EAF1FE]",
          accentText: "text-[#1E4FA8]",
          dotColor: "bg-[#2F6FDB]",
          onOpen: () => openInboxThread("sms", sms.id),
        });
      }
      for (const em of workspaceEmails.filter((x) => x.status === "unread")) {
        notificationItems.push({
          id: `notif_rem_${em.id}`,
          category: "Email",
          title: `${em.fromName} · ${em.subject}`,
          subtitle: em.organization,
          actionLabel: "Open email",
          time: em.updatedAt,
          accentBg: "bg-[#FDECEB]",
          accentText: "text-[#C53929]",
          dotColor: "bg-[#E54D3E]",
          onOpen: () => openInboxThread("email", em.id),
        });
      }
      for (const b of workspaceBookings.filter((x) => x.status === "confirmed")) {
        notificationItems.push({
          id: `notif_rbook_${b.id}`,
          category: "Schedule",
          title: b.name,
          subtitle: `${b.organization} · ${b.date} at ${b.time}`,
          actionLabel: "View on calendar",
          time: b.createdAt,
          accentBg: "bg-[#E8F6EE]",
          accentText: "text-[#1F7A4D]",
          dotColor: "bg-[#1F7A4D]",
          onOpen: () => {
            setOpenThreadId(null);
            setOpenProjectId(null);
            setActiveTab("schedule");
            setSelectedCalDate(b.date);
          },
        });
      }
    } else {
    // 1. Unread Primary Emails (Gmail + Demo) -> opens exact Email Thread Detail
    for (const em of workspaceEmails.filter((x) => x.status === "unread")) {
      notificationItems.push({
        id: `notif_email_${em.id}`,
        category: "Email",
        title: `${em.fromName} · ${em.subject}`,
        subtitle: em.organization,
        actionLabel: "Open email thread",
        time: em.updatedAt,
        accentBg: "bg-[#FDECEB]",
        accentText: "text-[#C53929]",
        dotColor: "bg-[#E54D3E]",
        onOpen: () => openInboxThread("email", em.id),
      });
    }
    // 2. Unread Live Website Chats -> opens exact Chat Thread Detail
    for (const c of data.conversations.filter((x) => x.unreadByTrent > 0)) {
      const name = c.visitorName || `Visitor · ${c.id.slice(-5)}`;
      const lastMsg = c.messages[c.messages.length - 1]?.content || "New website enquiry";
      notificationItems.push({
        id: `notif_chat_${c.id}`,
        category: "Live Chat",
        title: `New chat from ${name}`,
        subtitle: lastMsg,
        actionLabel: "Reply in chat",
        time: c.updatedAt,
        accentBg: "bg-[#EAF1FE]",
        accentText: "text-[#1E4FA8]",
        dotColor: "bg-[#2F6FDB]",
        onOpen: () => openInboxThread("chat", c.id),
      });
    }
    // 3. Unread LinkedIn Messages -> opens exact LinkedIn Thread Detail
    for (const li of data.linkedin.filter((x) => x.status === "unread")) {
      notificationItems.push({
        id: `notif_li_${li.id}`,
        category: "LinkedIn",
        title: `Message from ${li.senderName}`,
        subtitle: li.company,
        actionLabel: "Open LinkedIn",
        time: li.updatedAt,
        accentBg: "bg-[#F3F2EF]",
        accentText: "text-[#1C1C1C]",
        dotColor: "bg-[#5A5752]",
        onOpen: () => openInboxThread("linkedin", li.id),
      });
    }
    // 4. Upcoming Confirmed Calls -> opens Schedule on that exact date
    for (const b of data.bookings.filter((x) => x.status === "confirmed").slice(0, 4)) {
      notificationItems.push({
        id: `notif_booking_${b.id}`,
        category: "Schedule",
        title: `Upcoming call · ${b.name}`,
        subtitle: `${b.organization} · ${b.date} at ${b.time}`,
        actionLabel: "View on schedule",
        time: b.createdAt,
        accentBg: "bg-[#E8F6EE]",
        accentText: "text-[#1F7A4D]",
        dotColor: "bg-[#1F7A4D]",
        onOpen: () => {
          setOpenThreadId(null);
          setOpenProjectId(null);
          setActiveTab("schedule");
          setSelectedCalDate(b.date);
        },
      });
    }
    // 5. Urgent Custom Tasks not yet done -> opens Schedule & To-Do filtered to Urgent
    for (const item of (data.dailyChecklist || []).filter(
      (i) => i.source === "custom" && !i.done && i.priority === "urgent"
    )) {
      notificationItems.push({
        id: `notif_todo_${item.sourceId}`,
        category: "Urgent Task",
        title: item.title,
        subtitle: item.subtitle,
        actionLabel: "Open urgent tasks",
        time: baseTodayIso ? `${baseTodayIso}T09:00:00.000Z` : "",
        accentBg: "bg-[#FFF7DC]",
        accentText: "text-[#8A6412]",
        dotColor: "bg-[#E5A00D]",
        onOpen: () => {
          setOpenThreadId(null);
          setOpenProjectId(null);
          setActiveTab("schedule");
          setTodoFilter("urgent");
        },
      });
    }
    // 6. Pending Active Project Milestones -> switches to exact Company Workspace + opens exact Project Detail
    for (const proj of (data.projects || []).filter((p) => p.status === "active")) {
      const nextMilestone = proj.milestones.find((m) => !m.done);
      if (nextMilestone) {
        notificationItems.push({
          id: `notif_proj_${proj.id}_${nextMilestone.id}`,
          category: "Project",
          title: `${proj.name} · ${nextMilestone.label}`,
          subtitle: `${proj.clientName} · Target ${proj.targetEndDate || proj.startDate}`,
          actionLabel: "Open project detail",
          time: proj.updatedAt || proj.startDate,
          accentBg: "bg-[#F3F2EF]",
          accentText: "text-[#1C1C1C]",
          dotColor: "bg-[#1C1C1C]",
          onOpen: () => {
            setOpenThreadId(null);
            setProjectModalOpen(false);
            setActiveCompanyId(proj.companyId || "tk_turf");
            setActiveTab("business");
            setOpenProjectId(proj.id);
          },
        });
      }
    }
    // 7. New POA Machinery Quotes -> switches to TK Turf Machinery workspace & Projects
    for (const q of data.quotes.filter((x) => x.status === "new")) {
      notificationItems.push({
        id: `notif_quote_${q.id}`,
        category: "Quote",
        title: `New POA Quote · ${q.organization}`,
        subtitle: `${q.name} · ${q.items.join(", ")}`,
        actionLabel: "Open Machinery workspace",
        time: q.createdAt,
        accentBg: "bg-[#FFF7DC]",
        accentText: "text-[#8A6412]",
        dotColor: "bg-[#E87A3E]",
        onOpen: () => {
          setOpenThreadId(null);
          setOpenProjectId(null);
          setActiveCompanyId("tk_machinery");
          setActiveTab("business");
        },
      });
    }
    // 8. Pending Website Edit Requests -> opens Settings -> Suggest Edit
    for (const req of (data.siteEditRequests || []).filter((r) => r.status === "sent").slice(0, 3)) {
      notificationItems.push({
        id: `notif_edit_${req.id}`,
        category: "Website Edit",
        title: `Edit request · ${req.section}`,
        subtitle: req.request,
        actionLabel: "Open Settings",
        time: req.createdAt,
        accentBg: "bg-[#F3F2EF]",
        accentText: "text-[#5A5752]",
        dotColor: "bg-[#8E8B85]",
        onOpen: () => {
          setOpenThreadId(null);
          setOpenProjectId(null);
          setActiveTab("settings");
          setSettingsSubTab("suggest");
        },
      });
    }
    }
  }
  const notificationCount = notificationItems.length;

  // Derive full month calendar grid safely from client-hydrated baseTodayIso + calMonthOffset
  const monthGridInfo = (() => {
    if (!baseTodayIso) {
      return {
        headerShort: "Today",
        headerWeekday: "",
        monthYearLabel: "",
        cells: [] as Array<{ iso: string; day: number } | null>,
      };
    }
    const [by, bm, bd] = baseTodayIso.split("-").map(Number);
    const viewFirst = new Date(by, bm - 1 + calMonthOffset, 1);
    const viewYear = viewFirst.getFullYear();
    const viewMonth = viewFirst.getMonth();
    const firstWeekday = viewFirst.getDay(); // 0 = Sun .. 6 = Sat
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: Array<{ iso: string; day: number } | null> = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(
        2,
        "0"
      )}`;
      cells.push({ iso, day: d });
    }

    const activeIso = selectedCalDate || baseTodayIso;
    const [ay, am, ad] = activeIso.split("-").map(Number);
    const activeDateObj = new Date(ay || by, (am || bm) - 1, ad || bd);
    const dd = String(activeDateObj.getDate()).padStart(2, "0");
    const monShort = activeDateObj.toLocaleDateString("en-AU", { month: "short" });
    const yy = String(activeDateObj.getFullYear()).slice(-2);
    const weekdayFull = activeDateObj.toLocaleDateString("en-AU", { weekday: "long" });
    const monthYearLabel = viewFirst.toLocaleDateString("en-AU", {
      month: "long",
      year: "numeric",
    });

    return {
      headerShort: `${dd} ${monShort}, ${yy}`,
      headerWeekday: weekdayFull,
      monthYearLabel,
      cells,
    };
  })();

  const handleOpenQuickNewProject = () => {
    setShowQuickAddMenu(false);
    setAiModalOpen(false);
    setOpenThreadId(null);
    setOpenProjectId(null);
    setActiveTab("business");
    setEditingProjectId(null);
    setProjectForm({
      ...EMPTY_PROJECT_FORM,
      startDate: baseTodayIso || new Date().toISOString().slice(0, 10),
    });
    setProjectModalOpen(true);
  };

  const handleOpenQuickNewTask = () => {
    setShowQuickAddMenu(false);
    setShowAddTaskDrawer(true);
  };

  const handleDisconnectGoogle = async () => {
    setDisconnectingGoogle(true);
    try {
      await fetch("/api/auth/google/disconnect", { method: "POST" });
      setOauthNotice("Disconnected Google account.");
      await fetchOverview(true);
    } finally {
      setDisconnectingGoogle(false);
    }
  };

  const pageAiContext = (() => {
    if (activeTab === "inbox" && (activeEmail || activeChat || activeLinkedIn)) {
      const subject = activeEmail
        ? `Email from ${activeEmail.fromName}: "${activeEmail.subject}"`
        : activeChat
        ? `Live Chat with ${activeChat.visitorName || "Visitor"}`
        : `LinkedIn message from ${activeLinkedIn?.senderName || "Contact"}`;
      return {
        title: "Thread AI Assistant",
        subtitle: subject,
        systemContext: `The user is currently viewing this conversation: ${subject}.`,
        suggestions: [
          "Summarize this thread in 3 bullets",
          "What action items or dates are mentioned?",
          "Draft a concise, friendly reply",
        ],
      };
    }
    if (activeTab === "inbox") {
      return {
        title: "Inbox AI Assistant",
        subtitle: "Summarize important emails & prioritize replies",
        systemContext:
          "The user is on the Inbox page (Primary important emails, Live Chats, and LinkedIn). Help summarize what is most important and urgent.",
        suggestions: [
          "Summarize which emails need my attention first",
          "List all urgent unread messages today",
          "Group my inbox by client priority",
        ],
      };
    }
    if (activeTab === "schedule") {
      return {
        title: "Schedule AI Assistant",
        subtitle: "Prioritize tasks, calls & daily focus",
        systemContext:
          "The user is on the Schedule & To-Do page. Help prioritize today's tasks and upcoming calls.",
        suggestions: [
          "Prioritize my remaining tasks for today",
          "Summarize my upcoming calls this week",
          "What should I knock out in the next hour?",
        ],
      };
    }
    if (activeTab === "business") {
      return {
        title: "Projects AI Assistant",
        subtitle: `${activeCompany.name} · Contracts, KPIs & health`,
        systemContext: `The user is on the Projects page for workspace ${activeCompany.name}. Help analyze active projects, contract values, and next milestones.`,
        suggestions: [
          "Summarize active project health & blockers",
          "Review total contract value vs invoiced",
          "Which project needs my attention next?",
        ],
      };
    }
    if (activeTab === "notifications") {
      return {
        title: "Alerts AI Assistant",
        subtitle: "Triage unread notifications quickly",
        systemContext:
          "The user is on the Notifications page. Summarize unread alerts by urgency.",
        suggestions: [
          "Summarize all my unread alerts",
          "Which notification is most urgent?",
          "Draft a quick action plan for these alerts",
        ],
      };
    }
    return {
      title: "Settings AI Assistant",
      subtitle: "AI rules, categories & workspace config",
      systemContext:
        "The user is on the Settings page. Help review AI rules, categories, and profile configuration.",
      suggestions: [
        "Review my current AI categories & rules",
        "Suggest better task categories for my workflow",
        "Check my Gmail sync & workspace setup",
      ],
    };
  })();

  const handleAskPageAi = async (rawPrompt?: string) => {
    const promptText = (rawPrompt ?? pageAiInput).trim();
    if (!promptText || pageAiLoading) return;
    setPageAiInput("");
    const userMsg = { id: `u_${Date.now()}`, role: "trent" as const, text: promptText };
    setPageAiHistory((prev) => [...prev, userMsg]);
    setPageAiLoading(true);
    try {
      const res = await fetch("/api/admin/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "assistant_command",
          command: `[Page Context: ${pageAiContext.systemContext}] ${promptText}`,
          history: pageAiHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const json = await res.json();
      setPageAiHistory((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "ai",
          text: json.reply || "Done! Let me know if you'd like me to take action.",
        },
      ]);
      await fetchOverview(true);
    } catch {
      setPageAiHistory((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "ai",
          text: "Could not reach TRENT AI right now. Please try again.",
        },
      ]);
    } finally {
      setPageAiLoading(false);
    }
  };

  const showOnboarding = !onboardingDismissed && !data?.googleAuth?.connected;

  if (showOnboarding) {
    return (
      <div className="fixed inset-0 bg-[#EFECE8] text-[#1C1C1C] flex flex-col justify-between overflow-y-auto px-6 py-10 sm:py-14">
        <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-center">
          <div className="flex flex-col items-center text-center">
            <img
              src={imgAiAvatar}
              alt="TK Console AI"
              className="w-28 h-auto object-contain select-none mb-5"
            />
            <span className="px-3 py-1 rounded-full bg-white border border-black/[0.05] text-[11px] font-bold tracking-wide uppercase text-[#6E6A63] mb-3">
              TK Executive Console
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1C1C1C]">
              Welcome to TK Turf
            </h1>
            <p className="text-sm text-[#6E6A63] mt-2 max-w-xs leading-relaxed">
              Connect your Google account to read real Gmail threads, draft replies with AI, and manage all 3 workspaces in one place.
            </p>
          </div>

          <div className="mt-8 bg-white border border-black/[0.04] rounded-[26px] p-5 space-y-3.5 shadow-[0_4px_20px_rgba(28,26,23,0.04)]">
            {[
              {
                title: "Real Gmail Inbox & Replies",
                sub: "Read your inbox and send replies directly via Google OAuth.",
              },
              {
                title: "AI Drafts & Voice Auto-Fill",
                sub: "Speak project updates or draft client emails in one tap.",
              },
              {
                title: "3 Workspaces, 1 Console",
                sub: "Switch seamlessly between TK Turf, Machinery, and 22 Yards.",
              },
            ].map((feat) => (
              <div key={feat.title} className="flex items-start gap-3">
                <span className="size-6 rounded-full bg-[#1C1C1C] text-white flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold">
                  ✓
                </span>
                <div>
                  <p className="text-xs font-bold text-[#1C1C1C]">{feat.title}</p>
                  <p className="text-[11px] text-[#7A7772] mt-0.5">{feat.sub}</p>
                </div>
              </div>
            ))}
          </div>

          {oauthNotice && (
            <div className="mt-4 rounded-2xl bg-[#FFF6E5] border border-[#E6B84C]/40 px-4 py-3 text-xs font-semibold text-[#7A5610]">
              {oauthNotice}
            </div>
          )}

          <div className="mt-6 space-y-2.5">
            <a
              href="/api/auth/google?platform=web"
              className="w-full h-13 rounded-full bg-white hover:bg-[#F8FAFD] border border-[#747775] text-[#1F1F1F] text-[15px] font-medium flex items-center justify-center gap-3 shadow-[0_2px_8px_rgba(28,26,23,0.06)] transition-colors"
            >
              <svg viewBox="0 0 24 24" className="size-5 shrink-0" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              <span>Sign in with Google</span>
            </a>

            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.localStorage.setItem("tk_onboarding_done", "1");
                }
                setOnboardingDismissed(true);
              }}
              className="w-full h-12 rounded-full bg-[#1C1C1C] hover:bg-black text-white text-xs font-bold cursor-pointer transition-colors"
            >
              Continue in Demo Mode
            </button>
          </div>
        </div>

        <p className="text-center text-[11px] text-[#8E8B85] mt-6">
          OAuth scopes: Gmail Read, Modify &amp; Send · Revoke anytime in Settings
        </p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#EFECE8] text-[#1C1C1C] flex flex-col lg:flex-row overflow-hidden overscroll-none">
      {!aiModalOpen && (
        <>
          {/* =====================================================================
              DESKTOP MINIMAL SIDEBAR (>= 1024px) — WARM ALABASTER MONOCHROME
             ===================================================================== */}
          <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#F6F4F1] border-r border-black/[0.04] h-full overflow-y-auto p-5 justify-between shrink-0">
        <div className="space-y-6">
          {/* Company Workspace Switcher Button (Opens Left Sidebar Drawer) */}
          <div>
            <button
              type="button"
              onClick={() => setCompanyMenuOpen(true)}
              className="w-full p-2.5 rounded-[20px] bg-white hover:bg-[#FAF9F7] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <CompanyLogoMark companyId={activeCompany.id} size="md" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-[#1C1C1C] leading-tight truncate">
                  {activeCompany.name}
                </p>
                <p className="text-[10px] font-medium text-[#7A7772] truncate mt-0.5">
                  {activeCompany.tagline}
                </p>
              </div>
              <AltArrowDownLinear size={14} className="text-[#7A7772] shrink-0" />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                    active ? "text-white" : "text-[#7A7772] hover:bg-white/80 hover:text-[#1C1C1C]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-stone-nav"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#1C1C1C]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span
                      className={`relative z-10 text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        active ? "bg-white text-[#1C1C1C]" : "bg-[#EAE7E2] text-[#1C1C1C]"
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
          <button
            type="button"
            onClick={() => {
              setActiveTab("notifications");
              setOpenThreadId(null);
            }}
            className={`w-full py-2.5 px-4 rounded-full border text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
              activeTab === "notifications"
                ? "bg-[#1C1C1C] border-[#1C1C1C] text-white"
                : "bg-white hover:bg-[#FAF9F7] border-black/[0.04] text-[#1C1C1C] shadow-[0_2px_10px_rgba(28,26,23,0.03)]"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <BellBingBold size={16} />
              <span>Notifications</span>
            </span>
            <span
              className={`min-w-5 h-5 px-1.5 rounded-full text-[10px] font-mono font-extrabold inline-flex items-center justify-center tabular-nums ${
                notificationCount > 0
                  ? "bg-[#E54D3E] text-white"
                  : activeTab === "notifications"
                  ? "bg-white/20 text-white"
                  : "bg-[#EFECE8] text-[#7A7772]"
              }`}
            >
              {notificationCount}
            </span>
          </button>
          <Link
            href="/"
            className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-[#FAF9F7] border border-black/[0.04] text-xs font-semibold text-[#1C1C1C] flex items-center justify-between shadow-[0_2px_10px_rgba(28,26,23,0.03)]"
          >
            <span>Website</span>
            <ArrowRightLinear size={14} />
          </Link>
        </div>
      </aside>

      {/* =====================================================================
          MAIN VISUAL WORKSPACE — SCROLLABLE HEADER (NOT STICKY) + MINIMAL PAGE HEADERS
         ===================================================================== */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        <main
          className={`flex-1 overflow-y-auto overscroll-contain touch-pan-y px-4 sm:px-6 lg:px-8 lg:pb-16 pt-4 ${
            isSubPageWithBack ? "pb-8" : "pb-28"
          }`}
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          <div className="max-w-[1120px] w-full mx-auto">
            {/* Scrollable Page Header: Editorial Greeting + Dual Circular White Icon Buttons */}
            {activeTab === "home" ? (
              <header className="pb-4 flex items-center justify-between gap-3">
                <div className="relative flex items-center gap-3 min-w-0">
                  {/* Swipeable Company Logo Switcher (Tap = Drawer, Swipe = Instant Switch) */}
                  <button
                    type="button"
                    onTouchStart={(e) => {
                      const t = e.touches[0];
                      logoSwipeStartRef.current = { x: t.clientX, y: t.clientY };
                      logoDidSwipeRef.current = false;
                    }}
                    onTouchEnd={(e) => {
                      const start = logoSwipeStartRef.current;
                      logoSwipeStartRef.current = null;
                      if (!start) return;
                      const t = e.changedTouches[0];
                      const dx = t.clientX - start.x;
                      const dy = t.clientY - start.y;
                      if (Math.abs(dy) >= 22 || Math.abs(dx) >= 22) {
                        logoDidSwipeRef.current = true;
                        const delta =
                          Math.abs(dy) >= Math.abs(dx) ? (dy > 0 ? 1 : -1) : dx < 0 ? 1 : -1;
                        cycleCompany(delta);
                      }
                    }}
                    onClick={() => {
                      if (logoDidSwipeRef.current) {
                        logoDidSwipeRef.current = false;
                        return;
                      }
                      setCompanyMenuOpen((v) => !v);
                    }}
                    aria-label="Switch company workspace (tap or swipe)"
                    className="relative shrink-0 cursor-pointer active:scale-95 transition-transform touch-none"
                  >
                    <CompanyLogoMark companyId={activeCompany.id} size="md" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setCompanyMenuOpen(true)}
                    className="min-w-0 text-left cursor-pointer"
                  >
                    <p className="text-lg sm:text-xl font-bold tracking-tight text-[#1C1C1C] leading-tight truncate">
                      {timeGreeting}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-[11px] font-semibold text-[#7A7772] truncate">
                        {activeCompany.name}
                      </span>
                      <AltArrowDownLinear size={12} className="text-[#7A7772] shrink-0" />
                    </div>
                  </button>
                </div>

                {/* Right: Notification Bell Button */}
                <div className="flex items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("notifications");
                      setOpenThreadId(null);
                    }}
                    aria-label="Open Notifications"
                    className="relative size-10 rounded-full bg-white hover:bg-[#FAF9F7] border border-black/[0.04] shadow-[0_2px_10px_rgba(28,26,23,0.04)] flex items-center justify-center text-[#1C1C1C] cursor-pointer transition-colors"
                  >
                    <BellBingBold size={18} />
                    {notificationCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E54D3E] text-white text-[9px] font-mono font-bold flex items-center justify-center ring-2 ring-[#EFECE8] tabular-nums">
                        {notificationCount}
                      </span>
                    )}
                  </button>
                </div>
              </header>
            ) : (activeTab === "inbox" && (activeChat || activeEmail || activeLinkedIn || activeTenantSms)) ||
              (activeTab === "business" && (openProjectId || projectModalOpen || taxSubPageOpen)) ? null : (
              <header className="pb-4 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  {activeTab === "notifications" || activeTab === "settings" ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab("home")}
                      aria-label="Back to Home"
                      className="size-10 rounded-full bg-white hover:bg-[#FAF9F7] border border-black/[0.04] shadow-[0_2px_10px_rgba(28,26,23,0.04)] flex items-center justify-center text-[#1C1C1C] cursor-pointer shrink-0 transition-colors"
                    >
                      <AltArrowLeftLinear size={18} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCompanyMenuOpen(true)}
                      aria-label={`Switch workspace (${activeCompany.name})`}
                      className="shrink-0 cursor-pointer transition-transform active:scale-95"
                    >
                      <CompanyLogoMark companyId={activeCompany.id} size="md" />
                    </button>
                  )}
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1C1C1C] truncate">
                    {activeTab === "inbox"
                      ? "Inbox"
                      : activeTab === "schedule"
                      ? "Schedule"
                      : activeTab === "business"
                      ? isRentalWorkspace
                        ? "Rentals"
                        : "Projects"
                      : activeTab === "settings"
                      ? "Settings"
                      : "Notifications"}
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={() => setPageAiOpen(true)}
                  aria-label="Ask AI Assistant"
                  title="Ask AI Assistant"
                  className="size-10 rounded-full bg-white hover:bg-[#FAF9F7] border border-black/[0.06] shadow-[0_2px_10px_rgba(28,26,23,0.06)] flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-95 overflow-hidden"
                >
                  <img
                    src={imgAiAvatar}
                    alt="AI Assistant"
                    className="size-8 object-contain select-none"
                  />
                </button>
              </header>
            )}
          {isLoading || !data ? (
            <div className="py-24 text-center text-xs text-[#8A857D]">Loading...</div>
          ) : (
            <>
              {/* =============================================================
                  TAB 1: HOME (WARM ALABASTER MONOCHROME REFERENCE LAYOUT)
                 ============================================================= */}
              {activeTab === "home" && bucket && (
                <div className="space-y-5">
                  {/* 1. Performance / All-Workspaces AI Summary Card (Covers ALL 3 Businesses + 5s Rotating Next-Action Suggest) */}
                  {(() => {
                    const summaryTotal = workspaceChecklist.length;
                    const summaryDone = workspaceChecklist.filter((i) => i.done).length;
                    const summaryRemaining = summaryTotal - summaryDone;
                    const summaryUrgent = workspaceChecklist.filter(
                      (i) => !i.done && i.priority === "urgent"
                    ).length;
                    const summary = {
                      total: summaryTotal,
                      done: summaryDone,
                      remaining: summaryRemaining,
                      urgentRemaining: summaryUrgent,
                      pct: summaryTotal > 0 ? Math.round((summaryDone / summaryTotal) * 100) : 100,
                    };
                    const clampedPct = Math.max(0, Math.min(100, summary.pct));
                    const activeSuggestion =
                      allWorkspaceAiSuggestions[
                        aiSuggestionIdx % Math.max(1, allWorkspaceAiSuggestions.length)
                      ];
                    return (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setAiModalOpen(true)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setAiModalOpen(true);
                          }
                        }}
                        className="bg-white hover:bg-[#FCFBF9] rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 sm:p-5 space-y-3.5 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-3.5">
                          {/* Left: AI Avatar */}
                          <div className="size-14 sm:size-16 rounded-[18px] bg-[#F4F3F0] border border-black/[0.04] flex items-center justify-center overflow-hidden shrink-0">
                            <img
                              src={imgAiAvatar}
                              alt="Trent AI"
                              className="size-12 sm:size-14 object-contain select-none"
                            />
                          </div>

                          {/* Middle: Task & Urgent Summary Text */}
                          <div className="min-w-0 flex-1">
                            <p className="text-sm sm:text-base font-bold text-[#1C1C1C] leading-snug truncate">
                              {summary.remaining > 0 ? (
                                <>
                                  {summary.remaining}{" "}
                                  {summary.remaining === 1 ? "task" : "tasks"} left today
                                </>
                              ) : (
                                "All tasks complete"
                              )}
                            </p>
                            <p className="text-xs text-[#7A7772] mt-0.5 truncate">
                              {summary.urgentRemaining > 0
                                ? isRentalWorkspace
                                  ? `${summary.urgentRemaining} urgent · rent & messages`
                                  : `${summary.urgentRemaining} urgent across all businesses`
                                : isRentalWorkspace
                                ? "All rents & properties on track"
                                : "All businesses on track"}
                            </p>
                          </div>
                        </div>

                        {/* Swipeable AI "What to do next" Suggest (Swipe left/right + Tap to jump directly to action!) */}
                        {activeSuggestion && (
                          <div
                            role="button"
                            tabIndex={0}
                            onTouchStart={(e) => {
                              suggestSwipeStartXRef.current = e.touches[0]?.clientX ?? null;
                              suggestDidSwipeRef.current = false;
                            }}
                            onTouchEnd={(e) => {
                              const startX = suggestSwipeStartXRef.current;
                              const endX = e.changedTouches[0]?.clientX ?? null;
                              suggestSwipeStartXRef.current = null;
                              if (startX !== null && endX !== null) {
                                const dx = endX - startX;
                                if (Math.abs(dx) >= 28 && allWorkspaceAiSuggestions.length > 1) {
                                  suggestDidSwipeRef.current = true;
                                  setAiSuggestionIdx((prev) =>
                                    dx < 0
                                      ? (prev + 1) % allWorkspaceAiSuggestions.length
                                      : (prev - 1 + allWorkspaceAiSuggestions.length) %
                                        allWorkspaceAiSuggestions.length
                                  );
                                }
                              }
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (suggestDidSwipeRef.current) {
                                suggestDidSwipeRef.current = false;
                                return;
                              }
                              activeSuggestion.onOpen();
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                e.stopPropagation();
                                activeSuggestion.onOpen();
                              }
                            }}
                            className="w-full text-left rounded-[16px] bg-[#F4F3F0] hover:bg-[#ECEAE4] px-3.5 py-2.5 space-y-1 transition-colors select-none cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#7A7772] uppercase tracking-wide truncate">
                                <StarsMinimalisticBold size={11} className="text-[#1C1C1C] shrink-0" />
                                <span>Next · {activeSuggestion.tag}</span>
                              </span>
                              <div className="flex items-center gap-1 shrink-0">
                                {allWorkspaceAiSuggestions.map((s, idx) => {
                                  const isCur =
                                    idx === aiSuggestionIdx % allWorkspaceAiSuggestions.length;
                                  return (
                                    <button
                                      key={s.id}
                                      type="button"
                                      aria-label={`View suggestion ${idx + 1}`}
                                      onClick={(ev) => {
                                        ev.stopPropagation();
                                        setAiSuggestionIdx(idx);
                                      }}
                                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                                        isCur ? "w-3.5 bg-[#1C1C1C]" : "w-1.5 bg-[#CBC8C2]"
                                      }`}
                                    />
                                  );
                                })}
                              </div>
                            </div>
                            <div className="min-h-[20px] flex items-center justify-between gap-2">
                              <AnimatePresence mode="wait" initial={false}>
                                <motion.p
                                  key={activeSuggestion.id}
                                  initial={{ opacity: 0, x: 10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -10 }}
                                  transition={{ duration: 0.2 }}
                                  className="text-xs font-semibold text-[#1C1C1C] leading-snug line-clamp-1 flex-1"
                                >
                                  {activeSuggestion.text}
                                </motion.p>
                              </AnimatePresence>
                              <AltArrowRightLinear size={13} className="text-[#7A7772] shrink-0" />
                            </div>
                          </div>
                        )}

                        {/* Compact Progress Bar (Left) Inline with Check now Button (Right) */}
                        <div className="pt-2.5 border-t border-[#F2F0EC] flex items-center gap-3.5">
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="h-1.5 rounded-full bg-[#EFECE8] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#1C1C1C] transition-all duration-500 ease-out"
                                style={{ width: `${clampedPct}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-medium text-[#7A7772]">
                              <span>
                                {summary.done} of {summary.total} done
                              </span>
                              <span className="font-mono font-semibold text-[#1C1C1C]">
                                {clampedPct}%
                              </span>
                            </div>
                          </div>
                          <span className="shrink-0 inline-flex items-center px-3.5 py-2 rounded-full bg-[#1C1C1C] text-white text-xs font-semibold">
                            Check now
                          </span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* 2. Borderless Minimal Calendar Section on Home (Matches Schedule Active/Inactive Strip) */}
                  {(() => {
                    const activeHomeIso = selectedCalDate || baseTodayIso;
                    const activeDayMeetings = workspaceBookings.filter(
                      (b) => b.status === "confirmed" && b.date === activeHomeIso
                    );
                    return (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between px-1">
                          <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#1C1C1C]">
                            Calendar
                          </h2>
                          <button
                            type="button"
                            onClick={() => setActiveTab("schedule")}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A7772] hover:text-[#1C1C1C] transition-colors cursor-pointer"
                          >
                            <span>Full Calendar</span>
                            <AltArrowRightLinear size={14} />
                          </button>
                        </div>

                        {/* 7-Day Strip (Same White Active Pill / Transparent Inactive Style as Schedule!) */}
                        <div className="grid grid-cols-7 gap-1 text-center">
                          {calendarStrip.map((d) => {
                            const hasCall = workspaceBookings.some(
                              (b) => b.status === "confirmed" && b.date === d.iso
                            );
                            const isBlackout = data.blackoutDates.includes(d.iso);
                            const isSelected = activeHomeIso === d.iso;
                            return (
                              <button
                                key={d.iso}
                                type="button"
                                onClick={() => setSelectedCalDate(d.iso)}
                                className="flex flex-col items-center gap-1 cursor-pointer group"
                              >
                                <div
                                  className={`w-full py-2.5 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all ${
                                    isSelected
                                      ? "bg-white text-[#1C1C1C] shadow-[0_4px_14px_rgba(28,26,23,0.06)] border border-black/[0.04]"
                                      : "text-[#1C1C1C] hover:bg-white/50"
                                  }`}
                                >
                                  <span
                                    className={`text-[10px] font-medium ${
                                      isSelected ? "text-[#7A7772]" : "text-[#8E8B86]"
                                    }`}
                                  >
                                    {d.dayName}
                                  </span>
                                  <span
                                    className={`text-sm ${
                                      isSelected ? "font-bold text-[#1C1C1C]" : "font-semibold text-[#3A3835]"
                                    }`}
                                  >
                                    {d.dayNum}
                                  </span>
                                </div>
                                <span
                                  className={`size-1.5 rounded-full ${
                                    isBlackout
                                      ? "bg-[#D93D2E]"
                                      : hasCall
                                      ? "bg-[#1C1C1C]"
                                      : d.isToday
                                      ? "bg-[#E87A3E]"
                                      : "bg-transparent"
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>

                        {/* Show Meetings ONLY if the active selected day has meetings */}
                        {activeDayMeetings.length > 0 && (
                          <div className="space-y-2">
                            {activeDayMeetings.map((b) => (
                              <div
                                key={b.id}
                                onClick={() => setActiveTab("schedule")}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") setActiveTab("schedule");
                                }}
                                className="bg-white hover:bg-[#FAF9F7] px-4 py-3 rounded-[20px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] flex items-stretch gap-3 cursor-pointer transition-colors"
                              >
                                <span className="w-[3px] rounded-full bg-[#2F6FDB] shrink-0" />
                                <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold text-[#1C1C1C] truncate">
                                      {b.name}
                                    </p>
                                    <p className="text-[11px] text-[#7A7772] truncate">
                                      {b.organization} · {b.time}
                                    </p>
                                  </div>
                                  <AltArrowRightLinear size={14} className="text-[#9A9792] shrink-0" />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 3. Dynamic Day Tasks Preview ("Today's tasks", "Monday's tasks", "Friday's tasks"...) */}
                  {(() => {
                    const selectedDayHeading = (() => {
                      if (!selectedCalDate || selectedCalDate === baseTodayIso) {
                        return "Today's tasks";
                      }
                      const [sy, sm, sd] = selectedCalDate.split("-").map(Number);
                      if (!sy || !sm || !sd) return "Today's tasks";
                      const dt = new Date(sy, sm - 1, sd);
                      const weekdayName = dt.toLocaleDateString("en-US", { weekday: "long" });
                      return `${weekdayName}'s tasks`;
                    })();
                    return (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <button
                        type="button"
                        onClick={() => setTasksExpanded((v) => !v)}
                        className="inline-flex items-center gap-2 cursor-pointer"
                      >
                        <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#1C1C1C]">
                          {selectedDayHeading}
                        </h2>
                        <AltArrowDownLinear
                          size={15}
                          className={`text-[#7A7772] transition-transform ${
                            tasksExpanded ? "" : "-rotate-90"
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("schedule")}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A7772] hover:text-[#1C1C1C] transition-colors cursor-pointer"
                      >
                        <span>See all</span>
                        <AltArrowRightLinear size={13} />
                      </button>
                    </div>

                    {tasksExpanded && (
                      <>
                        {workspaceChecklist.length > 0 ? (
                          <div className="space-y-2.5">
                            {workspaceChecklist.slice(0, 4).map((item) => {
                              const theme = getTaskPastelTheme(
                                item.source,
                                item.priority,
                                item.done
                              );
                              return (
                                <div
                                  key={item.id}
                                  className={`${theme.card} rounded-[20px] border shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 flex items-stretch gap-3.5 transition-colors`}
                                >
                                  <span
                                    className={`w-[3px] rounded-full shrink-0 ${theme.bar}`}
                                  />
                                  <div className="flex-1 min-w-0 space-y-2">
                                    <div className="flex items-start justify-between gap-3">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (
                                            item.source === "chat" ||
                                            item.source === "email" ||
                                            item.source === "linkedin" ||
                                            item.source === "sms"
                                          ) {
                                            setActiveTab("inbox");
                                            setInboxChannel(item.source);
                                            setOpenThreadId(item.sourceId);
                                          } else if (item.source === "booking") {
                                            setActiveTab("schedule");
                                          } else if (item.source === "quote") {
                                            setActiveTab("business");
                                            setBusinessSubTab("quotes");
                                          } else {
                                            setActiveTab("schedule");
                                          }
                                        }}
                                        className="min-w-0 flex-1 text-left cursor-pointer"
                                      >
                                        <p
                                          className={`text-sm font-bold leading-snug ${
                                            item.done
                                              ? "line-through text-[#9A9792]"
                                              : "text-[#1C1C1C]"
                                          }`}
                                        >
                                          {item.title}
                                        </p>
                                        <p className="text-xs font-medium text-[#7A7772] mt-0.5 line-clamp-1">
                                          {item.subtitle}
                                        </p>
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleToggleChecklistItem(
                                            item.source,
                                            item.sourceId,
                                            !item.done
                                          )
                                        }
                                        aria-label={item.done ? "Mark undone" : "Mark complete"}
                                        className={`mt-0.5 size-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                          item.done
                                            ? "bg-[#1C1C1C] text-white"
                                            : "bg-white border-2 border-[#CBC8C2] hover:border-[#1C1C1C]"
                                        }`}
                                      >
                                        {item.done && <CheckCircleBold size={15} />}
                                      </button>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 pt-0.5">
                                      <span
                                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize ${theme.chip}`}
                                      >
                                        {item.done
                                          ? "Complete"
                                          : item.priority === "urgent"
                                          ? "Urgent"
                                          : "Upcoming"}
                                      </span>
                                      <span className="text-[11px] font-medium text-[#8E8B86] inline-flex items-center gap-1 capitalize">
                                        <ClockCircleLinear size={12} />
                                        <span>{item.source}</span>
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="bg-white rounded-[22px] border border-black/[0.04] px-5 py-4 flex items-center gap-3 shadow-[0_2px_12px_rgba(28,26,23,0.03)]">
                            <CheckCircleBold size={20} className="text-[#1C1C1C]" />
                            <p className="text-sm font-bold text-[#1C1C1C]">
                              All caught up — no tasks remaining
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                    );
                  })()}

                  {/* 3.5. Active Projects / Tenants Horizontal Scroll Section */}
                  {(() => {
                    const activeWorkspaceProjects = isRentalWorkspace
                      ? workspaceProjects
                      : workspaceProjects.filter((p) => p.status === "active");
                    return (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between px-1">
                          <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#1C1C1C]">
                            {isRentalWorkspace ? "Tenants" : "Projects"}
                          </h2>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenProjectId(null);
                              setProjectModalOpen(false);
                              setActiveTab("business");
                            }}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A7772] hover:text-[#1C1C1C] transition-colors cursor-pointer"
                          >
                            <span>View all</span>
                            <AltArrowRightLinear size={13} />
                          </button>
                        </div>

                        {activeWorkspaceProjects.length > 0 ? (
                          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
                            {activeWorkspaceProjects.map((p) => {
                              if (isRentalWorkspace) {
                                const rStatus = p.rentStatus || "paid";
                                const rPill =
                                  rStatus === "overdue"
                                    ? "bg-[#C43E32]/[0.11] text-[#C43E32] border border-[#C43E32]/25"
                                    : rStatus === "due_soon"
                                    ? "bg-[#E59F1A]/[0.14] text-[#A36A00] border border-[#E59F1A]/30"
                                    : "bg-[#1F7A47]/[0.11] text-[#1F7A47] border border-[#1F7A47]/25";
                                const rLabel =
                                  rStatus === "overdue"
                                    ? "Overdue"
                                    : rStatus === "due_soon"
                                    ? "Due Soon"
                                    : "Paid";
                                const rentVal = p.rentAmountAud || p.contractValueAud;
                                const perLabel =
                                  p.rentPeriod === "mo" ? "mo" : p.rentPeriod === "fn" ? "fn" : "wk";
                                return (
                                  <div
                                    key={p.id}
                                    onClick={() => {
                                      setProjectModalOpen(false);
                                      setOpenProjectId(p.id);
                                      setActiveTab("business");
                                    }}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter" || e.key === " ") {
                                        setProjectModalOpen(false);
                                        setOpenProjectId(p.id);
                                        setActiveTab("business");
                                      }
                                    }}
                                    className="snap-start shrink-0 w-[236px] bg-white rounded-[22px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 space-y-3 cursor-pointer hover:shadow-[0_6px_20px_rgba(28,26,23,0.06)] transition-shadow"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="min-w-0">
                                        <h3 className="text-sm font-bold text-[#1C1C1C] truncate">
                                          {p.clientName}
                                        </h3>
                                        <p className="text-xs text-[#7A7772] truncate mt-0.5">
                                          {p.name}
                                        </p>
                                      </div>
                                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${rPill}`}>
                                        {rLabel}
                                      </span>
                                    </div>
                                    <div className="pt-2 border-t border-[#F2F0EC] flex items-center justify-between text-xs">
                                      <span className="font-mono font-extrabold text-[#1C1C1C]">
                                        ${rentVal.toLocaleString()}/{perLabel}
                                      </span>
                                      <span className="text-[11px] font-mono text-[#7A7772]">
                                        Due {p.nextDueDate || "—"}
                                      </span>
                                    </div>
                                  </div>
                                );
                              }

                              const pct =
                                p.milestones && p.milestones.length > 0
                                  ? Math.round(
                                      (p.milestones.filter((m) => m.done).length /
                                        p.milestones.length) *
                                        100
                                    )
                                  : 0;
                              return (
                                <div
                                  key={p.id}
                                  onClick={() => {
                                    setProjectModalOpen(false);
                                    setOpenProjectId(p.id);
                                    setActiveTab("business");
                                  }}
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      setProjectModalOpen(false);
                                      setOpenProjectId(p.id);
                                      setActiveTab("business");
                                    }
                                  }}
                                  className="snap-start shrink-0 w-[250px] sm:w-[272px] bg-white rounded-[22px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-3.5 space-y-3 cursor-pointer hover:shadow-[0_6px_20px_rgba(28,26,23,0.06)] transition-shadow"
                                >
                                  {/* Reference-Style Inset Preview Box with Monochrome Bars */}
                                  <div className="rounded-[16px] bg-[#F3F2EF] p-3 flex items-end justify-between gap-2 h-[76px]">
                                    <div className="flex items-end gap-2 h-full flex-1">
                                      <div className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
                                        <span className="text-[9px] font-mono text-[#7A7772]">{p.wicketsCount}w</span>
                                        <div
                                          className="w-full rounded-t-md bg-[#E2DFDA]"
                                          style={{
                                            height: "52%",
                                            backgroundImage:
                                              "repeating-linear-gradient(-45deg, #DFDCD6, #DFDCD6 4px, #ECEAE5 4px, #ECEAE5 8px)",
                                          }}
                                        />
                                      </div>
                                      <div className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
                                        <span className="text-[9px] font-mono font-bold text-[#1C1C1C]">{p.cleggCiv}</span>
                                        <div className="w-full rounded-t-md bg-[#1C1C1C]" style={{ height: "78%" }} />
                                      </div>
                                      <div className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
                                        <span className="text-[9px] font-mono text-[#7A7772]">{p.moisturePct}%</span>
                                        <div
                                          className="w-full rounded-t-md bg-[#E2DFDA]"
                                          style={{
                                            height: "60%",
                                            backgroundImage:
                                              "repeating-linear-gradient(-45deg, #DFDCD6, #DFDCD6 4px, #ECEAE5 4px, #ECEAE5 8px)",
                                          }}
                                        />
                                      </div>
                                    </div>
                                    <span className="self-start px-2 py-0.5 rounded-full bg-white text-[#1C1C1C] text-[9px] font-bold shadow-2xs shrink-0">
                                      ${Math.round(p.contractValueAud / 1000)}k
                                    </span>
                                  </div>

                                  <div className="space-y-0.5 px-0.5">
                                    <h3 className="text-sm font-bold text-[#1C1C1C] leading-snug truncate">
                                      {p.name}
                                    </h3>
                                    <p className="text-xs text-[#7A7772] truncate">
                                      {p.clientName} · {p.startDate}
                                    </p>
                                  </div>

                                  {/* Signature Ultra-Thin Charcoal Progress Bar + Right % */}
                                  <div className="flex items-center gap-2.5 px-0.5 pt-0.5">
                                    <div className="flex-1 h-[3px] rounded-full bg-[#ECEAE6] overflow-hidden">
                                      <div
                                        className="h-full rounded-full bg-[#1C1C1C]"
                                        style={{ width: `${Math.max(4, pct)}%` }}
                                      />
                                    </div>
                                    <span className="text-[11px] font-mono font-semibold text-[#7A7772] shrink-0">
                                      {pct}%
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="bg-white rounded-[22px] border border-black/[0.04] px-5 py-4 flex items-center justify-between gap-3">
                            <p className="text-xs font-semibold text-[#7A7772]">
                              No active projects in {activeCompany.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProjectId(null);
                                setProjectForm({
                                  ...EMPTY_PROJECT_FORM,
                                  startDate: baseTodayIso || new Date().toISOString().slice(0, 10),
                                });
                                setOpenProjectId(null);
                                setProjectModalOpen(true);
                                setActiveTab("business");
                              }}
                              className="px-3.5 py-1.5 rounded-full bg-[#1C1C1C] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                            >
                              + New
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 4. Analytics Row — Clean Monochrome & Striped Editorial Charts (Hidden in Rentals workspace) */}
                  {!isRentalWorkspace && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="bg-white rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-[#1C1C1C]">Website Visitors</p>
                          <p className="text-xs text-[#7A7772]">
                            {bucket.uniqueVisitors} unique · {bucket.pageViews} views
                          </p>
                        </div>
                        <div className="inline-flex p-0.5 rounded-full bg-[#F3F2EF]">
                          {(["today", "week"] as const).map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => setAnalyticsRange(r)}
                              className={`px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                                analyticsRange === r
                                  ? "bg-[#1C1C1C] text-white"
                                  : "text-[#7A7772]"
                              }`}
                            >
                              {r === "today" ? "24h" : "7d"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bg-[#F4F3F0] rounded-[18px] p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold tracking-tight text-[#1C1C1C]">
                            {bucket.uniqueVisitors}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-white text-[#15803D] text-[11px] font-bold shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
                            ▲ {bucket.pageViews} views
                          </span>
                        </div>
                        <div className="grid grid-cols-5 items-end gap-3 h-20 pt-1">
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
                                <span className="text-[9px] font-bold text-[#7A7772]">
                                  {loc.count}
                                </span>
                                <div
                                  className={`w-full rounded-lg ${
                                    isPeak ? "bg-[#1C1C1C]" : "bg-[#DDDAD4]"
                                  }`}
                                  style={{
                                    height: `${Math.max(24, (loc.count / maxLocCount) * 100)}%`,
                                    ...(!isPeak
                                      ? {
                                          backgroundImage:
                                            "repeating-linear-gradient(-45deg, #D9D6D0, #D9D6D0 4px, #E7E4DF 4px, #E7E4DF 8px)",
                                        }
                                      : {}),
                                  }}
                                />
                                <span className="text-[9px] font-mono text-[#7A7772] truncate w-full text-center">
                                  {loc.label.split("·")[1]?.trim().slice(0, 6) ||
                                    loc.label.slice(0, 6)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-5 flex flex-col justify-between space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-bold text-[#1C1C1C]">
                            Most Visited Pages
                          </h3>
                          <p className="text-xs text-[#7A7772]">
                            {analyticsRange === "today" ? "Today (24h)" : "Past 7 days"}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#F4F3F0] text-[#15803D] text-[10px] font-bold">
                          ● Live
                        </span>
                      </div>
                      <div className="space-y-3">
                        {bucket.topPages.slice(0, 5).map((pg, idx) => {
                          const barPalette = [
                            "bg-[#1C1C1C]",
                            "bg-[#4A4844]",
                            "bg-[#E87A3E]",
                            "bg-[#8E8B86]",
                            "bg-[#B8B5AF]",
                          ];
                          return (
                            <div key={pg.label} className="space-y-1.5">
                              <div className="flex justify-between text-xs gap-2">
                                <span className="font-mono text-[#7A7772] truncate">
                                  {pg.label}
                                </span>
                                <span className="font-mono font-bold text-[#1C1C1C]">
                                  {pg.count}
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-[#EFECE8] overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    barPalette[idx % barPalette.length]
                                  }`}
                                  style={{ width: `${(pg.count / maxPageCount) * 100}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  )}
                </div>
              )}

              {/* =============================================================
                  NOTIFICATIONS PAGE (SEPARATE FROM INBOX — OPENED FROM BELL ICON)
                 ============================================================= */}
              {activeTab === "notifications" && (
                <div className="space-y-3">
                  {notificationItems.length === 0 ? (
                    <div className="bg-white rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-10 text-center space-y-2">
                      <CheckCircleBold size={28} className="text-[#1C1C1C] mx-auto" />
                      <p className="text-sm font-bold text-[#1C1C1C]">All caught up</p>
                      <p className="text-xs text-[#7A7772]">
                        No new notifications right now.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {notificationItems.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={n.onOpen}
                          className="w-full bg-white hover:bg-[#FAF9F7] rounded-[20px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] px-4 py-3.5 text-left flex items-stretch gap-3 transition-colors cursor-pointer"
                        >
                          <span className={`w-[3px] rounded-full shrink-0 ${n.dotColor}`} />
                          <div className="flex-1 min-w-0 space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${n.accentBg} ${n.accentText}`}
                              >
                                {n.category}
                              </span>
                              <span className="text-[10px] font-mono text-[#8E8B86] shrink-0">
                                {timeAgo(n.time)}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-[#1C1C1C] truncate pt-0.5">
                              {n.title}
                            </p>
                            <p className="text-xs text-[#7A7772] line-clamp-1">{n.subtitle}</p>
                            <p className="text-[10px] font-bold text-[#1C1C1C]/70 pt-1">
                              {n.actionLabel} →
                            </p>
                          </div>
                          <AltArrowRightLinear
                            size={15}
                            className="text-[#9A9792] shrink-0 self-center"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* =============================================================
                  GMAIL-STYLE INBOX & THREAD DETAIL SUB-PAGE (NO POPUPS/MODALS)
                 ============================================================= */}
              {activeTab === "inbox" && (
                <div className="space-y-3.5">
                  {!(activeChat || activeEmail || activeLinkedIn || activeTenantSms) ? (
                    /* ---------- GMAIL INBOX LIST VIEW ---------- */
                    <>
                      {/* Channel Tabs: Rentals = Messages (SMS) + Email ONLY; Turf = Chat / Email / LinkedIn */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                        {(isRentalWorkspace
                          ? [
                              {
                                id: "sms" as const,
                                label: "Messages",
                                unread: workspaceTenantSms.filter((s) => s.status === "unread").length,
                                total: workspaceTenantSms.length,
                              },
                              {
                                id: "email" as const,
                                label: "Email",
                                unread: workspaceEmails.filter((e) => e.status === "unread").length,
                                total: workspaceEmails.length,
                              },
                            ]
                          : [
                              {
                                id: "chat" as const,
                                label: "Chat",
                                unread: data.conversations.filter((c) => c.unreadByTrent > 0).length,
                                total: data.conversations.length,
                              },
                              {
                                id: "email" as const,
                                label: "Email",
                                unread: workspaceEmails.filter((e) => e.status === "unread").length,
                                total: workspaceEmails.length,
                              },
                              {
                                id: "linkedin" as const,
                                label: "LinkedIn",
                                unread: data.linkedin.filter((l) => l.status === "unread").length,
                                total: data.linkedin.length,
                              },
                            ]
                        ).map((ch) => {
                          const selected = inboxChannel === ch.id;
                          return (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => {
                                setInboxChannel(ch.id);
                                setOpenThreadId(null);
                                setDraftReply("");
                              }}
                              className={`min-h-[38px] px-4 rounded-full text-xs font-semibold shrink-0 inline-flex items-center gap-2 cursor-pointer transition-colors ${
                                selected
                                  ? "bg-[#1C1C1C] text-white shadow-[0_2px_10px_rgba(28,26,23,0.12)]"
                                  : "bg-white border border-black/[0.04] text-[#7A7772] hover:text-[#1C1C1C]"
                              }`}
                            >
                              <span>{ch.label}</span>
                              {ch.unread > 0 ? (
                                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold leading-none bg-[#E54D3E] text-white">
                                  {ch.unread}
                                </span>
                              ) : (
                                <span className="text-[10px] font-mono opacity-60">{ch.total}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Thread List */}
                      <div className="bg-white rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] divide-y divide-[#F2F0EC] overflow-hidden">
                        {inboxChannel === "chat" &&
                          (data.conversations.length === 0 ? (
                            <div className="p-10 text-center text-xs text-[#8A857D]">
                              No website chats yet.
                            </div>
                          ) : (
                            data.conversations.map((c) => {
                              const lastMsg = c.messages[c.messages.length - 1];
                              const name = c.visitorName || `Visitor · ${c.id.slice(-5)}`;
                              const isUnread = c.unreadByTrent > 0;
                              const initial = name.trim().charAt(0).toUpperCase() || "V";
                              return (
                                <div
                                  key={c.id}
                                  onClick={() => openInboxThread("chat", c.id)}
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      openInboxThread("chat", c.id);
                                    }
                                  }}
                                  className={`px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                                    isUnread
                                      ? "bg-[#FCFBF9] hover:bg-[#F7F5F0]"
                                      : "bg-white hover:bg-[#FAF9F6]"
                                  }`}
                                >
                                  <div
                                    className={`size-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                                      isUnread
                                        ? "bg-[#1C1C1C] text-white"
                                        : "bg-[#F3F2EF] text-[#8E8B86]"
                                    }`}
                                  >
                                    {initial}
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-0.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        {isUnread && (
                                          <span className="size-2 rounded-full bg-[#E54D3E] shrink-0" />
                                        )}
                                        <p
                                          className={`text-sm truncate ${
                                            isUnread
                                              ? "font-bold text-[#1C1C1C]"
                                              : "font-semibold text-[#7A7772]"
                                          }`}
                                        >
                                          {name}
                                        </p>
                                      </div>
                                      <span
                                        className={`text-[11px] font-mono shrink-0 ${
                                          isUnread
                                            ? "font-bold text-[#1C1C1C]"
                                            : "text-[#9A9792]"
                                        }`}
                                      >
                                        {timeAgo(c.updatedAt)}
                                      </span>
                                    </div>
                                    <p
                                      className={`text-xs truncate ${
                                        isUnread
                                          ? "font-semibold text-[#1C1C1C]"
                                          : "font-medium text-[#7A7772]"
                                      }`}
                                    >
                                      {c.visitorOrg || "Website Live Chat"}
                                    </p>
                                    <p className="text-xs text-[#8E8B86] line-clamp-1">
                                      {lastMsg?.content || "New conversation"}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleChecklistItem("chat", c.id, isUnread);
                                    }}
                                    aria-label={isUnread ? "Mark as read" : "Mark as unread"}
                                    className={`mt-1 size-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                      !isUnread
                                        ? "bg-[#F3F2EF] text-[#1C1C1C]"
                                        : "hover:bg-[#F3F2EF] text-[#CFCBC4]"
                                    }`}
                                  >
                                    <CheckCircleBold size={17} />
                                  </button>
                                </div>
                              );
                            })
                          ))}

                        {inboxChannel === "sms" &&
                          (workspaceTenantSms.length === 0 ? (
                            <div className="p-10 text-center text-xs text-[#8A857D]">
                              No tenant messages yet.
                            </div>
                          ) : (
                            workspaceTenantSms.map((sms) => {
                              const isUnread = sms.status === "unread";
                              const lastBody =
                                sms.messages[sms.messages.length - 1]?.body || sms.property;
                              const initial = sms.tenantName.trim().charAt(0).toUpperCase() || "T";
                              return (
                                <div
                                  key={sms.id}
                                  onClick={() => openInboxThread("sms", sms.id)}
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      openInboxThread("sms", sms.id);
                                    }
                                  }}
                                  className={`px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                                    isUnread
                                      ? "bg-[#FCFBF9] hover:bg-[#F7F5F0]"
                                      : "bg-white hover:bg-[#FAF9F6]"
                                  }`}
                                >
                                  <div
                                    className={`size-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                                      isUnread
                                        ? "bg-[#1C1C1C] text-white"
                                        : "bg-[#F3F2EF] text-[#8E8B86]"
                                    }`}
                                  >
                                    {initial}
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-0.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        {isUnread && (
                                          <span className="size-2 rounded-full bg-[#E54D3E] shrink-0" />
                                        )}
                                        <p
                                          className={`text-sm truncate ${
                                            isUnread
                                              ? "font-bold text-[#1C1C1C]"
                                              : "font-semibold text-[#7A7772]"
                                          }`}
                                        >
                                          {sms.tenantName}
                                        </p>
                                      </div>
                                      <span
                                        className={`text-[11px] font-mono shrink-0 ${
                                          isUnread
                                            ? "font-bold text-[#1C1C1C]"
                                            : "text-[#9A9792]"
                                        }`}
                                      >
                                        {timeAgo(sms.updatedAt)}
                                      </span>
                                    </div>
                                    <p
                                      className={`text-xs truncate ${
                                        isUnread
                                          ? "font-semibold text-[#1C1C1C]"
                                          : "font-medium text-[#7A7772]"
                                      }`}
                                    >
                                      {sms.property}
                                    </p>
                                    <p className="text-xs text-[#8E8B86] line-clamp-1">
                                      {lastBody}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleChecklistItem("sms", sms.id, isUnread);
                                    }}
                                    aria-label={isUnread ? "Mark as replied" : "Mark as unread"}
                                    className={`mt-1 size-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                      !isUnread
                                        ? "bg-[#F3F2EF] text-[#1C1C1C]"
                                        : "hover:bg-[#F3F2EF] text-[#CFCBC4]"
                                    }`}
                                  >
                                    <CheckCircleBold size={17} />
                                  </button>
                                </div>
                              );
                            })
                          ))}

                        {inboxChannel === "email" &&
                          (workspaceEmails.length === 0 ? (
                            <div className="p-10 text-center text-xs text-[#8A857D]">
                              No emails yet.
                            </div>
                          ) : (
                            workspaceEmails.map((em) => {
                              const isUnread = em.status === "unread";
                              const lastBody =
                                em.messages[em.messages.length - 1]?.body || em.subject;
                              const initial = em.fromName.trim().charAt(0).toUpperCase() || "E";
                              return (
                                <div
                                  key={em.id}
                                  onClick={() => openInboxThread("email", em.id)}
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      openInboxThread("email", em.id);
                                    }
                                  }}
                                  className={`px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                                    isUnread
                                      ? "bg-[#FCFBF9] hover:bg-[#F7F5F0]"
                                      : "bg-white hover:bg-[#FAF9F6]"
                                  }`}
                                >
                                  <div
                                    className={`size-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                                      isUnread
                                        ? "bg-[#1C1C1C] text-white"
                                        : "bg-[#F3F2EF] text-[#8E8B86]"
                                    }`}
                                  >
                                    {initial}
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-0.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        {isUnread && (
                                          <span className="size-2 rounded-full bg-[#E54D3E] shrink-0" />
                                        )}
                                        <p
                                          className={`text-sm truncate ${
                                            isUnread
                                              ? "font-bold text-[#1C1C1C]"
                                              : "font-semibold text-[#7A7772]"
                                          }`}
                                        >
                                          {em.fromName}
                                        </p>
                                      </div>
                                      <span
                                        className={`text-[11px] font-mono shrink-0 ${
                                          isUnread
                                            ? "font-bold text-[#1C1C1C]"
                                            : "text-[#9A9792]"
                                        }`}
                                      >
                                        {timeAgo(em.updatedAt)}
                                      </span>
                                    </div>
                                    <p
                                      className={`text-xs truncate ${
                                        isUnread
                                          ? "font-semibold text-[#1C1C1C]"
                                          : "font-medium text-[#7A7772]"
                                      }`}
                                    >
                                      {em.subject}
                                    </p>
                                    <p className="text-xs text-[#8E8B86] line-clamp-1">
                                      {em.organization} · {lastBody}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleChecklistItem("email", em.id, isUnread);
                                    }}
                                    aria-label={isUnread ? "Mark as replied" : "Mark as unread"}
                                    className={`mt-1 size-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                      !isUnread
                                        ? "bg-[#F3F2EF] text-[#1C1C1C]"
                                        : "hover:bg-[#F3F2EF] text-[#CFCBC4]"
                                    }`}
                                  >
                                    <CheckCircleBold size={17} />
                                  </button>
                                </div>
                              );
                            })
                          ))}

                        {inboxChannel === "linkedin" &&
                          (data.linkedin.length === 0 ? (
                            <div className="p-10 text-center text-xs text-[#8A857D]">
                              No LinkedIn messages yet.
                            </div>
                          ) : (
                            data.linkedin.map((li) => {
                              const isUnread = li.status === "unread";
                              const lastBody =
                                li.messages[li.messages.length - 1]?.body || li.company;
                              const initial = li.senderName.trim().charAt(0).toUpperCase() || "L";
                              return (
                                <div
                                  key={li.id}
                                  onClick={() => openInboxThread("linkedin", li.id)}
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      openInboxThread("linkedin", li.id);
                                    }
                                  }}
                                  className={`px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                                    isUnread
                                      ? "bg-[#FCFBF9] hover:bg-[#F7F5F0]"
                                      : "bg-white hover:bg-[#FAF9F6]"
                                  }`}
                                >
                                  <div
                                    className={`size-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                                      isUnread
                                        ? "bg-[#1C1C1C] text-white"
                                        : "bg-[#F3F2EF] text-[#8E8B86]"
                                    }`}
                                  >
                                    {initial}
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-0.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        {isUnread && (
                                          <span className="size-2 rounded-full bg-[#E54D3E] shrink-0" />
                                        )}
                                        <p
                                          className={`text-sm truncate ${
                                            isUnread
                                              ? "font-bold text-[#1C1C1C]"
                                              : "font-semibold text-[#7A7772]"
                                          }`}
                                        >
                                          {li.senderName}
                                        </p>
                                      </div>
                                      <span
                                        className={`text-[11px] font-mono shrink-0 ${
                                          isUnread
                                            ? "font-bold text-[#1C1C1C]"
                                            : "text-[#9A9792]"
                                        }`}
                                      >
                                        {timeAgo(li.updatedAt)}
                                      </span>
                                    </div>
                                    <p
                                      className={`text-xs truncate ${
                                        isUnread
                                          ? "font-semibold text-[#1C1C1C]"
                                          : "font-medium text-[#7A7772]"
                                      }`}
                                    >
                                      {li.company}
                                    </p>
                                    <p className="text-xs text-[#8E8B86] line-clamp-1">
                                      {lastBody}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleChecklistItem("linkedin", li.id, isUnread);
                                    }}
                                    aria-label={isUnread ? "Mark as replied" : "Mark as unread"}
                                    className={`mt-1 size-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                      !isUnread
                                        ? "bg-[#F3F2EF] text-[#1C1C1C]"
                                        : "hover:bg-[#F3F2EF] text-[#CFCBC4]"
                                    }`}
                                  >
                                    <CheckCircleBold size={17} />
                                  </button>
                                </div>
                              );
                            })
                          ))}
                      </div>
                    </>
                  ) : (
                    /* ---------- GMAIL-STYLE THREAD DETAIL SUB-PAGE ---------- */
                    (() => {
                      const senderName = activeChat
                        ? activeChat.visitorName || `Visitor · ${activeChat.id.slice(-5)}`
                        : activeTenantSms
                        ? activeTenantSms.tenantName
                        : activeEmail
                        ? activeEmail.fromName
                        : activeLinkedIn
                        ? activeLinkedIn.senderName
                        : "Client";
                      const subjectLine = activeChat
                        ? activeChat.visitorOrg || "Website Live Chat"
                        : activeTenantSms
                        ? activeTenantSms.property
                        : activeEmail
                        ? activeEmail.subject
                        : activeLinkedIn
                        ? `LinkedIn · ${activeLinkedIn.company}`
                        : "";
                      const channelLabel = activeChat
                        ? "Live Chat"
                        : activeTenantSms
                        ? "SMS"
                        : activeEmail
                        ? "Email"
                        : "LinkedIn";
                      const channelBadge = "bg-[#F3F2EF] text-[#1C1C1C]";
                      const isDone = activeChat
                        ? activeChat.unreadByTrent === 0
                        : activeTenantSms
                        ? activeTenantSms.status === "replied"
                        : activeEmail
                        ? activeEmail.status === "replied"
                        : activeLinkedIn
                        ? activeLinkedIn.status === "replied"
                        : false;
                      const threadSource = activeChat
                        ? "chat"
                        : activeTenantSms
                        ? "sms"
                        : activeEmail
                        ? "email"
                        : "linkedin";
                      const threadId =
                        activeChat?.id ||
                        activeTenantSms?.id ||
                        activeEmail?.id ||
                        activeLinkedIn?.id ||
                        "";
                      const latestClientText =
                        activeChat?.messages[activeChat.messages.length - 1]?.content ||
                        activeTenantSms?.messages[activeTenantSms.messages.length - 1]?.body ||
                        activeEmail?.messages[activeEmail.messages.length - 1]?.body ||
                        activeLinkedIn?.messages[activeLinkedIn.messages.length - 1]?.body ||
                        subjectLine;

                      return (
                        <div className="space-y-3.5">
                          {/* Gmail Top Action Bar: Back + Mark Done/Unread + Quick Link */}
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setOpenThreadId(null);
                                setDraftReply("");
                              }}
                              className="min-h-[40px] pl-3 pr-4 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_4px_14px_rgba(32,29,24,0.04)] inline-flex items-center gap-1.5 text-xs font-extrabold text-[#232220] cursor-pointer transition-colors"
                            >
                              <AltArrowLeftLinear size={17} />
                              <span>Back</span>
                            </button>

                            <div className="flex items-center gap-2 relative">
                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() => setInboxMenuOpen((prev) => !prev)}
                                  aria-label="Thread actions"
                                  className="size-10 rounded-full bg-white hover:bg-[#FAF9F7] border border-black/[0.06] shadow-[0_2px_10px_rgba(28,26,23,0.05)] flex items-center justify-center text-[#1C1C1C] cursor-pointer transition-colors"
                                >
                                  <MenuDotsBold size={18} />
                                </button>

                                {inboxMenuOpen && (
                                  <>
                                    <div
                                      className="fixed inset-0 z-30"
                                      onClick={() => setInboxMenuOpen(false)}
                                    />
                                    <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-black/[0.06] shadow-[0_14px_34px_rgba(28,26,23,0.14)] p-1.5 z-40 space-y-0.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setInboxMenuOpen(false);
                                          void handleToggleChecklistItem(threadSource, threadId, !isDone);
                                        }}
                                        className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-bold text-[#1C1C1C] hover:bg-[#F4F3F0] flex items-center gap-2 cursor-pointer"
                                      >
                                        <CheckCircleBold size={15} />
                                        <span>{isDone ? "Mark Unread" : "Mark as Done"}</span>
                                      </button>
                                      {activeLinkedIn?.profileUrl && (
                                        <a
                                          href={activeLinkedIn.profileUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          onClick={() => setInboxMenuOpen(false)}
                                          className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-bold text-[#1C1C1C] hover:bg-[#F4F3F0] flex items-center gap-2"
                                        >
                                          <span>Open LinkedIn Profile ↗</span>
                                        </a>
                                      )}
                                      {draftReply.trim() && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setInboxMenuOpen(false);
                                            setDraftReply("");
                                          }}
                                          className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-bold text-[#D93D2E] hover:bg-[#FFF1EE] flex items-center gap-2 cursor-pointer"
                                        >
                                          <TrashBinMinimalisticBold size={15} />
                                          <span>Discard Draft</span>
                                        </button>
                                      )}
                                    </div>
                                  </>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => setPageAiOpen(true)}
                                aria-label="Ask AI about this thread"
                                title="Ask AI about this thread"
                                className="size-10 rounded-full bg-white hover:bg-[#FAF9F7] border border-black/[0.06] shadow-[0_2px_10px_rgba(28,26,23,0.06)] flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-95 overflow-hidden"
                              >
                                <img
                                  src={imgAiAvatar}
                                  alt="AI Assistant"
                                  className="size-8 object-contain select-none"
                                />
                              </button>
                            </div>
                          </div>

                          {/* Gmail Subject & Sender Header */}
                          <div className="bg-white rounded-[24px] border border-white shadow-[0_6px_20px_rgba(32,29,24,0.04)] p-4 sm:p-5 space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <h2 className="text-base sm:text-lg font-extrabold text-[#232220] leading-snug">
                                {subjectLine}
                              </h2>
                              <span
                                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold shrink-0 ${channelBadge}`}
                              >
                                {channelLabel}
                              </span>
                            </div>

                            <div className="flex items-center gap-3 pt-1 border-t border-[#F2EFEA]">
                              <div
                                className={`size-9 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${channelBadge}`}
                              >
                                {senderName.trim().charAt(0).toUpperCase() || "C"}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs sm:text-sm font-extrabold text-[#232220] truncate">
                                  {senderName}
                                </p>
                                <p className="text-[11px] text-[#8A857D] truncate">
                                  {activeTenantSms
                                    ? `${activeTenantSms.property} · ${activeTenantSms.phone}`
                                    : activeEmail
                                    ? `${activeEmail.organization} · ${activeEmail.fromEmail}`
                                    : activeLinkedIn
                                    ? activeLinkedIn.company
                                    : activeChat?.visitorEmail || "Live website visitor"}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Gmail Message Stack */}
                          <div className="space-y-2.5">
                            {activeChat?.messages.map((m) => {
                              const isFromClient = m.role === "user";
                              const who = isFromClient
                                ? senderName
                                : m.role === "trent"
                                ? "Trent Kelly"
                                : "Trent AI";
                              return (
                                <div
                                  key={m.id}
                                  className={`rounded-[20px] p-4 space-y-1.5 border ${
                                    isFromClient
                                      ? "bg-white border-black/[0.04] shadow-[0_2px_10px_rgba(28,26,23,0.03)]"
                                      : m.role === "trent"
                                      ? "bg-[#1C1C1C] border-[#1C1C1C] text-white"
                                      : "bg-[#F5F4F1] border-black/[0.04]"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className={`text-xs font-bold ${m.role === "trent" ? "text-white" : "text-[#1C1C1C]"}`}>
                                      {who}
                                    </span>
                                    <span className={`text-[10px] font-mono ${m.role === "trent" ? "text-white/60" : "text-[#8E8B86]"}`}>
                                      {timeAgo(m.timestamp)}
                                    </span>
                                  </div>
                                  <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${m.role === "trent" ? "text-white/95" : "text-[#1C1C1C]"}`}>
                                    {m.content}
                                  </p>
                                </div>
                              );
                            })}

                            {activeTenantSms?.messages.map((m) => {
                              const isFromTenant = m.sender === "client";
                              return (
                                <div
                                  key={m.id}
                                  className={`rounded-[20px] p-4 space-y-1.5 border ${
                                    isFromTenant
                                      ? "bg-white border-black/[0.04] shadow-[0_2px_10px_rgba(28,26,23,0.03)]"
                                      : "bg-[#1C1C1C] border-[#1C1C1C] text-white"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className={`text-xs font-bold ${!isFromTenant ? "text-white" : "text-[#1C1C1C]"}`}>
                                      {isFromTenant ? activeTenantSms.tenantName : "Trent Kelly"}
                                    </span>
                                    <span className={`text-[10px] font-mono ${!isFromTenant ? "text-white/60" : "text-[#8E8B86]"}`}>
                                      {timeAgo(m.timestamp)}
                                    </span>
                                  </div>
                                  <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${!isFromTenant ? "text-white/95" : "text-[#1C1C1C]"}`}>
                                    {m.body}
                                  </p>
                                </div>
                              );
                            })}

                            {activeEmail?.messages.map((m) => {
                              const isFromClient = m.sender === "client";
                              return (
                                <div
                                  key={m.id}
                                  className={`rounded-[20px] p-4 space-y-1.5 border ${
                                    isFromClient
                                      ? "bg-white border-black/[0.04] shadow-[0_2px_10px_rgba(28,26,23,0.03)]"
                                      : "bg-[#1C1C1C] border-[#1C1C1C] text-white"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className={`text-xs font-bold ${!isFromClient ? "text-white" : "text-[#1C1C1C]"}`}>
                                      {isFromClient ? activeEmail.fromName : "Trent Kelly"}
                                    </span>
                                    <span className={`text-[10px] font-mono ${!isFromClient ? "text-white/60" : "text-[#8E8B86]"}`}>
                                      {timeAgo(m.timestamp)}
                                    </span>
                                  </div>
                                  <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${!isFromClient ? "text-white/95" : "text-[#1C1C1C]"}`}>
                                    {m.body}
                                  </p>
                                </div>
                              );
                            })}

                            {activeLinkedIn?.messages.map((m) => {
                              const isFromClient = m.sender === "contact";
                              return (
                                <div
                                  key={m.id}
                                  className={`rounded-[20px] p-4 space-y-1.5 border ${
                                    isFromClient
                                      ? "bg-white border-black/[0.04] shadow-[0_2px_10px_rgba(28,26,23,0.03)]"
                                      : "bg-[#1C1C1C] border-[#1C1C1C] text-white"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className={`text-xs font-bold ${!isFromClient ? "text-white" : "text-[#1C1C1C]"}`}>
                                      {isFromClient ? activeLinkedIn.senderName : "Trent Kelly"}
                                    </span>
                                    <span className={`text-[10px] font-mono ${!isFromClient ? "text-white/60" : "text-[#8E8B86]"}`}>
                                      {timeAgo(m.timestamp)}
                                    </span>
                                  </div>
                                  <p className={`text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${!isFromClient ? "text-white/95" : "text-[#1C1C1C]"}`}>
                                    {m.body}
                                  </p>
                                </div>
                              );
                            })}
                            <div ref={chatScrollRef} />
                          </div>

                          {/* Mobile-First Gmail Reply Composer with "Draft with AI" */}
                          <div className="bg-white rounded-[24px] border border-white shadow-[0_8px_24px_rgba(32,29,24,0.05)] p-3.5 sm:p-4 space-y-2.5">
                            {/* Single-row horizontal AI Draft & Tone strip */}
                            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                              <button
                                type="button"
                                disabled={isDrafting}
                                onClick={() =>
                                  generateAiDraft(
                                    threadSource,
                                    senderName,
                                    latestClientText,
                                    ""
                                  )
                                }
                                className="min-h-[34px] px-3.5 rounded-full bg-[#1C1C1C] hover:bg-black text-white text-[11px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors disabled:opacity-60"
                              >
                                <StarsMinimalisticBold
                                  size={13}
                                  className={isDrafting ? "animate-spin" : ""}
                                />
                                <span>{isDrafting ? "Drafting..." : "Draft with AI"}</span>
                              </button>

                              {[
                                { label: "Shorter", hint: "Shorter and direct" },
                                { label: "Friendly", hint: "Warm Australian tone" },
                                {
                                  label: "Book a Call",
                                  hint: "Suggest a quick 15-minute phone call this week",
                                },
                              ].map((opt) => (
                                <button
                                  key={opt.label}
                                  type="button"
                                  disabled={isDrafting}
                                  onClick={() =>
                                    generateAiDraft(
                                      threadSource,
                                      senderName,
                                      latestClientText,
                                      opt.hint,
                                      draftReply
                                    )
                                  }
                                  className="min-h-[34px] px-3 rounded-full bg-[#F4F3EF] hover:bg-[#EAE7E1] text-[11px] font-bold text-[#5A564F] shrink-0 cursor-pointer transition-colors disabled:opacity-50"
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>

                            {/* Clean Composer Input */}
                            <textarea
                              rows={3}
                              value={draftReply}
                              onChange={(e) => setDraftReply(e.target.value)}
                              placeholder={`Reply to ${senderName}...`}
                              className="w-full bg-[#F7F6F2] focus:bg-white border border-transparent focus:border-[#232220]/25 rounded-2xl p-3 text-sm text-[#232220] leading-relaxed outline-none resize-none transition-colors"
                            />

                            {/* Thumb-Friendly Bottom Action Row (Mic + Clear on Left, Send on Right) */}
                            <div className="flex items-center justify-between gap-2 pt-0.5">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    startVoiceDictation((t) =>
                                      setDraftReply((prev) => (prev ? `${prev} ${t}` : t))
                                    )
                                  }
                                  aria-label="Dictate reply"
                                  className="size-10 rounded-full bg-[#F3F2EF] hover:bg-[#E7E4DF] text-[#1C1C1C] flex items-center justify-center cursor-pointer transition-colors"
                                >
                                  <MicrophoneBold size={17} />
                                </button>
                                {draftReply.trim() && (
                                  <button
                                    type="button"
                                    onClick={() => setDraftReply("")}
                                    aria-label="Clear draft"
                                    className="size-10 rounded-full bg-[#F4F3EF] hover:bg-[#FFF1EE] text-[#8A857D] hover:text-[#D93D2E] flex items-center justify-center cursor-pointer transition-colors"
                                  >
                                    <TrashBinMinimalisticBold size={16} />
                                  </button>
                                )}
                              </div>

                              {activeLinkedIn ? (
                                <button
                                  type="button"
                                  disabled={!draftReply.trim()}
                                  onClick={() => {
                                    const text = draftReply.trim();
                                    if (!text) return;
                                    void navigator.clipboard?.writeText(text);
                                    setLinkedInCopied(true);
                                    setTimeout(() => setLinkedInCopied(false), 2600);
                                    const targetUrl =
                                      activeLinkedIn.profileUrl || "https://www.linkedin.com/messaging/";
                                    setTimeout(() => {
                                      window.open(targetUrl, "_blank", "noopener");
                                    }, 500);
                                  }}
                                  aria-label="Copy message and open LinkedIn"
                                  className="min-h-[40px] px-4 rounded-full bg-[#0A66C2] hover:bg-[#004182] disabled:bg-[#C6C2BC] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    className="size-4 shrink-0"
                                    aria-hidden="true"
                                  >
                                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                                  </svg>
                                  <span>{linkedInCopied ? "Message copied!" : "LinkedIn"}</span>
                                </button>
                              ) : (
                                <LoadingButton
                                  onClick={handleSendReply}
                                  idleLabel="Send"
                                  loadingLabel="Sending..."
                                  successLabel="Sent!"
                                  icon={<PlainBold size={15} />}
                                  variant="primary"
                                  disabled={!draftReply.trim()}
                                  className="!rounded-full !min-h-[40px] !px-5"
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>
              )}

              {/* =============================================================
                  TAB 2: SCHEDULE (UNIFIED CALENDAR + TO-DO LIST — SCREENSHOT LAYOUT)
                 ============================================================= */}
              {activeTab === "schedule" && (
                <div className="space-y-4">
                  {/* Top Calendar Section (Reference: Month/Year + 7-Day Strip directly on Warm Alabaster Canvas, Selected Day in White Pill) */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3 px-0.5">
                      {/* Clickable Month Dropdown Button (toggles Full Month Calendar!) */}
                      <button
                        type="button"
                        onClick={() => setFullCalExpanded((v) => !v)}
                        className="text-left group cursor-pointer inline-flex items-center gap-2"
                      >
                        <span className="text-base sm:text-lg font-bold tracking-tight text-[#1C1C1C]">
                          {monthGridInfo.monthYearLabel || "Schedule"}
                        </span>
                        <span className="size-6 rounded-full bg-white border border-black/[0.04] flex items-center justify-center text-[#7A7772]">
                          <AltArrowDownLinear
                            size={13}
                            className={`transition-transform duration-200 ${
                              fullCalExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </span>
                      </button>

                      {/* Right Quick Button: Block Dates (New Task is now in the bottom '+' button!) */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setShowBlackoutDrawer((v) => !v);
                            setShowAddTaskDrawer(false);
                          }}
                          aria-label="Block out dates"
                          className={`size-10 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                            showBlackoutDrawer
                              ? "bg-[#1C1C1C] border-[#1C1C1C] text-white"
                              : "bg-white border-black/[0.04] text-[#1C1C1C] shadow-[0_2px_10px_rgba(28,26,23,0.04)]"
                          }`}
                        >
                          <CalendarMarkBold size={17} />
                        </button>
                      </div>
                    </div>

                    {/* Default 7-Day Horizontal Week Strip (Reference: Transparent Unselected, Crisp White Vertical Pill for Selected!) */}
                    {!fullCalExpanded && (
                      <div className="grid grid-cols-7 gap-1 text-center pb-1 border-b border-black/[0.05]">
                        {calendarStrip.map((d) => {
                          const isSelected = selectedCalDate === d.iso || (!selectedCalDate && d.isToday);
                          const hasCall = workspaceBookings.some(
                            (b) => b.status === "confirmed" && b.date === d.iso
                          );
                          const isBlocked = data.blackoutDates.includes(d.iso);
                          return (
                            <button
                              key={d.iso}
                              type="button"
                              onClick={() =>
                                setSelectedCalDate((prev) => (prev === d.iso ? "" : d.iso))
                              }
                              className="flex flex-col items-center gap-1 cursor-pointer group"
                            >
                              <div
                                className={`w-full py-2.5 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all ${
                                  isSelected
                                    ? "bg-white text-[#1C1C1C] shadow-[0_4px_14px_rgba(28,26,23,0.06)] border border-black/[0.04]"
                                    : "text-[#1C1C1C] hover:bg-white/50"
                                }`}
                              >
                                <span
                                  className={`text-[10px] font-medium ${
                                    isSelected ? "text-[#7A7772]" : "text-[#8E8B86]"
                                  }`}
                                >
                                  {d.dayName}
                                </span>
                                <span className={`text-sm ${isSelected ? "font-bold text-[#1C1C1C]" : "font-semibold text-[#3A3835]"}`}>
                                  {d.dayNum}
                                </span>
                              </div>
                              <div className="h-1.5 flex items-center justify-center gap-0.5">
                                {isBlocked && <span className="size-1.5 rounded-full bg-[#D93D2E]" />}
                                {hasCall && <span className="size-1.5 rounded-full bg-[#1C1C1C]" />}
                                {d.isToday && (data.checklistSummary?.remaining || 0) > 0 && (
                                  <span className="size-1.5 rounded-full bg-[#E87A3E]" />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Dropdown Full Month Calendar (toggled by clicking Month Header) */}
                    <AnimatePresence initial={false}>
                      {fullCalExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden bg-white rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#7A7772]">
                              {monthGridInfo.headerShort} · {monthGridInfo.headerWeekday}
                            </span>
                            <div className="flex items-center gap-1">
                              {selectedCalDate && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedCalDate("")}
                                  className="px-2.5 py-1 rounded-full bg-[#F4F3F0] text-[#1C1C1C] text-[10px] font-bold cursor-pointer mr-1"
                                >
                                  All dates
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setCalMonthOffset((m) => m - 1)}
                                aria-label="Previous month"
                                className="size-8 rounded-full hover:bg-[#F4F3F0] flex items-center justify-center text-[#1C1C1C] cursor-pointer"
                              >
                                <AltArrowLeftLinear size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setCalMonthOffset((m) => m + 1)}
                                aria-label="Next month"
                                className="size-8 rounded-full hover:bg-[#F4F3F0] flex items-center justify-center text-[#1C1C1C] cursor-pointer"
                              >
                                <AltArrowRightLinear size={15} />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-7 text-center">
                            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((wd) => (
                              <span
                                key={wd}
                                className="text-[11px] font-medium text-[#9A9792] py-1"
                              >
                                {wd}
                              </span>
                            ))}
                          </div>

                          <div className="grid grid-cols-7 gap-y-1 text-center">
                            {monthGridInfo.cells.map((cell, idx) => {
                              if (!cell) return <div key={`empty_${idx}`} className="h-9" />;
                              const isSelected = selectedCalDate === cell.iso;
                              const isTodayCell = baseTodayIso === cell.iso;
                              const hasCall = workspaceBookings.some(
                                (b) => b.status === "confirmed" && b.date === cell.iso
                              );
                              const isBlocked = data.blackoutDates.includes(cell.iso);
                              return (
                                <button
                                  key={cell.iso}
                                  type="button"
                                  onClick={() =>
                                    setSelectedCalDate((prev) =>
                                      prev === cell.iso ? "" : cell.iso
                                    )
                                  }
                                  className="h-9 flex flex-col items-center justify-center relative cursor-pointer"
                                >
                                  <span
                                    className={`size-8 rounded-full flex items-center justify-center text-xs transition-all ${
                                      isSelected
                                        ? "bg-[#1C1C1C] text-white font-bold"
                                        : isTodayCell
                                        ? "bg-[#F3F2EF] text-[#1C1C1C] font-bold"
                                        : "text-[#1C1C1C] font-medium hover:bg-[#F4F3F0]"
                                    }`}
                                  >
                                    {cell.day}
                                  </span>
                                  {(hasCall || isBlocked) && (
                                    <span
                                      className={`absolute bottom-0 size-1.5 rounded-full ${
                                        isBlocked ? "bg-[#D93D2E]" : "bg-[#1C1C1C]"
                                      }`}
                                    />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Collapsible Block Out Weekdays Drawer */}
                    <AnimatePresence initial={false}>
                      {showBlackoutDrawer && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden bg-white rounded-[22px] border border-black/[0.04] p-4 space-y-2.5"
                        >
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A7772]">
                            Tap weekdays to block / unblock
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {upcomingWeekdays.map((day) => {
                              const isBlocked = data.blackoutDates.includes(day.iso);
                              return (
                                <button
                                  key={day.iso}
                                  type="button"
                                  onClick={() => handleToggleBlackout(day.iso)}
                                  className={`min-h-[34px] px-3 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                                    isBlocked
                                      ? "bg-[#1C1C1C] text-white line-through"
                                      : "bg-[#F4F3F0] hover:bg-[#EAE8E3] text-[#1C1C1C]"
                                  }`}
                                >
                                  {day.label}
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Header + Filter Chips */}
                  <div className="flex items-center justify-between gap-2 px-0.5 pt-1">
                    <h2 className="text-base font-bold text-[#1C1C1C]">
                      Agenda
                    </h2>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-full bg-white border border-black/[0.04] text-[#7A7772] text-[11px] font-semibold">
                        {workspaceBookings.filter((b) => b.status === "confirmed").length}{" "}
                        {isRentalWorkspace ? "Visits" : "Calls"}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-white border border-black/[0.04] text-[#1C1C1C] text-[11px] font-semibold">
                        {workspaceChecklist.filter((i) => !i.done && i.source !== "booking").length}{" "}
                        Tasks
                      </span>
                    </div>
                  </div>

                  {/* Quick Filter Chips */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {(
                      [
                        { id: "all", label: "All" },
                        { id: "pending", label: "Pending" },
                        { id: "urgent", label: "Urgent" },
                        { id: "done", label: "Completed" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setTodoFilter(f.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
                          todoFilter === f.id
                            ? "bg-[#1C1C1C] text-white"
                            : "bg-white border border-black/[0.04] text-[#7A7772] hover:text-[#1C1C1C]"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* Unified Vertical Hourly Timeline + Red Current-Time Line + Left-Accent Cards */}
                  <div className="space-y-0">
                    {(() => {
                      const parseHour = (timeStr: string): number => {
                        const m = timeStr.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
                        if (!m) return 9;
                        let hr = parseInt(m[1], 10);
                        const mer = (m[3] || "").toUpperCase();
                        if (mer === "PM" && hr < 12) hr += 12;
                        if (mer === "AM" && hr === 12) hr = 0;
                        return Math.max(0, Math.min(23, hr));
                      };

                      // 1. Timed Meetings / Consultations / Inspections
                      const visibleBookings = workspaceBookings.filter((b) => {
                        if (b.status === "cancelled") return false;
                        if (selectedCalDate && b.date !== selectedCalDate) return false;
                        if (todoFilter === "pending" || todoFilter === "urgent") {
                          return b.status === "confirmed";
                        }
                        if (todoFilter === "done") return b.status === "completed";
                        return true;
                      });

                      // 2. Non-booking To-Do items (SMS, Emails, Chats, LinkedIn, Quotes, Custom Tasks)
                      const visibleTasks = workspaceChecklist.filter((item) => {
                        if (item.source === "booking") return false;
                        if (todoFilter === "pending") return !item.done;
                        if (todoFilter === "urgent") return !item.done && item.priority === "urgent";
                        if (todoFilter === "done") return item.done;
                        return true;
                      });

                      const formatHourLabel = (h: number) => {
                        const suffix = h >= 12 ? "PM" : "AM";
                        const hr12 = h % 12 === 0 ? 12 : h % 12;
                        return `${String(hr12).padStart(2, "0")}:00 ${suffix}`;
                      };

                      const bookingsByHour = new Map<number, typeof visibleBookings>();
                      for (const b of visibleBookings) {
                        const hr = parseHour(b.time);
                        const arr = bookingsByHour.get(hr) || [];
                        arr.push(b);
                        bookingsByHour.set(hr, arr);
                      }

                      // Compact timeline: only show hours around actual scheduled tasks (not full day)
                      const bookingHours = Array.from(bookingsByHour.keys()).sort((a, b) => a - b);
                      const isViewingToday = !selectedCalDate || selectedCalDate === baseTodayIso;
                      const nowHour = currentTimeInfo.hour;
                      const isNowNearTask =
                        isViewingToday &&
                        bookingHours.some((h) => Math.abs(h - nowHour) <= 1);

                      const slotSet = new Set<number>(bookingHours);
                      if (isNowNearTask) {
                        slotSet.add(nowHour);
                      }
                      const hourSlots = Array.from(slotSet).sort((a, b) => a - b);

                      return (
                        <div className="relative">
                          {/* Compact Hourly Vertical Timeline Rows (Only Near Scheduled Tasks) */}
                          {hourSlots.map((hr) => {
                            const slotBookings = bookingsByHour.get(hr) || [];
                            const isNowRow = isNowNearTask && hr === nowHour;
                            return (
                              <div key={hr} className="flex items-stretch">
                                {/* Left Time Label Column */}
                                <div className="w-16 pr-3 pt-2.5 pb-4 text-right shrink-0">
                                  <span className="text-[10px] font-mono font-bold text-[#9A958C] leading-none block">
                                    {formatHourLabel(hr)}
                                  </span>
                                </div>

                                {/* Vertical Timeline Rail + Right Slot Content */}
                                <div className="relative flex-1 min-w-0 border-l border-[#DDD9D0] pl-3.5 pb-3 pt-1.5 min-h-[46px]">
                                  {/* Subtle hour tick line */}
                                  <div className="border-t border-dashed border-[#E6E2DA] mb-2" />

                                  {/* Red Horizontal Current-Time Indicator Line */}
                                  {isNowRow && (
                                    <div className="relative flex items-center my-1.5 -ml-[18px]">
                                      <span className="size-2.5 rounded-full bg-[#E54D3E] ring-2 ring-[#F4F3EF] shrink-0" />
                                      <div className="h-[1.5px] flex-1 bg-[#E54D3E]" />
                                      <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#E54D3E] text-white text-[9px] font-mono font-extrabold leading-none shrink-0">
                                        {currentTimeInfo.label}
                                      </span>
                                    </div>
                                  )}

                                  {/* Consultation Cards in this Hour Slot */}
                                  {slotBookings.length > 0 && (
                                    <div className="space-y-2.5 py-1">
                                      {slotBookings.map((b) => {
                                        const isDone = b.status === "completed";
                                        const accentBar = isDone
                                          ? "bg-[#2FA05E]"
                                          : "bg-[#E5A00D]";
                                        const labelBadge = isDone
                                          ? "bg-[#ECF8F0] text-[#1F7A46]"
                                          : "bg-[#FEF9E7] text-[#B47808]";
                                        return (
                                          <div
                                            key={b.id}
                                            className="bg-white rounded-[20px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-3.5 flex items-stretch gap-3"
                                          >
                                            {/* Signature 3px Charcoal Vertical Left Bar */}
                                            <span
                                              className={`w-[3px] rounded-full shrink-0 ${accentBar}`}
                                            />

                                            <div className="flex-1 min-w-0 space-y-2">
                                              <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0 space-y-1">
                                                  <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span
                                                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${labelBadge}`}
                                                    >
                                                      {isDone ? "Complete" : "Upcoming"}
                                                    </span>
                                                    {!isDone && (
                                                      <button
                                                        type="button"
                                                        onClick={() => {
                                                          setAiModalOpen(true);
                                                          void runPersonalAiCommand(
                                                            `Give me a quick 2-sentence prep brief for my call with ${b.name} from ${b.organization}.`
                                                          );
                                                        }}
                                                        className="px-2 py-0.5 rounded-full bg-[#1C1C1C] hover:bg-black text-white text-[10px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                                                      >
                                                        <StarsMinimalisticBold size={10} />
                                                        <span>AI Assist</span>
                                                      </button>
                                                    )}
                                                  </div>
                                                  <p
                                                    className={`text-sm font-bold truncate ${
                                                      isDone
                                                        ? "line-through text-[#9A9792]"
                                                        : "text-[#1C1C1C]"
                                                    }`}
                                                  >
                                                    {isRentalWorkspace ? b.name : `Call: ${b.name}`}
                                                  </p>
                                                </div>

                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    handleToggleChecklistItem(
                                                      "booking",
                                                      b.id,
                                                      !isDone
                                                    )
                                                  }
                                                  aria-label={
                                                    isDone
                                                      ? "Mark call confirmed"
                                                      : "Mark call completed"
                                                  }
                                                  className={`size-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                                    isDone
                                                      ? "bg-[#1C1C1C] text-white"
                                                      : "border-2 border-[#CBC8C2] hover:border-[#1C1C1C]"
                                                  }`}
                                                >
                                                  {isDone && <CheckCircleBold size={14} />}
                                                </button>
                                              </div>

                                              {b.notes ? (
                                                <div className="rounded-xl bg-[#F5F4F1] px-3 py-2 text-xs text-[#5A5752] leading-relaxed">
                                                  <span className="font-semibold text-[#1C1C1C]">{b.organization}</span> · {b.notes}
                                                </div>
                                              ) : (
                                                <p className="text-xs text-[#7A7772] line-clamp-1">
                                                  {b.organization}
                                                </p>
                                              )}

                                              <div className="flex items-center justify-between gap-2">
                                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8A857D]">
                                                  <ClockCircleLinear size={12} />
                                                  <span>
                                                    {b.date} · {b.time}
                                                  </span>
                                                </span>

                                                {b.status === "confirmed" && (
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
                                                            headers: {
                                                              "Content-Type": "application/json",
                                                            },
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
                                                    className="text-[11px] font-bold text-[#D93D2E] hover:underline cursor-pointer"
                                                  >
                                                    Cancel
                                                  </button>
                                                )}
                                              </div>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}

                          {/* All-Day To-Do Tasks Row on the Same Vertical Rail */}
                          {visibleTasks.length > 0 && (
                            <div className="flex items-stretch pt-1">
                              <div className="w-16 pr-3 pt-3 text-right shrink-0">
                                <span className="text-[10px] font-mono font-bold text-[#8A857D]">
                                  All day
                                </span>
                              </div>
                              <div className="flex-1 min-w-0 border-l border-[#DDD9D0] pl-3.5 pt-2 pb-2 space-y-2.5">
                                {visibleTasks.map((item) => {
                                  const labelTheme = item.done
                                    ? {
                                        label: "Complete",
                                        bar: "bg-[#2FA05E]",
                                        pill: "bg-[#ECF8F0] text-[#1F7A46]",
                                      }
                                    : item.priority === "urgent"
                                    ? {
                                        label: "Urgent",
                                        bar: "bg-[#E54D3E]",
                                        pill: "bg-[#FEF2F2] text-[#D93D2E]",
                                      }
                                    : item.source === "quote"
                                    ? {
                                        label: "Quote",
                                        bar: "bg-[#E5A00D]",
                                        pill: "bg-[#FEF9E7] text-[#B47808]",
                                      }
                                    : item.source === "custom"
                                    ? {
                                        label: "Task",
                                        bar: "bg-[#2FA05E]",
                                        pill: "bg-[#ECF8F0] text-[#1F7A46]",
                                      }
                                    : {
                                        label: item.source,
                                        bar: "bg-[#E5A00D]",
                                        pill: "bg-[#FEF9E7] text-[#B47808]",
                                      };

                                  return (
                                    <div
                                      key={item.id}
                                      className={`rounded-[20px] border p-3.5 shadow-[0_2px_12px_rgba(28,26,23,0.03)] flex items-stretch gap-3 transition-colors ${
                                        item.done
                                          ? "bg-white/75 border-black/[0.03] opacity-85"
                                          : "bg-white border-black/[0.04]"
                                      }`}
                                    >
                                      {/* Signature 3px Vertical Left Bar */}
                                      <span
                                        className={`w-[3px] rounded-full shrink-0 ${labelTheme.bar}`}
                                      />

                                      <div className="flex-1 min-w-0 space-y-1.5">
                                        <div className="flex items-start justify-between gap-2">
                                          <div className="min-w-0 space-y-1">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                              <span
                                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${labelTheme.pill}`}
                                              >
                                                {labelTheme.label}
                                              </span>
                                              {!item.done && (
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setAiModalOpen(true);
                                                    void runPersonalAiCommand(
                                                      `Help me handle this task: ${item.title} (${item.subtitle}).`
                                                    );
                                                  }}
                                                  className="px-2 py-0.5 rounded-full bg-[#F3F2EF] hover:bg-[#1C1C1C] hover:text-white text-[#1C1C1C] text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                                >
                                                  <StarsMinimalisticBold size={10} />
                                                  <span>AI Assist</span>
                                                </button>
                                              )}
                                            </div>

                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (
                                                  item.source === "chat" ||
                                                  item.source === "email" ||
                                                  item.source === "linkedin" ||
                                                  item.source === "sms"
                                                ) {
                                                  setActiveTab("inbox");
                                                  setInboxChannel(item.source);
                                                  setOpenThreadId(item.sourceId);
                                                } else if (item.source === "quote") {
                                                  setActiveTab("business");
                                                  setBusinessSubTab("quotes");
                                                }
                                              }}
                                              className={`text-sm font-extrabold text-left block truncate w-full cursor-pointer ${
                                                item.done
                                                  ? "line-through text-[#9A958C]"
                                                  : "text-[#232220]"
                                              }`}
                                            >
                                              {item.title}
                                            </button>
                                          </div>

                                          <div className="flex items-center gap-1.5 shrink-0">
                                            {item.source === "custom" && (
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  setConfirmDialog({
                                                    title: "Delete Task?",
                                                    message: `Remove "${item.title}" from your To-Do list?`,
                                                    confirmLabel: "Delete",
                                                    onConfirm: () =>
                                                      handleDeleteCustomTodo(item.sourceId),
                                                  })
                                                }
                                                aria-label="Delete task"
                                                className="size-6 rounded-full hover:bg-black/5 text-[#9A958C] hover:text-[#D93D2E] flex items-center justify-center cursor-pointer"
                                              >
                                                <TrashBinMinimalisticBold size={14} />
                                              </button>
                                            )}
                                            <button
                                              type="button"
                                              onClick={() =>
                                                handleToggleChecklistItem(
                                                  item.source,
                                                  item.sourceId,
                                                  !item.done
                                                )
                                              }
                                              aria-label={
                                                item.done ? "Mark undone" : "Mark complete"
                                              }
                                              className={`size-6 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                                                item.done
                                                  ? "bg-[#232220] text-white"
                                                  : "border-2 border-[#C8C3BA] hover:border-[#232220]"
                                              }`}
                                            >
                                              {item.done && <CheckCircleBold size={14} />}
                                            </button>
                                          </div>
                                        </div>

                                        <p className="text-xs text-[#6E6A63] line-clamp-1">
                                          {item.subtitle}
                                        </p>

                                        <div className="flex items-center justify-between gap-2 pt-0.5">
                                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8A857D]">
                                            <ClockCircleLinear size={12} />
                                            <span>All day</span>
                                          </span>
                                          {item.source !== "custom" && (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                if (
                                                  item.source === "chat" ||
                                                  item.source === "email" ||
                                                  item.source === "linkedin" ||
                                                  item.source === "sms"
                                                ) {
                                                  setActiveTab("inbox");
                                                  setInboxChannel(item.source);
                                                  setOpenThreadId(item.sourceId);
                                                } else if (item.source === "quote") {
                                                  setActiveTab("business");
                                                  setBusinessSubTab("quotes");
                                                }
                                              }}
                                              className="text-[11px] font-bold text-[#5A564F] hover:text-[#232220] cursor-pointer"
                                            >
                                              Open →
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* =============================================================
                  TAB 4: PROJECTS / TENANTS (RENTALS = ULTRA-SIMPLE MONEY & DUE DATES)
                 ============================================================= */}
              {activeTab === "business" && (() => {
                const projects = workspaceProjects;
                const activeProject = openProjectId
                  ? projects.find((p) => p.id === openProjectId) || null
                  : null;

                const openEditProjectModal = (p: ProjectRecord) => {
                  setEditingProjectId(p.id);
                  setProjectForm({
                    name: p.name,
                    clientName: p.clientName,
                    contactName: p.contactName,
                    venue: p.venue,
                    startDate: p.startDate,
                    targetEndDate: p.targetEndDate,
                    contractType: p.contractType,
                    contractValueAud: String(p.contractValueAud),
                    invoicedAud: String(p.invoicedAud),
                    status: p.status,
                    scopeSummary: p.scopeSummary,
                    wicketsCount: String(p.wicketsCount),
                    cleggCiv: String(p.cleggCiv),
                    moisturePct: String(p.moisturePct),
                    cutHeightMm: String(p.cutHeightMm),
                    visitsCompleted: String(p.visitsCompleted),
                    visitsPlanned: String(p.visitsPlanned),
                    equipmentAssigned: p.equipmentAssigned,
                    photos: Array.isArray(p.photos) ? p.photos : [],
                    rentAmountAud: String(p.rentAmountAud || 580),
                    rentPeriod: p.rentPeriod || "wk",
                    nextDueDate: p.nextDueDate || "",
                    rentStatus: p.rentStatus || "paid",
                    bondAud: String(p.bondAud || 2320),
                  });
                  setProjectModalOpen(true);
                };

                /* =========================================================
                   RENTALS WORKSPACE: ULTRA-SIMPLE TENANT MANAGEMENT
                   ========================================================= */
                if (isRentalWorkspace) {
                  const getRentBadge = (rs?: ProjectRecord["rentStatus"]) => {
                    if (rs === "overdue") {
                      return {
                        label: "Overdue",
                        cls: "bg-[#D93D2E]/[0.11] text-[#D93D2E] border border-[#D93D2E]/25",
                      };
                    }
                    if (rs === "due_soon") {
                      return {
                        label: "Due Soon",
                        cls: "bg-[#E59F1A]/[0.14] text-[#A36A00] border border-[#E59F1A]/30",
                      };
                    }
                    return {
                      label: "Paid",
                      cls: "bg-[#1F7A47]/[0.11] text-[#1F7A47] border border-[#1F7A47]/25",
                    };
                  };

                  const weeklyEquivalent = projects.reduce((sum, p) => {
                    const amt = p.rentAmountAud || 0;
                    if (p.rentPeriod === "fn") return sum + Math.round(amt / 2);
                    if (p.rentPeriod === "mo") return sum + Math.round((amt * 12) / 52);
                    return sum + amt;
                  }, 0);
                  const overdueCount = projects.filter((p) => p.rentStatus === "overdue").length;

                  const filteredTenants = projects.filter((p) => {
                    if (
                      projectFilter === "paid" ||
                      projectFilter === "due_soon" ||
                      projectFilter === "overdue"
                    ) {
                      return (p.rentStatus || "paid") === projectFilter;
                    }
                    return true;
                  });

                  // 1. TENANT DETAIL SUB-PAGE (MINIMAL TEXT · RENT · DUE DATE · BOND · 1-TAP MARK PAID)
                  if (activeProject && !projectModalOpen) {
                    const rb = getRentBadge(activeProject.rentStatus);
                    const periodFull =
                      activeProject.rentPeriod === "fn"
                        ? "fortnight"
                        : activeProject.rentPeriod === "mo"
                        ? "month"
                        : "week";

                    return (
                      <div className="space-y-3.5 pb-24">
                        {/* Top Bar: Back (Left) + "..." Menu & Circular AI Avatar (Right) */}
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              cancelProjectVoicePopup();
                              setProjectDetailMenuOpen(false);
                              setProjectAiChatOpen(false);
                              setOpenProjectId(null);
                              setProjectNoteInput("");
                            }}
                            className="min-h-[40px] pl-3 pr-4 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_4px_14px_rgba(32,29,24,0.04)] inline-flex items-center gap-1.5 text-xs font-extrabold text-[#232220] cursor-pointer transition-colors"
                          >
                            <AltArrowLeftLinear size={17} />
                            <span>Back</span>
                          </button>

                          <div className="relative flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setProjectDetailMenuOpen((v) => !v)}
                              aria-label="Tenant options"
                              className="size-10 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_4px_14px_rgba(32,29,24,0.05)] flex items-center justify-center text-[#232220] cursor-pointer transition-colors"
                            >
                              <MenuDotsBold size={18} />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setProjectDetailMenuOpen(false);
                                setProjectAiChatOpen(true);
                              }}
                              aria-label="Ask AI about this tenant"
                              className="size-10 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_6px_18px_rgba(32,29,24,0.08)] flex items-center justify-center overflow-hidden shrink-0 cursor-pointer active:scale-95 transition-transform"
                            >
                              <img
                                src={imgAiAvatar}
                                alt="Trent AI"
                                className="size-7 object-contain"
                              />
                            </button>

                            <AnimatePresence>
                              {projectDetailMenuOpen && (
                                <motion.div
                                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                                  transition={{ duration: 0.14 }}
                                  className="absolute right-0 top-full mt-2 w-44 bg-white rounded-2xl shadow-[0_14px_36px_rgba(32,29,24,0.14)] border border-white p-1.5 z-50 space-y-0.5"
                                >
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      setProjectDetailMenuOpen(false);
                                      await fetch("/api/admin/actions", {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({
                                          action: "mark_rent_paid",
                                          projectId: activeProject.id,
                                        }),
                                      });
                                      await fetchOverview(true);
                                    }}
                                    className="w-full px-3 py-2.5 rounded-xl hover:bg-[#F4F3EF] text-left text-xs font-bold text-[#1F7A47] flex items-center gap-2 cursor-pointer"
                                  >
                                    <CheckCircleBold size={15} />
                                    <span>Mark Rent Paid</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setProjectDetailMenuOpen(false);
                                      openEditProjectModal(activeProject);
                                    }}
                                    className="w-full px-3 py-2.5 rounded-xl hover:bg-[#F4F3EF] text-left text-xs font-bold text-[#232220] flex items-center gap-2 cursor-pointer"
                                  >
                                    <Pen2Linear size={15} />
                                    <span>Edit Tenant</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setProjectDetailMenuOpen(false);
                                      setConfirmDialog({
                                        title: "Remove Tenant?",
                                        message: `Remove ${activeProject.clientName} (${activeProject.venue || activeProject.name})?`,
                                        confirmLabel: "Remove",
                                        onConfirm: async () => {
                                          await fetch("/api/admin/actions", {
                                            method: "POST",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({
                                              action: "delete_project",
                                              projectId: activeProject.id,
                                            }),
                                          });
                                          setOpenProjectId(null);
                                          await fetchOverview(true);
                                        },
                                      });
                                    }}
                                    className="w-full px-3 py-2.5 rounded-xl hover:bg-[#FFF1EE] text-left text-xs font-bold text-[#D93D2E] flex items-center gap-2 cursor-pointer"
                                  >
                                    <TrashBinMinimalisticBold size={15} />
                                    <span>Remove Tenant</span>
                                  </button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>

                        <AnimatePresence>
                          {projectFillBanner && (
                            <motion.div
                              initial={{ opacity: 0, y: -6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              className="rounded-2xl px-4 py-2.5 text-xs font-bold bg-[#ECF8F0] border border-[#D4ECDC] text-[#22804A]"
                            >
                              {projectFillBanner}
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Clean Tenant Card: Name, Address, Money & Dates */}
                        <div className="bg-white rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-4 sm:p-5 space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <h2 className="text-lg sm:text-xl font-extrabold text-[#232220] leading-snug">
                                {activeProject.clientName}
                              </h2>
                              <p className="text-xs sm:text-sm font-semibold text-[#5A564F]">
                                {activeProject.venue || activeProject.name}
                              </p>
                              {activeProject.contactName && (
                                <p className="text-xs font-mono text-[#8A857D]">
                                  {activeProject.contactName}
                                </p>
                              )}
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 ${rb.cls}`}
                            >
                              {rb.label}
                            </span>
                          </div>

                          {/* 2x2 Glanceable Money & Date Boxes */}
                          <div className="grid grid-cols-2 gap-2.5">
                            <div className="rounded-2xl bg-[#F4F3F0] p-3.5 space-y-0.5">
                              <p className="text-[10px] font-bold uppercase text-[#7A7772]">Rent</p>
                              <p className="text-base sm:text-lg font-mono font-extrabold text-[#1C1C1C]">
                                ${(activeProject.rentAmountAud || 0).toLocaleString()}
                                <span className="text-xs font-semibold text-[#7A7772]">
                                  /{periodFull}
                                </span>
                              </p>
                            </div>
                            <div className="rounded-2xl bg-[#F4F3F0] p-3.5 space-y-0.5">
                              <p className="text-[10px] font-bold uppercase text-[#7A7772]">
                                Next Due
                              </p>
                              <p className="text-sm sm:text-base font-mono font-extrabold text-[#1C1C1C]">
                                {activeProject.nextDueDate || "—"}
                              </p>
                            </div>
                            <div className="rounded-2xl bg-[#F4F3F0] p-3.5 space-y-0.5">
                              <p className="text-[10px] font-bold uppercase text-[#7A7772]">
                                Bond (CBS)
                              </p>
                              <p className="text-sm font-mono font-bold text-[#1C1C1C]">
                                ${(activeProject.bondAud || 0).toLocaleString()}
                              </p>
                            </div>
                            <div className="rounded-2xl bg-[#F4F3F0] p-3.5 space-y-0.5">
                              <p className="text-[10px] font-bold uppercase text-[#7A7772]">
                                Lease Ends
                              </p>
                              <p className="text-sm font-mono font-bold text-[#1C1C1C]">
                                {activeProject.targetEndDate || "Periodic"}
                              </p>
                            </div>
                          </div>

                          {/* 1-Tap Mark Rent Paid Button */}
                          <LoadingButton
                            onClick={async () => {
                              await fetch("/api/admin/actions", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  action: "mark_rent_paid",
                                  projectId: activeProject.id,
                                }),
                              });
                              await fetchOverview(true);
                            }}
                            idleLabel="Mark Rent Paid"
                            loadingLabel="Updating..."
                            successLabel="Paid · Next due updated"
                            icon={<CheckCircleBold size={16} />}
                            variant="primary"
                            className="w-full !rounded-full !min-h-[46px]"
                          />

                          {/* Quick SA Actions: Invoice & QR + Overdue Reminder / 60-Day Renewal Notice */}
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setInvoiceKind("rent");
                                setInvoiceAmount(String(activeProject.rentAmountAud || 580));
                                setInvoiceTenant(activeProject);
                              }}
                              className="flex-1 min-h-[38px] rounded-full bg-[#F4F3F0] hover:bg-[#EAE7E1] text-[#1C1C1C] text-xs font-bold cursor-pointer transition-colors"
                            >
                              Invoice &amp; QR
                            </button>
                            {activeProject.rentStatus === "overdue" && (
                              <button
                                type="button"
                                onClick={() => {
                                  const firstName = activeProject.clientName.split(" ")[0] || activeProject.clientName;
                                  const amt = activeProject.rentAmountAud || 0;
                                  const msg = `Hi ${firstName}, quick reminder that rent of $${amt} for ${activeProject.venue || activeProject.name} was due on ${activeProject.nextDueDate || "this week"}. Please send via PayID when you can. Thanks! — Trent`;
                                  const phoneClean = (activeProject.contactName || "").replace(/\s+/g, "");
                                  const sms = workspaceTenantSms.find(
                                    (s) =>
                                      s.tenantName.toLowerCase() === activeProject.clientName.toLowerCase() ||
                                      s.phone.replace(/\s+/g, "") === phoneClean
                                  );
                                  setDraftReply(msg);
                                  if (sms) openInboxThread("sms", sms.id);
                                  else {
                                    setActiveTab("inbox");
                                    setInboxChannel("sms");
                                  }
                                }}
                                className="flex-1 min-h-[38px] rounded-full bg-[#D93D2E]/[0.10] hover:bg-[#D93D2E]/[0.16] text-[#D93D2E] text-xs font-bold cursor-pointer transition-colors"
                              >
                                Send Reminder
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                const firstName = activeProject.clientName.split(" ")[0] || activeProject.clientName;
                                const msg = `Hi ${firstName}, your lease at ${activeProject.venue || activeProject.name} ends on ${activeProject.targetEndDate || "the upcoming term"}. Reaching out with 60+ days notice under SA rules — would you like to renew for another 12 months? — Trent`;
                                const phoneClean = (activeProject.contactName || "").replace(/\s+/g, "");
                                const sms = workspaceTenantSms.find(
                                  (s) =>
                                    s.tenantName.toLowerCase() === activeProject.clientName.toLowerCase() ||
                                    s.phone.replace(/\s+/g, "") === phoneClean
                                );
                                setDraftReply(msg);
                                if (sms) openInboxThread("sms", sms.id);
                                else {
                                  setActiveTab("inbox");
                                  setInboxChannel("sms");
                                }
                              }}
                              className="flex-1 min-h-[38px] rounded-full bg-[#F4F3F0] hover:bg-[#EAE7E1] text-[#1C1C1C] text-xs font-bold cursor-pointer transition-colors"
                            >
                              60d Renewal Notice
                            </button>
                          </div>
                        </div>

                        {/* Rent Payment History (SA Ledger) */}
                        <div className="bg-white rounded-[24px] border border-white shadow-[0_4px_18px_rgba(32,29,24,0.03)] p-4 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8A857D]">
                              Rent History
                            </h3>
                            <button
                              type="button"
                              onClick={() => {
                                const rows = [
                                  "Date,Tenant,Property,Amount AUD,Method,Status",
                                  ...(activeProject.rentHistory || []).map(
                                    (r) =>
                                      `${r.date},"${activeProject.clientName}","${activeProject.venue || activeProject.name}",${r.amountAud},${r.method},${r.status}`
                                  ),
                                ].join("\n");
                                void navigator.clipboard?.writeText(rows);
                                setCsvCopied(true);
                                setTimeout(() => setCsvCopied(false), 2000);
                              }}
                              className="px-2.5 py-1 rounded-full bg-[#F4F3F0] hover:bg-[#EAE7E1] text-[10px] font-bold text-[#1C1C1C] cursor-pointer"
                            >
                              {csvCopied ? "CSV Copied ✓" : "Export CSV"}
                            </button>
                          </div>
                          {(activeProject.rentHistory || []).length === 0 ? (
                            <p className="text-xs text-[#8A857D]">Tap Mark Rent Paid to log payments.</p>
                          ) : (
                            <div className="divide-y divide-[#F2F0EC]">
                              {(activeProject.rentHistory || []).slice(0, 6).map((rh) => (
                                <div key={rh.id} className="py-2 flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-mono font-semibold text-[#1C1C1C]">{rh.date}</span>
                                    <span className="text-[11px] text-[#8A857D] truncate">{rh.method}</span>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className="font-mono font-bold text-[#1C1C1C]">
                                      ${rh.amountAud.toLocaleString()}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1F7A47]/[0.11] text-[#1F7A47]">
                                      Paid
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Core SA Lease Documents */}
                        <div className="bg-white rounded-[24px] border border-white shadow-[0_4px_18px_rgba(32,29,24,0.03)] p-4 space-y-2.5">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8A857D]">
                            Lease Docs · SA
                          </h3>
                          <div className="grid grid-cols-2 gap-2">
                            {[
                              { label: "SA Form 2 Lease", status: "Signed" },
                              { label: "CBS Bond Receipt", status: activeProject.equipmentAssigned || "Lodged" },
                              { label: "Entry Report", status: "On file" },
                              { label: "Landlord Insurance", status: "Active" },
                            ].map((doc) => (
                              <div key={doc.label} className="rounded-2xl bg-[#F8F7F4] p-3 space-y-0.5">
                                <p className="text-xs font-bold text-[#1C1C1C] truncate">{doc.label}</p>
                                <p className="text-[10px] font-semibold text-[#1F7A47] truncate">{doc.status}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Minimal Lease Checklist */}
                        {activeProject.milestones.length > 0 && (
                          <div className="bg-white rounded-[24px] border border-white shadow-[0_4px_18px_rgba(32,29,24,0.03)] p-4 space-y-2.5">
                            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8A857D]">
                              Checklist
                            </h3>
                            <div className="space-y-2">
                              {activeProject.milestones.map((ms) => (
                                <button
                                  key={ms.id}
                                  type="button"
                                  onClick={async () => {
                                    await fetch("/api/admin/actions", {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({
                                        action: "toggle_project_milestone",
                                        projectId: activeProject.id,
                                        milestoneId: ms.id,
                                        done: !ms.done,
                                      }),
                                    });
                                    await fetchOverview(true);
                                  }}
                                  className="w-full p-3 rounded-2xl bg-[#F8F7F4] hover:bg-[#F2F0EC] flex items-center gap-3 text-left cursor-pointer transition-colors"
                                >
                                  <span
                                    className={`size-5 rounded-full flex items-center justify-center shrink-0 ${
                                      ms.done
                                        ? "bg-[#1C1C1C] text-white"
                                        : "border-2 border-[#CBC8C2] bg-white"
                                    }`}
                                  >
                                    {ms.done && <CheckCircleBold size={13} />}
                                  </span>
                                  <span
                                    className={`text-xs sm:text-sm font-semibold ${
                                      ms.done ? "line-through text-[#9A958C]" : "text-[#232220]"
                                    }`}
                                  >
                                    {ms.label}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Short Notes */}
                        <div className="bg-white rounded-[24px] border border-white shadow-[0_4px_18px_rgba(32,29,24,0.03)] p-4 space-y-3">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#8A857D]">
                            Notes
                          </h3>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={projectNoteInput}
                              onChange={(e) => setProjectNoteInput(e.target.value)}
                              placeholder="Quick note (repair, rent, inspection)..."
                              className="flex-1 min-w-0 min-h-[42px] bg-[#F4F3EF] focus:bg-white rounded-full px-4 text-xs sm:text-sm outline-none"
                            />
                            <LoadingButton
                              onClick={async () => {
                                if (!projectNoteInput.trim()) return;
                                await fetch("/api/admin/actions", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    action: "add_project_note",
                                    projectId: activeProject.id,
                                    body: projectNoteInput.trim(),
                                  }),
                                });
                                setProjectNoteInput("");
                                await fetchOverview(true);
                              }}
                              idleLabel="Add"
                              successLabel="Saved"
                              variant="primary"
                              disabled={!projectNoteInput.trim()}
                              className="!rounded-full !min-h-[42px] !px-4"
                            />
                          </div>
                          {activeProject.notes.length > 0 && (
                            <div className="space-y-2">
                              {activeProject.notes.map((note) => (
                                <div key={note.id} className="rounded-2xl bg-[#F8F7F4] p-3 space-y-0.5">
                                  <p className="text-xs sm:text-sm text-[#232220]">{note.body}</p>
                                  <p className="text-[10px] font-mono text-[#8A857D]">
                                    {timeAgo(note.createdAt)}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  // 2. NEW / EDIT TENANT SUB-PAGE (CLEAN, MINIMAL FIELDS + AI AUTO-FILL + CREATE NOW)
                  if (projectModalOpen) {
                    return (
                      <div className="space-y-4 pb-24">
                        <div className="flex items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <button
                              type="button"
                              onClick={() => {
                                cancelProjectVoicePopup();
                                setProjectModalOpen(false);
                                setProjectAiChatOpen(false);
                              }}
                              className="min-h-[40px] pl-3 pr-4 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_4px_14px_rgba(32,29,24,0.04)] inline-flex items-center gap-1.5 text-xs font-extrabold text-[#232220] cursor-pointer transition-colors shrink-0"
                            >
                              <AltArrowLeftLinear size={17} />
                              <span>Back</span>
                            </button>
                            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#232220] truncate">
                              {editingProjectId ? "Edit Tenant" : "New Tenant"}
                            </h1>
                          </div>
                          <button
                            type="button"
                            onClick={() => setProjectAiChatOpen(true)}
                            disabled={projectVoiceBusy || projectAiBusy}
                            aria-label="Open AI Assistant to fill tenant"
                            className="size-10 rounded-full bg-white hover:bg-[#FAF9F7] border border-black/[0.06] shadow-[0_2px_10px_rgba(28,26,23,0.06)] flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-all overflow-hidden"
                          >
                            <img
                              src={imgAiAvatar}
                              alt="Trent AI"
                              className="size-8 object-contain select-none"
                            />
                          </button>
                        </div>

                        <AnimatePresence>
                          {(projectVoiceRecording || projectVoiceBusy || projectAiBusy || projectFillBanner) && (
                            <motion.div
                              initial={{ opacity: 0, y: -6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              className="rounded-2xl px-4 py-2.5 text-xs font-bold bg-[#ECF8F0] border border-[#D4ECDC] text-[#22804A]"
                            >
                              {projectAiBusy
                                ? "AI is filling tenant details..."
                                : projectFillBanner || "Listening..."}
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Card 1: Tenant & Property */}
                        <div className="bg-white rounded-[24px] border border-white shadow-[0_4px_18px_rgba(32,29,24,0.035)] p-4 sm:p-5 space-y-3.5">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">Tenant Name *</label>
                            <input
                              type="text"
                              value={projectForm.clientName}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, clientName: e.target.value })
                              }
                              placeholder="e.g. Emma & Liam Dawson"
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm text-[#232220] outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">
                              Property Address *
                            </label>
                            <input
                              type="text"
                              value={projectForm.venue || projectForm.name}
                              onChange={(e) =>
                                setProjectForm({
                                  ...projectForm,
                                  venue: e.target.value,
                                  name: e.target.value,
                                })
                              }
                              placeholder="e.g. 14 Jetty Rd, Glenelg SA"
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm text-[#232220] outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">Mobile Phone</label>
                            <input
                              type="tel"
                              value={projectForm.contactName}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, contactName: e.target.value })
                              }
                              placeholder="e.g. 0412 884 310"
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm text-[#232220] outline-none"
                            />
                          </div>
                        </div>

                        {/* Card 2: Rent & Payment Date */}
                        <div className="bg-white rounded-[24px] border border-white shadow-[0_4px_18px_rgba(32,29,24,0.035)] p-4 sm:p-5 space-y-3.5">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-[#232220]">
                                Rent ($ AUD) *
                              </label>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={projectForm.rentAmountAud}
                                onChange={(e) =>
                                  setProjectForm({ ...projectForm, rentAmountAud: e.target.value })
                                }
                                placeholder="680"
                                className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm font-mono outline-none"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-[#232220]">Next Due Date</label>
                              <input
                                type="date"
                                value={projectForm.nextDueDate || baseTodayIso}
                                onChange={(e) =>
                                  setProjectForm({ ...projectForm, nextDueDate: e.target.value })
                                }
                                className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-3.5 text-sm outline-none"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">Payment Cycle</label>
                            <div className="grid grid-cols-3 gap-2">
                              {(
                                [
                                  { id: "wk", label: "Weekly" },
                                  { id: "fn", label: "Fortnightly" },
                                  { id: "mo", label: "Monthly" },
                                ] as const
                              ).map((cy) => (
                                <button
                                  key={cy.id}
                                  type="button"
                                  onClick={() =>
                                    setProjectForm({ ...projectForm, rentPeriod: cy.id })
                                  }
                                  className={`min-h-[40px] rounded-2xl text-xs font-bold cursor-pointer transition-colors ${
                                    projectForm.rentPeriod === cy.id
                                      ? "bg-[#1C1C1C] text-white"
                                      : "bg-[#F4F3EF] text-[#6E6A63]"
                                  }`}
                                >
                                  {cy.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">Status</label>
                            <div className="grid grid-cols-3 gap-2">
                              {(
                                [
                                  { id: "paid", label: "Paid" },
                                  { id: "due_soon", label: "Due Soon" },
                                  { id: "overdue", label: "Overdue" },
                                ] as const
                              ).map((rs) => (
                                <button
                                  key={rs.id}
                                  type="button"
                                  onClick={() =>
                                    setProjectForm({ ...projectForm, rentStatus: rs.id })
                                  }
                                  className={`min-h-[40px] rounded-2xl text-xs font-bold cursor-pointer transition-colors ${
                                    projectForm.rentStatus === rs.id
                                      ? "bg-[#1C1C1C] text-white"
                                      : "bg-[#F4F3EF] text-[#6E6A63]"
                                  }`}
                                >
                                  {rs.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-[#232220]">Bond ($ AUD)</label>
                              <input
                                type="number"
                                inputMode="numeric"
                                value={projectForm.bondAud}
                                onChange={(e) =>
                                  setProjectForm({ ...projectForm, bondAud: e.target.value })
                                }
                                placeholder="2720"
                                className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm font-mono outline-none"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-[#232220]">Lease Ends</label>
                              <input
                                type="date"
                                value={projectForm.targetEndDate}
                                onChange={(e) =>
                                  setProjectForm({ ...projectForm, targetEndDate: e.target.value })
                                }
                                className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-3.5 text-sm outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        <LoadingButton
                          onClick={async () => {
                            const address = (projectForm.venue || projectForm.name).trim();
                            if (!projectForm.clientName.trim() || !address) return;
                            const rentAmt = Number(projectForm.rentAmountAud) || 580;
                            const payload = {
                              name: address,
                              clientName: projectForm.clientName.trim(),
                              contactName: projectForm.contactName.trim(),
                              venue: address,
                              startDate: projectForm.startDate || baseTodayIso,
                              targetEndDate: projectForm.targetEndDate,
                              contractType: "Fixed Contract" as const,
                              contractValueAud: rentAmt * 52,
                              invoicedAud: 0,
                              status: "active" as const,
                              scopeSummary: "Residential lease",
                              rentAmountAud: rentAmt,
                              rentPeriod: projectForm.rentPeriod,
                              nextDueDate: projectForm.nextDueDate || baseTodayIso,
                              rentStatus: projectForm.rentStatus,
                              bondAud: Number(projectForm.bondAud) || rentAmt * 4,
                            };
                            if (editingProjectId) {
                              await fetch("/api/admin/actions", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  action: "update_project",
                                  projectId: editingProjectId,
                                  patch: payload,
                                }),
                              });
                            } else {
                              await fetch("/api/admin/actions", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  action: "create_project",
                                  companyId: "tk_rentals",
                                  ...payload,
                                }),
                              });
                            }
                            await fetchOverview(true);
                            setProjectModalOpen(false);
                            setProjectAiChatOpen(false);
                          }}
                          idleLabel={editingProjectId ? "Save Changes" : "Create Now"}
                          loadingLabel={editingProjectId ? "Saving..." : "Creating..."}
                          successLabel="Saved!"
                          variant="primary"
                          disabled={
                            !projectForm.clientName.trim() ||
                            !(projectForm.venue || projectForm.name).trim()
                          }
                          className="w-full !rounded-full !min-h-[48px]"
                        />
                      </div>
                    );
                  }

                  // 2B. DEDICATED ATO & SA TAX SUB-PAGE
                  if (taxSubPageOpen) {
                    const expenses = data?.rentalExpenses || [];
                    const totalExpensesAud = expenses.reduce((sum, e) => sum + (e.amountAud || 0), 0);
                    const annualGross = weeklyEquivalent * 52;
                    const loanInt = Math.max(0, Number(rentalLoanInterest) || 0);
                    const dep = Math.max(0, Number(rentalDepreciation) || 0);
                    const siteVal = Math.max(0, Number(rentalSiteValueSa) || 0);

                    const saLandTax =
                      siteVal <= 787000
                        ? 0
                        : siteVal <= 1198000
                        ? Math.round((siteVal - 787000) * 0.005)
                        : siteVal <= 1550000
                        ? Math.round(2055 + (siteVal - 1198000) * 0.0165)
                        : Math.round(7863 + (siteVal - 1550000) * 0.024);

                    const totalDeductions = totalExpensesAud + loanInt + dep + saLandTax;
                    const netTaxable = annualGross - totalDeductions;
                    const isNegGeared = netTaxable < 0;
                    const effRate = rentalTaxRate + 0.02;
                    const estAnnualTaxImpact = Math.round(Math.abs(netTaxable) * effRate);
                    const estMonthlySetAside = Math.round(estAnnualTaxImpact / 12);

                    const propCount = Math.max(1, projects.length);
                    const propRows = projects.map((p) => {
                      const addr = p.venue || p.name;
                      const wk =
                        p.rentPeriod === "fn"
                          ? (p.rentAmountAud || 0) / 2
                          : p.rentPeriod === "mo"
                          ? ((p.rentAmountAud || 0) * 12) / 52
                          : p.rentAmountAud || 0;
                      const gross = Math.round(wk * 52);
                      const propExps = expenses.filter(
                        (e) =>
                          e.property.toLowerCase().includes(addr.toLowerCase().split(",")[0]) ||
                          e.property === "All Properties"
                      );
                      const sumCat = (cat: string) =>
                        Math.round(
                          propExps
                            .filter((e) => e.category === cat)
                            .reduce(
                              (s, e) => s + (e.property === "All Properties" ? e.amountAud / propCount : e.amountAud),
                              0
                            )
                        );
                      const council = sumCat("Council Rates");
                      const water = sumCat("SA Water");
                      const ins = sumCat("Insurance");
                      const rep = sumCat("Repairs");
                      const other = sumCat("Strata / ESL") + sumCat("Other");
                      const pInt = Math.round(loanInt / propCount);
                      const pDep = Math.round(dep / propCount);
                      const pLand = Math.round(saLandTax / propCount);
                      const pNet = gross - (council + water + ins + rep + other + pInt + pDep + pLand);
                      return { addr, tenant: p.clientName, gross, pInt, council, water, ins, rep, pLand, pDep, other, pNet };
                    });

                    const downloadAtoCsv = () => {
                      const lines = [
                        `ATO ITEM 21 RENTAL PROPERTY SCHEDULE (${rentalFy} · SOUTH AUSTRALIA)`,
                        `Prepared for,Trent Kelly (Kelly Rentals),Tax Year,1 Jul - 30 Jun (${rentalFy}),GST Status,Input-taxed (GST-Free Residential Rent)`,
                        `Marginal Tax Rate,${Math.round(rentalTaxRate * 100)}% + 2% Medicare,RevenueSA Site Value,$${siteVal},RevenueSA Land Tax,$${saLandTax}`,
                        "",
                        "SECTION 1: PER-PROPERTY ATO ITEM 21 SUMMARY (AUD)",
                        "Property Address,Tenant,Gross Rent,Loan Interest,Council Rates,SA Water,Landlord Insurance,Repairs & Maintenance,RevenueSA Land Tax,Depreciation,Other / ESL,Net Rent",
                        ...propRows.map(
                          (r) =>
                            `"${r.addr}","${r.tenant}",${r.gross},${r.pInt},${r.council},${r.water},${r.ins},${r.rep},${r.pLand},${r.pDep},${r.other},${r.pNet}`
                        ),
                        `"TOTAL PORTFOLIO","",${annualGross},${loanInt},${propRows.reduce((s, r) => s + r.council, 0)},${propRows.reduce((s, r) => s + r.water, 0)},${propRows.reduce((s, r) => s + r.ins, 0)},${propRows.reduce((s, r) => s + r.rep, 0)},${saLandTax},${dep},${propRows.reduce((s, r) => s + r.other, 0)},${netTaxable}`,
                        "",
                        "SECTION 2: ITEMISED DEDUCTIONS LEDGER (ATO 5-YEAR RECORD)",
                        "Date,Category,Property,Description,Amount AUD",
                        ...expenses.map(
                          (e) => `${e.date},"${e.category}","${e.property}","${e.title}",${e.amountAud}`
                        ),
                      ].join("\n");

                      const blob = new Blob([lines], { type: "text/csv;charset=utf-8;" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `ATO_Item21_Rental_Schedule_${rentalFy}.csv`;
                      document.body.appendChild(a);
                      a.click();
                      a.remove();
                      URL.revokeObjectURL(url);
                      setCsvCopied(true);
                      setTimeout(() => setCsvCopied(false), 2200);
                    };

                    const exportAtoPdf = () => {
                      const w = window.open("", "_blank");
                      if (!w) return;
                      w.document.write(`<!doctype html><html><head><title>ATO Rental Tax Declaration ${rentalFy}</title>
                        <style>body{font-family:-apple-system,BlinkMacSystemFont,sans-serif;padding:32px;color:#1C1C1C;max-width:820px;margin:auto}
                        h1{font-size:20px;margin:0 0 4px}p.sub{color:#6E6A63;font-size:12px;margin:0 0 20px}
                        .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px}
                        .box{border:1px solid #E6E3DC;border-radius:12px;padding:12px}
                        .box small{display:block;font-size:10px;text-transform:uppercase;color:#7A7772;font-weight:700}
                        .box strong{font-size:16px;font-family:ui-monospace,monospace}
                        table{width:100%;border-collapse:collapse;font-size:11px;margin-bottom:20px}
                        th,td{border-bottom:1px solid #ECE9E2;padding:7px 6px;text-align:right}
                        th:first-child,td:first-child{text-align:left}
                        th{background:#F7F6F2;font-size:10px;text-transform:uppercase;color:#6E6A63}
                        .note{font-size:10px;color:#7A7772;border-top:1px solid #E6E3DC;padding-top:10px}</style></head><body>
                        <h1>ATO Item 21 · Rental Property Tax Declaration (${rentalFy})</h1>
                        <p class="sub">Kelly Rentals · South Australia · Residential Rent (GST-Free) · Marginal Rate ${Math.round(rentalTaxRate * 100)}% + 2% Medicare</p>
                        <div class="grid">
                          <div class="box"><small>Gross Rent</small><strong>$${annualGross.toLocaleString()}</strong></div>
                          <div class="box"><small>Total Deductions</small><strong>$${totalDeductions.toLocaleString()}</strong></div>
                          <div class="box"><small>Net Taxable Rent</small><strong>${netTaxable < 0 ? "-" : ""}$${Math.abs(netTaxable).toLocaleString()}</strong></div>
                          <div class="box"><small>${isNegGeared ? "Est. ATO Refund" : "Est. Tax Payable"}</small><strong>${isNegGeared ? "+" : ""}$${estAnnualTaxImpact.toLocaleString()}</strong></div>
                        </div>
                        <table><thead><tr><th>Property</th><th>Gross</th><th>Interest</th><th>Rates</th><th>SA Water</th><th>Ins.</th><th>Repairs</th><th>Land Tax</th><th>Dep.</th><th>Net</th></tr></thead><tbody>
                        ${propRows.map((r) => `<tr><td><strong>${r.addr}</strong></td><td>$${r.gross.toLocaleString()}</td><td>$${r.pInt.toLocaleString()}</td><td>$${r.council.toLocaleString()}</td><td>$${r.water.toLocaleString()}</td><td>$${r.ins.toLocaleString()}</td><td>$${r.rep.toLocaleString()}</td><td>$${r.pLand.toLocaleString()}</td><td>$${r.pDep.toLocaleString()}</td><td><strong>$${r.pNet.toLocaleString()}</strong></td></tr>`).join("")}
                        </tbody></table>
                        <p class="note">RevenueSA Land Tax Check: Combined SA Site Value $${siteVal.toLocaleString()} → Land Tax $${saLandTax.toLocaleString()} (SA threshold $787,000). Provide this schedule with bank interest statements and depreciation reports to your registered Australian tax agent or enter into ATO myTax Item 21.</p>
                        <script>window.print();</script></body></html>`);
                      w.document.close();
                    };

                    return (
                      <div className="space-y-4 pb-8">
                        {/* Top Bar */}
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => setTaxSubPageOpen(false)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-black/[0.06] text-xs font-bold text-[#1C1C1C] hover:bg-[#F5F4F0] cursor-pointer"
                          >
                            <AltArrowLeftLinear className="w-4 h-4" />
                            Back
                          </button>
                          <h2 className="text-base font-extrabold text-[#1C1C1C]">ATO &amp; SA Tax</h2>
                          <div className="w-16" />
                        </div>

                        {/* Result Summary Card */}
                        <div className="bg-white rounded-[22px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-[11px] font-bold text-[#7A7772]">
                                {isNegGeared ? "Est. ATO Refund (Neg. Geared)" : "Est. Tax Set-Aside"}
                              </p>
                              <p className={`text-2xl font-mono font-extrabold ${isNegGeared ? "text-[#1F7A47]" : "text-[#1C1C1C]"}`}>
                                {isNegGeared
                                  ? `+$${estAnnualTaxImpact.toLocaleString()}/yr`
                                  : `$${estMonthlySetAside.toLocaleString()}/mo`}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-[11px] font-bold text-[#7A7772]">
                                {isNegGeared ? "Net Rental Loss" : "Annual Est. Tax"}
                              </p>
                              <p className="text-sm font-mono font-bold text-[#1C1C1C]">
                                {isNegGeared
                                  ? `-$${Math.abs(netTaxable).toLocaleString()}`
                                  : `$${estAnnualTaxImpact.toLocaleString()}/yr`}
                              </p>
                            </div>
                          </div>

                          <div className="pt-2.5 border-t border-[#F0EDE6] grid grid-cols-3 gap-2">
                            <div>
                              <p className="text-[10px] font-bold uppercase text-[#8A857D]">Gross Rent</p>
                              <p className="text-xs font-mono font-bold text-[#1C1C1C]">${annualGross.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold uppercase text-[#8A857D]">Deductions</p>
                              <p className="text-xs font-mono font-bold text-[#1C1C1C]">${totalDeductions.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold uppercase text-[#8A857D]">SA Land Tax</p>
                              <p className={`text-xs font-mono font-bold ${saLandTax > 0 ? "text-[#B45309]" : "text-[#1F7A47]"}`}>
                                {saLandTax > 0 ? `$${saLandTax.toLocaleString()}` : "$0"}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Tax Settings Card */}
                        <div className="bg-white rounded-[22px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#1C1C1C]">Financial Year</span>
                            <div className="flex items-center gap-1.5">
                              {(["FY2025-26", "FY2026-27"] as const).map((fy) => (
                                <button
                                  key={fy}
                                  type="button"
                                  onClick={() => setRentalFy(fy)}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                                    rentalFy === fy
                                      ? "bg-[#1C1C1C] text-white"
                                      : "bg-[#F4F3EE] text-[#6E6A63]"
                                  }`}
                                >
                                  {fy}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#1C1C1C]">Tax Bracket (+2% Medicare)</span>
                            <div className="flex items-center gap-1.5">
                              {[0.3, 0.37, 0.45].map((rate) => (
                                <button
                                  key={rate}
                                  type="button"
                                  onClick={() => setRentalTaxRate(rate)}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                                    rentalTaxRate === rate
                                      ? "bg-[#1C1C1C] text-white"
                                      : "bg-[#F4F3EE] text-[#6E6A63]"
                                  }`}
                                >
                                  {Math.round(rate * 100)}%
                                </button>
                              ))}
                            </div>
                          </div>

                          <p className="text-[11px] text-[#7A7772]">
                            Residential rent in Australia is GST-free (input-taxed).
                          </p>
                        </div>

                        {/* Deductions & RevenueSA Land Tax Card */}
                        <div className="bg-white rounded-[22px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 space-y-3">
                          <p className="text-xs font-extrabold text-[#1C1C1C]">
                            Deductions &amp; RevenueSA Land Tax
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <label className="block">
                              <span className="text-[10px] font-bold uppercase text-[#8A857D]">Loan Interest / yr</span>
                              <input
                                type="number"
                                value={rentalLoanInterest}
                                onChange={(e) => setRentalLoanInterest(e.target.value)}
                                className="mt-1 w-full rounded-xl bg-[#F7F6F2] px-3 py-2 text-xs font-mono font-bold text-[#1C1C1C] outline-none"
                              />
                            </label>
                            <label className="block">
                              <span className="text-[10px] font-bold uppercase text-[#8A857D]">Depreciation / yr</span>
                              <input
                                type="number"
                                value={rentalDepreciation}
                                onChange={(e) => setRentalDepreciation(e.target.value)}
                                className="mt-1 w-full rounded-xl bg-[#F7F6F2] px-3 py-2 text-xs font-mono font-bold text-[#1C1C1C] outline-none"
                              />
                            </label>
                            <label className="block">
                              <span className="text-[10px] font-bold uppercase text-[#8A857D]">SA Site Value</span>
                              <input
                                type="number"
                                value={rentalSiteValueSa}
                                onChange={(e) => setRentalSiteValueSa(e.target.value)}
                                className="mt-1 w-full rounded-xl bg-[#F7F6F2] px-3 py-2 text-xs font-mono font-bold text-[#1C1C1C] outline-none"
                              />
                            </label>
                          </div>
                          <p className="text-[11px] text-[#7A7772]">
                            RevenueSA Land Tax applies above $787,000 combined SA site value (general ownership).
                          </p>
                        </div>

                        {/* Per-Property Breakdown */}
                        <div className="bg-white rounded-[22px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 space-y-2.5">
                          <p className="text-xs font-extrabold text-[#1C1C1C]">
                            Properties Included ({propRows.length})
                          </p>
                          <div className="divide-y divide-[#F2F0EC]">
                            {propRows.map((r) => (
                              <div key={r.addr} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#1C1C1C] truncate">{r.addr}</p>
                                  <p className="text-[11px] text-[#7A7772] truncate">{r.tenant}</p>
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="text-xs font-mono font-bold text-[#1C1C1C]">
                                    ${r.gross.toLocaleString()}/yr
                                  </p>
                                  <p className={`text-[10px] font-mono ${r.pNet >= 0 ? "text-[#1F7A47]" : "text-[#B45309]"}`}>
                                    Net {r.pNet < 0 ? "-" : ""}${Math.abs(r.pNet).toLocaleString()}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Export Declaration Actions */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={exportAtoPdf}
                            className="w-full py-3 rounded-full bg-[#1C1C1C] text-white text-xs font-bold cursor-pointer hover:bg-[#333]"
                          >
                            Export Tax Declaration PDF
                          </button>
                          <button
                            type="button"
                            onClick={downloadAtoCsv}
                            className="w-full py-3 rounded-full bg-white border border-black/[0.08] text-[#1C1C1C] text-xs font-bold cursor-pointer hover:bg-[#F5F4F0]"
                          >
                            {csvCopied ? "ATO CSV Downloaded!" : "Download ATO Item 21 CSV"}
                          </button>
                        </div>
                      </div>
                    );
                  }

                  // 3. TENANTS HUB VIEW (PA 1: 4 SUB-TABS — LEASES · REPAIRS · FINANCE · USERS)
                  const repairs = data?.rentalRepairs || [];
                  const expenses = data?.rentalExpenses || [];
                  const rentalUsers = data?.rentalUsers || [];
                  const openRepairsCount = repairs.filter((r) => r.status !== "done").length;
                  const monthlyRentIn = Math.round((weeklyEquivalent * 52) / 12);
                  const totalExpensesAud = expenses.reduce((sum, e) => sum + (e.amountAud || 0), 0);
                  const netCashflowAud = monthlyRentIn - totalExpensesAud;

                  return (
                    <div className="space-y-4">
                      {/* PA 1: 4 Clean Sub-Tabs Inside Rentals (Leases · Tenants · Repairs · Finance) */}
                      <div className="grid grid-cols-4 gap-1 p-1 rounded-full bg-white border border-black/[0.04] shadow-[0_2px_10px_rgba(28,26,23,0.03)]">
                        {(
                          [
                            { id: "leases", label: "Leases", badge: 0 },
                            { id: "users", label: "Tenants", badge: 0 },
                            { id: "repairs", label: "Repairs", badge: openRepairsCount },
                            { id: "finance", label: "Finance", badge: 0 },
                          ] as const
                        ).map((st) => {
                          const active = rentalSubTab === st.id;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => setRentalSubTab(st.id)}
                              className={`min-h-[36px] rounded-full text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                                active
                                  ? "bg-[#1C1C1C] text-white shadow-xs"
                                  : "text-[#6E6A63] hover:text-[#1C1C1C]"
                              }`}
                            >
                              <span>{st.label}</span>
                              {st.badge > 0 && (
                                <span
                                  className={`px-1.5 py-0.5 rounded-full text-[9px] font-mono leading-none ${
                                    active ? "bg-white/20 text-white" : "bg-[#E54D3E] text-white"
                                  }`}
                                >
                                  {st.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {rentalSubTab === "leases" && (
                        <>
                      {/* 3 Equal-Height KPI Boxes */}
                      <div className="flex items-stretch gap-2.5">
                        <div className="shrink-0 min-w-[84px] rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5 flex flex-col justify-between">
                          <p className="text-[10px] font-bold uppercase text-[#8A857D] whitespace-nowrap">
                            Tenants
                          </p>
                          <p className="text-xl font-extrabold text-[#232220] mt-0.5 whitespace-nowrap">
                            {projects.length}
                          </p>
                          <p className="text-[10px] text-[#8A857D] mt-0.5 whitespace-nowrap">
                            Active leases
                          </p>
                        </div>
                        <div className="flex-1 min-w-0 rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5 flex flex-col justify-between">
                          <p className="text-[10px] font-bold uppercase text-[#8A857D] whitespace-nowrap">
                            Weekly Rent
                          </p>
                          <p className="text-xl font-extrabold text-[#232220] mt-0.5 whitespace-nowrap">
                            ${weeklyEquivalent.toLocaleString()}
                          </p>
                          <p className="text-[10px] text-[#8A857D] mt-0.5 whitespace-nowrap">
                            AUD / week
                          </p>
                        </div>
                        <div className="shrink-0 min-w-[92px] rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5 flex flex-col justify-between">
                          <p className="text-[10px] font-bold uppercase text-[#8A857D] whitespace-nowrap">
                            Overdue
                          </p>
                          <p
                            className={`text-xl font-extrabold mt-0.5 whitespace-nowrap ${
                              overdueCount > 0 ? "text-[#D93D2E]" : "text-[#1F7A47]"
                            }`}
                          >
                            {overdueCount}
                          </p>
                          <p className="text-[10px] text-[#8A857D] mt-0.5 whitespace-nowrap">
                            {overdueCount > 0 ? "Needs check" : "All on time"}
                          </p>
                        </div>
                      </div>

                      {/* Filter Pills */}
                      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                        {(
                          [
                            { id: "all", label: "All" },
                            { id: "paid", label: "Paid" },
                            { id: "due_soon", label: "Due Soon" },
                            { id: "overdue", label: "Overdue" },
                          ] as const
                        ).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setProjectFilter(f.id)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                              projectFilter === f.id
                                ? "bg-[#232220] text-white"
                                : "bg-white text-[#6E6A63] hover:bg-[#FAF9F6]"
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      {/* Minimalist Tenant Cards */}
                      {filteredTenants.length === 0 ? (
                        <div className="bg-white rounded-[24px] border border-white p-10 text-center space-y-1.5">
                          <p className="text-sm font-extrabold text-[#232220]">No tenants here</p>
                          <p className="text-xs text-[#8A857D]">Tap + below to add a tenant.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {filteredTenants.map((p) => {
                            const rb = getRentBadge(p.rentStatus);
                            return (
                              <div
                                key={p.id}
                                onClick={() => setOpenProjectId(p.id)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") setOpenProjectId(p.id);
                                }}
                                className="bg-white rounded-[22px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 space-y-3 cursor-pointer hover:shadow-[0_6px_20px_rgba(28,26,23,0.06)] transition-shadow"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <h3 className="text-sm sm:text-[15px] font-bold text-[#1C1C1C] leading-snug truncate">
                                      {p.clientName}
                                    </h3>
                                    <p className="text-xs font-medium text-[#7A7772] truncate mt-0.5">
                                      {p.venue || p.name}
                                    </p>
                                  </div>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${rb.cls}`}
                                  >
                                    {rb.label}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F2F0EC]">
                                  <span className="text-sm font-mono font-extrabold text-[#1C1C1C]">
                                    ${(p.rentAmountAud || 0).toLocaleString()}
                                    <span className="text-xs font-semibold text-[#7A7772]">
                                      /{p.rentPeriod || "wk"}
                                    </span>
                                  </span>
                                  <span className="text-xs font-mono text-[#6E6A63]">
                                    Due {p.nextDueDate || "—"}
                                  </span>
                                </div>

                                {p.rentStatus === "overdue" && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const firstName = p.clientName.split(" ")[0] || p.clientName;
                                      const amt = p.rentAmountAud || 0;
                                      const msg = `Hi ${firstName}, quick reminder that rent of $${amt} for ${p.venue || p.name} was due on ${p.nextDueDate || "this week"}. Please send via PayID when you can. Thanks! — Trent`;
                                      const phoneClean = (p.contactName || "").replace(/\s+/g, "");
                                      const sms = workspaceTenantSms.find(
                                        (s) =>
                                          s.tenantName.toLowerCase() === p.clientName.toLowerCase() ||
                                          s.phone.replace(/\s+/g, "") === phoneClean
                                      );
                                      setDraftReply(msg);
                                      if (sms) openInboxThread("sms", sms.id);
                                      else {
                                        setActiveTab("inbox");
                                        setInboxChannel("sms");
                                      }
                                    }}
                                    className="w-full min-h-[34px] rounded-full bg-[#D93D2E]/[0.09] hover:bg-[#D93D2E]/[0.15] text-[#D93D2E] text-xs font-bold cursor-pointer transition-colors"
                                  >
                                    Send Rent Reminder
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                        </>
                      )}

                      {/* SUB-TAB 2: REPAIRS (MAINTENANCE TICKETS) */}
                      {rentalSubTab === "repairs" && (
                        <div className="space-y-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-[#7A7772]">
                              {openRepairsCount} open · {repairs.length} total
                            </p>
                            <button
                              type="button"
                              onClick={() => setShowAddRepair((v) => !v)}
                              className="px-3.5 py-1.5 rounded-full bg-[#1C1C1C] text-white text-xs font-bold cursor-pointer"
                            >
                              {showAddRepair ? "Close" : "+ Add Repair"}
                            </button>
                          </div>

                          {showAddRepair && (
                            <div className="bg-white rounded-[22px] border border-black/[0.04] p-4 space-y-2.5">
                              <input
                                type="text"
                                value={repairForm.title}
                                onChange={(e) => setRepairForm({ ...repairForm, title: e.target.value })}
                                placeholder="Issue (e.g. Leaking kitchen tap) *"
                                className="w-full min-h-[42px] bg-[#F7F6F2] rounded-2xl px-3.5 text-sm outline-none"
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={repairForm.property}
                                  onChange={(e) => setRepairForm({ ...repairForm, property: e.target.value })}
                                  placeholder="Property address"
                                  className="min-h-[42px] bg-[#F7F6F2] rounded-2xl px-3.5 text-xs outline-none"
                                />
                                <input
                                  type="text"
                                  value={repairForm.tradie}
                                  onChange={(e) => setRepairForm({ ...repairForm, tradie: e.target.value })}
                                  placeholder="Tradie (optional)"
                                  className="min-h-[42px] bg-[#F7F6F2] rounded-2xl px-3.5 text-xs outline-none"
                                />
                              </div>
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  inputMode="numeric"
                                  value={repairForm.costAud}
                                  onChange={(e) => setRepairForm({ ...repairForm, costAud: e.target.value })}
                                  placeholder="Est. Cost ($ AUD)"
                                  className="flex-1 min-h-[42px] bg-[#F7F6F2] rounded-2xl px-3.5 text-xs font-mono outline-none"
                                />
                                <LoadingButton
                                  onClick={async () => {
                                    if (!repairForm.title.trim()) return;
                                    await fetch("/api/admin/actions", {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({
                                        action: "create_rental_repair",
                                        property: repairForm.property || projects[0]?.name || "All Properties",
                                        title: repairForm.title.trim(),
                                        tradie: repairForm.tradie.trim() || "Unassigned",
                                        costAud: Number(repairForm.costAud) || 0,
                                      }),
                                    });
                                    setRepairForm({ property: "", title: "", tradie: "", costAud: "" });
                                    setShowAddRepair(false);
                                    await fetchOverview(true);
                                  }}
                                  idleLabel="Save"
                                  successLabel="Added"
                                  variant="primary"
                                  disabled={!repairForm.title.trim()}
                                  className="!rounded-full !min-h-[42px] !px-5"
                                />
                              </div>
                            </div>
                          )}

                          <div className="space-y-2.5">
                            {repairs.map((rep) => {
                              const nextSt = rep.status === "open" ? "booked" : rep.status === "booked" ? "done" : "open";
                              const badgeCls =
                                rep.status === "done"
                                  ? "bg-[#1F7A47]/[0.11] text-[#1F7A47] border border-[#1F7A47]/25"
                                  : rep.status === "booked"
                                  ? "bg-[#E59F1A]/[0.14] text-[#A36A00] border border-[#E59F1A]/30"
                                  : "bg-[#D93D2E]/[0.11] text-[#D93D2E] border border-[#D93D2E]/25";
                              return (
                                <div
                                  key={rep.id}
                                  className="bg-white rounded-[22px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 space-y-2.5"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <h3 className="text-sm font-bold text-[#1C1C1C] truncate">{rep.title}</h3>
                                      <p className="text-xs text-[#7A7772] truncate">{rep.property}</p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        await fetch("/api/admin/actions", {
                                          method: "POST",
                                          headers: { "Content-Type": "application/json" },
                                          body: JSON.stringify({
                                            action: "update_rental_repair_status",
                                            repairId: rep.id,
                                            status: nextSt,
                                          }),
                                        });
                                        await fetchOverview(true);
                                      }}
                                      title="Tap to advance status"
                                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 cursor-pointer ${badgeCls}`}
                                    >
                                      {rep.status}
                                    </button>
                                  </div>
                                  <div className="pt-2 border-t border-[#F2F0EC] flex items-center justify-between text-xs">
                                    <span className="text-[#6E6A63] truncate">{rep.tradie}</span>
                                    <span className="font-mono font-bold text-[#1C1C1C]">
                                      {rep.costAud > 0 ? `$${rep.costAud.toLocaleString()}` : "Quote TBD"}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* SUB-TAB 3: FINANCE & ATO TAX SUMMARY */}
                      {rentalSubTab === "finance" && (
                        <div className="space-y-3.5">
                          <div className="flex items-stretch gap-2.5">
                            <div className="flex-1 min-w-0 rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5 flex flex-col justify-between">
                              <p className="text-[10px] font-bold uppercase text-[#8A857D]">Rent / Mo</p>
                              <p className="text-lg font-extrabold text-[#1F7A47] font-mono">
                                ${monthlyRentIn.toLocaleString()}
                              </p>
                            </div>
                            <div className="flex-1 min-w-0 rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5 flex flex-col justify-between">
                              <p className="text-[10px] font-bold uppercase text-[#8A857D]">Expenses</p>
                              <p className="text-lg font-extrabold text-[#1C1C1C] font-mono">
                                ${totalExpensesAud.toLocaleString()}
                              </p>
                            </div>
                            <div className="flex-1 min-w-0 rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5 flex flex-col justify-between">
                              <p className="text-[10px] font-bold uppercase text-[#8A857D]">Net</p>
                              <p className="text-lg font-extrabold text-[#1C1C1C] font-mono">
                                ${netCashflowAud.toLocaleString()}
                              </p>
                            </div>
                          </div>

                          {/* SA & ATO Item 21 Tax Calculator + Declaration File Export (CSV & PDF) */}
                          {(() => {
                            const annualGross = weeklyEquivalent * 52;
                            const loanInt = Math.max(0, Number(rentalLoanInterest) || 0);
                            const dep = Math.max(0, Number(rentalDepreciation) || 0);
                            const siteVal = Math.max(0, Number(rentalSiteValueSa) || 0);

                            // RevenueSA Land Tax (FY 2025-26/26-27 General Ownership Threshold $787,000)
                            const saLandTax =
                              siteVal <= 787000
                                ? 0
                                : siteVal <= 1198000
                                ? Math.round((siteVal - 787000) * 0.005)
                                : siteVal <= 1550000
                                ? Math.round(2055 + (siteVal - 1198000) * 0.0165)
                                : Math.round(7863 + (siteVal - 1550000) * 0.024);

                            const totalDeductions = totalExpensesAud + loanInt + dep + saLandTax;
                            const netTaxable = annualGross - totalDeductions;
                            const isNegGeared = netTaxable < 0;
                            const effRate = rentalTaxRate + 0.02;
                            const estAnnualTaxImpact = Math.round(Math.abs(netTaxable) * effRate);
                            const estMonthlySetAside = Math.round(estAnnualTaxImpact / 12);

                            return (
                              <button
                                type="button"
                                onClick={() => setTaxSubPageOpen(true)}
                                className="w-full bg-white hover:bg-[#FAF9F6] rounded-[20px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
                              >
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-[#1C1C1C]">ATO &amp; SA Tax</p>
                                  <p className="text-[11px] text-[#7A7772] truncate">
                                    {rentalFy} · Calculator &amp; export
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <div className="text-right">
                                    <p className={`text-sm font-mono font-extrabold ${isNegGeared ? "text-[#1F7A47]" : "text-[#1C1C1C]"}`}>
                                      {isNegGeared ? `+$${estAnnualTaxImpact.toLocaleString()}` : `$${estMonthlySetAside.toLocaleString()}/mo`}
                                    </p>
                                    <p className="text-[10px] text-[#7A7772]">
                                      {isNegGeared ? "Est. refund" : "Est. tax"}
                                    </p>
                                  </div>
                                  <AltArrowRightLinear size={16} className="text-[#9A9792]" />
                                </div>
                              </button>
                            );
                          })()}

                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-[#7A7772]">
                              Deductions ({expenses.length})
                            </p>
                            <button
                              type="button"
                              onClick={() => setShowAddExpense((v) => !v)}
                              className="px-3.5 py-1.5 rounded-full bg-[#1C1C1C] text-white text-xs font-bold cursor-pointer"
                            >
                              {showAddExpense ? "Close" : "+ Add Expense"}
                            </button>
                          </div>

                          {showAddExpense && (
                            <div className="bg-white rounded-[22px] border border-black/[0.04] p-4 space-y-2.5">
                              <input
                                type="text"
                                value={expenseForm.title}
                                onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
                                placeholder="Expense (e.g. SA Water Q1 bill) *"
                                className="w-full min-h-[42px] bg-[#F7F6F2] rounded-2xl px-3.5 text-sm outline-none"
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <select
                                  value={expenseForm.category}
                                  onChange={(e) =>
                                    setExpenseForm({
                                      ...expenseForm,
                                      category: e.target.value as typeof expenseForm.category,
                                    })
                                  }
                                  className="min-h-[42px] bg-[#F7F6F2] rounded-2xl px-3 text-xs font-semibold outline-none"
                                >
                                  {(["SA Water", "Council Rates", "Insurance", "Repairs", "Strata / ESL", "Other"] as const).map(
                                    (cat) => (
                                      <option key={cat} value={cat}>{cat}</option>
                                    )
                                  )}
                                </select>
                                <input
                                  type="number"
                                  inputMode="numeric"
                                  value={expenseForm.amountAud}
                                  onChange={(e) => setExpenseForm({ ...expenseForm, amountAud: e.target.value })}
                                  placeholder="Amount ($ AUD) *"
                                  className="min-h-[42px] bg-[#F7F6F2] rounded-2xl px-3.5 text-xs font-mono outline-none"
                                />
                              </div>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={expenseForm.property}
                                  onChange={(e) => setExpenseForm({ ...expenseForm, property: e.target.value })}
                                  placeholder="Property"
                                  className="flex-1 min-h-[42px] bg-[#F7F6F2] rounded-2xl px-3.5 text-xs outline-none"
                                />
                                <LoadingButton
                                  onClick={async () => {
                                    if (!expenseForm.title.trim() || !expenseForm.amountAud) return;
                                    await fetch("/api/admin/actions", {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({
                                        action: "create_rental_expense",
                                        property: expenseForm.property || "All Properties",
                                        category: expenseForm.category,
                                        title: expenseForm.title.trim(),
                                        amountAud: Number(expenseForm.amountAud) || 0,
                                      }),
                                    });
                                    setExpenseForm({ property: "All Properties", category: "SA Water", title: "", amountAud: "" });
                                    setShowAddExpense(false);
                                    await fetchOverview(true);
                                  }}
                                  idleLabel="Save"
                                  successLabel="Added"
                                  variant="primary"
                                  disabled={!expenseForm.title.trim() || !expenseForm.amountAud}
                                  className="!rounded-full !min-h-[42px] !px-5"
                                />
                              </div>
                            </div>
                          )}

                          <div className="bg-white rounded-[22px] border border-black/[0.04] divide-y divide-[#F2F0EC] overflow-hidden">
                            {expenses.map((exp) => (
                              <div key={exp.id} className="px-4 py-3 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-xs sm:text-sm font-bold text-[#1C1C1C] truncate">{exp.title}</p>
                                  <p className="text-[11px] text-[#7A7772] truncate">
                                    {exp.category} · {exp.property} · {exp.date}
                                  </p>
                                </div>
                                <span className="font-mono text-sm font-bold text-[#1C1C1C] shrink-0">
                                  -${exp.amountAud.toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* SUB-TAB 2: TENANTS DIRECTORY (INFO · STATUS · 1-TAP CALL & MESSAGE) */}
                      {rentalSubTab === "users" && (
                        <div className="space-y-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-[#7A7772]">
                              {projects.length} active {projects.length === 1 ? "tenant" : "tenants"}
                            </p>
                            <button
                              type="button"
                              onClick={handleOpenQuickNewProject}
                              className="px-3.5 py-1.5 rounded-full bg-[#1C1C1C] text-white text-xs font-bold cursor-pointer"
                            >
                              + New Tenant
                            </button>
                          </div>

                          <div className="space-y-3">
                            {projects.map((p) => {
                              const rb = getRentBadge(p.rentStatus);
                              const phoneClean = (p.contactName || "").replace(/\s+/g, "");
                              const matchedSms = workspaceTenantSms.find(
                                (s) =>
                                  s.tenantName.toLowerCase() === p.clientName.toLowerCase() ||
                                  s.phone.replace(/\s+/g, "") === phoneClean
                              );
                              const initial = p.clientName.trim().charAt(0).toUpperCase() || "T";
                              return (
                                <div
                                  key={`dir_${p.id}`}
                                  onClick={() => setOpenProjectId(p.id)}
                                  role="button"
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") setOpenProjectId(p.id);
                                  }}
                                  className="bg-white rounded-[22px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 space-y-3 cursor-pointer hover:shadow-[0_6px_20px_rgba(28,26,23,0.06)] transition-shadow"
                                >
                                  <div className="flex items-start justify-between gap-2.5">
                                    <div className="flex items-center gap-3 min-w-0">
                                      <div className="size-10 rounded-full bg-[#F4F3F0] text-[#1C1C1C] font-extrabold text-sm flex items-center justify-center shrink-0">
                                        {initial}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-sm font-bold text-[#1C1C1C] truncate">
                                          {p.clientName}
                                        </p>
                                        <p className="text-xs text-[#7A7772] truncate">
                                          {p.venue || p.name}
                                        </p>
                                      </div>
                                    </div>
                                    <span
                                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${rb.cls}`}
                                    >
                                      {rb.label}
                                    </span>
                                  </div>

                                  <div className="flex items-center justify-between text-[11px] text-[#7A7772] font-mono">
                                    <span>{p.contactName || "No phone"}</span>
                                    <span>
                                      Lease ends {p.targetEndDate || "Periodic"}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F2F0EC]">
                                    <a
                                      href={phoneClean ? `tel:${phoneClean}` : undefined}
                                      onClick={(e) => e.stopPropagation()}
                                      className="min-h-[36px] rounded-full bg-[#F4F3F0] hover:bg-[#EAE7E1] text-[#1C1C1C] text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors"
                                    >
                                      <span>Call</span>
                                    </a>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setInvoiceKind("rent");
                                        setInvoiceAmount(String(p.rentAmountAud || 580));
                                        setInvoiceTenant(p);
                                      }}
                                      className="min-h-[36px] rounded-full bg-[#F4F3F0] hover:bg-[#EAE7E1] text-[#1C1C1C] text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                                    >
                                      <span>Invoice</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (matchedSms) {
                                          openInboxThread("sms", matchedSms.id);
                                        } else {
                                          setActiveTab("inbox");
                                          setInboxChannel("sms");
                                        }
                                      }}
                                      className="min-h-[36px] rounded-full bg-[#1C1C1C] hover:bg-black text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                                    >
                                      <span>Message</span>
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                const filteredProjects = projects.filter((p) =>
                  projectFilter === "all" ||
                  projectFilter === "paid" ||
                  projectFilter === "due_soon" ||
                  projectFilter === "overdue"
                    ? true
                    : p.status === projectFilter
                );
                const activeCount = projects.filter((p) => p.status === "active").length;
                const totalContractAud = projects
                  .filter((p) => p.status !== "proposal")
                  .reduce((sum, p) => sum + (p.contractValueAud || 0), 0);
                const totalInvoicedAud = projects.reduce((sum, p) => sum + (p.invoicedAud || 0), 0);
                const formatAud = (val: number) =>
                  val >= 1000
                    ? `$${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`
                    : `$${val.toLocaleString()}`;
                const getProgressPct = (p: ProjectRecord) => {
                  if (!p.milestones || p.milestones.length === 0) {
                    return p.status === "completed" ? 100 : 0;
                  }
                  const doneCount = p.milestones.filter((m) => m.done).length;
                  return Math.round((doneCount / p.milestones.length) * 100);
                };
                const getStatusStyle = (status: ProjectRecord["status"]) => {
                  if (status === "active") {
                    return {
                      label: "Active",
                      bar: "bg-[#1C1C1C]",
                      pill: "bg-[#1C1C1C] text-white",
                    };
                  }
                  if (status === "proposal") {
                    return {
                      label: "Proposal",
                      bar: "bg-[#8E8B86]",
                      pill: "bg-[#F3F2EF] text-[#1C1C1C]",
                    };
                  }
                  return {
                    label: "Completed",
                    bar: "bg-[#C8C5BF]",
                    pill: "bg-[#F3F2EF] text-[#7A7772]",
                  };
                };

                if (activeProject && !projectModalOpen) {
                  const st = getStatusStyle(activeProject.status);
                  const pct = getProgressPct(activeProject);
                  const invoicePct =
                    activeProject.contractValueAud > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (activeProject.invoicedAud / activeProject.contractValueAud) * 100
                          )
                        )
                      : 0;

                  return (
                    <div className="space-y-4 pb-24">
                      {/* Sub-page Top Bar: Back (Left) + AI Avatar & "..." Dropdown (Right) */}
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            cancelProjectVoicePopup();
                            setProjectDetailMenuOpen(false);
                            setProjectAiChatOpen(false);
                            setOpenProjectId(null);
                            setProjectNoteInput("");
                          }}
                          className="min-h-[40px] pl-3 pr-4 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_4px_14px_rgba(32,29,24,0.04)] inline-flex items-center gap-1.5 text-xs font-extrabold text-[#232220] cursor-pointer transition-colors"
                        >
                          <AltArrowLeftLinear size={17} />
                          <span>Back</span>
                        </button>

                        <div className="relative flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setProjectDetailMenuOpen(false);
                              setProjectAiChatOpen(true);
                            }}
                            aria-label="Chat with AI about this project"
                            className="size-10 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_6px_18px_rgba(32,29,24,0.08)] flex items-center justify-center overflow-hidden shrink-0 cursor-pointer active:scale-95 transition-transform"
                          >
                            <img
                              src={imgAiAvatar}
                              alt="Chat with Trent AI"
                              className="size-7 object-contain"
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => setProjectDetailMenuOpen((v) => !v)}
                            aria-label="Project options"
                            className="size-10 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_4px_14px_rgba(32,29,24,0.05)] flex items-center justify-center text-[#232220] cursor-pointer transition-colors"
                          >
                            <MenuDotsBold size={18} />
                          </button>

                          <AnimatePresence>
                            {projectDetailMenuOpen && (
                              <motion.div
                                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                                transition={{ duration: 0.14 }}
                                className="absolute right-0 top-full mt-2 w-44 bg-white rounded-2xl shadow-[0_14px_36px_rgba(32,29,24,0.14)] border border-white p-1.5 z-50 space-y-0.5"
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setProjectDetailMenuOpen(false);
                                    openEditProjectModal(activeProject);
                                  }}
                                  className="w-full px-3 py-2.5 rounded-xl hover:bg-[#F4F3EF] text-left text-xs font-bold text-[#232220] flex items-center gap-2 cursor-pointer"
                                >
                                  <Pen2Linear size={15} />
                                  <span>Edit Project</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setProjectDetailMenuOpen(false);
                                    setConfirmDialog({
                                      title: "Delete Project?",
                                      message: `Remove "${activeProject.name}" (${activeProject.clientName}) from your projects?`,
                                      confirmLabel: "Delete",
                                      onConfirm: async () => {
                                        await fetch("/api/admin/actions", {
                                          method: "POST",
                                          headers: { "Content-Type": "application/json" },
                                          body: JSON.stringify({
                                            action: "delete_project",
                                            projectId: activeProject.id,
                                          }),
                                        });
                                        setOpenProjectId(null);
                                        await fetchOverview(true);
                                      },
                                    });
                                  }}
                                  className="w-full px-3 py-2.5 rounded-xl hover:bg-[#FFF1EE] text-left text-xs font-bold text-[#D93D2E] flex items-center gap-2 cursor-pointer"
                                >
                                  <TrashBinMinimalisticBold size={15} />
                                  <span>Delete Project</span>
                                </button>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* AI Update Confirmation Banner */}
                      <AnimatePresence>
                        {projectFillBanner && (
                          <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className="rounded-2xl px-4 py-2.5 text-xs font-bold bg-[#ECF8F0] border border-[#D4ECDC] text-[#22804A]"
                          >
                            {projectFillBanner}
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Project Overview & Contract Card (Status edited inside Edit Project) */}
                      <div className="bg-white rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-4 sm:p-5 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-mono font-bold text-[#8A857D]">
                                {activeProject.code}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${st.pill}`}
                              >
                                {st.label}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-[#F4F3EF] text-[#5A564F] text-[10px] font-bold">
                                {activeProject.contractType}
                              </span>
                            </div>
                            <h2 className="text-lg sm:text-xl font-extrabold text-[#232220] leading-snug">
                              {activeProject.name}
                            </h2>
                            <p className="text-xs sm:text-sm font-semibold text-[#5A564F]">
                              {activeProject.clientName}
                              {activeProject.contactName ? ` · ${activeProject.contactName}` : ""}
                            </p>
                            {activeProject.venue && (
                              <p className="text-xs text-[#8A857D]">{activeProject.venue}</p>
                            )}
                          </div>
                        </div>

                        {/* Dates & Contract Billing Summary */}
                        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#F2F0EC]">
                          <div className="rounded-2xl bg-[#F4F3F0] p-3 space-y-0.5">
                            <p className="text-[10px] font-bold uppercase text-[#7A7772]">
                              Start Date
                            </p>
                            <p className="text-xs sm:text-sm font-mono font-bold text-[#1C1C1C]">
                              {activeProject.startDate || "TBD"}
                            </p>
                            {activeProject.targetEndDate && (
                              <p className="text-[10px] font-mono text-[#7A7772]">
                                End: {activeProject.targetEndDate}
                              </p>
                            )}
                          </div>
                          <div className="rounded-2xl bg-[#F4F3F0] p-3 space-y-0.5">
                            <p className="text-[10px] font-bold uppercase text-[#7A7772]">
                              Contract Value
                            </p>
                            <p className="text-xs sm:text-sm font-mono font-bold text-[#1C1C1C]">
                              ${activeProject.contractValueAud.toLocaleString()} AUD
                            </p>
                            <p className="text-[10px] font-semibold text-[#15803D]">
                              Invoiced: ${activeProject.invoicedAud.toLocaleString()} ({invoicePct}%)
                            </p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-semibold">
                            <span className="text-[#7A7772]">Project Completion</span>
                            <span className="font-mono font-bold text-[#1C1C1C]">{pct}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#EFECE8] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#1C1C1C] transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Business-Specific Cricket Turf & Field Metrics */}
                      <div className="bg-white rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-[#1C1C1C]">
                            Turf &amp; Operations Metrics
                          </h3>
                          <span className="text-[11px] font-semibold text-[#7A7772]">
                            {activeProject.wicketsCount} Wickets
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          <div className="rounded-2xl bg-[#F4F3F0] p-3 text-center">
                            <p className="text-[10px] font-bold uppercase text-[#7A7772]">
                              Clegg Impact
                            </p>
                            <p className="text-base font-mono font-bold text-[#1C1C1C] mt-0.5">
                              {activeProject.cleggCiv} GM
                            </p>
                          </div>
                          <div className="rounded-2xl bg-[#F4F3F0] p-3 text-center">
                            <p className="text-[10px] font-bold uppercase text-[#7A7772]">
                              Moisture
                            </p>
                            <p className="text-base font-mono font-bold text-[#1C1C1C] mt-0.5">
                              {activeProject.moisturePct}%
                            </p>
                          </div>
                          <div className="rounded-2xl bg-[#F4F3F0] p-3 text-center">
                            <p className="text-[10px] font-bold uppercase text-[#7A7772]">
                              Cut Height
                            </p>
                            <p className="text-base font-mono font-bold text-[#1C1C1C] mt-0.5">
                              {activeProject.cutHeightMm} mm
                            </p>
                          </div>
                          <div className="rounded-2xl bg-[#F4F3F0] p-3 text-center">
                            <p className="text-[10px] font-bold uppercase text-[#7A7772]">
                              Site Visits
                            </p>
                            <p className="text-base font-mono font-bold text-[#1C1C1C] mt-0.5">
                              {activeProject.visitsCompleted}/{activeProject.visitsPlanned}
                            </p>
                          </div>
                        </div>
                        <div className="rounded-2xl bg-[#F4F3F0] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#7A7772]">Equipment</span>
                          <span className="font-semibold text-[#1C1C1C] text-right">
                            {activeProject.equipmentAssigned || "None assigned"}
                          </span>
                        </div>
                      </div>

                      {/* Deliverables / Milestones Checklist */}
                      <div className="bg-white rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-4 sm:p-5 space-y-3">
                        <h3 className="text-sm font-extrabold text-[#232220]">
                          Contract Milestones
                        </h3>
                        <div className="space-y-2">
                          {activeProject.milestones.map((ms) => (
                            <button
                              key={ms.id}
                              type="button"
                              onClick={async () => {
                                await fetch("/api/admin/actions", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    action: "toggle_project_milestone",
                                    projectId: activeProject.id,
                                    milestoneId: ms.id,
                                    done: !ms.done,
                                  }),
                                });
                                await fetchOverview(true);
                              }}
                              className="w-full p-3 rounded-2xl bg-[#F8F7F4] hover:bg-[#F2F0EC] flex items-center gap-3 text-left cursor-pointer transition-colors"
                            >
                              <span
                                className={`size-5 rounded-full flex items-center justify-center shrink-0 ${
                                  ms.done
                                    ? "bg-[#1C1C1C] text-white"
                                    : "border-2 border-[#CBC8C2] bg-white"
                                }`}
                              >
                                {ms.done && <CheckCircleBold size={13} />}
                              </span>
                              <span
                                className={`text-xs sm:text-sm font-semibold ${
                                  ms.done ? "line-through text-[#9A958C]" : "text-[#232220]"
                                }`}
                              >
                                {ms.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Project Photos Gallery (when attached) */}
                      {activeProject.photos && activeProject.photos.length > 0 && (
                        <div className="bg-white rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-4 sm:p-5 space-y-3">
                          <h3 className="text-sm font-extrabold text-[#232220]">
                            Site Photos ({activeProject.photos.length})
                          </h3>
                          <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                            {activeProject.photos.map((src, idx) => (
                              <img
                                key={`${activeProject.id}_photo_${idx}`}
                                src={src}
                                alt={`Project photo ${idx + 1}`}
                                className="h-28 w-36 rounded-2xl object-cover shrink-0 bg-[#F4F3EF] border border-[#EAE7E1]"
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Project Field Notes */}
                      <div className="bg-white rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-4 sm:p-5 space-y-3">
                        <h3 className="text-sm font-extrabold text-[#232220]">
                          Field Notes &amp; Updates
                        </h3>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={projectNoteInput}
                            onChange={(e) => setProjectNoteInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && projectNoteInput.trim()) {
                                e.preventDefault();
                                void (async () => {
                                  await fetch("/api/admin/actions", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                      action: "add_project_note",
                                      projectId: activeProject.id,
                                      body: projectNoteInput.trim(),
                                    }),
                                  });
                                  setProjectNoteInput("");
                                  await fetchOverview(true);
                                })();
                              }
                            }}
                            placeholder="Log a site update, Clegg check, or client note..."
                            className="flex-1 min-w-0 min-h-[42px] bg-[#F4F3EF] focus:bg-white border border-transparent focus:border-[#232220]/30 rounded-full px-4 text-xs sm:text-sm outline-none"
                          />
                          <LoadingButton
                            onClick={async () => {
                              if (!projectNoteInput.trim()) return;
                              await fetch("/api/admin/actions", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  action: "add_project_note",
                                  projectId: activeProject.id,
                                  body: projectNoteInput.trim(),
                                }),
                              });
                              setProjectNoteInput("");
                              await fetchOverview(true);
                            }}
                            idleLabel="Log"
                            successLabel="Saved"
                            variant="primary"
                            disabled={!projectNoteInput.trim()}
                            className="!rounded-full !min-h-[42px] !px-4"
                          />
                        </div>

                        {activeProject.notes.length > 0 && (
                          <div className="space-y-2 pt-1">
                            {activeProject.notes.map((note) => (
                              <div
                                key={note.id}
                                className="rounded-2xl bg-[#F8F7F4] p-3 space-y-1"
                              >
                                <p className="text-xs sm:text-sm text-[#232220] leading-relaxed">
                                  {note.body}
                                </p>
                                <p className="text-[10px] font-mono text-[#8A857D]">
                                  {timeAgo(note.createdAt)}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Single Floating AI Avatar Button on Project Detail (Supports BOTH Type & Speak) */}
                      <div className="fixed right-4 bottom-6 z-40">
                        <button
                          type="button"
                          onClick={() => setProjectAiChatOpen(true)}
                          disabled={projectVoiceBusy || projectAiBusy}
                          aria-label="Open Project AI Assistant (Type or Speak)"
                          className="size-14 rounded-full bg-white hover:bg-[#FAF9F7] border border-black/[0.06] shadow-[0_12px_30px_rgba(28,26,23,0.18)] flex items-center justify-center cursor-pointer active:scale-95 transition-all disabled:opacity-60 overflow-hidden"
                        >
                          <img
                            src={imgAiAvatar}
                            alt="Trent AI Assistant"
                            className="size-11 object-contain select-none"
                          />
                        </button>
                      </div>
                    </div>
                  );
                }

                /* ---------- NEW / EDIT PROJECT FULL SUB-PAGE (MOBILE-FIRST + PHOTOS + UNIFIED FLOATING AI) ---------- */
                if (projectModalOpen) {
                  return (
                    <div className="space-y-4 pb-24">
                      {/* Top Bar: Back + Title */}
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              cancelProjectVoicePopup();
                              setProjectModalOpen(false);
                              setProjectAiChatOpen(false);
                            }}
                            className="min-h-[40px] pl-3 pr-4 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_4px_14px_rgba(32,29,24,0.04)] inline-flex items-center gap-1.5 text-xs font-extrabold text-[#232220] cursor-pointer transition-colors shrink-0"
                          >
                            <AltArrowLeftLinear size={17} />
                            <span>Back</span>
                          </button>
                          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#232220] truncate">
                            {editingProjectId ? "Edit Project" : "New Project"}
                          </h1>
                        </div>
                        <button
                          type="button"
                          onClick={() => setProjectAiChatOpen(true)}
                          disabled={projectVoiceBusy || projectAiBusy}
                          aria-label="Open AI Assistant to fill project (Type or Speak)"
                          className="size-10 rounded-full bg-white hover:bg-[#FAF9F7] border border-black/[0.06] shadow-[0_2px_10px_rgba(28,26,23,0.06)] flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-all disabled:opacity-60 overflow-hidden"
                        >
                          <img
                            src={imgAiAvatar}
                            alt="Trent AI Assistant"
                            className="size-8 object-contain select-none"
                          />
                        </button>
                      </div>

                      {/* AI Auto-Fill Status Banner */}
                      <AnimatePresence>
                        {(projectVoiceRecording || projectVoiceBusy || projectAiBusy || projectFillBanner) && (
                          <motion.div
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            className={`rounded-2xl px-4 py-2.5 text-xs font-bold flex items-center justify-between gap-2 ${
                              projectVoiceRecording
                                ? "bg-[#FFF1EE] border border-[#FCDAD4] text-[#D93D2E]"
                                : "bg-[#ECF8F0] border border-[#D4ECDC] text-[#22804A]"
                            }`}
                          >
                            <span className="inline-flex items-center gap-2">
                              {projectVoiceRecording && (
                                <span className="size-2 rounded-full bg-[#E54D3E] animate-pulse" />
                              )}
                              <span>
                                {projectVoiceRecording
                                  ? "Listening... speak client, price, start date & wickets — tap mic to finish"
                                  : projectVoiceBusy
                                  ? "Transcribing your voice note..."
                                  : projectAiBusy
                                  ? "AI is filling project details..."
                                  : projectFillBanner}
                              </span>
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Section 1: Client & Project */}
                      <div className="bg-white rounded-[24px] border border-white shadow-[0_4px_18px_rgba(32,29,24,0.035)] p-4 sm:p-5 space-y-3.5">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A857D]">
                          1 · Client &amp; Project
                        </p>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#232220]">Project Name *</label>
                          <input
                            type="text"
                            value={projectForm.name}
                            onChange={(e) =>
                              setProjectForm({ ...projectForm, name: e.target.value })
                            }
                            placeholder="e.g. Pre-Season Wicket Renovation"
                            className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white border border-transparent focus:border-[#232220]/30 rounded-2xl px-4 text-sm text-[#232220] outline-none transition-colors"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">Client Name *</label>
                            <input
                              type="text"
                              value={projectForm.clientName}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, clientName: e.target.value })
                              }
                              placeholder="e.g. St Peter's College"
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white border border-transparent focus:border-[#232220]/30 rounded-2xl px-4 text-sm text-[#232220] outline-none transition-colors"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">
                              Contact Person
                            </label>
                            <input
                              type="text"
                              value={projectForm.contactName}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, contactName: e.target.value })
                              }
                              placeholder="e.g. Lachlan Reid"
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white border border-transparent focus:border-[#232220]/30 rounded-2xl px-4 text-sm text-[#232220] outline-none transition-colors"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#232220]">
                            Venue / Location
                          </label>
                          <input
                            type="text"
                            value={projectForm.venue}
                            onChange={(e) =>
                              setProjectForm({ ...projectForm, venue: e.target.value })
                            }
                            placeholder="e.g. Main Oval · Adelaide SA"
                            className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white border border-transparent focus:border-[#232220]/30 rounded-2xl px-4 text-sm text-[#232220] outline-none transition-colors"
                          />
                        </div>
                      </div>

                      {/* Section 2: Contract & Schedule */}
                      <div className="bg-white rounded-[24px] border border-white shadow-[0_4px_18px_rgba(32,29,24,0.035)] p-4 sm:p-5 space-y-4">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A857D]">
                          2 · Contract &amp; Schedule
                        </p>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#232220]">Contract Type</label>
                          <div className="flex flex-wrap gap-1.5">
                            {(
                              [
                                "Season Retainer",
                                "Fixed Contract",
                                "Advisory + Supply",
                                "Tournament Prep",
                              ] as const
                            ).map((ct) => (
                              <button
                                key={ct}
                                type="button"
                                onClick={() => setProjectForm({ ...projectForm, contractType: ct })}
                                className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                                  projectForm.contractType === ct
                                    ? "bg-[#232220] text-white"
                                    : "bg-[#F4F3EF] text-[#5A564F] hover:bg-[#EAE7E1]"
                                }`}
                              >
                                {ct}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#232220]">Status</label>
                          <div className="grid grid-cols-3 gap-2">
                            {(["proposal", "active", "completed"] as const).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => setProjectForm({ ...projectForm, status: st })}
                                className={`min-h-[40px] rounded-2xl text-xs font-extrabold capitalize cursor-pointer transition-colors ${
                                  projectForm.status === st
                                    ? "bg-[#232220] text-white"
                                    : "bg-[#F4F3EF] text-[#6E6A63]"
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">Start Date</label>
                            <input
                              type="date"
                              value={projectForm.startDate}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, startDate: e.target.value })
                              }
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white border border-transparent focus:border-[#232220]/30 rounded-2xl px-3.5 text-sm outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">Target End</label>
                            <input
                              type="date"
                              value={projectForm.targetEndDate}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, targetEndDate: e.target.value })
                              }
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white border border-transparent focus:border-[#232220]/30 rounded-2xl px-3.5 text-sm outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">
                              Contract (AUD)
                            </label>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={projectForm.contractValueAud}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, contractValueAud: e.target.value })
                              }
                              placeholder="42000"
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white border border-transparent focus:border-[#232220]/30 rounded-2xl px-4 text-sm outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">
                              Invoiced (AUD)
                            </label>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={projectForm.invoicedAud}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, invoicedAud: e.target.value })
                              }
                              placeholder="0"
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white border border-transparent focus:border-[#232220]/30 rounded-2xl px-4 text-sm outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Section 3: Turf Metrics & Equipment (Spacious 2x2 Grid for Mobile) */}
                      <div className="bg-white rounded-[24px] border border-white shadow-[0_4px_18px_rgba(32,29,24,0.035)] p-4 sm:p-5 space-y-3.5">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A857D]">
                          3 · Turf Metrics &amp; Equipment
                        </p>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">Wickets</label>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={projectForm.wicketsCount}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, wicketsCount: e.target.value })
                              }
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">
                              Clegg Impact (GM)
                            </label>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={projectForm.cleggCiv}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, cleggCiv: e.target.value })
                              }
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">
                              Soil Moisture (%)
                            </label>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={projectForm.moisturePct}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, moisturePct: e.target.value })
                              }
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">
                              Cut Height (mm)
                            </label>
                            <input
                              type="number"
                              step="0.5"
                              inputMode="decimal"
                              value={projectForm.cutHeightMm}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, cutHeightMm: e.target.value })
                              }
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">Visits Done</label>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={projectForm.visitsCompleted}
                              onChange={(e) =>
                                setProjectForm({
                                  ...projectForm,
                                  visitsCompleted: e.target.value,
                                })
                              }
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm outline-none"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-[#232220]">
                              Visits Planned
                            </label>
                            <input
                              type="number"
                              inputMode="numeric"
                              value={projectForm.visitsPlanned}
                              onChange={(e) =>
                                setProjectForm({ ...projectForm, visitsPlanned: e.target.value })
                              }
                              className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#232220]">
                            Equipment Assigned
                          </label>
                          <input
                            type="text"
                            value={projectForm.equipmentAssigned}
                            onChange={(e) =>
                              setProjectForm({
                                ...projectForm,
                                equipmentAssigned: e.target.value,
                              })
                            }
                            placeholder="e.g. MC22 Pro Wicket Mower · 1.5T Roller"
                            className="w-full min-h-[46px] bg-[#F7F6F2] focus:bg-white rounded-2xl px-4 text-sm outline-none"
                          />
                        </div>
                      </div>

                      {/* Section 4: Site Photos & Attachments */}
                      <div className="bg-white rounded-[24px] border border-white shadow-[0_4px_18px_rgba(32,29,24,0.035)] p-4 sm:p-5 space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8A857D]">
                            4 · Site Photos ({projectForm.photos.length})
                          </p>
                          <button
                            type="button"
                            onClick={() => projectPhotoInputRef.current?.click()}
                            className="min-h-[36px] px-3.5 rounded-full bg-[#232220] hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <CameraAddBold size={15} />
                            <span>Add Photo</span>
                          </button>
                          <input
                            ref={projectPhotoInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={(e) => {
                              void handleProjectPhotoFiles(e.target.files);
                              e.target.value = "";
                            }}
                          />
                        </div>

                        {/* Quick Turf Sample Presets */}
                        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                          {JOB_PHOTO_PRESETS.map((preset) => (
                            <button
                              key={preset.url}
                              type="button"
                              onClick={() => {
                                if (!projectForm.photos.includes(preset.url)) {
                                  setProjectForm((prev) => ({
                                    ...prev,
                                    photos: [...prev.photos, preset.url].slice(0, 8),
                                  }));
                                }
                              }}
                              className="px-3 py-1.5 rounded-full bg-[#F4F3EF] hover:bg-[#EAE7E1] text-[11px] font-bold text-[#5A564F] shrink-0 cursor-pointer transition-colors"
                            >
                              + {preset.label}
                            </button>
                          ))}
                        </div>

                        {projectForm.photos.length > 0 ? (
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                            {projectForm.photos.map((src, idx) => (
                              <div
                                key={`pf_photo_${idx}`}
                                className="relative aspect-square rounded-2xl overflow-hidden bg-[#F4F3EF] border border-[#EAE7E1]"
                              >
                                <img
                                  src={src}
                                  alt={`Attachment ${idx + 1}`}
                                  className="size-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setProjectForm((prev) => ({
                                      ...prev,
                                      photos: prev.photos.filter((_, i) => i !== idx),
                                    }))
                                  }
                                  aria-label="Remove photo"
                                  className="absolute top-1.5 right-1.5 size-6 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
                                >
                                  <CloseCircleLinear size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => projectPhotoInputRef.current?.click()}
                            className="w-full py-6 rounded-2xl border border-dashed border-[#D6D2C9] bg-[#FAF9F6] hover:bg-[#F4F3EF] text-xs font-semibold text-[#8A857D] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <CameraAddBold size={22} className="text-[#8A857D]" />
                            <span>Tap to attach oval, pitch, or equipment photos</span>
                          </button>
                        )}
                      </div>

                      {/* Primary Save Button */}
                      <LoadingButton
                        onClick={async () => {
                          if (!projectForm.name.trim() || !projectForm.clientName.trim()) return;
                          const payload = {
                            name: projectForm.name.trim(),
                            clientName: projectForm.clientName.trim(),
                            contactName: projectForm.contactName.trim(),
                            venue: projectForm.venue.trim(),
                            startDate: projectForm.startDate,
                            targetEndDate: projectForm.targetEndDate,
                            contractType: projectForm.contractType,
                            contractValueAud: Number(projectForm.contractValueAud) || 0,
                            invoicedAud: Number(projectForm.invoicedAud) || 0,
                            status: projectForm.status,
                            scopeSummary: projectForm.scopeSummary.trim(),
                            wicketsCount: Number(projectForm.wicketsCount) || 4,
                            cleggCiv: Number(projectForm.cleggCiv) || 320,
                            moisturePct: Number(projectForm.moisturePct) || 24,
                            cutHeightMm: Number(projectForm.cutHeightMm) || 7.5,
                            visitsCompleted: Number(projectForm.visitsCompleted) || 0,
                            visitsPlanned: Number(projectForm.visitsPlanned) || 8,
                            equipmentAssigned: projectForm.equipmentAssigned.trim(),
                            photos: projectForm.photos,
                          };
                          if (editingProjectId) {
                            await fetch("/api/admin/actions", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                action: "update_project",
                                projectId: editingProjectId,
                                patch: payload,
                              }),
                            });
                          } else {
                            await fetch("/api/admin/actions", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                action: "create_project",
                                companyId: activeCompanyId,
                                ...payload,
                              }),
                            });
                          }
                          await fetchOverview(true);
                          setProjectModalOpen(false);
                          setProjectAiChatOpen(false);
                        }}
                        idleLabel={editingProjectId ? "Save Changes" : "Create Now"}
                        loadingLabel={editingProjectId ? "Saving..." : "Creating..."}
                        successLabel="Saved!"
                        variant="primary"
                        disabled={!projectForm.name.trim() || !projectForm.clientName.trim()}
                        className="w-full !rounded-full !min-h-[48px]"
                      />
                    </div>
                  );
                }

                /* ---------- PROJECTS LIST VIEW (CLEAN & CALM) ---------- */
                return (
                  <div className="space-y-4">
                    {/* Calm Minimal KPI Strip — Uniform Height, Flexible Width */}
                    <div className="flex items-stretch gap-2.5">
                      <div className="shrink-0 min-w-[84px] rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5 flex flex-col justify-between">
                        <p className="text-[10px] font-bold uppercase text-[#8A857D] whitespace-nowrap">Active</p>
                        <p className="text-xl font-extrabold text-[#232220] mt-0.5 whitespace-nowrap">
                          {activeCount}
                        </p>
                        <p className="text-[10px] text-[#8A857D] mt-0.5 whitespace-nowrap">
                          {projects.length} total
                        </p>
                      </div>
                      <div className="flex-1 min-w-0 rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5 flex flex-col justify-between">
                        <p className="text-[10px] font-bold uppercase text-[#8A857D] whitespace-nowrap">Contracts</p>
                        <p className="text-xl font-extrabold text-[#232220] mt-0.5 whitespace-nowrap">
                          {formatAud(totalContractAud)}
                        </p>
                        <p className="text-[10px] text-[#8A857D] mt-0.5 whitespace-nowrap">AUD signed</p>
                      </div>
                      <div className="flex-1 min-w-0 rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5 flex flex-col justify-between">
                        <p className="text-[10px] font-bold uppercase text-[#8A857D] whitespace-nowrap">Invoiced</p>
                        <p className="text-xl font-extrabold text-[#232220] mt-0.5 whitespace-nowrap">
                          {formatAud(totalInvoicedAud)}
                        </p>
                        <p className="text-[10px] text-[#8A857D] mt-0.5 whitespace-nowrap">AUD billed</p>
                      </div>
                    </div>

                    {/* Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                      {(
                        [
                          { id: "all", label: "All" },
                          { id: "active", label: "Active" },
                          { id: "proposal", label: "Proposal" },
                          { id: "completed", label: "Done" },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setProjectFilter(f.id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                            projectFilter === f.id
                              ? "bg-[#232220] text-white"
                              : "bg-white text-[#6E6A63] hover:bg-[#FAF9F6]"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {/* Simplified, Low-Color Project Cards */}
                    {filteredProjects.length === 0 ? (
                      <div className="bg-white rounded-[24px] border border-white p-10 text-center space-y-2">
                        <p className="text-sm font-extrabold text-[#232220]">No projects here</p>
                        <p className="text-xs text-[#8A857D]">
                          Tap &ldquo;New Project&rdquo; at the top right to add one.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {filteredProjects.map((p) => {
                          const pct = getProgressPct(p);
                          const subtleBadge =
                            p.status === "active"
                              ? "bg-[#1F7A47]/[0.11] text-[#1F7A47] border border-[#1F7A47]/25"
                              : p.status === "proposal"
                              ? "bg-[#E59F1A]/[0.14] text-[#A36A00] border border-[#E59F1A]/30"
                              : "bg-[#3B6291]/[0.10] text-[#3B6291] border border-[#3B6291]/25";
                          const statusLabel =
                            p.status === "active"
                              ? "Active"
                              : p.status === "proposal"
                              ? "Proposal"
                              : "Done";
                          return (
                            <div
                              key={p.id}
                              onClick={() => setOpenProjectId(p.id)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") setOpenProjectId(p.id);
                              }}
                              className="bg-white rounded-[22px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 space-y-3 cursor-pointer hover:shadow-[0_6px_20px_rgba(28,26,23,0.06)] transition-shadow"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <h3 className="text-sm sm:text-[15px] font-bold text-[#1C1C1C] leading-snug truncate">
                                    {p.name}
                                  </h3>
                                  <p className="text-xs font-medium text-[#7A7772] truncate mt-0.5">
                                    {p.clientName}
                                  </p>
                                </div>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${subtleBadge}`}
                                >
                                  {statusLabel}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-2 text-[11px] text-[#7A7772]">
                                <span className="font-mono">Start {p.startDate}</span>
                                <span className="font-mono font-bold text-[#1C1C1C]">
                                  ${p.contractValueAud.toLocaleString()} · {p.contractType}
                                </span>
                              </div>

                              <div className="space-y-1.5 pt-1 border-t border-[#F2F0EC]">
                                <div className="flex items-center justify-between text-[11px] text-[#8E8B86]">
                                  <span>
                                    {p.wicketsCount} wickets · {p.cleggCiv} GM · {p.moisturePct}%
                                  </span>
                                  <span className="font-mono font-semibold text-[#1C1C1C]">{pct}%</span>
                                </div>
                                <div className="h-[3px] rounded-full bg-[#ECEAE6] overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-[#1C1C1C]"
                                    style={{ width: `${Math.max(4, pct)}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* =============================================================
                  TAB 5: SETTINGS (AI SETTINGS & RULES · USER SETTINGS · SUGGEST EDIT)
                 ============================================================= */}
              {activeTab === "settings" && (
                <div className="space-y-5">
                  {/* Google / Gmail OAuth Account Card */}
                  <div className="bg-white border border-black/[0.04] rounded-[24px] p-4 sm:p-5 shadow-[0_2px_12px_rgba(28,26,23,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-11 rounded-2xl bg-[#F4F3F0] border border-black/[0.04] flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                          <path
                            fill="#4285F4"
                            d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                          />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-[#1C1C1C] truncate">
                            {data.googleAuth?.connected
                              ? data.googleAuth.email || "Google Connected"
                              : "Gmail Account"}
                          </p>
                          {data.googleAuth?.connected && (
                            <span className="px-2 py-0.5 rounded-full bg-[#E8F6EE] text-[#1F7A4D] text-[10px] font-bold shrink-0">
                              Live · {data.googleAuth.liveGmailCount} threads
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#7A7772] truncate mt-0.5">
                          {data.googleAuth?.connected
                            ? "Synced with Inbox & real Gmail replies."
                            : "Sign in with Google OAuth to sync your real Gmail."}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {data.googleAuth?.connected ? (
                        <button
                          type="button"
                          disabled={disconnectingGoogle}
                          onClick={handleDisconnectGoogle}
                          className="h-9 px-3.5 rounded-full bg-[#F4F3F0] hover:bg-[#EAE7E1] text-[#1C1C1C] text-xs font-bold cursor-pointer transition-colors disabled:opacity-50"
                        >
                          {disconnectingGoogle ? "Disconnecting..." : "Disconnect"}
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (typeof window !== "undefined") {
                                window.localStorage.removeItem("tk_onboarding_done");
                              }
                              setOnboardingDismissed(false);
                            }}
                            className="h-9 px-3 rounded-full bg-[#F4F3F0] hover:bg-[#EAE7E1] text-[#5F5C57] text-xs font-semibold cursor-pointer transition-colors"
                          >
                            Onboarding
                          </button>
                          <a
                            href="/api/auth/google?platform=web"
                            className="h-9 px-4 rounded-full bg-[#1C1C1C] hover:bg-black text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span>Connect Google</span>
                          </a>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Monochrome Tactile Settings Section Switchers */}
                  <div className={`grid ${isRentalWorkspace ? "grid-cols-2" : "grid-cols-3"} gap-2.5`}>
                    {(isRentalWorkspace
                      ? [
                          {
                            id: "ai" as const,
                            label: "AI & Rules",
                            sub: "Categories & rules",
                            icon: <Tuning2Bold size={17} />,
                          },
                          {
                            id: "user" as const,
                            label: "User Profile",
                            sub: "Status & contact",
                            icon: <UserCircleBold size={17} />,
                          },
                        ]
                      : [
                          {
                            id: "ai" as const,
                            label: "AI & Rules",
                            sub: "Categories & bot",
                            icon: <Tuning2Bold size={17} />,
                          },
                          {
                            id: "user" as const,
                            label: "User Profile",
                            sub: "Status & contact",
                            icon: <UserCircleBold size={17} />,
                          },
                          {
                            id: "suggest" as const,
                            label: "Suggest Edit",
                            sub: "Method & Motion",
                            icon: <MagicStick3Bold size={17} />,
                          },
                        ]
                    ).map((st) => {
                      const active = settingsSubTab === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setSettingsSubTab(st.id)}
                          className={`rounded-[20px] p-3.5 text-left border transition-all cursor-pointer ${
                            active
                              ? "bg-white border-[#1C1C1C] ring-1 ring-[#1C1C1C] shadow-[0_4px_14px_rgba(28,26,23,0.06)]"
                              : "bg-white border-black/[0.04] hover:border-black/15"
                          }`}
                        >
                          <div
                            className={`size-8 rounded-xl flex items-center justify-center mb-2 transition-colors ${
                              active ? "bg-[#1C1C1C] text-white" : "bg-[#F4F3F0] text-[#7A7772]"
                            }`}
                          >
                            {st.icon}
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-[#1C1C1C] truncate">
                            {st.label}
                          </p>
                          <p className="text-[10px] font-medium text-[#7A7772] truncate mt-0.5">
                            {st.sub}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {/* SETTINGS 1: AI CATEGORIES & BOT RULES */}
                  {settingsSubTab === "ai" && (
                    <div className="space-y-4">
                      {/* AI Task Categories */}
                      <div className="bg-white border border-black/[0.04] rounded-[24px] p-5 space-y-3.5 shadow-[0_2px_12px_rgba(28,26,23,0.03)]">
                        <div>
                          <h3 className="text-sm font-bold text-[#1C1C1C]">
                            AI Task &amp; Priority Categories
                          </h3>
                          <p className="text-xs text-[#7A7772] mt-0.5">
                            Categories used by TRENT AI and your To-Do List to organize daily work.
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {(
                            data.botControls.aiCategories || [
                              "Urgent Replies",
                              "Consultations",
                              "Equipment Quotes",
                              "Field Operations",
                            ]
                          ).map((cat, idx) => (
                            <span
                              key={cat}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F3F0] border border-black/[0.04] text-xs font-semibold text-[#1C1C1C]"
                            >
                              <span>{cat}</span>
                              <button
                                type="button"
                                onClick={async () => {
                                  const current = data.botControls.aiCategories || [
                                    "Urgent Replies",
                                    "Consultations",
                                    "Equipment Quotes",
                                    "Field Operations",
                                  ];
                                  const next = current.filter((_, i) => i !== idx);
                                  await fetch("/api/admin/actions", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({
                                      action: "update_bot_controls",
                                      aiCategories: next,
                                    }),
                                  });
                                  fetchOverview(true);
                                }}
                                aria-label={`Remove ${cat}`}
                                className="text-[#6E6A63] hover:text-[#D93D2E] cursor-pointer"
                              >
                                <CloseCircleLinear size={14} />
                              </button>
                            </span>
                          ))}
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newCategoryText}
                            onChange={(e) => setNewCategoryText(e.target.value)}
                            placeholder="Add new category (e.g. Tournament Prep)..."
                            className="flex-1 min-h-[42px] bg-[#F2F0EC] rounded-full px-4 text-xs outline-none"
                          />
                          <LoadingButton
                            onClick={async () => {
                              if (!newCategoryText.trim()) return;
                              const current = data.botControls.aiCategories || [
                                "Urgent Replies",
                                "Consultations",
                                "Equipment Quotes",
                                "Field Operations",
                              ];
                              await fetch("/api/admin/actions", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  action: "update_bot_controls",
                                  aiCategories: [...current, newCategoryText.trim()],
                                }),
                              });
                              setNewCategoryText("");
                              await fetchOverview(true);
                            }}
                            idleLabel="Add"
                            successLabel="Added"
                            variant="primary"
                            disabled={!newCategoryText.trim()}
                            className="!rounded-full"
                          />
                        </div>
                      </div>

                      {/* Approved Answers & Blocked Topics */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white border border-black/[0.04] rounded-[24px] p-5 space-y-3 shadow-[0_2px_12px_rgba(28,26,23,0.03)]">
                          <h3 className="text-sm font-bold text-[#1C1C1C]">
                            AI Approved Rules &amp; Answers
                          </h3>
                          <ul className="space-y-2">
                            {data.botControls.approvedAnswers.map((ans, idx) => (
                              <li
                                key={idx}
                                className="p-3 rounded-2xl bg-[#F4F3F0] text-xs text-[#1C1C1C] flex justify-between gap-2"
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
                                  className="text-[#6E6A63] hover:text-[#D93D2E] cursor-pointer shrink-0"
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
                              placeholder="Add approved AI rule..."
                              className="flex-1 bg-[#F2F0EC] rounded-full px-4 py-2.5 text-xs outline-none"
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
                              disabled={!newRuleText.trim()}
                              className="!rounded-full"
                            />
                          </div>
                        </div>

                        <div className="bg-white border border-black/[0.04] rounded-[24px] p-5 space-y-3 shadow-[0_2px_12px_rgba(28,26,23,0.03)]">
                          <h3 className="text-sm font-bold text-[#1C1C1C]">
                            Restricted / Blocked Topics
                          </h3>
                          <ul className="space-y-2">
                            {data.botControls.blockedTopics.map((topic, idx) => (
                              <li
                                key={idx}
                                className="p-3 rounded-2xl bg-[#F4F3F0] border-l-[3px] border-l-[#1C1C1C] text-xs font-medium text-[#4A4844]"
                              >
                                {topic}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SETTINGS 2: USER PROFILE & STATUS */}
                  {settingsSubTab === "user" && (
                    <div className="space-y-4">
                      <div className="bg-white border border-black/[0.04] rounded-[24px] p-5 space-y-3.5 shadow-[0_2px_12px_rgba(28,26,23,0.03)]">
                        <h3 className="text-sm font-bold text-[#1C1C1C]">
                          Live Availability Status
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {TRENT_STATUS_PRESETS.map((preset) => {
                            const active = data.trentStatus.id === preset.id;
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => handleSetTrentStatus(preset)}
                                className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer ${
                                  active
                                    ? "bg-[#1C1C1C] border-[#1C1C1C] text-white"
                                    : "bg-[#F4F3F0] border-transparent hover:bg-[#EAE8E3] text-[#1C1C1C]"
                                }`}
                              >
                                <p className={`text-xs font-bold ${active ? "text-white" : "text-[#1C1C1C]"}`}>
                                  {preset.label}
                                </p>
                                <p className={`text-[11px] mt-0.5 ${active ? "text-white/70" : "text-[#7A7772]"}`}>{preset.detail}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-white border border-black/[0.04] rounded-[24px] p-5 space-y-3.5 shadow-[0_2px_12px_rgba(28,26,23,0.03)]">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-extrabold text-[#232220]">
                            User &amp; Contact Settings
                          </h3>
                          <Link
                            href="/"
                            className="text-xs font-bold text-[#5A564F] hover:underline inline-flex items-center gap-1"
                          >
                            <span>View Public Site</span>
                            <ArrowRightLinear size={13} />
                          </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-[#6E6A63] px-1">
                              Contact Email
                            </label>
                            <input
                              type="email"
                              value={profileForm.contactEmail}
                              onChange={(e) =>
                                setProfileForm({ ...profileForm, contactEmail: e.target.value })
                              }
                              className="w-full min-h-[42px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[11px] font-bold text-[#6E6A63] px-1">
                              Base Location
                            </label>
                            <input
                              type="text"
                              value={profileForm.contactLocation}
                              onChange={(e) =>
                                setProfileForm({
                                  ...profileForm,
                                  contactLocation: e.target.value,
                                })
                              }
                              className="w-full min-h-[42px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-[#6E6A63] px-1">
                            Tagline
                          </label>
                          <input
                            type="text"
                            value={profileForm.heroTagline}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, heroTagline: e.target.value })
                            }
                            className="w-full min-h-[42px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[11px] font-bold text-[#6E6A63] px-1">
                            Advisory Bio
                          </label>
                          <textarea
                            rows={3}
                            value={profileForm.bio}
                            onChange={(e) =>
                              setProfileForm({ ...profileForm, bio: e.target.value })
                            }
                            className="w-full bg-[#F2F0EC] rounded-2xl p-3.5 text-xs outline-none resize-none"
                          />
                        </div>

                        <LoadingButton
                          onClick={handleSaveProfileSettings}
                          idleLabel="Save User Settings"
                          loadingLabel="Saving..."
                          successLabel="Saved!"
                          variant="primary"
                          className="w-full sm:w-auto !rounded-full !px-6"
                        />
                      </div>
                    </div>
                  )}

                  {/* SETTINGS 3: SUGGEST SITE EDIT (SENT STRICTLY TO METHOD & MOTION) */}
                  {settingsSubTab === "suggest" && (
                    <div className="space-y-4">
                      <div className="bg-white border border-black/[0.04] rounded-[24px] p-5 shadow-[0_2px_12px_rgba(28,26,23,0.03)] space-y-4">
                        <div>
                          <h3 className="text-base font-extrabold text-[#232220]">
                            Suggest a Website Edit
                          </h3>
                          <p className="text-xs text-[#8A857D] mt-0.5">
                            Submit your request directly to Method &amp; Motion for implementation.
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {["Homepage", "Bio & Career", "Machinery", "Contact", "Other"].map(
                            (sec) => (
                              <button
                                key={sec}
                                type="button"
                                onClick={() => setSiteEditSection(sec)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                                  siteEditSection === sec
                                    ? "bg-[#232220] text-white"
                                    : "bg-[#F2F0EC] text-[#6E6A63] hover:bg-[#E7E4DE]"
                                }`}
                              >
                                {sec}
                              </button>
                            )
                          )}
                        </div>

                        <div className="relative">
                          <textarea
                            rows={4}
                            value={siteEditRequest}
                            onChange={(e) => setSiteEditRequest(e.target.value)}
                            placeholder="Describe what you'd like Method & Motion to update..."
                            className="w-full bg-[#F2F0EC] focus:bg-white border border-transparent focus:border-[#232220]/30 rounded-2xl p-4 pr-14 text-xs sm:text-sm outline-none resize-none"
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
                                ? "bg-[#E54D3E] text-white"
                                : "bg-[#EAE6DC] text-[#232220]"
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

                      {(data.siteEditRequests || []).length > 0 && (
                        <div className="space-y-2.5">
                          <p className="text-xs font-extrabold text-[#8A857D] uppercase tracking-wider px-1">
                            Sent to Method &amp; Motion ({data.siteEditRequests.length})
                          </p>
                          {data.siteEditRequests.map((req) => (
                            <div
                              key={req.id}
                              className="bg-white border border-black/[0.04] rounded-[20px] p-4 shadow-[0_2px_12px_rgba(28,26,23,0.03)] space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-[#F4F3F0] text-[#1C1C1C]">
                                  {req.section} · Sent
                                </span>
                                <span className="text-[10px] font-mono text-[#8A857D]">
                                  {timeAgo(req.createdAt)}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-[#232220] leading-relaxed">
                                {req.request}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Log Out Section at Bottom of Settings */}
                  <div className="pt-2 space-y-2">
                    <button
                      type="button"
                      onClick={async () => {
                        if (data.googleAuth?.connected) {
                          try {
                            await fetch("/api/auth/google/disconnect", { method: "POST" });
                          } catch {
                            // ignore
                          }
                        }
                        if (typeof window !== "undefined") {
                          window.localStorage.removeItem("tk_onboarding_done");
                        }
                        setOnboardingDismissed(false);
                        setActiveTab("home");
                        await fetchOverview(true);
                      }}
                      className="w-full min-h-[48px] rounded-full bg-white hover:bg-[#FFF1EE] border border-[#E54D3E]/25 text-[#D93D2E] text-sm font-bold flex items-center justify-center gap-2 shadow-[0_2px_10px_rgba(28,26,23,0.03)] cursor-pointer transition-colors"
                    >
                      <span>Log Out</span>
                    </button>
                    <p className="text-center text-[11px] text-[#8E8B85]">
                      Sign out to switch between Demo Mode or another Google account.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
          </div>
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
            <div className="pointer-events-auto w-full max-w-[380px] bg-[#232220] text-white rounded-full pl-4 pr-2 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.24)] flex items-center justify-between gap-2.5">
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
                  className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#F4F3F0] text-[#1C1C1C] text-xs font-bold cursor-pointer transition-colors"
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

      {/* Quick-Swipe Company Switch Toast */}
      <AnimatePresence>
        {companySwitchToast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.16 }}
            className="fixed bottom-20 inset-x-0 z-50 flex justify-center pointer-events-none px-4"
          >
            <div className="px-4 py-2 rounded-full bg-[#232220] text-white text-xs font-bold shadow-lg inline-flex items-center gap-2">
              <CompanyLogoMark companyId={activeCompany.id} size="sm" />
              <span>Switched to {companySwitchToast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* OAuth Status Toast */}
      <AnimatePresence>
        {oauthNotice && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.16 }}
            className="fixed bottom-24 inset-x-0 z-50 flex justify-center pointer-events-none px-4"
          >
            <div className="px-4 py-2.5 rounded-full bg-[#1C1C1C] text-white text-xs font-bold shadow-lg max-w-sm text-center">
              {oauthNotice}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          FLOATING WHITE PILL BOTTOM DOCK + QUICK "+" ADD BUTTON
         ===================================================================== */}
      {!isSubPageWithBack && (
      <>
        <AnimatePresence>
          {showQuickAddMenu && (
            <>
              <motion.button
                type="button"
                aria-label="Close quick add menu"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowQuickAddMenu(false)}
                className="lg:hidden fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
              />
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 460, damping: 32 }}
                className="lg:hidden fixed bottom-[68px] right-4 z-50 w-56 bg-white rounded-[22px] p-2 border border-black/[0.06] shadow-[0_18px_40px_rgba(28,26,23,0.16)] space-y-1"
              >
                <button
                  type="button"
                  onClick={handleOpenQuickNewProject}
                  className="w-full px-3.5 py-3 rounded-[16px] hover:bg-[#F4F3F0] active:bg-[#EAE7E1] flex items-center gap-3 text-left transition-colors cursor-pointer"
                >
                  <span className="size-9 rounded-xl bg-[#1C1C1C] text-white flex items-center justify-center shrink-0">
                    <CaseRoundMinimalisticBold size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1C1C1C]">
                      {isRentalWorkspace ? "New Tenant" : "New Project"}
                    </p>
                    <p className="text-[10px] text-[#7A7772] truncate">
                      {isRentalWorkspace ? "Rent, due date & bond" : "Client, contract & turf KPIs"}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={handleOpenQuickNewTask}
                  className="w-full px-3.5 py-3 rounded-[16px] hover:bg-[#F4F3F0] active:bg-[#EAE7E1] flex items-center gap-3 text-left transition-colors cursor-pointer"
                >
                  <span className="size-9 rounded-xl bg-[#F2C94C] text-[#1C1C1C] flex items-center justify-center shrink-0">
                    <ChecklistMinimalisticBold size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1C1C1C]">New Task</p>
                    <p className="text-[10px] text-[#7A7772] truncate">Add to Schedule &amp; To-Do</p>
                  </div>
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>

      <div className="lg:hidden absolute bottom-[5px] inset-x-0 z-40 px-4 flex items-center justify-center gap-2.5 pointer-events-none">
        <nav
          aria-label="Mobile Navigation"
          className="pointer-events-auto flex-1 max-w-[304px] bg-white/95 backdrop-blur-xl text-[#1C1C1C] rounded-full px-1.5 py-1.5 border border-black/[0.04] shadow-[0_12px_32px_rgba(28,26,23,0.09)] flex items-center justify-between gap-0.5"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setShowQuickAddMenu(false);
                  setActiveTab(item.id);
                  setOpenThreadId(null);
                }}
                aria-label={item.label}
                className={`relative h-11 flex-1 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  active ? "text-[#1C1C1C]" : "text-[#A6A39D] hover:text-[#1C1C1C]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-stone-nav-pill"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    className="absolute inset-0.5 rounded-full bg-[#F2F0EC]"
                  />
                )}
                <span className="relative z-10 flex items-center justify-center">
                  {item.icon}
                </span>
                {item.badge && !active ? (
                  <span className="absolute top-1.5 right-2 z-20 size-2 rounded-full bg-[#E54D3E] ring-2 ring-white" />
                ) : null}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setShowQuickAddMenu((prev) => !prev)}
          aria-label="Quick Add"
          aria-expanded={showQuickAddMenu}
          className="pointer-events-auto size-[56px] rounded-full bg-[#1C1C1C] hover:bg-black text-white shadow-[0_12px_28px_rgba(28,26,23,0.22)] flex items-center justify-center shrink-0 cursor-pointer transition-transform active:scale-95"
        >
          <span
            className={`text-2xl font-light leading-none transition-transform duration-200 ${
              showQuickAddMenu ? "rotate-45" : "rotate-0"
            }`}
          >
            +
          </span>
        </button>
      </div>
      </>
      )}
        </>
      )}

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
          TRENT AI CHAT PAGE (DEDICATED FULL PAGE — NOT A MODAL OVER HOME!)
         ===================================================================== */}
      {aiModalOpen && (
        <div className="relative flex-1 flex flex-col min-h-0 w-full bg-[#EFECE8] overflow-hidden">
            {/* Top Bar: Home Button on Left with Comfortable Top Safe-Area Breathing Room */}
            <div className="px-4 sm:px-8 pt-4 pb-1.5 flex items-center justify-start max-w-2xl w-full mx-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  cancelSlackRecording();
                  setActiveTab("home");
                  setAiModalOpen(false);
                }}
                aria-label="Go to Home"
                className="size-10 rounded-full bg-white hover:bg-[#FAF9F7] border border-black/[0.04] shadow-[0_2px_10px_rgba(28,26,23,0.04)] flex items-center justify-center text-[#1C1C1C] cursor-pointer transition-colors"
              >
                <Home2Bold size={19} />
              </button>
            </div>

            {/* Scrollable Center Body (pb-28 for Floating Input Bar) */}
            <div
              className="flex-1 overflow-y-auto overscroll-contain touch-pan-y flex flex-col pb-28"
              style={{ WebkitOverflowScrolling: "touch" }}
            >
              {/* Centered Hero Title, Transparent Floating Cricket AI Avatar & Greeting */}
              <div className="flex flex-col items-center text-center px-6 pt-1 pb-3 shrink-0">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-[#232220]">
                  TRENT AI
                </h2>

                {/* Transparent Floating Cricket Player Avatar (No Background!) */}
                <motion.div
                  animate={
                    isAiSpeaking
                      ? { scale: [1, 1.06, 1] }
                      : isGeneratingVoice
                      ? { scale: [1, 1.03, 1] }
                      : { scale: 1 }
                  }
                  transition={
                    isAiSpeaking || isGeneratingVoice
                      ? { repeat: Infinity, duration: 1.15, ease: "easeInOut" }
                      : {}
                  }
                  className="mt-2 flex items-center justify-center"
                >
                  <img
                    src={imgAiAvatarLookingDown}
                    alt="Trent AI Cricket Assistant"
                    className="w-32 sm:w-36 h-auto object-contain select-none"
                  />
                </motion.div>

                {/* Greeting directly below Avatar, between Avatar and Cards */}
                <div className="mt-3 max-w-md space-y-1">
                  <p className="text-base sm:text-lg font-extrabold text-[#232220] leading-snug">
                    {isAiThinking
                      ? "Handling that for you, Trent..."
                      : aiSuggestedTodos.length > 0
                      ? `Hi Trent, you have ${aiSuggestedTodos.length} ${
                          aiSuggestedTodos.length === 1 ? "item" : "items"
                        } today`
                      : "Hi Trent, you have no tasks today"}
                  </p>
                  {!isAiThinking && aiSuggestedTodos.length > 0 && (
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

              {/* COMPACT VERTICAL TASK-STYLE ACTION CARDS (All Workspaces — Navigate or Chat) */}
              {aiSuggestedTodos.length > 0 ? (
                <div className="w-full max-w-xl mx-auto px-4 pb-4 space-y-2">
                  {aiSuggestedTodos.map((todo) => (
                    <div
                      key={todo.id}
                      onClick={todo.onTap}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          todo.onTap();
                        }
                      }}
                      className="bg-white hover:bg-[#FCFBF9] rounded-[18px] border border-black/[0.04] shadow-[0_2px_10px_rgba(28,26,23,0.03)] px-3.5 py-3 flex items-stretch gap-3 cursor-pointer active:scale-[0.99] transition-all"
                    >
                      <span
                        className={`w-[3px] rounded-full shrink-0 ${
                          todo.priority === "urgent" ? "bg-[#E54D3E]" : "bg-[#E5A00D]"
                        }`}
                      />
                      <div className="flex-1 min-w-0 flex items-center justify-between gap-3">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                todo.priority === "urgent"
                                  ? "bg-[#FEF2F2] text-[#D93D2E]"
                                  : "bg-[#FEF9E7] text-[#B47808]"
                              }`}
                            >
                              {todo.priority === "urgent" ? "Urgent" : "Next"}
                            </span>
                            <span className="text-[10px] font-semibold text-[#7A7772] truncate">
                              {todo.tag}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm font-bold text-[#1C1C1C] truncate">
                            {todo.title}
                          </p>
                          <p className="text-[11px] text-[#7A7772] truncate">
                            {todo.subtitle}
                          </p>
                        </div>

                        <span className="shrink-0 h-8 px-3 rounded-full bg-[#F4F3F0] hover:bg-[#1C1C1C] hover:text-white text-[#1C1C1C] text-[11px] font-semibold inline-flex items-center gap-1 transition-colors">
                          <span>{todo.ctaLabel}</span>
                          <AltArrowRightLinear size={12} />
                        </span>
                      </div>
                    </div>
                  ))}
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
                        className="px-3.5 py-2 rounded-full bg-white border border-zinc-200 hover:border-[#121212] text-xs font-semibold text-[#232220] shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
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
                          ? "bg-[#232220] text-white ml-auto"
                          : "bg-white text-[#232220] shadow-2xs border border-zinc-200/70 space-y-2"
                      }`}
                    >
                      {m.actions && m.actions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {m.actions.map((act, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECE9E3] text-[#1E3A1E] text-[10px] font-extrabold"
                            >
                              <CheckCircleBold size={12} />
                              <span>{act}</span>
                            </span>
                          ))}
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{m.text}</p>
                      {m.suggestedDrafts && m.suggestedDrafts.length > 0 && (
                        <div className="space-y-2 pt-1">
                          {m.suggestedDrafts.map((dr, idx) => (
                            <div
                              key={`${m.id}_draft_${idx}`}
                              className="rounded-2xl bg-[#F4F3F0] border border-black/[0.05] p-3 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wide text-[#7A7772]">
                                  Suggested {dr.channel === "email" ? "Email" : "Chat"} Draft · {dr.recipient}
                                </span>
                                <span className="text-[10px] font-semibold text-[#7A7772]">
                                  Not sent yet
                                </span>
                              </div>
                              <p className="text-xs text-[#1C1C1C] leading-relaxed whitespace-pre-wrap bg-white rounded-xl p-2.5 border border-black/[0.04]">
                                {dr.body}
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  openInboxThread(dr.channel, dr.threadId);
                                  setDraftReply(dr.body);
                                }}
                                className="min-h-[34px] px-3.5 rounded-full bg-[#1C1C1C] hover:bg-black text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                              >
                                <span>Review &amp; Send in Inbox</span>
                                <AltArrowRightLinear size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      {m.handoff && (
                        <div className="pt-1">
                          {m.handoff.handled ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECE9E3] text-[#1E3A1E] text-[10px] font-extrabold">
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
                                className="min-h-[36px] px-3.5 rounded-full bg-[#232220] hover:bg-black disabled:opacity-50 text-white text-xs font-bold cursor-pointer transition-colors"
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
                                  openInboxThread("chat", h.sessionId);
                                }}
                                className="min-h-[36px] px-3.5 rounded-full bg-white hover:bg-[#F2F0EC] border border-[#121212]/25 text-[#232220] text-xs font-bold cursor-pointer transition-colors"
                              >
                                Reply Myself
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                      {m.role === "ai" && (
                        <div className="pt-1 flex items-center gap-3 border-t border-zinc-100">
                          <button
                            type="button"
                            onClick={() => {
                              unlockPwaAudio();
                              const isThisActive =
                                speakingMsgId === m.id && (isAiSpeaking || isGeneratingVoice);
                              if (isThisActive) {
                                stopSpeaking();
                              } else {
                                void speakText(m.text, true, m.id);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-zinc-500 hover:text-[#232220] cursor-pointer transition-colors"
                          >
                            {speakingMsgId === m.id && isAiSpeaking ? (
                              <>
                                <StopBold size={13} className="text-red-600" />
                                <span className="text-red-600">Stop</span>
                              </>
                            ) : speakingMsgId === m.id && isGeneratingVoice ? (
                              <>
                                <VolumeLoudBold size={13} className="animate-pulse text-[#232220]" />
                                <span className="text-[#232220]">Loading...</span>
                              </>
                            ) : (
                              <>
                                <VolumeLoudBold size={13} />
                                <span>Read aloud</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(m.text);
                                setCopiedMsgId(m.id);
                                setTimeout(() => {
                                  setCopiedMsgId((cur) => (cur === m.id ? null : cur));
                                }, 1800);
                              } catch {
                                // ignore clipboard error
                              }
                            }}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-zinc-500 hover:text-[#232220] cursor-pointer transition-colors"
                          >
                            {copiedMsgId === m.id ? (
                              <>
                                <CheckCircleBold size={13} className="text-emerald-600" />
                                <span className="text-emerald-600">Copied</span>
                              </>
                            ) : (
                              <>
                                <CopyLinear size={13} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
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

            {/* Floating Bottom Input Bar: Floats cleanly over scrollable content */}
            <div className="absolute bottom-3.5 inset-x-0 z-30 px-4 pb-[env(safe-area-inset-bottom)] pointer-events-none">
              <div className="pointer-events-auto max-w-xl mx-auto space-y-1.5">
                {recordError && (
                  <p className="text-[11px] font-semibold text-red-600 text-center bg-white/95 rounded-full py-1 px-3 shadow-xs">
                    {recordError}
                  </p>
                )}

                {recordPhase === "idle" && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      runPersonalAiCommand();
                    }}
                    className="flex items-center gap-1.5 bg-white/95 backdrop-blur-xl rounded-full p-1.5 pl-4 border border-black/[0.05] shadow-[0_12px_32px_rgba(28,26,23,0.12)]"
                  >
                    <input
                      type="text"
                      value={aiCommandInput}
                      onChange={(e) => setAiCommandInput(e.target.value)}
                      onFocus={() => {
                        setTimeout(() => {
                          aiScrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
                        }, 150);
                      }}
                      enterKeyHint="send"
                      autoComplete="off"
                      placeholder="Ask Trent AI anything..."
                      className="flex-1 min-w-0 min-h-[40px] bg-transparent text-sm text-[#1C1C1C] placeholder:text-[#8E8B86] outline-none"
                    />
                    <button
                      type="button"
                      onClick={startSlackRecording}
                      disabled={isAiThinking}
                      aria-label="Record voice message"
                      className="size-10 rounded-full bg-[#F4F3F0] hover:bg-[#E7E4DF] disabled:opacity-40 text-[#1C1C1C] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    >
                      <MicrophoneBold size={18} />
                    </button>
                    <button
                      type="submit"
                      disabled={!aiCommandInput.trim() || isAiThinking}
                      aria-label="Send"
                      className="size-10 rounded-full bg-[#1C1C1C] hover:bg-black disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    >
                      <PlainBold size={17} />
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
                  <div className="min-h-[52px] rounded-full bg-[#F2F0EC] border border-zinc-200 px-2.5 py-1.5 flex items-center gap-2.5">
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
                      <span className="size-7 rounded-full bg-[#232220] text-white flex items-center justify-center shrink-0">
                        {isPreviewPlaying ? <PauseBold size={13} /> : <PlayBold size={13} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#232220] truncate">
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
                      className="h-10 px-4 rounded-full bg-[#232220] hover:bg-black disabled:opacity-40 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                    >
                      <PlainBold size={15} />
                      <span>{isTranscribingVoice ? "Sending..." : "Send"}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
        </div>
      )}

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
                  jobForm.photo === p.url ? "bg-[#232220] text-white" : "bg-[#F2F0EC] text-zinc-700"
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
            className="w-full min-h-[44px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
          />
          <div className="relative">
            <textarea
              rows={3}
              value={jobForm.voiceNotes}
              onChange={(e) => setJobForm({ ...jobForm, voiceNotes: e.target.value })}
              placeholder="Field notes..."
              className="w-full bg-[#F2F0EC] rounded-2xl p-3.5 pr-12 text-xs outline-none resize-none"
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
              className="absolute right-2.5 top-2.5 size-9 rounded-full bg-[#1C1C1C] text-white flex items-center justify-center cursor-pointer"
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
          <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#ECE9E3]/70 cursor-pointer">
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
                <h3 className="text-base font-extrabold text-[#232220]">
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
                  className="min-h-[46px] rounded-full bg-[#F2F0EC] hover:bg-zinc-200 text-xs sm:text-sm font-bold text-[#232220] cursor-pointer transition-colors"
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
            className="w-full min-h-[44px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={reportForm.cutHeightMm}
              onChange={(e) => setReportForm({ ...reportForm, cutHeightMm: e.target.value })}
              placeholder="Cut Height"
              className="min-h-[44px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
            />
            <input
              type="text"
              value={reportForm.rollingWeight}
              onChange={(e) => setReportForm({ ...reportForm, rollingWeight: e.target.value })}
              placeholder="Roller Weight"
              className="min-h-[44px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
            />
          </div>
          <textarea
            rows={3}
            value={reportForm.notes}
            onChange={(e) => setReportForm({ ...reportForm, notes: e.target.value })}
            placeholder="Notes..."
            className="w-full bg-[#F2F0EC] rounded-2xl p-3.5 text-xs outline-none resize-none"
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
            className="w-full min-h-[44px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={machineForm.modelCode}
              onChange={(e) => setMachineForm({ ...machineForm, modelCode: e.target.value })}
              placeholder="Model Code *"
              className="min-h-[44px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
            />
            <input
              type="text"
              value={machineForm.badge}
              onChange={(e) => setMachineForm({ ...machineForm, badge: e.target.value })}
              placeholder="Badge"
              className="min-h-[44px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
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
            className="w-full min-h-[44px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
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
                  machineForm.image === p.url ? "bg-[#232220] text-white" : "bg-[#F2F0EC] text-zinc-700"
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
            className="w-full bg-[#F2F0EC] rounded-2xl p-3.5 text-xs outline-none resize-none"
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

      {/* CONTEXT-AWARE PAGE AI ASSISTANT SHEET (GMAIL-STYLE AI SIDEKICK) */}
      <SpringSheet
        open={pageAiOpen}
        onClose={() => setPageAiOpen(false)}
        title={pageAiContext.title}
        subtitle={pageAiContext.subtitle}
      >
        <div className="space-y-4">
          {/* Top Mode Banner: Type or Speak (matches New Project AI!) */}
          <div className="flex items-center gap-3 rounded-2xl bg-[#F7F6F2] border border-black/[0.04] p-3">
            <img
              src={imgAiAvatar}
              alt="Trent AI"
              className="size-10 object-contain shrink-0 select-none"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#1C1C1C] truncate">{pageAiContext.subtitle}</p>
              <p className="text-[11px] text-[#7A7772]">Type below or tap Speak to ask hands-free.</p>
            </div>
            <button
              type="button"
              onClick={() =>
                startVoiceDictation((t) => {
                  const trimmed = t.trim();
                  if (trimmed) void handleAskPageAi(trimmed);
                })
              }
              className="min-h-[34px] px-3.5 rounded-full bg-[#F2C94C] hover:bg-[#E7BC39] text-[#1C1C1C] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <MicrophoneBold size={14} />
              <span>Speak</span>
            </button>
          </div>

          {/* Quick Context Suggestions */}
          <div className="flex flex-wrap gap-2">
            {pageAiContext.suggestions.map((s) => (
              <button
                key={s}
                type="button"
                disabled={pageAiLoading}
                onClick={() => handleAskPageAi(s)}
                className="px-3.5 py-2 rounded-full bg-[#F4F3F0] hover:bg-[#EAE7E1] text-[#1C1C1C] text-xs font-semibold text-left cursor-pointer transition-colors disabled:opacity-50"
              >
                ✦ {s}
              </button>
            ))}
          </div>

          {/* Conversation */}
          {pageAiHistory.length > 0 && (
            <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
              {pageAiHistory.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === "trent" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-[18px] px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      m.role === "trent"
                        ? "bg-[#1C1C1C] text-white"
                        : "bg-[#F4F3F0] text-[#1C1C1C]"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.role === "ai" && (
                    <div className="flex items-center gap-3 mt-1 pl-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (typeof navigator !== "undefined" && navigator.clipboard) {
                            navigator.clipboard.writeText(m.text);
                          }
                        }}
                        className="text-[10px] font-bold text-[#7A7772] hover:text-[#1C1C1C] cursor-pointer"
                      >
                        Copy
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {pageAiLoading && (
                <div className="text-xs text-[#7A7772] italic">Thinking...</div>
              )}
            </div>
          )}

          {/* Input (Type + Speak) */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={pageAiInput}
              onChange={(e) => setPageAiInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAskPageAi();
              }}
              placeholder="Type or tap Speak to ask AI..."
              className="flex-1 h-11 rounded-full bg-[#F4F3F0] px-4 text-xs font-medium text-[#1C1C1C] placeholder:text-[#8E8B85] focus:outline-none focus:ring-2 focus:ring-[#1C1C1C]/15"
            />
            <button
              type="button"
              onClick={() =>
                startVoiceDictation((t) =>
                  setPageAiInput((prev) => (prev ? `${prev} ${t}` : t))
                )
              }
              aria-label="Speak to AI"
              title="Speak to AI"
              className="size-11 rounded-full bg-[#F2C94C] hover:bg-[#E7BC39] text-[#1C1C1C] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <MicrophoneBold size={18} />
            </button>
            <button
              type="button"
              disabled={!pageAiInput.trim() || pageAiLoading}
              onClick={() => handleAskPageAi()}
              className="h-11 px-4 rounded-full bg-[#1C1C1C] hover:bg-black text-white text-xs font-bold cursor-pointer disabled:opacity-40 transition-colors shrink-0"
            >
              Ask
            </button>
          </div>
        </div>
      </SpringSheet>

      {/* NEW TASK FULL-SCREEN DEDICATED PAGE (WITH DATE/TIME + FLOATING AI TYPE & SPEAK) */}
      <AnimatePresence>
        {showAddTaskDrawer && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 bg-[#EFECE8] text-[#1C1C1C] flex flex-col overflow-hidden"
          >
            {/* Top Bar */}
            <div className="px-4 sm:px-6 pt-5 pb-3 flex items-center justify-between gap-2.5 max-w-2xl w-full mx-auto shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setShowAddTaskDrawer(false)}
                  className="min-h-[40px] pl-3 pr-4 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_4px_14px_rgba(32,29,24,0.04)] inline-flex items-center gap-1.5 text-xs font-extrabold text-[#232220] cursor-pointer transition-colors shrink-0"
                >
                  <AltArrowLeftLinear size={17} />
                  <span>Back</span>
                </button>
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#232220] truncate">
                  New Task
                </h1>
              </div>
              <button
                type="button"
                onClick={() => setPageAiOpen(true)}
                aria-label="Open Task AI Assistant (Type or Speak)"
                className="size-10 rounded-full bg-white hover:bg-[#FAF9F7] border border-black/[0.06] shadow-[0_2px_10px_rgba(28,26,23,0.06)] flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-all overflow-hidden"
              >
                <img
                  src={imgAiAvatar}
                  alt="Trent AI Assistant"
                  className="size-8 object-contain select-none"
                />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 pb-28 max-w-2xl w-full mx-auto space-y-4">
              {/* Task Title Card */}
              <div className="bg-white rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 sm:p-5 space-y-3">
                <label className="text-[11px] font-bold uppercase tracking-wide text-[#6E6A63]">
                  Task Title *
                </label>
                <input
                  type="text"
                  value={newTodoTitle}
                  onChange={(e) => setNewTodoTitle(e.target.value)}
                  placeholder={
                    isRentalWorkspace
                      ? "e.g. Routine inspection — 14 Jetty Rd"
                      : "e.g. Check pitch moisture & Clegg CIV"
                  }
                  className="w-full min-h-[46px] bg-[#F4F3EF] focus:bg-white border border-zinc-200/80 rounded-2xl px-4 text-sm text-[#232220] outline-none transition-colors"
                />
              </div>

              {/* Date & Time Card */}
              <div className="bg-white rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-[#6E6A63]">
                    Date &amp; Time
                  </span>
                  <button
                    type="button"
                    onClick={() => setNewTodoAllDay((prev) => !prev)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                      newTodoAllDay
                        ? "bg-[#1C1C1C] text-white"
                        : "bg-[#F4F3F0] text-[#7A7772]"
                    }`}
                  >
                    {newTodoAllDay ? "All Day ✓" : "All Day"}
                  </button>
                </div>

                <div className={`grid gap-3 ${newTodoAllDay ? "grid-cols-1" : "grid-cols-2"}`}>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase text-[#8A857D]">Date</label>
                    <input
                      type="date"
                      value={newTodoDate || baseTodayIso}
                      onChange={(e) => setNewTodoDate(e.target.value)}
                      className="w-full min-h-[44px] bg-[#F4F3EF] rounded-2xl px-3.5 text-xs font-semibold text-[#1C1C1C] outline-none"
                    />
                  </div>
                  {!newTodoAllDay && (
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase text-[#8A857D]">Time</label>
                      <input
                        type="time"
                        value={newTodoTime}
                        onChange={(e) => setNewTodoTime(e.target.value)}
                        className="w-full min-h-[44px] bg-[#F4F3EF] rounded-2xl px-3.5 text-xs font-semibold text-[#1C1C1C] outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Priority & Category Card */}
              <div className="bg-white rounded-[24px] border border-black/[0.04] shadow-[0_2px_12px_rgba(28,26,23,0.03)] p-4 sm:p-5 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wide text-[#6E6A63]">
                    Priority
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewTodoPriority("later")}
                      className={`min-h-[44px] rounded-2xl text-xs font-bold border transition-colors cursor-pointer ${
                        newTodoPriority === "later"
                          ? "bg-[#1C1C1C] border-[#1C1C1C] text-white"
                          : "bg-[#F4F3F0] border-transparent text-[#7A7772]"
                      }`}
                    >
                      Normal
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewTodoPriority("urgent")}
                      className={`min-h-[44px] rounded-2xl text-xs font-bold border transition-colors cursor-pointer ${
                        newTodoPriority === "urgent"
                          ? "bg-[#E54D3E] border-[#E54D3E] text-white"
                          : "bg-[#F4F3F0] border-transparent text-[#7A7772]"
                      }`}
                    >
                      Urgent
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wide text-[#6E6A63]">
                    Category
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(isRentalWorkspace
                      ? ["Rent & Bills", "Maintenance", "Inspections", "Tenants"]
                      : data?.botControls.aiCategories || [
                          "Urgent Replies",
                          "Consultations",
                          "Equipment Quotes",
                          "Field Operations",
                        ]
                    ).map((cat) => {
                      const selected = newTodoCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setNewTodoCategory(cat)}
                          className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                            selected
                              ? "bg-[#232220] border-[#232220] text-white"
                              : "bg-[#F4F3EF] border-transparent text-[#5A564F] hover:bg-[#EAE7E1]"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wide text-[#6E6A63]">
                    Notes
                  </label>
                  <textarea
                    rows={3}
                    value={newTodoNotes}
                    onChange={(e) => setNewTodoNotes(e.target.value)}
                    placeholder="Optional field notes or reminders..."
                    className="w-full bg-[#F4F3EF] focus:bg-white border border-zinc-200/80 rounded-2xl px-4 py-3 text-xs text-[#232220] outline-none resize-none"
                  />
                </div>
              </div>

              <LoadingButton
                onClick={async () => {
                  await handleAddCustomTodo();
                  setShowAddTaskDrawer(false);
                }}
                idleLabel="Create Now"
                loadingLabel="Creating..."
                successLabel="Added!"
                variant="primary"
                disabled={!newTodoTitle.trim()}
                className="w-full !rounded-full !min-h-[48px]"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENT INVOICE & PAYID QR CODE SHEET (SIMULATED SA PAYMENT QR) */}
      <SpringSheet
        open={Boolean(invoiceTenant)}
        onClose={() => setInvoiceTenant(null)}
        title="Invoice & Payment QR"
        subtitle={invoiceTenant ? `${invoiceTenant.clientName} · ${invoiceTenant.venue || invoiceTenant.name}` : ""}
      >
        {invoiceTenant && (() => {
          const invCode = `INV-${invoiceTenant.code.replace(/-/g, "")}-${invoiceKind === "water" ? "WTR" : "RNT"}`;
          const amtNum = Number(invoiceAmount) || (invoiceKind === "water" ? 185 : invoiceTenant.rentAmountAud || 580);
          const seedStr = `${invCode}:${amtNum}:${invoiceTenant.clientName}`;
          const cells: boolean[][] = Array.from({ length: 21 }, (_, r) =>
            Array.from({ length: 21 }, (_, c) => {
              const inFinder = (rr: number, cc: number) =>
                (rr < 7 && cc < 7) || (rr < 7 && cc >= 14) || (rr >= 14 && cc < 7);
              if (inFinder(r, c)) {
                const lr = r >= 14 ? r - 14 : r;
                const lc = c >= 14 ? c - 14 : c;
                return lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
              }
              let h = 2166136261;
              const key = `${seedStr}_${r}_${c}`;
              for (let i = 0; i < key.length; i++) {
                h ^= key.charCodeAt(i);
                h = Math.imul(h, 16777619);
              }
              return (h & 1) === 1;
            })
          );
          return (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#F4F3F0]">
                {(
                  [
                    { id: "rent", label: "Rent Invoice" },
                    { id: "water", label: "SA Water" },
                  ] as const
                ).map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => {
                      setInvoiceKind(k.id);
                      setInvoiceAmount(k.id === "water" ? "185" : String(invoiceTenant.rentAmountAud || 580));
                    }}
                    className={`min-h-[34px] rounded-full text-xs font-bold cursor-pointer ${
                      invoiceKind === k.id ? "bg-[#1C1C1C] text-white" : "text-[#6E6A63]"
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#6E6A63]">Amount ($ AUD)</span>
                <input
                  type="number"
                  inputMode="numeric"
                  value={invoiceAmount}
                  onChange={(e) => setInvoiceAmount(e.target.value)}
                  className="w-28 min-h-[38px] bg-[#F4F3F0] rounded-xl px-3 text-right font-mono font-bold text-sm outline-none"
                />
              </div>

              {/* Simulated PayID / NPP Payment QR Code */}
              <div className="flex flex-col items-center gap-2 py-2">
                <div className="p-3 bg-white rounded-2xl border border-black/[0.08] shadow-xs">
                  <svg viewBox="0 0 21 21" className="size-40" shapeRendering="crispEdges">
                    <rect width="21" height="21" fill="#FFFFFF" />
                    {cells.map((row, r) =>
                      row.map((on, c) =>
                        on ? <rect key={`${r}_${c}`} x={c} y={r} width={1} height={1} fill="#1C1C1C" /> : null
                      )
                    )}
                  </svg>
                </div>
                <p className="text-[11px] font-semibold text-[#7A7772]">
                  Scan to pay ${amtNum.toLocaleString()} via PayID (Demo)
                </p>
              </div>

              <div className="rounded-2xl bg-[#F4F3F0] p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#7A7772] font-semibold">PayID</span>
                  <span className="font-mono font-bold text-[#1C1C1C]">rent@kellyrentals.com.au</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A7772] font-semibold">BSB / Acc</span>
                  <span className="font-mono font-bold text-[#1C1C1C]">065-000 · 1048 9210</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A7772] font-semibold">Reference</span>
                  <span className="font-mono font-bold text-[#1C1C1C]">{invCode}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const firstName = invoiceTenant.clientName.split(" ")[0] || invoiceTenant.clientName;
                  const label = invoiceKind === "water" ? "SA Water usage" : "rent";
                  const msg = `Hi ${firstName}, here is your ${label} invoice (${invCode}) for ${invoiceTenant.venue || invoiceTenant.name}: $${amtNum} AUD due ${invoiceTenant.nextDueDate || "this week"}. Pay via PayID: rent@kellyrentals.com.au (Ref: ${invCode}) or BSB 065-000 Acc 1048 9210. Thanks! — Trent`;
                  const phoneClean = (invoiceTenant.contactName || "").replace(/\s+/g, "");
                  const sms = workspaceTenantSms.find(
                    (s) =>
                      s.tenantName.toLowerCase() === invoiceTenant.clientName.toLowerCase() ||
                      s.phone.replace(/\s+/g, "") === phoneClean
                  );
                  setDraftReply(msg);
                  setInvoiceTenant(null);
                  if (sms) openInboxThread("sms", sms.id);
                  else {
                    setActiveTab("inbox");
                    setInboxChannel("sms");
                  }
                }}
                className="w-full min-h-[46px] rounded-full bg-[#1C1C1C] hover:bg-black text-white text-xs font-bold cursor-pointer transition-colors"
              >
                Send Invoice via SMS
              </button>
            </div>
          );
        })()}
      </SpringSheet>

      {/* UPDATE POA QUOTE POPUP */}
      <SpringSheet
        open={Boolean(editingQuote)}
        onClose={() => setEditingQuote(null)}
        title={editingQuote ? `Quote · ${editingQuote.name}` : "Update Quote"}
        subtitle={editingQuote?.organization}
      >
        {editingQuote && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#F4F3F0] p-3.5 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[#7A7772]">
                Requested Equipment
              </p>
              <p className="text-xs font-semibold text-[#1C1C1C]">
                {editingQuote.items.join(", ")}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wide text-[#6E6A63]">
                POA Price / Offer
              </label>
              <input
                type="text"
                value={quotePrices[editingQuote.id] ?? editingQuote.quotedPrice ?? ""}
                onChange={(e) =>
                  setQuotePrices((prev) => ({ ...prev, [editingQuote.id]: e.target.value }))
                }
                placeholder="e.g. $18,500 + GST (incl. delivery)"
                className="w-full min-h-[46px] bg-[#F4F3EF] focus:bg-white border border-zinc-200/80 rounded-2xl px-4 text-sm text-[#232220] outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wide text-[#6E6A63]">
                Quote Status
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "new", label: "New", active: "bg-[#EFF6FD] border-[#3B82C4] text-[#2B72B8]" },
                    { id: "quoted", label: "Quoted", active: "bg-[#FFF9E6] border-[#D99B16] text-[#B5790A]" },
                    { id: "won", label: "Won", active: "bg-[#ECF8F0] border-[#2FA05E] text-[#22804A]" },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setQuoteModalStatus(st.id)}
                    className={`min-h-[42px] rounded-2xl text-xs font-extrabold border transition-colors cursor-pointer ${
                      quoteModalStatus === st.id
                        ? st.active
                        : "bg-[#F4F3EF] border-transparent text-[#6E6A63]"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditingQuote(null)}
                className="min-h-[46px] px-5 rounded-full bg-[#F4F3EF] hover:bg-[#EAE7E1] text-xs font-bold text-[#5A564F] cursor-pointer"
              >
                Cancel
              </button>
              <LoadingButton
                onClick={async () => {
                  await fetch("/api/admin/actions", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      action: "update_quote",
                      quoteId: editingQuote.id,
                      status: quoteModalStatus,
                      quotedPrice: quotePrices[editingQuote.id] ?? editingQuote.quotedPrice,
                    }),
                  });
                  await fetchOverview(true);
                  setEditingQuote(null);
                }}
                idleLabel="Save Quote"
                loadingLabel="Saving..."
                successLabel="Saved!"
                variant="primary"
                className="flex-1 !rounded-full !min-h-[46px]"
              />
            </div>
          </div>
        )}
      </SpringSheet>
      {/* =====================================================================
          GMAIL-STYLE LEFT SIDEBAR DRAWER (STATUS CHANGER ON TOP + WORKSPACES BELOW)
         ===================================================================== */}
      <AnimatePresence>
        {companyMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            onClick={() => {
              setCompanyMenuOpen(false);
              setStatusMenuOpen(false);
            }}
            className="fixed inset-0 z-[65] bg-black/50 backdrop-blur-xs flex"
          >
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 36 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[300px] max-w-[84vw] h-full bg-[#EFECE8] shadow-2xl border-r border-black/[0.04] flex flex-col overflow-hidden"
            >
              {/* Top Profile + Close */}
              <div className="px-5 pt-5 pb-4 flex items-center justify-between gap-3 border-b border-[#ECE9E3]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <img
                      src={imgScreenshotTrent}
                      alt="Trent Kelly"
                      className="size-11 rounded-full object-cover object-top ring-2 ring-white shadow-2xs"
                    />
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 size-3 rounded-full ring-2 ring-white ${
                        data?.trentStatus.tone === "busy"
                          ? "bg-[#DF6D2D]"
                          : data?.trentStatus.tone === "regional"
                          ? "bg-[#8A857D]"
                          : data?.trentStatus.tone === "onsite"
                          ? "bg-[#232220]"
                          : "bg-emerald-500"
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-[#232220] truncate">Trent Kelly</p>
                    <p className="text-[11px] font-medium text-[#8A857D] truncate">
                      {activeCompany.name}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCompanyMenuOpen(false);
                    setStatusMenuOpen(false);
                  }}
                  aria-label="Close sidebar"
                  className="size-9 rounded-full bg-[#F2F0EC] hover:bg-[#E7E4DE] text-[#5A564F] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <CloseCircleLinear size={19} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-5">
                {/* Gmail-Style Status Changer at Top */}
                <div className="space-y-2">
                  <p className="px-2 text-[10px] font-mono font-bold uppercase tracking-wider text-[#8A857D]">
                    Status
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatusMenuOpen((v) => !v)}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-white border border-[#ECE9E3] shadow-2xs flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <span
                        className={`size-2.5 rounded-full shrink-0 ${
                          data?.trentStatus.tone === "busy"
                            ? "bg-[#DF6D2D]"
                            : data?.trentStatus.tone === "regional"
                            ? "bg-[#8A857D]"
                            : data?.trentStatus.tone === "onsite"
                            ? "bg-[#232220]"
                            : "bg-emerald-500"
                        }`}
                      />
                      <span className="text-xs font-extrabold text-[#232220] truncate">
                        {data?.trentStatus.label || "Adelaide"}
                      </span>
                      <span className="text-[11px] font-medium text-[#8A857D] truncate">
                        · {data?.trentStatus.detail || "Available"}
                      </span>
                    </span>
                    <AltArrowDownLinear
                      size={14}
                      className={`text-[#6E6A63] shrink-0 transition-transform ${
                        statusMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {statusMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden space-y-1 pt-0.5"
                      >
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
                              className={`w-full px-3.5 py-2.5 rounded-xl text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                active
                                  ? "bg-[#EFECE7] text-[#232220]"
                                  : "hover:bg-[#F2F0EC] text-[#6E6A63]"
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`size-2 rounded-full shrink-0 ${
                                    preset.tone === "busy"
                                      ? "bg-[#DF6D2D]"
                                      : preset.tone === "regional"
                                      ? "bg-[#8A857D]"
                                      : preset.tone === "onsite"
                                      ? "bg-[#232220]"
                                      : "bg-emerald-500"
                                  }`}
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-[#232220] truncate">
                                    {preset.label}
                                  </p>
                                  <p className="text-[10px] text-[#8A857D] truncate">
                                    {preset.detail}
                                  </p>
                                </div>
                              </div>
                              {active && (
                                <CheckCircleBold size={15} className="text-[#232220] shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Divider */}
                <div className="border-t border-[#ECE9E3]" />

                {/* Workspaces List Below */}
                <div className="space-y-2">
                  <div className="px-2 flex items-center justify-between">
                    <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#8A857D]">
                      Workspaces
                    </p>
                    <span className="text-[10px] text-[#9A958C]">Swipe logo to switch</span>
                  </div>

                  <div className="space-y-1.5">
                    {COMPANY_WORKSPACES.map((comp) => {
                      const active = comp.id === activeCompany.id;
                      const projCount = (data?.projects || []).filter(
                        (p) => (p.companyId || "tk_turf") === comp.id
                      ).length;
                      return (
                        <button
                          key={comp.id}
                          type="button"
                          onClick={() => switchCompany(comp.id)}
                          className={`w-full p-3 rounded-2xl text-left flex items-center gap-3 transition-colors cursor-pointer ${
                            active
                              ? "bg-white border border-[#232220]/15 shadow-[0_4px_14px_rgba(32,29,24,0.05)]"
                              : "hover:bg-[#F2F0EC] border border-transparent"
                          }`}
                        >
                          <CompanyLogoMark companyId={comp.id} size="md" />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-extrabold text-[#232220] truncate">
                              {comp.name}
                            </p>
                            <p className="text-[11px] text-[#6E6A63] truncate">{comp.tagline}</p>
                            <p className="text-[10px] font-mono text-[#8A857D] mt-0.5">
                              {projCount}{" "}
                              {comp.id === "tk_rentals"
                                ? projCount === 1
                                  ? "tenant"
                                  : "tenants"
                                : projCount === 1
                                ? "project"
                                : "projects"}
                            </p>
                          </div>
                          {active && (
                            <CheckCircleBold size={17} className="text-[#2FA05E] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Drawer Footer: Settings + View Live Website */}
              <div className="p-4 border-t border-[#ECE9E3] space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setCompanyMenuOpen(false);
                    setStatusMenuOpen(false);
                    setActiveTab("settings");
                  }}
                  className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-[#F2F0EC] border border-[#ECE9E3] text-xs font-bold text-[#232220] flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <span className="size-7 rounded-lg bg-[#1C1C1C] text-white flex items-center justify-center">
                      <SettingsMinimalisticBold size={15} />
                    </span>
                    <span>Settings</span>
                  </span>
                  <ArrowRightLinear size={15} />
                </button>
                {!isRentalWorkspace && (
                  <Link
                    href="/"
                    onClick={() => setCompanyMenuOpen(false)}
                    className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-[#F2F0EC] border border-[#ECE9E3] text-xs font-bold text-[#232220] flex items-center justify-between transition-colors"
                  >
                    <span>View Live Website</span>
                    <ArrowRightLinear size={15} />
                  </Link>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SHARED PROJECT VOICE RECORDING MODAL (FIGMA MONOCHROME RIPPLE DESIGN — CHAT VOICE STAYS SLACK-STYLE) */}
      <AnimatePresence>
        {projectVoicePopupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-label="Voice Assistant"
            className="fixed inset-0 z-[65] bg-black/20 backdrop-blur-[3px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 8 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="w-full max-w-[368px] bg-white rounded-[24px] p-4 shadow-[0_24px_60px_rgba(28,26,23,0.18)] flex flex-col items-center gap-6"
            >
              {/* Header: Contextual Title + Dark Circular Close Button */}
              <div className="w-full flex items-center justify-between pl-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <h3 className="text-[20px] font-semibold tracking-tight text-[#1E1E1E] leading-none truncate">
                    {projectVoiceRecording
                      ? "Voice Assistant"
                      : projectVoiceBusy
                      ? "Transcribing..."
                      : "Updating Project"}
                  </h3>
                  {projectVoiceRecording && (
                    <span className="px-2 py-0.5 rounded-full bg-[#F2F2F2] text-[11px] font-mono font-semibold text-[#5D5D5D] tabular-nums">
                      {formatTimer(projectVoiceSeconds)}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={cancelProjectVoicePopup}
                  aria-label="Close voice assistant"
                  className="size-9 rounded-full bg-[#3D3D3D] hover:bg-[#1E1E1E] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              </div>

              {/* Center Concentric Monochrome Ripple Orb (Live Speaking Response) */}
              <div className="relative size-[264px] flex items-center justify-center shrink-0">
                {/* Ring 4 (Outermost) */}
                <motion.div
                  animate={
                    projectVoiceRecording
                      ? { scale: [1, 1.07, 0.98, 1.04, 1], opacity: [0.55, 0.8, 0.5, 0.72, 0.55] }
                      : { scale: [1, 1.03, 1], opacity: [0.45, 0.65, 0.45] }
                  }
                  transition={{ repeat: Infinity, duration: 2.1, ease: "easeInOut" }}
                  className="absolute size-[264px] rounded-full bg-[#E8E8E8]"
                />
                {/* Ring 3 */}
                <motion.div
                  animate={
                    projectVoiceRecording
                      ? { scale: [1, 1.08, 0.97, 1.05, 1], opacity: [0.65, 0.9, 0.6, 0.85, 0.65] }
                      : { scale: [1, 1.04, 1], opacity: [0.55, 0.75, 0.55] }
                  }
                  transition={{ repeat: Infinity, duration: 1.75, delay: 0.15, ease: "easeInOut" }}
                  className="absolute size-[202px] rounded-full bg-[#D5D5D5]"
                />
                {/* Ring 2 */}
                <motion.div
                  animate={
                    projectVoiceRecording
                      ? { scale: [1, 1.1, 0.96, 1.06, 1], opacity: [0.75, 0.96, 0.7, 0.9, 0.75] }
                      : { scale: [1, 1.05, 1], opacity: [0.65, 0.85, 0.65] }
                  }
                  transition={{ repeat: Infinity, duration: 1.4, delay: 0.25, ease: "easeInOut" }}
                  className="absolute size-[138px] rounded-full bg-[#BFBFBF]"
                />
                {/* Ring 1 (Innermost) */}
                <motion.div
                  animate={
                    projectVoiceRecording
                      ? { scale: [1, 1.12, 0.96, 1.08, 1] }
                      : { scale: [1, 1.06, 1] }
                  }
                  transition={{ repeat: Infinity, duration: 1.1, delay: 0.1, ease: "easeInOut" }}
                  className="absolute size-[82px] rounded-full bg-[#A8A8A8]"
                />

                {/* Center Dark Waveform Button (Tap to Finish & Apply) */}
                <button
                  type="button"
                  onClick={toggleProjectVoiceAutoFill}
                  disabled={!projectVoiceRecording}
                  aria-label="Stop speaking and apply"
                  className="relative z-10 size-12 rounded-full bg-[#3D3D3D] hover:bg-[#1E1E1E] border border-[#E7E7E7] text-white flex items-center justify-center gap-[3px] shadow-md cursor-pointer transition-transform active:scale-95 disabled:opacity-75"
                >
                  {[0, 1, 2, 3, 4].map((bar) => (
                    <motion.span
                      key={bar}
                      animate={
                        projectVoiceRecording
                          ? {
                              height:
                                bar === 2
                                  ? [10, 20, 12, 22, 10]
                                  : bar === 1 || bar === 3
                                  ? [7, 16, 8, 15, 7]
                                  : [5, 11, 6, 10, 5],
                            }
                          : { height: [6, 12, 6] }
                      }
                      transition={{
                        repeat: Infinity,
                        duration: projectVoiceRecording ? 0.75 : 1.1,
                        delay: bar * 0.1,
                        ease: "easeInOut",
                      }}
                      className="w-[2px] rounded-full bg-white"
                    />
                  ))}
                </button>
              </div>

              {/* Contextual Fading-Tone Prompt Quote (Like Figma) */}
              <div className="px-3 text-center space-y-1">
                {projectVoiceRecording ? (
                  !projectModalOpen && openProjectId ? (
                    <p className="text-[16px] font-light leading-[25px] text-[#1E1E1E]">
                      “Add field note,{" "}
                      <span className="text-[#888888]">Clegg CIV,</span>{" "}
                      <span className="text-[#5D5D5D]">moisture</span>{" "}
                      <span className="text-[#CCCCCC]">or update”</span>
                    </p>
                  ) : (
                    <p className="text-[16px] font-light leading-[25px] text-[#1E1E1E]">
                      “Speak client name,{" "}
                      <span className="text-[#888888]">contract value,</span>{" "}
                      <span className="text-[#5D5D5D]">start date</span>{" "}
                      <span className="text-[#CCCCCC]">&amp; wickets”</span>
                    </p>
                  )
                ) : (
                  <p className="text-[16px] font-light leading-[25px] text-[#1E1E1E]">
                    “Applying your{" "}
                    <span className="text-[#888888]">spoken updates</span>{" "}
                    <span className="text-[#CCCCCC]">now...”</span>
                  </p>
                )}
              </div>

              {/* Footer: Left Keyboard (Type Instead) + Center Tap Hint + Right Restart */}
              <div className="w-full flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    cancelProjectVoicePopup();
                    setProjectAiChatOpen(true);
                  }}
                  aria-label="Type with AI instead"
                  title="Type with AI instead"
                  className="size-9 rounded-full bg-[#3D3D3D] hover:bg-[#1E1E1E] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2.5" y="4.5" width="15" height="11" rx="2.5" />
                    <path d="M5.5 8.5h1M9.5 8.5h1M13.5 8.5h1M6.5 12h7" />
                  </svg>
                </button>

                {projectVoiceRecording && (
                  <button
                    type="button"
                    onClick={toggleProjectVoiceAutoFill}
                    className="px-3.5 py-1.5 rounded-full bg-[#F4F3F0] hover:bg-[#EAE7E1] text-[11px] font-semibold text-[#3D3D3D] cursor-pointer transition-colors"
                  >
                    Tap orb when done
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    cancelProjectVoicePopup();
                    setTimeout(() => {
                      toggleProjectVoiceAutoFill();
                    }, 120);
                  }}
                  aria-label="Restart voice recording"
                  title="Restart voice recording"
                  className="size-9 rounded-full bg-[#3D3D3D] hover:bg-[#1E1E1E] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <RestartBold size={15} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

              {/* SHARED AI PROJECT / TENANT ASSISTANT CHAT SHEET */}
      <SpringSheet
        open={projectAiChatOpen}
        onClose={() => setProjectAiChatOpen(false)}
        title={isRentalWorkspace ? "Trent AI · Tenant Assistant" : "Trent AI · Project Assistant"}
        subtitle={
          !projectModalOpen && openProjectId
            ? isRentalWorkspace
              ? "Ask AI to update rent, due date, or add a note"
              : "Ask AI to update metrics or log notes on this project"
            : "Tell AI the details and it will fill the form live"
        }
      >
        <div className="space-y-3.5">
          <div className="max-h-60 overflow-y-auto space-y-2 rounded-2xl bg-[#F4F3EF] p-3">
            {projectAiMessages.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                  m.role === "trent"
                    ? "bg-[#232220] text-white ml-8"
                    : "bg-white text-[#232220] mr-6 shadow-2xs"
                }`}
              >
                {m.text}
              </div>
            ))}
            {projectAiBusy && (
              <div className="inline-block rounded-2xl px-3.5 py-2 bg-white text-xs text-[#8A857D]">
                Updating project...
              </div>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
            {(isRentalWorkspace
              ? !projectModalOpen && openProjectId
                ? [
                    "Update rent to $700/wk",
                    "Set next due date to 2026-12-28",
                    "Log note: Plumber booked for Tuesday",
                  ]
                : [
                    "Olivia Chen, 8 King St Norwood, $590/wk due 24 Dec",
                    "Bond $2360, fortnightly rent $1180",
                    "Phone 0421 550 198, status Paid",
                  ]
              : !projectModalOpen && openProjectId
              ? [
                  "Update Clegg to 335 GM and moisture 22%",
                  "Log note: Pitch rolled and ready for Saturday",
                  "Update invoiced amount to $35,000",
                ]
              : [
                  "Scotch College, $45k Season Retainer, 6 wickets",
                  "Set Clegg 330 GM, moisture 23%, cut 7mm",
                  "Assign MC22 mower and 1.5T roller",
                ]
            ).map((sample) => (
              <button
                key={sample}
                type="button"
                disabled={projectAiBusy}
                onClick={() => void applyProjectAiExtraction(sample, true)}
                className="px-3 py-1.5 rounded-full bg-[#F4F3F0] hover:bg-[#1C1C1C] hover:text-white text-[#1C1C1C] text-[11px] font-semibold shrink-0 cursor-pointer transition-colors"
              >
                {sample}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void applyProjectAiExtraction(projectAiInput, true);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={projectAiInput}
              onChange={(e) => setProjectAiInput(e.target.value)}
              placeholder={
                !projectModalOpen && openProjectId
                  ? "Type or tap Speak to update project..."
                  : "Type or tap Speak to fill project..."
              }
              className="flex-1 min-w-0 min-h-[44px] bg-[#F4F3EF] focus:bg-white border border-zinc-200/80 rounded-full px-4 text-sm outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setProjectAiChatOpen(false);
                void toggleProjectVoiceAutoFill();
              }}
              aria-label="Speak to AI"
              title="Speak to AI"
              className="size-11 rounded-full bg-[#F2C94C] hover:bg-[#E7BC39] text-[#1C1C1C] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <MicrophoneBold size={18} />
            </button>
            <button
              type="submit"
              disabled={!projectAiInput.trim() || projectAiBusy}
              aria-label="Send to AI"
              className="size-11 rounded-full bg-[#232220] hover:bg-black disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer"
            >
              <PlainBold size={18} />
            </button>
          </form>
        </div>
      </SpringSheet>
    </div>
  );
}
