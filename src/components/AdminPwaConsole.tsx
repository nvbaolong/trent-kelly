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

type CompanyWorkspaceId = "tk_turf" | "tk_machinery" | "tk_academy";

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
];

function CompanyLogoMark({
  companyId,
  size = "md",
}: {
  companyId: CompanyWorkspaceId;
  size?: "sm" | "md" | "lg";
}) {
  const dim = size === "sm" ? "size-8 rounded-xl" : size === "lg" ? "size-11 rounded-2xl" : "size-10 rounded-2xl";
  if (companyId === "tk_machinery") {
    return (
      <span
        className={`${dim} bg-[#1F5E3B] text-white flex items-center justify-center shrink-0 shadow-2xs ring-2 ring-white`}
      >
        <svg viewBox="0 0 28 28" className="size-5" fill="none">
          <rect x="4" y="13" width="20" height="8" rx="3" stroke="#A3E6B8" strokeWidth="2.2" />
          <path d="M8 13V8.5C8 7.1 9.1 6 10.5 6H17.5C18.9 6 20 7.1 20 8.5V13" stroke="white" strokeWidth="2.2" />
          <circle cx="9.5" cy="17" r="1.5" fill="white" />
          <circle cx="18.5" cy="17" r="1.5" fill="white" />
        </svg>
      </span>
    );
  }
  if (companyId === "tk_academy") {
    return (
      <span
        className={`${dim} bg-[#1F4A78] text-white flex items-center justify-center shrink-0 shadow-2xs ring-2 ring-white`}
      >
        <svg viewBox="0 0 28 28" className="size-5" fill="none">
          <path d="M9 7V21M14 7V21M19 7V21" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M7.5 7H20.5" stroke="#F8DC6C" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  return (
    <span
      className={`${dim} bg-[#1E1D1B] text-white flex items-center justify-center shrink-0 shadow-2xs ring-2 ring-white`}
    >
      <svg viewBox="0 0 28 28" className="size-5" fill="none">
        <rect x="6" y="4.5" width="16" height="19" rx="3.5" stroke="#F2C94C" strokeWidth="2.1" />
        <path d="M9.5 10.5H18.5M9.5 17.5H18.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
        <circle cx="14" cy="14" r="1.6" fill="#F2C94C" />
      </svg>
    </span>
  );
}

const TRENT_STATUS_PRESETS = [
  { id: "adelaide", label: "Adelaide", detail: "Available", tone: "available" as const },
  { id: "onsite", label: "On-Site", detail: "Replies evening", tone: "onsite" as const },
  { id: "regional", label: "Regional", detail: "Patchy signal", tone: "regional" as const },
  { id: "matchprep", label: "Match Prep", detail: "Limited", tone: "busy" as const },
];

type MainTab = "home" | "inbox" | "schedule" | "business" | "settings" | "notifications";
type InboxChannel = "chat" | "email" | "linkedin";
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
  projects?: ProjectRecord[];
  dailyChecklist?: Array<{
    id: string;
    source: "chat" | "email" | "linkedin" | "booking" | "quote" | "custom";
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
  contractType: "Season Retainer" | "Fixed Contract" | "Advisory + Supply" | "Tournament Prep";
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
  const [baseTodayIso, setBaseTodayIso] = useState<string>("");
  const [calMonthOffset, setCalMonthOffset] = useState<number>(0);
  const [fullCalExpanded, setFullCalExpanded] = useState<boolean>(false);
  const [showAddTaskDrawer, setShowAddTaskDrawer] = useState<boolean>(false);
  const [editingQuote, setEditingQuote] = useState<QuoteRecord | null>(null);
  const [quoteModalStatus, setQuoteModalStatus] = useState<"new" | "quoted" | "won">("quoted");
  const [projectFilter, setProjectFilter] = useState<"all" | "active" | "proposal" | "completed">("all");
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

  const switchCompany = useCallback((nextId: CompanyWorkspaceId, showToast = false) => {
    setActiveCompanyId(nextId);
    setCompanyMenuOpen(false);
    setOpenProjectId(null);
    setProjectModalOpen(false);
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
      setAiMessages((prev) => [
        ...prev,
        { id: `a_${Date.now()}`, role: "ai", text: replyText, actions },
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

  const openInboxThread = (channel: "chat" | "email" | "linkedin", id: string) => {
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
    source: "chat" | "email" | "linkedin" | "booking" | "quote" | "custom",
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
    await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_custom_todo",
        title: newTodoTitle.trim(),
        category: newTodoCategory,
        priority: newTodoPriority,
      }),
    });
    setNewTodoTitle("");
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

  const isSubPageWithBack =
    activeTab === "notifications" ||
    (activeTab === "inbox" && Boolean(activeChat || activeEmail || activeLinkedIn)) ||
    (activeTab === "business" && (Boolean(openProjectId) || projectModalOpen));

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
      cardStyle: "bg-white border border-red-400",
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
      cardStyle: "bg-white border border-red-400",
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
      cardStyle: "bg-white border border-red-400",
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
      cardStyle: "bg-white border border-sky-400",
      ctaLabel: "View Quote",
      onTap: () => {
        setAiModalOpen(false);
        setActiveTab("business");
        setBusinessSubTab("quotes");
      },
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

  // Helper for gentle soft pastel card & bar styles across To-Do, Home & Schedule
  const getTaskPastelTheme = (
    source: "chat" | "email" | "linkedin" | "booking" | "quote" | "custom",
    priority: "urgent" | "later",
    done: boolean
  ) => {
    if (done) {
      return {
        card: "bg-[#F6F5F2] border-white",
        bar: "bg-[#CFCBC3]",
        chip: "bg-[#E7E4DE] text-[#6E6A63]",
      };
    }
    if (priority === "urgent") {
      return {
        card: "bg-[#FFF1EE] border-[#FCDAD4]",
        bar: "bg-[#E54D3E]",
        chip: "bg-[#E54D3E] text-white",
      };
    }
    if (source === "chat" || source === "email" || source === "linkedin") {
      return {
        card: "bg-[#EFF6FD] border-[#DCEBFA]",
        bar: "bg-[#3B82C4]",
        chip: "bg-[#3B82C4] text-white",
      };
    }
    if (source === "booking") {
      return {
        card: "bg-[#FFF5EA] border-[#FAE4CC]",
        bar: "bg-[#E6822E]",
        chip: "bg-[#E6822E] text-white",
      };
    }
    if (source === "quote") {
      return {
        card: "bg-[#FFF9E6] border-[#F7E8B5]",
        bar: "bg-[#D99B16]",
        chip: "bg-[#D99B16] text-white",
      };
    }
    return {
      card: "bg-[#EEF9F1] border-[#D6EFE0]",
      bar: "bg-[#2FA05E]",
      chip: "bg-[#2FA05E] text-white",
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
      badge: data?.counters.needsReply || 0,
    },
    {
      id: "schedule",
      label: "Schedule",
      icon: <CalendarMarkBold size={19} />,
      badge: data?.checklistSummary?.remaining || 0,
    },
    {
      id: "business",
      label: "Projects",
      icon: <CaseRoundMinimalisticBold size={19} />,
      badge: workspaceProjects.filter((p) => p.status === "active").length,
    },
    {
      id: "settings",
      label: "Settings",
      icon: <SettingsMinimalisticBold size={19} />,
    },
  ];

  // Live Notifications feed (separate from Inbox)
  const notificationItems: Array<{
    id: string;
    category: "Live Chat" | "Email" | "LinkedIn" | "Schedule" | "Quote";
    title: string;
    subtitle: string;
    time: string;
    accentBg: string;
    accentText: string;
    dotColor: string;
    onOpen: () => void;
  }> = [];

  if (data) {
    for (const c of data.conversations.filter((x) => x.unreadByTrent > 0)) {
      const name = c.visitorName || `Visitor · ${c.id.slice(-5)}`;
      const lastMsg = c.messages[c.messages.length - 1]?.content || "New website enquiry";
      notificationItems.push({
        id: `notif_chat_${c.id}`,
        category: "Live Chat",
        title: `New chat from ${name}`,
        subtitle: lastMsg,
        time: c.updatedAt,
        accentBg: "bg-[#EFF6FD]",
        accentText: "text-[#2B72B8]",
        dotColor: "bg-[#3B82C4]",
        onOpen: () => openInboxThread("chat", c.id),
      });
    }
    for (const em of data.emails.filter((x) => x.status === "unread")) {
      notificationItems.push({
        id: `notif_email_${em.id}`,
        category: "Email",
        title: `${em.fromName} · ${em.subject}`,
        subtitle: em.organization,
        time: em.updatedAt,
        accentBg: "bg-[#FFF1EE]",
        accentText: "text-[#D93D2E]",
        dotColor: "bg-[#E54D3E]",
        onOpen: () => openInboxThread("email", em.id),
      });
    }
    for (const li of data.linkedin.filter((x) => x.status === "unread")) {
      notificationItems.push({
        id: `notif_li_${li.id}`,
        category: "LinkedIn",
        title: `Message from ${li.senderName}`,
        subtitle: li.company,
        time: li.updatedAt,
        accentBg: "bg-[#FFF9E6]",
        accentText: "text-[#B5790A]",
        dotColor: "bg-[#D99B16]",
        onOpen: () => openInboxThread("linkedin", li.id),
      });
    }
    for (const q of data.quotes.filter((x) => x.status === "new")) {
      notificationItems.push({
        id: `notif_quote_${q.id}`,
        category: "Quote",
        title: `New POA Quote · ${q.organization}`,
        subtitle: `${q.name} · ${q.items.join(", ")}`,
        time: q.createdAt,
        accentBg: "bg-[#FFF5EA]",
        accentText: "text-[#C86A1E]",
        dotColor: "bg-[#E6822E]",
        onOpen: () => {
          setActiveTab("business");
          setBusinessSubTab("quotes");
        },
      });
    }
    for (const b of data.bookings.filter((x) => x.status === "confirmed").slice(0, 3)) {
      notificationItems.push({
        id: `notif_booking_${b.id}`,
        category: "Schedule",
        title: `Upcoming call · ${b.name}`,
        subtitle: `${b.organization} · ${b.date} at ${b.time}`,
        time: b.createdAt,
        accentBg: "bg-[#ECF8F0]",
        accentText: "text-[#22804A]",
        dotColor: "bg-[#2FA05E]",
        onOpen: () => {
          setActiveTab("schedule");
          setSelectedCalDate(b.date);
        },
      });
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

  return (
    <div className="fixed inset-0 bg-[#F4F3EF] text-[#232220] flex flex-col lg:flex-row overflow-hidden overscroll-none">
      {!aiModalOpen && (
        <>
          {/* =====================================================================
              DESKTOP MINIMAL SIDEBAR (>= 1024px) — WARM SOFT STONE STYLE
             ===================================================================== */}
          <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#F8F7F4] border-r border-white/90 h-full overflow-y-auto p-5 justify-between shrink-0">
        <div className="space-y-6">
          {/* Company Workspace Switcher Button (Opens Left Sidebar Drawer) */}
          <div>
            <button
              type="button"
              onClick={() => setCompanyMenuOpen(true)}
              className="w-full p-2 rounded-2xl bg-white hover:bg-[#F2F0EC] border border-white shadow-[0_2px_10px_rgba(32,29,24,0.04)] flex items-center gap-3 text-left transition-colors cursor-pointer"
            >
              <CompanyLogoMark companyId={activeCompany.id} size="md" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-[#232220] leading-tight truncate">
                  {activeCompany.name}
                </p>
                <p className="text-[10px] font-medium text-[#8A857D] truncate mt-0.5">
                  {activeCompany.tagline}
                </p>
              </div>
              <AltArrowDownLinear size={14} className="text-[#6E6A63] shrink-0" />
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
                  className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-colors cursor-pointer ${
                    active ? "text-white" : "text-[#6E6A63] hover:bg-[#EFECE7] hover:text-[#232220]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-stone-nav"
                      transition={{ type: "spring", stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-2xl bg-[#232220]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span
                      className={`relative z-10 text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        active ? "bg-white text-[#232220]" : "bg-[#E7E4DE] text-[#232220]"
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
            className={`w-full py-2.5 px-4 rounded-2xl border text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
              activeTab === "notifications"
                ? "bg-[#232220] border-[#232220] text-white"
                : "bg-white hover:bg-[#F2F0EC] border-white text-[#232220] shadow-2xs"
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
                  : "bg-[#E7E4DE] text-[#6E6A63]"
              }`}
            >
              {notificationCount}
            </span>
          </button>
          <Link
            href="/"
            className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-[#F2F0EC] border border-white text-xs font-semibold text-[#232220] flex items-center justify-between shadow-2xs"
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
            {/* Scrollable Page Header (Not sticky!): Full Greeting on Home, Minimal Title (+ Back) on other pages */}
            {activeTab === "home" ? (
              <header className="pb-4 flex items-center justify-between gap-3">
                <div className="relative flex items-center gap-2.5 min-w-0">
                  {/* Swipeable Gmail-Style Company Logo Switcher (Tap = Dropdown, Swipe = Instant Switch) */}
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
                    <p className="text-sm font-extrabold tracking-tight text-[#232220] leading-tight truncate">
                      {timeGreeting}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="text-[11px] font-bold text-[#5A564F] truncate">
                        {activeCompany.name}
                      </span>
                      <AltArrowDownLinear size={12} className="text-[#6E6A63] shrink-0" />
                    </div>
                  </button>
                </div>

                {/* Right: Notification Count + Bell Icon (opens dedicated Notifications page) */}
                <div className="flex items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("notifications");
                      setOpenThreadId(null);
                    }}
                    aria-label="Open Notifications"
                    className="relative h-10 px-3.5 rounded-full bg-[#FBFaf8] hover:bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.05)] inline-flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <span
                      className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-mono font-extrabold inline-flex items-center justify-center tabular-nums ${
                        notificationCount > 0
                          ? "bg-[#E54D3E] text-white"
                          : "bg-[#E7E4DE] text-[#6E6A63]"
                      }`}
                    >
                      {notificationCount}
                    </span>
                    <BellBingBold size={18} className="text-[#232220]" />
                  </button>
                </div>
              </header>
            ) : (activeTab === "inbox" && (activeChat || activeEmail || activeLinkedIn)) ||
              (activeTab === "business" && (openProjectId || projectModalOpen)) ? null : (
              <header className="pb-3.5 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  {activeTab === "notifications" && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("home")}
                      aria-label="Back to Home"
                      className="size-9 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_4px_14px_rgba(32,29,24,0.04)] flex items-center justify-center text-[#232220] cursor-pointer shrink-0 transition-colors"
                    >
                      <AltArrowLeftLinear size={18} />
                    </button>
                  )}
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#232220] truncate">
                    {activeTab === "inbox"
                      ? "Inbox"
                      : activeTab === "schedule"
                      ? "Schedule"
                      : activeTab === "business"
                      ? "Projects"
                      : activeTab === "settings"
                      ? "Settings"
                      : "Notifications"}
                  </h1>
                </div>

                {activeTab === "business" && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProjectId(null);
                      setProjectForm({
                        ...EMPTY_PROJECT_FORM,
                        startDate: baseTodayIso || new Date().toISOString().slice(0, 10),
                      });
                      setProjectModalOpen(true);
                    }}
                    className="min-h-[38px] px-3.5 rounded-full bg-[#232220] hover:bg-black text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                  >
                    <AddCircleBold size={16} />
                    <span>New Project</span>
                  </button>
                )}
              </header>
            )}
          {isLoading || !data ? (
            <div className="py-24 text-center text-xs text-[#8A857D]">Loading...</div>
          ) : (
            <>
              {/* =============================================================
                  TAB 1: HOME (AI TODAY SUMMARY -> COMPACT CALENDAR -> PASTEL TODAY'S TASK)
                 ============================================================= */}
              {activeTab === "home" && bucket && (
                <div className="space-y-5">
                  {/* 1. AI Today Summary Card (Gentle Sage Pastel + Striped Green Progress Bar) */}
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
                      <div className="bg-[#FBFaf8] rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-4 sm:p-5 space-y-4">
                        <button
                          type="button"
                          onClick={() => setAiModalOpen(true)}
                          className="w-full text-left bg-[#ECF8F0] hover:bg-[#E2F4E8] border border-[#D4ECDC] rounded-[20px] p-3.5 sm:p-4 flex items-center gap-3.5 sm:gap-4 transition-colors cursor-pointer"
                        >
                          <div className="size-14 rounded-2xl bg-white/95 border border-white shadow-2xs overflow-hidden shrink-0 flex items-center justify-center">
                            <img
                              src={imgAiAvatar}
                              alt="Trent AI"
                              className="size-12 object-contain"
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="text-xs font-semibold text-[#288450]">
                              {activeCompany.name} · Today Summary
                            </p>
                            <p className="text-sm sm:text-base font-extrabold text-[#232220] leading-snug">
                              {summary.remaining > 0 ? (
                                <>
                                  {summary.remaining}{" "}
                                  {summary.remaining === 1 ? "task" : "tasks"} left today
                                  {summary.urgentRemaining > 0 ? (
                                    <>
                                      {" "}
                                      ·{" "}
                                      <span className="text-[#E54D3E]">
                                        {summary.urgentRemaining} urgent
                                      </span>{" "}
                                      need attention
                                    </>
                                  ) : (
                                    " · nothing urgent"
                                  )}
                                </>
                              ) : (
                                `All ${summary.total} tasks completed today. Great work, Trent!`
                              )}
                            </p>
                            <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#288450]/85 pt-0.5">
                              <span>Tap for detail</span>
                              <AltArrowRightLinear size={12} />
                            </p>
                          </div>
                        </button>

                        {/* Fresh Mint Striped Progress Bar */}
                        <div className="space-y-2 px-0.5">
                          <div className="relative h-5 rounded-xl bg-[#EAE7E1] flex items-center">
                            <div
                              className="h-full rounded-xl transition-all duration-500 ease-out"
                              style={{
                                width: `${clampedPct}%`,
                                backgroundImage:
                                  "repeating-linear-gradient(-45deg, #49B66D, #49B66D 7px, #68CA88 7px, #68CA88 14px)",
                              }}
                            />
                            <div
                              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-7 rounded-full bg-[#232220] ring-2 ring-white shadow-xs transition-all duration-500 ease-out"
                              style={{
                                left: `${Math.max(2, Math.min(98, clampedPct))}%`,
                              }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-xs font-semibold text-[#8A857D]">
                            <span>
                              {summary.done} of {summary.total} done
                            </span>
                            <span className="font-mono font-bold text-[#288450]">
                              {clampedPct}%
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* 2. Compact Calendar Card on Home (Old Compact 7-Day Strip + Your Day Bar, NOT Full Month!) */}
                  <div className="bg-[#FBFaf8] rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-4 sm:p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#232220]">Your day</span>
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-semibold text-[#6E6A63]">
                          {data.counters.activeBookings} calls ·{" "}
                          {Math.max(0, 5 - data.blackoutDates.length)} open days
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab("schedule")}
                          className="px-2.5 py-1 rounded-full bg-[#EAF6EE] hover:bg-[#DDF0E3] text-[#288450] text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          Full Calendar
                        </button>
                      </div>
                    </div>

                    {/* Fresh Pastel Time-Block Track (8 .. 8) */}
                    <div className="space-y-2">
                      <div className="relative h-9 rounded-xl bg-[#F2F0EC] p-1 grid grid-cols-12 gap-1 items-center">
                        <div className="col-span-2 h-full rounded-lg bg-[#CBE3F7]" title="Morning calls" />
                        <div className="col-span-3 h-full rounded-lg bg-[#FBE7B2]" title="Field & turf focus" />
                        <div className="col-span-1" />
                        <div className="col-span-2 h-full rounded-lg bg-[#C5EBD2]" title="Priority tasks" />
                        <div className="col-span-2 h-full rounded-lg bg-[#FCDAC1]" title="Afternoon slots" />
                        <div className="col-span-2" />
                        <div className="pointer-events-none absolute top-[-3px] bottom-[-3px] left-[36%] w-[2px] bg-[#232220] flex flex-col items-center">
                          <span className="size-2 rounded-full bg-[#232220] -mt-1" />
                        </div>
                      </div>
                      <div className="flex justify-between px-1 text-[10px] font-mono text-[#9A958C]">
                        <span>8</span>
                        <span>10</span>
                        <span>12</span>
                        <span>2</span>
                        <span>4</span>
                        <span>6</span>
                        <span>8</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 pt-0.5 text-[11px] font-medium text-[#6E6A63]">
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2.5 rounded-xs bg-[#3B82C4]" />
                          {data.counters.activeBookings} calls
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2.5 rounded-xs bg-[#D99B16]" />
                          Field focus
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2.5 rounded-xs bg-[#2FA05E]" />
                          {aiSuggestedTodos.length} tasks
                        </span>
                      </div>
                    </div>

                    {/* Compact 7-Day Strip */}
                    <div className="grid grid-cols-7 gap-1.5 pt-1 border-t border-[#ECE9E3]">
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
                            className={`py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                              isSelected
                                ? "bg-[#232220] text-white shadow-xs"
                                : d.isToday
                                ? "bg-[#EAF6EE] text-[#1F6A40] ring-1 ring-[#CDEBD6]"
                                : "bg-[#F4F2EE] text-[#232220] hover:bg-[#ECE9E3]"
                            }`}
                          >
                            <span className="text-[9px] font-semibold opacity-75">
                              {d.dayName}
                            </span>
                            <span className="text-xs font-extrabold">{d.dayNum}</span>
                            <span
                              className={`size-1.5 rounded-full ${
                                isBlackout
                                  ? "bg-[#E54D3E]"
                                  : hasCall
                                  ? isSelected
                                    ? "bg-[#86DC6F]"
                                    : "bg-[#2FA05E]"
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
                          .slice(0, 2)
                          .map((b) => (
                            <div
                              key={b.id}
                              onClick={() => setActiveTab("schedule")}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") setActiveTab("schedule");
                              }}
                              className="px-3.5 py-2.5 rounded-2xl bg-[#FFF6EC] border border-[#F8E5CF] flex items-center justify-between gap-2 cursor-pointer"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-extrabold text-[#232220] truncate">
                                  {b.name}
                                </p>
                                <p className="text-[11px] text-[#B8651B] truncate">
                                  {b.organization}
                                </p>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-[11px] font-mono font-bold text-[#232220]">
                                  {b.date}
                                </p>
                                <p className="text-[10px] font-mono text-[#B8651B]">{b.time}</p>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* 3. "Today's Task" Preview (Gentle Pastel Cards — See All opens To-Do Tab) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <button
                        type="button"
                        onClick={() => setTasksExpanded((v) => !v)}
                        className="inline-flex items-center gap-2 cursor-pointer"
                      >
                        <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#232220]">
                          Today&apos;s Task
                        </h2>
                        <AltArrowDownLinear
                          size={16}
                          className={`text-[#6E6A63] transition-transform ${
                            tasksExpanded ? "" : "-rotate-90"
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab("schedule")}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#6E6A63] hover:text-[#232220] transition-colors cursor-pointer"
                      >
                        <span>See all</span>
                        <AltArrowRightLinear size={14} />
                      </button>
                    </div>

                    {tasksExpanded && (
                      <>
                        {data.dailyChecklist && data.dailyChecklist.length > 0 ? (
                          <div className="space-y-2.5">
                            {data.dailyChecklist.slice(0, 4).map((item) => {
                              const theme = getTaskPastelTheme(
                                item.source,
                                item.priority,
                                item.done
                              );
                              return (
                                <div
                                  key={item.id}
                                  className={`${theme.card} rounded-[24px] border shadow-[0_4px_16px_rgba(32,29,24,0.03)] p-4 flex items-stretch gap-3.5 transition-colors`}
                                >
                                  <span
                                    className={`w-1 rounded-full shrink-0 ${theme.bar}`}
                                  />
                                  <div className="flex-1 min-w-0 space-y-2">
                                    <div className="flex items-start justify-between gap-3">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (
                                            item.source === "chat" ||
                                            item.source === "email" ||
                                            item.source === "linkedin"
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
                                          className={`text-sm sm:text-[15px] font-bold leading-snug ${
                                            item.done
                                              ? "line-through text-[#9A958C]"
                                              : "text-[#232220]"
                                          }`}
                                        >
                                          {item.title}
                                        </p>
                                        <p className="text-xs font-medium text-[#6E6A63] mt-0.5 line-clamp-1">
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
                                            ? "bg-[#232220] text-white"
                                            : "bg-white/80 border-2 border-[#B8B2A8] hover:border-[#232220]"
                                        }`}
                                      >
                                        {item.done && <CheckCircleBold size={15} />}
                                      </button>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 pt-0.5">
                                      <span
                                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold capitalize ${theme.chip}`}
                                      >
                                        {item.done
                                          ? "Done"
                                          : item.priority === "urgent"
                                          ? "Urgent"
                                          : item.source}
                                      </span>
                                      <span className="text-[11px] font-medium text-[#7A756D] inline-flex items-center gap-1 capitalize">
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
                          <div className="bg-[#ECF8F0] rounded-[24px] border border-[#D4ECDC] px-5 py-4 flex items-center gap-3">
                            <CheckCircleBold size={20} className="text-[#2C8D5B]" />
                            <p className="text-sm font-bold text-[#232220]">
                              All caught up — no tasks remaining
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* 3.5. Active Projects Horizontal Scroll Section (View all › opens Projects Tab) */}
                  {(() => {
                    const activeWorkspaceProjects = workspaceProjects.filter(
                      (p) => p.status === "active"
                    );
                    return (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between px-1">
                          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#232220]">
                            Active Projects
                          </h2>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenProjectId(null);
                              setProjectModalOpen(false);
                              setActiveTab("business");
                            }}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#6E6A63] hover:text-[#232220] transition-colors cursor-pointer"
                          >
                            <span>View all</span>
                            <AltArrowRightLinear size={14} />
                          </button>
                        </div>

                        {activeWorkspaceProjects.length > 0 ? (
                          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0">
                            {activeWorkspaceProjects.map((p) => {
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
                                  className="snap-start shrink-0 w-[270px] sm:w-[295px] bg-white rounded-[22px] border border-white shadow-[0_4px_16px_rgba(32,29,24,0.035)] p-4 space-y-2.5 cursor-pointer hover:shadow-[0_8px_22px_rgba(32,29,24,0.06)] transition-shadow"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <h3 className="text-sm font-extrabold text-[#232220] leading-snug truncate">
                                        {p.name}
                                      </h3>
                                      <p className="text-xs font-medium text-[#6E6A63] truncate mt-0.5">
                                        {p.clientName}
                                      </p>
                                    </div>
                                    <span className="px-2.5 py-0.5 rounded-full bg-[#ECF8F0] text-[#22804A] text-[10px] font-bold shrink-0">
                                      Active
                                    </span>
                                  </div>

                                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#6E6A63] pt-0.5">
                                    <span className="font-mono">Start {p.startDate}</span>
                                    <span className="font-mono font-bold text-[#232220]">
                                      ${p.contractValueAud.toLocaleString()}
                                    </span>
                                  </div>

                                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#8A857D] pt-1.5 border-t border-[#F2EFEA]">
                                    <span>
                                      {p.wicketsCount} wickets · {p.cleggCiv} GM · {p.moisturePct}%
                                    </span>
                                    <span className="font-mono font-bold text-[#232220]">
                                      {pct}%
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="bg-white rounded-[22px] border border-white px-5 py-4 flex items-center justify-between gap-3">
                            <p className="text-xs font-semibold text-[#6E6A63]">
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
                              className="px-3 py-1.5 rounded-full bg-[#232220] text-white text-[11px] font-bold shrink-0 cursor-pointer"
                            >
                              + New
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 4. Analytics Row — Gentle Sky & Mint Pastel Accents */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="bg-[#FBFaf8] rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-extrabold text-[#232220]">Website Visitors</p>
                          <p className="text-xs text-[#8A857D]">
                            {bucket.uniqueVisitors} unique · {bucket.pageViews} views
                          </p>
                        </div>
                        <div className="inline-flex p-0.5 rounded-full bg-[#ECE9E3]">
                          {(["today", "week"] as const).map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => setAnalyticsRange(r)}
                              className={`px-3 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                                analyticsRange === r
                                  ? "bg-[#232220] text-white"
                                  : "text-[#6E6A63]"
                              }`}
                            >
                              {r === "today" ? "24h" : "7d"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bg-[#EFF6FD] border border-[#DCEBFA] rounded-[20px] p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-extrabold tracking-tight text-[#232220]">
                            {bucket.uniqueVisitors}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-white text-[#1F8A4D] text-[11px] font-extrabold shadow-2xs">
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
                                <span className="text-[9px] font-bold text-[#6E6A63]">
                                  {loc.count}
                                </span>
                                <div
                                  className={`w-full rounded-xl ${
                                    isPeak ? "bg-[#2B6CB0]" : "bg-[#A9CFF0]"
                                  }`}
                                  style={{
                                    height: `${Math.max(24, (loc.count / maxLocCount) * 100)}%`,
                                  }}
                                />
                                <span className="text-[9px] font-mono text-[#6E6A63] truncate w-full text-center">
                                  {loc.label.split("·")[1]?.trim().slice(0, 6) ||
                                    loc.label.slice(0, 6)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#FBFaf8] rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-5 flex flex-col justify-between space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-extrabold text-[#232220]">
                            Most Visited Pages
                          </h3>
                          <p className="text-xs text-[#8A857D]">
                            {analyticsRange === "today" ? "Today (24h)" : "Past 7 days"}
                          </p>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-[#E9F7EE] text-[#22804A] text-[10px] font-bold">
                          Live
                        </span>
                      </div>
                      <div className="space-y-3">
                        {bucket.topPages.slice(0, 5).map((pg, idx) => {
                          const barPalette = [
                            "bg-[#3BB26B]",
                            "bg-[#4B93D4]",
                            "bg-[#E5A92A]",
                            "bg-[#E6823C]",
                            "bg-[#8B7CE0]",
                          ];
                          return (
                            <div key={pg.label} className="space-y-1.5">
                              <div className="flex justify-between text-xs gap-2">
                                <span className="font-mono text-[#6E6A63] truncate">
                                  {pg.label}
                                </span>
                                <span className="font-mono font-bold text-[#232220]">
                                  {pg.count}
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-[#EFECE7] overflow-hidden">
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
                </div>
              )}

              {/* =============================================================
                  NOTIFICATIONS PAGE (SEPARATE FROM INBOX — OPENED FROM BELL ICON)
                 ============================================================= */}
              {activeTab === "notifications" && (
                <div className="space-y-3">
                  {notificationItems.length === 0 ? (
                    <div className="bg-white rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-10 text-center space-y-2">
                      <CheckCircleBold size={28} className="text-[#2FA05E] mx-auto" />
                      <p className="text-sm font-extrabold text-[#232220]">All caught up</p>
                      <p className="text-xs text-[#8A857D]">
                        No new notifications right now.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-white rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] divide-y divide-[#F0EDE8] overflow-hidden">
                      {notificationItems.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={n.onOpen}
                          className="w-full px-4 py-3.5 text-left flex items-start gap-3 hover:bg-[#FAF9F6] transition-colors cursor-pointer"
                        >
                          <div
                            className={`size-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${n.accentBg} ${n.accentText}`}
                          >
                            <span className={`size-2.5 rounded-full ${n.dotColor}`} />
                          </div>
                          <div className="flex-1 min-w-0 space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${n.accentBg} ${n.accentText}`}
                              >
                                {n.category}
                              </span>
                              <span className="text-[10px] font-mono text-[#9A958C] shrink-0">
                                {timeAgo(n.time)}
                              </span>
                            </div>
                            <p className="text-sm font-extrabold text-[#232220] truncate pt-0.5">
                              {n.title}
                            </p>
                            <p className="text-xs text-[#6E6A63] line-clamp-1">{n.subtitle}</p>
                          </div>
                          <AltArrowRightLinear
                            size={16}
                            className="text-[#9A958C] shrink-0 mt-2.5"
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
                  {!(activeChat || activeEmail || activeLinkedIn) ? (
                    /* ---------- GMAIL INBOX LIST VIEW ---------- */
                    <>
                      {/* Channel Tabs (Chat / Email / LinkedIn) with Unread Counters */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                        {[
                          {
                            id: "chat" as const,
                            label: "Chat",
                            unread: data.conversations.filter((c) => c.unreadByTrent > 0).length,
                            total: data.conversations.length,
                          },
                          {
                            id: "email" as const,
                            label: "Email",
                            unread: data.emails.filter((e) => e.status === "unread").length,
                            total: data.emails.length,
                          },
                          {
                            id: "linkedin" as const,
                            label: "LinkedIn",
                            unread: data.linkedin.filter((l) => l.status === "unread").length,
                            total: data.linkedin.length,
                          },
                        ].map((ch) => {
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
                              className={`min-h-[40px] px-4 rounded-full text-xs font-bold shrink-0 inline-flex items-center gap-2 cursor-pointer transition-colors ${
                                selected
                                  ? "bg-[#232220] text-white shadow-2xs"
                                  : "bg-[#FBFaf8] border border-white text-[#6E6A63] hover:bg-white"
                              }`}
                            >
                              <span>{ch.label}</span>
                              {ch.unread > 0 ? (
                                <span
                                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold leading-none ${
                                    selected
                                      ? "bg-[#E54D3E] text-white"
                                      : "bg-[#FFF1EE] text-[#D93D2E]"
                                  }`}
                                >
                                  {ch.unread}
                                </span>
                              ) : (
                                <span className="text-[10px] font-mono opacity-60">{ch.total}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Gmail-Style Thread List */}
                      <div className="bg-white rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] divide-y divide-[#F0EDE8] overflow-hidden">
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
                                    className={`size-10 rounded-full flex items-center justify-center text-sm font-extrabold shrink-0 ${
                                      isUnread
                                        ? "bg-[#EFF6FD] text-[#2B72B8]"
                                        : "bg-[#F2F0EC] text-[#8A857D]"
                                    }`}
                                  >
                                    {initial}
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-0.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        {isUnread && (
                                          <span className="size-2 rounded-full bg-[#3B82C4] shrink-0" />
                                        )}
                                        <p
                                          className={`text-sm truncate ${
                                            isUnread
                                              ? "font-extrabold text-[#232220]"
                                              : "font-semibold text-[#6E6A63]"
                                          }`}
                                        >
                                          {name}
                                        </p>
                                      </div>
                                      <span
                                        className={`text-[11px] font-mono shrink-0 ${
                                          isUnread
                                            ? "font-bold text-[#2B72B8]"
                                            : "text-[#9A958C]"
                                        }`}
                                      >
                                        {timeAgo(c.updatedAt)}
                                      </span>
                                    </div>
                                    <p
                                      className={`text-xs truncate ${
                                        isUnread
                                          ? "font-bold text-[#232220]"
                                          : "font-medium text-[#6E6A63]"
                                      }`}
                                    >
                                      {c.visitorOrg || "Website Live Chat"}
                                    </p>
                                    <p className="text-xs text-[#8A857D] line-clamp-1">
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
                                        ? "bg-[#ECF8F0] text-[#22804A]"
                                        : "hover:bg-[#F2F0EC] text-[#C8C3BA]"
                                    }`}
                                  >
                                    <CheckCircleBold size={17} />
                                  </button>
                                </div>
                              );
                            })
                          ))}

                        {inboxChannel === "email" &&
                          (data.emails.length === 0 ? (
                            <div className="p-10 text-center text-xs text-[#8A857D]">
                              No emails yet.
                            </div>
                          ) : (
                            data.emails.map((em) => {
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
                                    className={`size-10 rounded-full flex items-center justify-center text-sm font-extrabold shrink-0 ${
                                      isUnread
                                        ? "bg-[#FFF1EE] text-[#D93D2E]"
                                        : "bg-[#F2F0EC] text-[#8A857D]"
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
                                              ? "font-extrabold text-[#232220]"
                                              : "font-semibold text-[#6E6A63]"
                                          }`}
                                        >
                                          {em.fromName}
                                        </p>
                                      </div>
                                      <span
                                        className={`text-[11px] font-mono shrink-0 ${
                                          isUnread
                                            ? "font-bold text-[#D93D2E]"
                                            : "text-[#9A958C]"
                                        }`}
                                      >
                                        {timeAgo(em.updatedAt)}
                                      </span>
                                    </div>
                                    <p
                                      className={`text-xs truncate ${
                                        isUnread
                                          ? "font-bold text-[#232220]"
                                          : "font-medium text-[#6E6A63]"
                                      }`}
                                    >
                                      {em.subject}
                                    </p>
                                    <p className="text-xs text-[#8A857D] line-clamp-1">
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
                                        ? "bg-[#ECF8F0] text-[#22804A]"
                                        : "hover:bg-[#F2F0EC] text-[#C8C3BA]"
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
                                    className={`size-10 rounded-full flex items-center justify-center text-sm font-extrabold shrink-0 ${
                                      isUnread
                                        ? "bg-[#FFF9E6] text-[#B5790A]"
                                        : "bg-[#F2F0EC] text-[#8A857D]"
                                    }`}
                                  >
                                    {initial}
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-0.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5 min-w-0">
                                        {isUnread && (
                                          <span className="size-2 rounded-full bg-[#D99B16] shrink-0" />
                                        )}
                                        <p
                                          className={`text-sm truncate ${
                                            isUnread
                                              ? "font-extrabold text-[#232220]"
                                              : "font-semibold text-[#6E6A63]"
                                          }`}
                                        >
                                          {li.senderName}
                                        </p>
                                      </div>
                                      <span
                                        className={`text-[11px] font-mono shrink-0 ${
                                          isUnread
                                            ? "font-bold text-[#B5790A]"
                                            : "text-[#9A958C]"
                                        }`}
                                      >
                                        {timeAgo(li.updatedAt)}
                                      </span>
                                    </div>
                                    <p
                                      className={`text-xs truncate ${
                                        isUnread
                                          ? "font-bold text-[#232220]"
                                          : "font-medium text-[#6E6A63]"
                                      }`}
                                    >
                                      {li.company}
                                    </p>
                                    <p className="text-xs text-[#8A857D] line-clamp-1">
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
                                        ? "bg-[#ECF8F0] text-[#22804A]"
                                        : "hover:bg-[#F2F0EC] text-[#C8C3BA]"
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
                        : activeEmail
                        ? activeEmail.fromName
                        : activeLinkedIn
                        ? activeLinkedIn.senderName
                        : "Client";
                      const subjectLine = activeChat
                        ? activeChat.visitorOrg || "Website Live Chat"
                        : activeEmail
                        ? activeEmail.subject
                        : activeLinkedIn
                        ? `LinkedIn · ${activeLinkedIn.company}`
                        : "";
                      const channelLabel = activeChat
                        ? "Live Chat"
                        : activeEmail
                        ? "Email"
                        : "LinkedIn";
                      const channelBadge = activeChat
                        ? "bg-[#EFF6FD] text-[#2B72B8]"
                        : activeEmail
                        ? "bg-[#FFF1EE] text-[#D93D2E]"
                        : "bg-[#FFF9E6] text-[#B5790A]";
                      const isDone = activeChat
                        ? activeChat.unreadByTrent === 0
                        : activeEmail
                        ? activeEmail.status === "replied"
                        : activeLinkedIn
                        ? activeLinkedIn.status === "replied"
                        : false;
                      const threadSource = activeChat
                        ? "chat"
                        : activeEmail
                        ? "email"
                        : "linkedin";
                      const threadId = activeChat?.id || activeEmail?.id || activeLinkedIn?.id || "";
                      const latestClientText =
                        activeChat?.messages[activeChat.messages.length - 1]?.content ||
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

                            <div className="flex items-center gap-2">
                              {activeLinkedIn?.profileUrl && (
                                <a
                                  href={activeLinkedIn.profileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[38px] px-3.5 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-2xs inline-flex items-center gap-1 text-[11px] font-bold text-[#232220]"
                                >
                                  <span>Profile ↗</span>
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  handleToggleChecklistItem(threadSource, threadId, !isDone)
                                }
                                className={`min-h-[38px] px-3.5 rounded-full text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                                  isDone
                                    ? "bg-[#ECF8F0] text-[#22804A] border border-[#D4ECDC]"
                                    : "bg-white hover:bg-[#FAF9F6] text-[#232220] border border-white shadow-2xs"
                                }`}
                              >
                                <CheckCircleBold size={15} />
                                <span>{isDone ? "Done" : "Mark Done"}</span>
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
                                  {activeEmail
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
                                  className={`rounded-[22px] p-4 space-y-1.5 border ${
                                    isFromClient
                                      ? "bg-white border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)]"
                                      : m.role === "trent"
                                      ? "bg-[#ECF8F0] border-[#D4ECDC]"
                                      : "bg-[#F8F7F4] border-[#EAE7E1]"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold text-[#232220]">
                                      {who}
                                    </span>
                                    <span className="text-[10px] font-mono text-[#8A857D]">
                                      {timeAgo(m.timestamp)}
                                    </span>
                                  </div>
                                  <p className="text-xs sm:text-sm text-[#232220] leading-relaxed whitespace-pre-wrap">
                                    {m.content}
                                  </p>
                                </div>
                              );
                            })}

                            {activeEmail?.messages.map((m) => {
                              const isFromClient = m.sender === "client";
                              return (
                                <div
                                  key={m.id}
                                  className={`rounded-[22px] p-4 space-y-1.5 border ${
                                    isFromClient
                                      ? "bg-white border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)]"
                                      : "bg-[#ECF8F0] border-[#D4ECDC]"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold text-[#232220]">
                                      {isFromClient ? activeEmail.fromName : "Trent Kelly"}
                                    </span>
                                    <span className="text-[10px] font-mono text-[#8A857D]">
                                      {timeAgo(m.timestamp)}
                                    </span>
                                  </div>
                                  <p className="text-xs sm:text-sm text-[#232220] leading-relaxed whitespace-pre-wrap">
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
                                  className={`rounded-[22px] p-4 space-y-1.5 border ${
                                    isFromClient
                                      ? "bg-white border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)]"
                                      : "bg-[#ECF8F0] border-[#D4ECDC]"
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold text-[#232220]">
                                      {isFromClient ? activeLinkedIn.senderName : "Trent Kelly"}
                                    </span>
                                    <span className="text-[10px] font-mono text-[#8A857D]">
                                      {timeAgo(m.timestamp)}
                                    </span>
                                  </div>
                                  <p className="text-xs sm:text-sm text-[#232220] leading-relaxed whitespace-pre-wrap">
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
                                className="min-h-[34px] px-3 rounded-full bg-[#FFF8DF]/90 hover:bg-[#FFF0BD] border border-[#E5C24F] text-[#9A7209] text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors disabled:opacity-60"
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
                                      opt.hint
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
                                  className="size-10 rounded-full bg-[#EFF6FD] hover:bg-[#DCEBFA] text-[#2B72B8] flex items-center justify-center cursor-pointer transition-colors"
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
                                <CopyButton
                                  text={draftReply}
                                  label="Copy & Open LinkedIn ↗"
                                  copiedLabel="Copied!"
                                  onAfterCopy={() => {
                                    void handleSendReply();
                                    window.open(activeLinkedIn.profileUrl, "_blank", "noopener");
                                  }}
                                  className="!rounded-full !min-h-[40px] !px-5"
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
                  {/* Top Calendar Header Card: Month Dropdown ("December v" / "2026") + 7-Day Strip + Expandable Full Month */}
                  <div className="bg-[#FBFaf8] rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-4 sm:p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      {/* Clickable Month Dropdown Button (toggles Full Month Calendar!) */}
                      <button
                        type="button"
                        onClick={() => setFullCalExpanded((v) => !v)}
                        className="text-left group cursor-pointer"
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <span className="text-2xl font-extrabold tracking-tight text-[#232220] leading-none">
                            {monthGridInfo.monthYearLabel
                              ? monthGridInfo.monthYearLabel.split(" ")[0]
                              : "Schedule"}
                          </span>
                          <AltArrowDownLinear
                            size={18}
                            className={`text-[#6E6A63] transition-transform duration-200 ${
                              fullCalExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                        <p className="text-xs font-semibold text-[#8A857D] mt-1">
                          {monthGridInfo.monthYearLabel
                            ? monthGridInfo.monthYearLabel.split(" ")[1] || "2026"
                            : "2026"}
                          {" · "}
                          <span className="text-[#5A564F]">
                            {fullCalExpanded ? "Hide month" : "Full calendar"}
                          </span>
                        </p>
                      </button>

                      {/* Right Quick Buttons: Block Dates + Add Task */}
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
                              ? "bg-[#FFF1EE] border-[#FCDAD4] text-[#D93D2E]"
                              : "bg-[#EFECE7] border-white text-[#5A564F]"
                          }`}
                        >
                          <CalendarMarkBold size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddTaskDrawer((v) => !v);
                            setShowBlackoutDrawer(false);
                          }}
                          aria-label="Add new task"
                          className={`size-10 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                            showAddTaskDrawer
                              ? "bg-[#232220] border-[#232220] text-white"
                              : "bg-[#ECF8F0] border-[#D4ECDC] text-[#22804A]"
                          }`}
                        >
                          <AddCircleBold size={19} />
                        </button>
                      </div>
                    </div>

                    {/* Default 7-Day Horizontal Week Strip with Multi-Color Dots (Exact Screenshot Style!) */}
                    {!fullCalExpanded && (
                      <div className="grid grid-cols-7 gap-1 text-center">
                        {calendarStrip.map((d) => {
                          const isSelected = selectedCalDate === d.iso;
                          const hasCall = data.bookings.some(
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
                              className="flex flex-col items-center gap-1.5 cursor-pointer group"
                            >
                              <div
                                className={`w-full py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all ${
                                  isSelected
                                    ? "bg-[#232220] text-white shadow-[0_6px_16px_rgba(32,29,24,0.16)]"
                                    : d.isToday
                                    ? "bg-[#EAE6DC] text-[#232220]"
                                    : "text-[#232220] group-hover:bg-[#F2F0EC]"
                                }`}
                              >
                                <span
                                  className={`text-[10px] font-semibold ${
                                    isSelected
                                      ? "text-white/85"
                                      : d.isToday
                                      ? "text-[#232220]"
                                      : "text-[#8A857D]"
                                  }`}
                                >
                                  {d.dayName}
                                </span>
                                <span className="text-sm font-extrabold">{d.dayNum}</span>
                              </div>
                              {/* Multi-colored tiny activity dots below each day */}
                              <div className="h-1.5 flex items-center justify-center gap-0.5">
                                {isBlocked && <span className="size-1.5 rounded-full bg-[#E54D3E]" />}
                                {hasCall && <span className="size-1.5 rounded-full bg-[#232220]" />}
                                {d.isToday && (data.checklistSummary?.urgentRemaining || 0) > 0 && (
                                  <span className="size-1.5 rounded-full bg-[#F59E0B]" />
                                )}
                                {d.isToday && (data.checklistSummary?.remaining || 0) > 0 && (
                                  <span className="size-1.5 rounded-full bg-[#2FA05E]" />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Dropdown Full Month Calendar (toggled by clicking "December v") */}
                    <AnimatePresence initial={false}>
                      {fullCalExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden space-y-3 pt-1 border-t border-[#ECE9E3]"
                        >
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-xs font-bold text-[#6E6A63]">
                              {monthGridInfo.headerShort} · {monthGridInfo.headerWeekday}
                            </span>
                            <div className="flex items-center gap-1">
                              {selectedCalDate && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedCalDate("")}
                                  className="px-2.5 py-1 rounded-full bg-[#EFECE7] text-[#5A564F] text-[10px] font-bold cursor-pointer mr-1"
                                >
                                  All dates
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setCalMonthOffset((m) => m - 1)}
                                aria-label="Previous month"
                                className="size-8 rounded-full hover:bg-[#EFECE7] flex items-center justify-center text-[#6E6A63] cursor-pointer"
                              >
                                <AltArrowLeftLinear size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => setCalMonthOffset((m) => m + 1)}
                                aria-label="Next month"
                                className="size-8 rounded-full hover:bg-[#EFECE7] flex items-center justify-center text-[#6E6A63] cursor-pointer"
                              >
                                <AltArrowRightLinear size={15} />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-7 text-center">
                            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((wd) => (
                              <span
                                key={wd}
                                className="text-[11px] font-medium text-[#9A958C] py-1"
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
                              const hasCall = data.bookings.some(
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
                                        ? "bg-[#232220] text-white font-extrabold"
                                        : isTodayCell
                                        ? "bg-[#EAE6DC] text-[#232220] font-extrabold"
                                        : "text-[#232220] font-semibold hover:bg-[#F2F0EC]"
                                    }`}
                                  >
                                    {cell.day}
                                  </span>
                                  {(hasCall || isBlocked) && (
                                    <span
                                      className={`absolute bottom-0 size-1.5 rounded-full ${
                                        isBlocked ? "bg-[#E54D3E]" : "bg-[#2FA05E]"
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

                    {/* New Task opens as a dedicated SpringSheet popup below */}

                    {/* Collapsible Block Out Weekdays Drawer */}
                    <AnimatePresence initial={false}>
                      {showBlackoutDrawer && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden pt-3 border-t border-[#ECE9E3] space-y-2"
                        >
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A857D]">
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
                                  className={`min-h-[34px] px-3 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                                    isBlocked
                                      ? "bg-[#FFF1EE] border border-[#FCDAD4] text-[#D93D2E] line-through"
                                      : "bg-[#EFECE7] hover:bg-[#E5E1DA] text-[#232220]"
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

                  {/* "To-do list" Header with "X Meetings" + "Y Tasks" Pills (Exact Screenshot Layout!) */}
                  <div className="flex items-center justify-between gap-2 px-1 pt-1">
                    <h2 className="text-base sm:text-lg font-extrabold text-[#232220]">
                      To-do list
                    </h2>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-full bg-[#EFECE7] text-[#5A564F] text-[11px] font-bold">
                        {data.counters.activeBookings} Meetings
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#EFECE7] text-[#4A4742] text-[11px] font-bold">
                        {(data.dailyChecklist || []).filter((i) => !i.done && i.source !== "booking").length}{" "}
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
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                          todoFilter === f.id
                            ? "bg-[#232220] text-white"
                            : "bg-[#FBFaf8] border border-white text-[#6E6A63]"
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

                      // 1. Timed Meetings / Consultations
                      const visibleBookings = data.bookings.filter((b) => {
                        if (b.status === "cancelled") return false;
                        if (selectedCalDate && b.date !== selectedCalDate) return false;
                        if (todoFilter === "pending" || todoFilter === "urgent") {
                          return b.status === "confirmed";
                        }
                        if (todoFilter === "done") return b.status === "completed";
                        return true;
                      });

                      // 2. Non-booking To-Do items (Chats, Emails, LinkedIn, Quotes, Custom Tasks)
                      const visibleTasks = (data.dailyChecklist || []).filter((item) => {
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
                                          ? "bg-[#CFCBC3]"
                                          : "bg-[#3B82C4]";
                                        const labelBadge = isDone
                                          ? "bg-[#EFECE7] text-[#8A857D]"
                                          : "bg-[#EFF6FD] text-[#3B82C4]";
                                        return (
                                          <div
                                            key={b.id}
                                            className="bg-white rounded-[20px] border border-white shadow-[0_6px_20px_rgba(32,29,24,0.045)] p-3.5 flex items-stretch gap-3"
                                          >
                                            {/* Small Vertical Left Bar matching Label Color */}
                                            <span
                                              className={`w-1 rounded-full shrink-0 ${accentBar}`}
                                            />

                                            <div className="flex-1 min-w-0 space-y-2">
                                              <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0 space-y-1">
                                                  <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span
                                                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${labelBadge}`}
                                                    >
                                                      {isDone ? "Completed" : "Meeting"}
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
                                                        className="px-2 py-0.5 rounded-full bg-[#FFF8DF]/80 hover:bg-[#FFF0BD] border border-[#E5C24F] text-[#9A7209] text-[10px] font-extrabold inline-flex items-center gap-0.5 shrink-0 cursor-pointer transition-colors"
                                                      >
                                                        <StarsMinimalisticBold size={10} />
                                                        <span>AI Assist</span>
                                                      </button>
                                                    )}
                                                  </div>
                                                  <p
                                                    className={`text-sm font-extrabold truncate ${
                                                      isDone
                                                        ? "line-through text-[#9A958C]"
                                                        : "text-[#232220]"
                                                    }`}
                                                  >
                                                    Call: {b.name}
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
                                                      ? "bg-[#232220] text-white"
                                                      : "border-2 border-[#C8C3BA] hover:border-[#232220]"
                                                  }`}
                                                >
                                                  {isDone && <CheckCircleBold size={14} />}
                                                </button>
                                              </div>

                                              <p className="text-xs text-[#6E6A63] line-clamp-1">
                                                {b.organization}
                                                {b.notes ? ` · ${b.notes}` : ""}
                                              </p>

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
                                        label: "Done",
                                        bar: "bg-[#CFCBC3]",
                                        pill: "bg-[#EFECE7] text-[#8A857D]",
                                      }
                                    : item.priority === "urgent"
                                    ? {
                                        label: "Urgent",
                                        bar: "bg-[#E54D3E]",
                                        pill: "bg-[#FFF1EE] text-[#D93D2E]",
                                      }
                                    : item.source === "quote"
                                    ? {
                                        label: "Quote",
                                        bar: "bg-[#D99B16]",
                                        pill: "bg-[#FFF9E6] text-[#B5790A]",
                                      }
                                    : item.source === "custom"
                                    ? {
                                        label: "Task",
                                        bar: "bg-[#2FA05E]",
                                        pill: "bg-[#ECF8F0] text-[#22804A]",
                                      }
                                    : {
                                        label: item.source,
                                        bar: "bg-[#3B82C4]",
                                        pill: "bg-[#EFF6FD] text-[#3B82C4]",
                                      };

                                  return (
                                    <div
                                      key={item.id}
                                      className={`rounded-[20px] border p-3.5 shadow-[0_6px_20px_rgba(32,29,24,0.04)] flex items-stretch gap-3 transition-colors ${
                                        item.done
                                          ? "bg-[#F6F5F2] border-white opacity-80"
                                          : "bg-white border-white"
                                      }`}
                                    >
                                      {/* Small Vertical Left Bar matching Label Color */}
                                      <span
                                        className={`w-1 rounded-full shrink-0 ${labelTheme.bar}`}
                                      />

                                      <div className="flex-1 min-w-0 space-y-1.5">
                                        <div className="flex items-start justify-between gap-2">
                                          <div className="min-w-0 space-y-1">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                              <span
                                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold capitalize ${labelTheme.pill}`}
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
                                                  className="px-2 py-0.5 rounded-full bg-[#FFF8DF]/80 hover:bg-[#FFF0BD] border border-[#E5C24F] text-[#9A7209] text-[10px] font-extrabold inline-flex items-center gap-0.5 cursor-pointer transition-colors"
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
                                                  item.source === "linkedin"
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
                                                  item.source === "linkedin"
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
                  TAB 4: PROJECTS (CLIENT · START DATE · CONTRACT · TURF METRICS)
                 ============================================================= */}
              {activeTab === "business" && (() => {
                const projects = workspaceProjects;
                const activeProject = openProjectId
                  ? projects.find((p) => p.id === openProjectId) || null
                  : null;
                const filteredProjects = projects.filter((p) =>
                  projectFilter === "all" ? true : p.status === projectFilter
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
                      bar: "bg-[#2FA05E]",
                      pill: "bg-[#ECF8F0] text-[#22804A]",
                    };
                  }
                  if (status === "proposal") {
                    return {
                      label: "Proposal",
                      bar: "bg-[#D99B16]",
                      pill: "bg-[#FFF9E6] text-[#B5790A]",
                    };
                  }
                  return {
                    label: "Completed",
                    bar: "bg-[#3B82C4]",
                    pill: "bg-[#EFF6FD] text-[#2B72B8]",
                  };
                };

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
                  });
                  setProjectModalOpen(true);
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
                        <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#F0EDE8]">
                          <div className="rounded-2xl bg-[#F8F7F4] p-3 space-y-0.5">
                            <p className="text-[10px] font-bold uppercase text-[#8A857D]">
                              Start Date
                            </p>
                            <p className="text-xs sm:text-sm font-mono font-extrabold text-[#232220]">
                              {activeProject.startDate || "TBD"}
                            </p>
                            {activeProject.targetEndDate && (
                              <p className="text-[10px] font-mono text-[#8A857D]">
                                End: {activeProject.targetEndDate}
                              </p>
                            )}
                          </div>
                          <div className="rounded-2xl bg-[#ECF8F0] p-3 space-y-0.5">
                            <p className="text-[10px] font-bold uppercase text-[#22804A]">
                              Contract Value
                            </p>
                            <p className="text-xs sm:text-sm font-mono font-extrabold text-[#232220]">
                              ${activeProject.contractValueAud.toLocaleString()} AUD
                            </p>
                            <p className="text-[10px] font-semibold text-[#22804A]">
                              Invoiced: ${activeProject.invoicedAud.toLocaleString()} ({invoicePct}%)
                            </p>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <span className="text-[#6E6A63]">Project Completion</span>
                            <span className="font-mono text-[#232220]">{pct}%</span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[#EFECE7] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#2FA05E] transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Business-Specific Cricket Turf & Field Metrics */}
                      <div className="bg-white rounded-[26px] border border-white shadow-[0_6px_24px_rgba(32,29,24,0.04)] p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-extrabold text-[#232220]">
                            Turf &amp; Operations Metrics
                          </h3>
                          <span className="text-[11px] font-semibold text-[#6E6A63]">
                            {activeProject.wicketsCount} Wickets
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          <div className="rounded-2xl bg-[#ECF8F0] border border-[#D4ECDC] p-3 text-center">
                            <p className="text-[10px] font-bold uppercase text-[#22804A]">
                              Clegg Impact
                            </p>
                            <p className="text-base font-mono font-extrabold text-[#232220] mt-0.5">
                              {activeProject.cleggCiv} GM
                            </p>
                          </div>
                          <div className="rounded-2xl bg-[#EFF6FD] border border-[#DCEBFA] p-3 text-center">
                            <p className="text-[10px] font-bold uppercase text-[#2B72B8]">
                              Moisture
                            </p>
                            <p className="text-base font-mono font-extrabold text-[#232220] mt-0.5">
                              {activeProject.moisturePct}%
                            </p>
                          </div>
                          <div className="rounded-2xl bg-[#FFF9E6] border border-[#F7E8B5] p-3 text-center">
                            <p className="text-[10px] font-bold uppercase text-[#B5790A]">
                              Cut Height
                            </p>
                            <p className="text-base font-mono font-extrabold text-[#232220] mt-0.5">
                              {activeProject.cutHeightMm} mm
                            </p>
                          </div>
                          <div className="rounded-2xl bg-[#FFF5EA] border border-[#FAE4CC] p-3 text-center">
                            <p className="text-[10px] font-bold uppercase text-[#C86A1E]">
                              Site Visits
                            </p>
                            <p className="text-base font-mono font-extrabold text-[#232220] mt-0.5">
                              {activeProject.visitsCompleted}/{activeProject.visitsPlanned}
                            </p>
                          </div>
                        </div>
                        <div className="rounded-2xl bg-[#F8F7F4] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#6E6A63]">Equipment</span>
                          <span className="font-semibold text-[#232220] text-right">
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
                                    ? "bg-[#2FA05E] text-white"
                                    : "border-2 border-[#C8C3BA] bg-white"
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

                      {/* Floating Speak Button on Project Detail (Bottom-Right) */}
                      <div className="fixed right-4 bottom-6 z-40">
                        <button
                          type="button"
                          onClick={toggleProjectVoiceAutoFill}
                          disabled={projectVoiceBusy || projectAiBusy}
                          aria-label="Speak to AI about this project"
                          className="size-14 rounded-full bg-[#FFD23F] hover:bg-[#f6c524] text-[#232220] shadow-[0_12px_30px_rgba(32,29,24,0.22)] flex items-center justify-center cursor-pointer active:scale-95 transition-all disabled:opacity-60"
                        >
                          <MicrophoneBold size={24} />
                        </button>
                      </div>
                    </div>
                  );
                }

                /* ---------- NEW / EDIT PROJECT FULL SUB-PAGE (MOBILE-FIRST + PHOTOS + FLOATING AI & SPEAK) ---------- */
                if (projectModalOpen) {
                  return (
                    <div className="space-y-4 pb-24">
                      {/* Top Bar: Back + Title (Left) & AI Avatar Chat Button (Top-Right) */}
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
                          aria-label="Chat with AI to fill project"
                          className="size-11 rounded-full bg-white hover:bg-[#FAF9F6] border border-white shadow-[0_6px_18px_rgba(32,29,24,0.08)] flex items-center justify-center overflow-hidden shrink-0 cursor-pointer active:scale-95 transition-transform"
                        >
                          <img
                            src={imgAiAvatar}
                            alt="Chat with Trent AI"
                            className="size-8 object-contain"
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
                        idleLabel={editingProjectId ? "Save Changes" : "Create Project"}
                        loadingLabel="Saving..."
                        successLabel="Saved!"
                        variant="primary"
                        disabled={!projectForm.name.trim() || !projectForm.clientName.trim()}
                        className="w-full !rounded-full !min-h-[48px]"
                      />

                      {/* Floating Speak Button (Bottom-Right — opens simple animated recording popup) */}
                      <div className="fixed right-4 bottom-6 z-40">
                        <button
                          type="button"
                          onClick={toggleProjectVoiceAutoFill}
                          disabled={projectVoiceBusy || projectAiBusy}
                          aria-label="Speak to auto-fill project"
                          className="size-14 rounded-full bg-[#FFD23F] hover:bg-[#f6c524] text-[#232220] shadow-[0_12px_30px_rgba(32,29,24,0.22)] flex items-center justify-center cursor-pointer active:scale-95 transition-all disabled:opacity-60"
                        >
                          <MicrophoneBold size={24} />
                        </button>
                      </div>
                    </div>
                  );
                }

                /* ---------- PROJECTS LIST VIEW (CLEAN & CALM) ---------- */
                return (
                  <div className="space-y-4">
                    {/* Calm Minimal KPI Strip */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5">
                        <p className="text-[10px] font-bold uppercase text-[#8A857D]">Active</p>
                        <p className="text-xl font-extrabold text-[#232220] mt-0.5">
                          {activeCount}
                        </p>
                        <p className="text-[10px] text-[#8A857D] mt-0.5">
                          {projects.length} total
                        </p>
                      </div>
                      <div className="rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5">
                        <p className="text-[10px] font-bold uppercase text-[#8A857D]">Contracts</p>
                        <p className="text-xl font-extrabold text-[#232220] mt-0.5">
                          {formatAud(totalContractAud)}
                        </p>
                        <p className="text-[10px] text-[#8A857D] mt-0.5">AUD signed</p>
                      </div>
                      <div className="rounded-[20px] bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.03)] p-3.5">
                        <p className="text-[10px] font-bold uppercase text-[#8A857D]">Invoiced</p>
                        <p className="text-xl font-extrabold text-[#232220] mt-0.5">
                          {formatAud(totalInvoicedAud)}
                        </p>
                        <p className="text-[10px] text-[#8A857D] mt-0.5">AUD billed</p>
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
                              ? "bg-[#ECF8F0] text-[#22804A]"
                              : p.status === "proposal"
                              ? "bg-[#F4F3EF] text-[#6E6A63]"
                              : "bg-[#F4F3EF] text-[#5A564F]";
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
                              className="bg-white rounded-[22px] border border-white shadow-[0_4px_16px_rgba(32,29,24,0.035)] p-4 space-y-2.5 cursor-pointer hover:shadow-[0_8px_22px_rgba(32,29,24,0.06)] transition-shadow"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <h3 className="text-sm sm:text-[15px] font-extrabold text-[#232220] leading-snug truncate">
                                    {p.name}
                                  </h3>
                                  <p className="text-xs font-medium text-[#6E6A63] truncate mt-0.5">
                                    {p.clientName}
                                  </p>
                                </div>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${subtleBadge}`}
                                >
                                  {statusLabel}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-2 text-[11px] text-[#6E6A63] pt-0.5">
                                <span className="font-mono">Start {p.startDate}</span>
                                <span className="font-mono font-bold text-[#232220]">
                                  ${p.contractValueAud.toLocaleString()} · {p.contractType}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-2 text-[11px] text-[#8A857D] pt-1 border-t border-[#F2EFEA]">
                                <span>
                                  {p.wicketsCount} wickets · {p.cleggCiv} GM · {p.moisturePct}%
                                </span>
                                <span className="font-mono font-bold text-[#232220]">{pct}%</span>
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
                  {/* 3 Pastel Settings Section Switchers */}
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      {
                        id: "ai" as const,
                        label: "AI & Rules",
                        sub: "Categories & bot",
                        pastel: "bg-[#ECF8F0] border-[#D4ECDC]",
                        icon: <Tuning2Bold size={17} className="text-[#22804A]" />,
                      },
                      {
                        id: "user" as const,
                        label: "User Profile",
                        sub: "Status & contact",
                        pastel: "bg-[#EFECE7] border-white",
                        icon: <UserCircleBold size={17} className="text-[#5A564F]" />,
                      },
                      {
                        id: "suggest" as const,
                        label: "Suggest Edit",
                        sub: "Method & Motion",
                        pastel: "bg-[#FFF9E6] border-[#F7E8B5]",
                        icon: <MagicStick3Bold size={17} className="text-[#9E710B]" />,
                      },
                    ].map((st) => {
                      const active = settingsSubTab === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setSettingsSubTab(st.id)}
                          className={`rounded-[22px] p-3.5 text-left border transition-all cursor-pointer ${
                            active
                              ? `${st.pastel} ring-2 ring-[#232220] shadow-xs`
                              : `${st.pastel} opacity-80 hover:opacity-100`
                          }`}
                        >
                          <div className="size-8 rounded-xl bg-white/90 flex items-center justify-center mb-2">
                            {st.icon}
                          </div>
                          <p className="text-xs sm:text-sm font-extrabold text-[#232220] truncate">
                            {st.label}
                          </p>
                          <p className="text-[10px] font-medium text-[#6E6A63] truncate mt-0.5">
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
                      <div className="bg-[#FBFaf8] border border-white rounded-[26px] p-5 space-y-3.5 shadow-[0_6px_24px_rgba(32,29,24,0.04)]">
                        <div>
                          <h3 className="text-sm font-extrabold text-[#232220]">
                            AI Task &amp; Priority Categories
                          </h3>
                          <p className="text-xs text-[#8A857D] mt-0.5">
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
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ECF8F0] border border-[#D4ECDC] text-xs font-bold text-[#232220]"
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
                        <div className="bg-[#FBFaf8] border border-white rounded-[26px] p-5 space-y-3 shadow-[0_6px_24px_rgba(32,29,24,0.04)]">
                          <h3 className="text-sm font-extrabold text-[#232220]">
                            AI Approved Rules &amp; Answers
                          </h3>
                          <ul className="space-y-2">
                            {data.botControls.approvedAnswers.map((ans, idx) => (
                              <li
                                key={idx}
                                className="p-3 rounded-2xl bg-[#EFECE7]/65 border border-white text-xs text-[#232220] flex justify-between gap-2"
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

                        <div className="bg-[#FBFaf8] border border-white rounded-[26px] p-5 space-y-3 shadow-[0_6px_24px_rgba(32,29,24,0.04)]">
                          <h3 className="text-sm font-extrabold text-[#232220]">
                            Restricted / Blocked Topics
                          </h3>
                          <ul className="space-y-2">
                            {data.botControls.blockedTopics.map((topic, idx) => (
                              <li
                                key={idx}
                                className="p-3 rounded-2xl bg-[#FFF1EE] border border-[#FCDAD4] text-xs font-medium text-[#9E2B1F]"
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
                      <div className="bg-[#FBFaf8] border border-white rounded-[26px] p-5 space-y-3.5 shadow-[0_6px_24px_rgba(32,29,24,0.04)]">
                        <h3 className="text-sm font-extrabold text-[#232220]">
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
                                    ? "bg-[#ECF8F0] border-[#2C8D5B] shadow-2xs"
                                    : "bg-[#F2F0EC] border-transparent hover:bg-[#EAE7E1]"
                                }`}
                              >
                                <p className="text-xs font-extrabold text-[#232220]">
                                  {preset.label}
                                </p>
                                <p className="text-[11px] text-[#6E6A63] mt-0.5">{preset.detail}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-[#FBFaf8] border border-white rounded-[26px] p-5 space-y-3.5 shadow-[0_6px_24px_rgba(32,29,24,0.04)]">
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
                      <div className="bg-[#FBFaf8] border border-white rounded-[26px] p-5 shadow-[0_6px_24px_rgba(32,29,24,0.04)] space-y-4">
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
                              className="bg-[#FBFaf8] border border-white rounded-[22px] p-4 shadow-[0_2px_12px_rgba(32,29,24,0.03)] space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#FFF9E6] text-[#8F6507]">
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
                  className="px-3.5 py-1.5 rounded-full bg-[#FFD23F] hover:bg-[#f6c524] text-[#232220] text-xs font-extrabold cursor-pointer transition-colors"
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

      {/* =====================================================================
          FLOATING FROSTED SOFT STONE BOTTOM DOCK (HIDDEN ON SUB-PAGES WITH BACK)
         ===================================================================== */}
      {!isSubPageWithBack && (
      <div className="lg:hidden absolute bottom-3 inset-x-0 z-40 px-3 flex items-center justify-center pointer-events-none">
        <nav
          aria-label="Mobile Navigation"
          className="pointer-events-auto w-full max-w-[400px] bg-[#FBFaf8]/95 backdrop-blur-xl text-[#232220] rounded-full px-1.5 py-1.5 border border-white shadow-[0_14px_36px_rgba(32,29,24,0.10)] flex items-center justify-between gap-0.5"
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
                  active ? "px-3 text-white shrink-0" : "flex-1 text-[#9E9990] hover:text-[#232220]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-stone-nav-pill"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    className="absolute inset-0 rounded-full bg-[#232220] shadow-xs"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {item.icon}
                  {active && <span className="text-xs font-extrabold">{item.label}</span>}
                </span>
                {item.badge && !active ? (
                  <span className="absolute top-1 right-2 z-20 min-w-4 h-4 px-1 rounded-full bg-[#E54D3E] text-white text-[9px] font-mono font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>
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
        <div className="flex-1 flex flex-col min-h-0 w-full bg-[#F4F3EF] overflow-hidden">
            {/* Top Bar: Home Button on Left with Comfortable Top Safe-Area Breathing Room */}
            <div className="px-4 sm:px-8 pt-4 pb-1.5 flex items-center justify-start max-w-3xl w-full mx-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  cancelSlackRecording();
                  setActiveTab("home");
                  setAiModalOpen(false);
                }}
                aria-label="Go to Home"
                className="size-10 rounded-full bg-[#FBFaf8] hover:bg-white border border-white shadow-[0_4px_14px_rgba(32,29,24,0.06)] flex items-center justify-center text-[#232220] cursor-pointer transition-colors"
              >
                <Home2Bold size={20} />
              </button>
            </div>

            {/* Scrollable Center Body */}
            <div
              className="flex-1 overflow-y-auto overscroll-contain touch-pan-y flex flex-col"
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

              {/* HORIZONTAL SWIPEABLE TASK CAROUSEL (White Fill + Thin Colored Stroke) OR Compact Empty Suggestions */}
              {aiSuggestedTodos.length > 0 ? (
                <div className="w-full max-w-4xl mx-auto pb-3">
                  <div className="flex gap-3.5 overflow-x-auto snap-x snap-mandatory px-6 sm:px-10 py-2 scrollbar-none">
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
                        className={`snap-center shrink-0 w-[245px] sm:w-[270px] rounded-[26px] p-5 flex flex-col justify-between min-h-[186px] shadow-[0_8px_24px_-12px_rgba(0,0,0,0.08)] cursor-pointer active:scale-[0.99] transition-transform ${todo.cardStyle}`}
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

                          <p className="text-base font-extrabold text-[#232220] leading-snug">
                            {todo.title}
                          </p>
                          <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                            {todo.subtitle}
                          </p>
                        </div>

                        <div className="mt-4 w-full min-h-[42px] px-4 rounded-full bg-[#232220] hover:bg-black text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors">
                          <span>{todo.ctaLabel}</span>
                          <AltArrowRightLinear size={14} />
                        </div>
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
                      onFocus={() => {
                        setTimeout(() => {
                          aiScrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
                        }, 150);
                      }}
                      enterKeyHint="send"
                      autoComplete="off"
                      placeholder="Ask Trent AI anything..."
                      className="flex-1 min-w-0 min-h-[46px] bg-[#F4F3EF] focus:bg-white border border-zinc-200/80 focus:border-[#232220] rounded-full px-4 text-sm text-[#232220] outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={startSlackRecording}
                      disabled={isAiThinking}
                      aria-label="Record voice message"
                      className="size-12 rounded-full bg-[#FFD23F] hover:bg-[#f9db63] disabled:opacity-40 text-[#232220] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    >
                      <MicrophoneBold size={20} />
                    </button>
                    <button
                      type="submit"
                      disabled={!aiCommandInput.trim() || isAiThinking}
                      aria-label="Send"
                      className="size-12 rounded-full bg-[#232220] disabled:opacity-40 text-white flex items-center justify-center shrink-0 cursor-pointer"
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
              value={reportForm.moisturePct}
              onChange={(e) => setReportForm({ ...reportForm, moisturePct: e.target.value })}
              placeholder="Moisture %"
              className="min-h-[44px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
            />
            <input
              type="text"
              value={reportForm.cleggCiv}
              onChange={(e) => setReportForm({ ...reportForm, cleggCiv: e.target.value })}
              placeholder="Clegg CIV"
              className="min-h-[44px] bg-[#F2F0EC] rounded-2xl px-4 text-xs outline-none"
            />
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

      {/* NEW TASK POPUP */}
      <SpringSheet
        open={showAddTaskDrawer}
        onClose={() => setShowAddTaskDrawer(false)}
        title="New Task"
        subtitle="Add a task to your Schedule & To-Do list"
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wide text-[#6E6A63]">
              Task Title *
            </label>
            <div className="relative">
              <input
                type="text"
                value={newTodoTitle}
                onChange={(e) => setNewTodoTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newTodoTitle.trim()) {
                    e.preventDefault();
                    void (async () => {
                      await handleAddCustomTodo();
                      setShowAddTaskDrawer(false);
                    })();
                  }
                }}
                placeholder="e.g. Check pitch moisture at Adelaide Oval"
                className="w-full min-h-[46px] bg-[#F4F3EF] focus:bg-white border border-zinc-200/80 rounded-2xl pl-4 pr-12 text-sm text-[#232220] outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() =>
                  startVoiceDictation((t) =>
                    setNewTodoTitle((prev) => (prev ? `${prev} ${t}` : t))
                  )
                }
                aria-label="Dictate task title"
                className="absolute right-2 top-1/2 -translate-y-1/2 size-8 rounded-full bg-white hover:bg-zinc-100 text-[#232220] flex items-center justify-center shadow-2xs cursor-pointer"
              >
                <MicrophoneBold size={15} />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wide text-[#6E6A63]">
              Priority
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setNewTodoPriority("later")}
                className={`min-h-[44px] rounded-2xl text-xs font-extrabold border transition-colors cursor-pointer ${
                  newTodoPriority === "later"
                    ? "bg-[#ECF8F0] border-[#2FA05E] text-[#22804A]"
                    : "bg-[#F4F3EF] border-transparent text-[#6E6A63]"
                }`}
              >
                Normal
              </button>
              <button
                type="button"
                onClick={() => setNewTodoPriority("urgent")}
                className={`min-h-[44px] rounded-2xl text-xs font-extrabold border transition-colors cursor-pointer ${
                  newTodoPriority === "urgent"
                    ? "bg-[#FFF1EE] border-[#E54D3E] text-[#D93D2E]"
                    : "bg-[#F4F3EF] border-transparent text-[#6E6A63]"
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
              {(
                data?.botControls.aiCategories || [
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

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowAddTaskDrawer(false)}
              className="min-h-[46px] px-5 rounded-full bg-[#F4F3EF] hover:bg-[#EAE7E1] text-xs font-bold text-[#5A564F] cursor-pointer"
            >
              Cancel
            </button>
            <LoadingButton
              onClick={async () => {
                await handleAddCustomTodo();
                setShowAddTaskDrawer(false);
              }}
              idleLabel="Create Task"
              loadingLabel="Adding..."
              successLabel="Added!"
              variant="primary"
              disabled={!newTodoTitle.trim()}
              className="flex-1 !rounded-full !min-h-[46px]"
            />
          </div>
        </div>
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
            <div className="rounded-2xl bg-[#FFF9E6] border border-[#F7E8B5] p-3.5 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[#B5790A]">
                Requested Equipment
              </p>
              <p className="text-xs font-semibold text-[#232220]">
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
              className="w-[300px] max-w-[84vw] h-full bg-[#FBFaf8] shadow-2xl border-r border-white flex flex-col overflow-hidden"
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
                              {projCount} {projCount === 1 ? "project" : "projects"}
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

              {/* Drawer Footer */}
              <div className="p-4 border-t border-[#ECE9E3]">
                <Link
                  href="/"
                  onClick={() => setCompanyMenuOpen(false)}
                  className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-[#F2F0EC] border border-[#ECE9E3] text-xs font-bold text-[#232220] flex items-center justify-between transition-colors"
                >
                  <span>View Live Website</span>
                  <ArrowRightLinear size={15} />
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SHARED PROJECT VOICE RECORDING POPUP (WORKS ON BOTH PROJECT DETAIL & NEW/EDIT PROJECT) */}
      <AnimatePresence>
        {projectVoicePopupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[65] bg-black/55 backdrop-blur-xs flex items-center justify-center p-5"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="w-full max-w-xs bg-white rounded-[28px] shadow-2xl border border-white p-6 flex flex-col items-center text-center space-y-5"
            >
              <div className="relative size-24 flex items-center justify-center">
                {projectVoiceRecording && (
                  <>
                    <motion.span
                      animate={{ scale: [1, 1.55], opacity: [0.45, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.4,
                        ease: "easeOut",
                      }}
                      className="absolute inset-0 rounded-full bg-[#FFD23F]"
                    />
                    <motion.span
                      animate={{ scale: [1, 1.3], opacity: [0.55, 0] }}
                      transition={{
                        repeat: Infinity,
                        duration: 1.4,
                        delay: 0.35,
                        ease: "easeOut",
                      }}
                      className="absolute inset-0 rounded-full bg-[#E54D3E]/50"
                    />
                  </>
                )}
                <div
                  className={`relative z-10 size-16 rounded-full flex items-center justify-center shadow-md ${
                    projectVoiceRecording
                      ? "bg-[#E54D3E] text-white"
                      : "bg-[#ECF8F0] text-[#22804A]"
                  }`}
                >
                  {projectVoiceRecording ? (
                    <MicrophoneBold size={28} />
                  ) : (
                    <img
                      src={imgAiAvatar}
                      alt="Trent AI"
                      className="size-11 object-contain animate-pulse"
                    />
                  )}
                </div>
              </div>

              <div className="flex items-center justify-center gap-1.5 h-6">
                {[0, 1, 2, 3, 4].map((i) => (
                  <motion.span
                    key={i}
                    animate={
                      projectVoiceRecording
                        ? { height: [8, 22, 10, 20, 8] }
                        : { height: [8, 14, 8] }
                    }
                    transition={{
                      repeat: Infinity,
                      duration: projectVoiceRecording ? 0.9 : 1.1,
                      delay: i * 0.12,
                      ease: "easeInOut",
                    }}
                    className={`w-1.5 rounded-full ${
                      projectVoiceRecording ? "bg-[#E54D3E]" : "bg-[#2FA05E]"
                    }`}
                  />
                ))}
              </div>

              <div className="space-y-1">
                <p className="text-base font-extrabold text-[#232220]">
                  {projectVoiceRecording
                    ? `Listening · ${formatTimer(projectVoiceSeconds)}`
                    : projectVoiceBusy
                    ? "Transcribing voice..."
                    : "AI is updating project..."}
                </p>
                <p className="text-xs text-[#6E6A63] leading-relaxed">
                  {projectVoiceRecording
                    ? !projectModalOpen && openProjectId
                      ? "Speak turf metrics, updates, or field notes for this project"
                      : "Speak client name, contract value, start date & wickets"
                    : "Applying your spoken updates automatically"}
                </p>
              </div>

              <div className="w-full grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={cancelProjectVoicePopup}
                  className="min-h-[44px] rounded-full bg-[#F4F3EF] hover:bg-[#EAE7E1] text-xs font-bold text-[#5A564F] cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={toggleProjectVoiceAutoFill}
                  disabled={!projectVoiceRecording}
                  className="min-h-[44px] rounded-full bg-[#232220] hover:bg-black disabled:opacity-40 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <StopBold size={14} />
                  <span>{!projectModalOpen && openProjectId ? "Stop & Save" : "Stop & Fill"}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SHARED AI PROJECT ASSISTANT CHAT SHEET (WORKS ON BOTH PROJECT DETAIL & NEW/EDIT PROJECT) */}
      <SpringSheet
        open={projectAiChatOpen}
        onClose={() => setProjectAiChatOpen(false)}
        title="Trent AI · Project Assistant"
        subtitle={
          !projectModalOpen && openProjectId
            ? "Ask AI to update metrics or log notes on this project"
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
            {(!projectModalOpen && openProjectId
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
                className="px-3 py-1.5 rounded-full bg-[#FFF8DF]/90 hover:bg-[#FFF0BD] border border-[#E5C24F] text-[#9A7209] text-[11px] font-bold shrink-0 cursor-pointer transition-colors"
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
                  ? "Update metrics or log a field note..."
                  : "Ask AI to fill client, contract, metrics..."
              }
              className="flex-1 min-w-0 min-h-[44px] bg-[#F4F3EF] focus:bg-white border border-zinc-200/80 rounded-full px-4 text-sm outline-none"
            />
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
