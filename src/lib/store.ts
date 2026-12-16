import { promises as fs } from "fs";
import path from "path";
import { MACHINERY_CATALOG, MachineryItem } from "@/data/machinery";

export const TIME_SLOTS = [
  "09:00 AM",
  "10:30 AM",
  "01:30 PM",
  "03:00 PM",
  "04:30 PM",
] as const;

export type TimeSlot = (typeof TIME_SLOTS)[number];

export interface BookingRecord {
  id: string;
  companyId?: CompanyWorkspaceId;
  date: string; // YYYY-MM-DD
  time: string;
  name: string;
  email: string;
  phone?: string;
  organization: string;
  venueType: string;
  notes?: string;
  source: "chatbot" | "booking_modal" | "pwa";
  status: "confirmed" | "completed" | "cancelled";
  sessionId?: string;
  createdAt: string;
}

export interface QuoteRecord {
  id: string;
  name: string;
  email: string;
  organization: string;
  items: string[];
  notes?: string;
  quotedPrice?: string;
  source: "chatbot" | "machinery_page";
  status: "new" | "quoted" | "won" | "archived";
  sessionId?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "trent";
  content: string;
  timestamp: string;
  metadata?: {
    booking?: BookingRecord;
    quote?: QuoteRecord;
    recommendedSlugs?: string[];
  };
}

export interface ConversationSession {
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

export interface EmailThread {
  id: string;
  companyId?: CompanyWorkspaceId;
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

export interface TenantMessageThread {
  id: string;
  companyId?: CompanyWorkspaceId;
  tenantName: string;
  phone: string;
  property: string;
  status: "unread" | "replied";
  updatedAt: string;
  messages: Array<{
    id: string;
    sender: "client" | "trent";
    body: string;
    timestamp: string;
  }>;
}

export interface LinkedInThread {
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

export interface PageViewRecord {
  id: string;
  path: string;
  country: string;
  region: string;
  city: string;
  visitorId: string;
  timestamp: string;
}

export interface TrentStatus {
  id: string;
  label: string;
  detail: string;
  tone: "available" | "onsite" | "regional" | "busy";
  updatedAt: string;
}

export interface FieldJobRecord {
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

export interface PitchReportRecord {
  id: string;
  venue: string;
  date: string;
  moisturePct: string;
  cleggCiv: string;
  cutHeightMm: string;
  rollingWeight: string;
  notes: string;
  createdAt: string;
}

export interface BotControls {
  approvedAnswers: string[];
  blockedTopics: string[];
  flaggedMessageIds: string[];
  aiCategories?: string[];
}

export interface CustomTodoRecord {
  id: string;
  companyId?: CompanyWorkspaceId;
  title: string;
  category: string;
  priority: "urgent" | "later";
  done: boolean;
  createdAt: string;
}

export interface SiteContentConfig {
  bio: string;
  contactEmail: string;
  contactLocation: string;
  heroTagline: string;
  updatedAt: string;
}

export interface SiteEditRequestRecord {
  id: string;
  section: string;
  request: string;
  recipient: string;
  status: "sent" | "completed";
  createdAt: string;
}

export interface ProjectMilestone {
  id: string;
  label: string;
  done: boolean;
}

export interface ProjectNote {
  id: string;
  body: string;
  createdAt: string;
}

export type CompanyWorkspaceId = "tk_turf" | "tk_machinery" | "tk_academy" | "tk_rentals";

export type RentPeriod = "wk" | "fn" | "mo";
export type RentPaymentStatus = "paid" | "due_soon" | "overdue";

export interface RentPaymentRecord {
  id: string;
  date: string;
  amountAud: number;
  method: string;
  status: "paid" | "late";
}

export interface RentalRepairRecord {
  id: string;
  property: string;
  tenantName: string;
  title: string;
  tradie: string;
  costAud: number;
  status: "open" | "booked" | "done";
  createdAt: string;
}

export interface RentalExpenseRecord {
  id: string;
  property: string;
  category: "SA Water" | "Council Rates" | "Insurance" | "Repairs" | "Strata / ESL" | "Other";
  title: string;
  amountAud: number;
  date: string;
}

export interface RentalUserRecord {
  id: string;
  name: string;
  role: "owner" | "accountant" | "tradie" | "tenant";
  roleLabel: string;
  phone: string;
  email: string;
  property?: string;
  accessActive: boolean;
}

export interface ProjectRecord {
  id: string;
  companyId: CompanyWorkspaceId;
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
  // Simple Rental / Tenant fields (used when companyId === "tk_rentals")
  rentAmountAud?: number;
  rentPeriod?: RentPeriod;
  nextDueDate?: string;
  rentStatus?: RentPaymentStatus;
  bondAud?: number;
  rentHistory?: RentPaymentRecord[];
  photos?: string[];
  milestones: ProjectMilestone[];
  notes: ProjectNote[];
  updatedAt: string;
}

export interface GoogleOAuthRecord {
  email: string;
  name: string;
  picture?: string;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number; // epoch ms
  scope: string;
  connectedAt: string;
}

export interface CrmDatabase {
  conversations: Record<string, ConversationSession>;
  bookings: BookingRecord[];
  quotes: QuoteRecord[];
  emails: EmailThread[];
  linkedin: LinkedInThread[];
  tenantMessages: TenantMessageThread[];
  pageViews: PageViewRecord[];
  machinery: MachineryItem[];
  trentStatus: TrentStatus;
  blackoutDates: string[];
  fieldJobs: FieldJobRecord[];
  pitchReports: PitchReportRecord[];
  botControls: BotControls;
  siteContent: SiteContentConfig;
  siteEditRequests: SiteEditRequestRecord[];
  customTodos: CustomTodoRecord[];
  projects: ProjectRecord[];
  rentalRepairs?: RentalRepairRecord[];
  rentalExpenses?: RentalExpenseRecord[];
  rentalUsers?: RentalUserRecord[];
  googleAuth?: GoogleOAuthRecord | null;
}

const DATA_FILE =
  process.env.VERCEL === "1"
    ? "/tmp/trent-crm.json"
    : path.join(process.cwd(), ".data", "trent-crm.json");

const REDIS_URL =
  process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
const REDIS_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
const REDIS_KEY = "trent_kelly_crm_v1";

let memoryDb: CrmDatabase | null = null;

function createSeedDatabase(): CrmDatabase {
  const now = Date.now();
  const h = (hoursAgo: number) => new Date(now - hoursAgo * 3600_000).toISOString();
  const d = (daysAgo: number) => new Date(now - daysAgo * 86400_000).toISOString();
  const futureWeekday = (daysAhead: number) => {
    const dt = new Date(now + daysAhead * 86400_000);
    while (dt.getDay() === 0 || dt.getDay() === 6) {
      dt.setDate(dt.getDate() + 1);
    }
    return formatDateISO(dt);
  };

  // Realistic baseline analytics over the past 7 days (live pageviews append on top)
  const seedViews: PageViewRecord[] = [
    { id: "pv_1", path: "/", country: "Australia", region: "South Australia", city: "Adelaide", visitorId: "v_101", timestamp: h(1) },
    { id: "pv_2", path: "/machinery", country: "Australia", region: "South Australia", city: "Adelaide", visitorId: "v_101", timestamp: h(1) },
    { id: "pv_3", path: "/machinery/mc22-pro-wicket-cylinder-mower", country: "Australia", region: "Victoria", city: "Melbourne", visitorId: "v_102", timestamp: h(2) },
    { id: "pv_4", path: "/", country: "Australia", region: "Western Australia", city: "Perth", visitorId: "v_103", timestamp: h(3) },
    { id: "pv_5", path: "/machinery", country: "United States", region: "Texas", city: "Dallas", visitorId: "v_104", timestamp: h(4) },
    { id: "pv_6", path: "/", country: "Australia", region: "New South Wales", city: "Sydney", visitorId: "v_105", timestamp: h(5) },
    { id: "pv_7", path: "/machinery/sc18-pro-turf-scarifier-verticutter", country: "Australia", region: "South Australia", city: "Adelaide", visitorId: "v_106", timestamp: h(6) },
    { id: "pv_8", path: "/", country: "United Kingdom", region: "England", city: "London", visitorId: "v_107", timestamp: d(1) },
    { id: "pv_9", path: "/machinery", country: "Australia", region: "Victoria", city: "Geelong", visitorId: "v_108", timestamp: d(1) },
    { id: "pv_10", path: "/machinery/wr-heavy-hydrostatic-pitch-roller", country: "Australia", region: "Queensland", city: "Brisbane", visitorId: "v_109", timestamp: d(2) },
    { id: "pv_11", path: "/", country: "Australia", region: "South Australia", city: "Glenelg", visitorId: "v_110", timestamp: d(2) },
    { id: "pv_12", path: "/machinery/mc22-pro-wicket-cylinder-mower", country: "Australia", region: "South Australia", city: "Adelaide", visitorId: "v_111", timestamp: d(3) },
    { id: "pv_13", path: "/", country: "New Zealand", region: "Auckland", city: "Auckland", visitorId: "v_112", timestamp: d(3) },
    { id: "pv_14", path: "/machinery/tk-pitch-diagnostic-clegg-hammer-suite", country: "United States", region: "Florida", city: "Miami", visitorId: "v_113", timestamp: d(4) },
    { id: "pv_15", path: "/", country: "India", region: "Maharashtra", city: "Mumbai", visitorId: "v_114", timestamp: d(5) },
    { id: "pv_16", path: "/machinery", country: "Australia", region: "Western Australia", city: "Perth", visitorId: "v_115", timestamp: d(5) },
    { id: "pv_17", path: "/", country: "Australia", region: "Victoria", city: "Melbourne", visitorId: "v_116", timestamp: d(6) },
    { id: "pv_18", path: "/machinery/mc26-wide-table-cylinder-mower", country: "Australia", region: "South Australia", city: "Adelaide", visitorId: "v_117", timestamp: d(6) },
  ];

  const seedEmails: EmailThread[] = [
    {
      id: "em_seed_1",
      fromName: "Lachlan Reid",
      fromEmail: "l.reid@stpeters.sa.edu.au",
      organization: "St Peter's College Adelaide",
      subject: "Pre-season wicket block audit & MC26 fleet inquiry",
      status: "unread",
      createdAt: h(3),
      updatedAt: h(3),
      messages: [
        {
          id: "emsg_1",
          sender: "client",
          body: "Hi Trent, we manage 12 turf pitches across two main ovals and are looking to schedule an end-of-winter soil profile audit plus pricing on an MC26 Wide-Cut cylinder mower. Could you share availability for an on-site visit next month?",
          timestamp: h(3),
        },
      ],
    },
    {
      id: "em_seed_2",
      fromName: "David O'Connor",
      fromEmail: "doconnor@cityofcharlessturt.sa.gov.au",
      organization: "Municipal Sports Precinct SA",
      subject: "AFL-to-Cricket multi-sport oval transition plan",
      status: "replied",
      createdAt: d(2),
      updatedAt: d(1),
      messages: [
        {
          id: "emsg_2",
          sender: "client",
          body: "G'day Trent, our council turf team needs guidance on transitioning 4 community squares from winter football traffic to summer grade cricket without compaction shearing.",
          timestamp: d(2),
        },
        {
          id: "emsg_3",
          sender: "trent",
          body: "Hi David, happy to help. Let's start with undisturbed core profiles and a staged rolling & verticutting calendar. I've sent over our initial audit scope.",
          timestamp: d(1),
        },
      ],
    },
    {
      id: "em_rent_1",
      companyId: "tk_rentals",
      fromName: "Adelaide Strata & Community",
      fromEmail: "notices@adelaidestrata.com.au",
      organization: "8/42 Jetty Rd, Glenelg",
      subject: "Q1 Strata levy & gutter clean notice",
      status: "unread",
      createdAt: h(4),
      updatedAt: h(4),
      messages: [
        {
          id: "emsg_r1",
          sender: "client",
          body: "Hi Trent, attached is the Q1 strata notice ($410) for Unit 8, 42 Jetty Rd Glenelg. Common gutter cleaning is booked for next Thursday morning.",
          timestamp: h(4),
        },
      ],
    },
    {
      id: "em_rent_2",
      companyId: "tk_rentals",
      fromName: "CBS SA Bonds Online",
      fromEmail: "bonds@sa.gov.au",
      organization: "14 Osmond Tce, Norwood",
      subject: "Bond receipt #SA-88412 confirmed ($2,720)",
      status: "replied",
      createdAt: d(5),
      updatedAt: d(5),
      messages: [
        {
          id: "emsg_r2",
          sender: "client",
          body: "Residential Tenancies Bond #SA-88412 ($2,720.00) for 14 Osmond Tce, Norwood SA 5067 (Tenants: Emma & Liam Dawson) is lodged and active.",
          timestamp: d(5),
        },
      ],
    },
  ];

  const seedTenantMessages: TenantMessageThread[] = [
    {
      id: "sms_rent_1",
      companyId: "tk_rentals",
      tenantName: "Noah Williams",
      phone: "+61 423 519 840",
      property: "27 King William Rd, Unley",
      status: "unread",
      updatedAt: h(1),
      messages: [
        {
          id: "smsg_1",
          sender: "client",
          body: "Hi Trent, sorry I missed Friday's $620 rent — transferring via PayID tonight as soon as my pay clears.",
          timestamp: h(1),
        },
      ],
    },
    {
      id: "sms_rent_2",
      companyId: "tk_rentals",
      tenantName: "Sophia Nguyen",
      phone: "+61 411 742 308",
      property: "8/42 Jetty Rd, Glenelg",
      status: "unread",
      updatedAt: h(3),
      messages: [
        {
          id: "smsg_2",
          sender: "client",
          body: "Morning Trent, the kitchen mixer tap started dripping slowly. No rush at all, just letting you know.",
          timestamp: h(3),
        },
      ],
    },
    {
      id: "sms_rent_3",
      companyId: "tk_rentals",
      tenantName: "Emma Dawson",
      phone: "+61 412 384 920",
      property: "14 Osmond Tce, Norwood",
      status: "replied",
      updatedAt: d(1),
      messages: [
        {
          id: "smsg_3a",
          sender: "client",
          body: "Hi Trent, just sent through this week's $680 rent. Thanks!",
          timestamp: d(1),
        },
        {
          id: "smsg_3b",
          sender: "trent",
          body: "Thanks Emma, all received — have a great week!",
          timestamp: d(1),
        },
      ],
    },
  ];

  const seedLinkedIn: LinkedInThread[] = [
    {
      id: "li_seed_1",
      senderName: "Marcus Henderson",
      senderTitle: "Head of Sports Turf & Facilities",
      company: "Melbourne Grammar Precinct",
      profileUrl: "https://www.linkedin.com/in/trent-kelly-60711960/",
      status: "unread",
      updatedAt: h(2),
      messages: [
        {
          id: "limsg_1",
          sender: "contact",
          body: "Hi Trent — saw your recent post on smectite clay moisture gradients and Clegg Impact Hammer CIV targets. Would love to connect about mentoring our 3 junior curators ahead of next season.",
          timestamp: h(2),
        },
      ],
    },
    {
      id: "li_seed_2",
      senderName: "Rajesh Patel",
      senderTitle: "Director of Venue Operations",
      company: "Texas Cricket Grounds LLC",
      profileUrl: "https://www.linkedin.com/in/trent-kelly-60711960/",
      status: "unread",
      updatedAt: d(1),
      messages: [
        {
          id: "limsg_2",
          sender: "contact",
          body: "Hello Trent, we're installing 4 new drop-in pitch trays for summer tournament play under 38–40°C heat. Are you open to an international consulting engagement?",
          timestamp: d(1),
        },
      ],
    },
  ];

  const seedBookings: BookingRecord[] = [
    {
      id: "bk_seed_1",
      date: futureWeekday(2),
      time: "10:30 AM",
      name: "Sam Mitchell",
      email: "s.mitchell@kensingtoncc.com.au",
      organization: "Kensington District Cricket Club",
      venueType: "Turf Wicket Block (Couch/Rye)",
      notes: "Discussing 8-pitch square thatch removal (SC18) and pre-match rolling progression.",
      source: "booking_modal",
      status: "confirmed",
      createdAt: d(1),
    },
    {
      id: "bk_rent_1",
      companyId: "tk_rentals",
      date: futureWeekday(1),
      time: "10:30 AM",
      name: "Routine Inspection · Emma Dawson",
      email: "emma.dawson@gmail.com",
      organization: "14 Osmond Tce, Norwood",
      venueType: "Quarterly Inspection",
      notes: "14-day SA Form 3 written notice already sent.",
      source: "pwa",
      status: "confirmed",
      createdAt: d(2),
    },
    {
      id: "bk_rent_2",
      companyId: "tk_rentals",
      date: futureWeekday(3),
      time: "01:30 PM",
      name: "Plumber Tap Check · Sophia Nguyen",
      email: "sophia.n@outlook.com",
      organization: "8/42 Jetty Rd, Glenelg",
      venueType: "Maintenance",
      notes: "Replace kitchen mixer washer ($140 callout).",
      source: "pwa",
      status: "confirmed",
      createdAt: h(5),
    },
  ];

  const seedQuotes: QuoteRecord[] = [
    {
      id: "qt_seed_1",
      name: "Andrew Clarke",
      email: "aclarke@scotch.sa.edu.au",
      organization: "Scotch College Adelaide",
      items: ["MC22 Pro Wicket Cylinder Mower", "SC18 Pro Turf Scarifier & Verticutter"],
      notes: "Requesting commercial school fleet package POA with on-site reel calibration.",
      source: "machinery_page",
      status: "new",
      createdAt: h(5),
    },
  ];

  return {
    conversations: {},
    bookings: seedBookings,
    quotes: seedQuotes,
    emails: seedEmails,
    linkedin: seedLinkedIn,
    tenantMessages: seedTenantMessages,
    pageViews: seedViews,
    machinery: MACHINERY_CATALOG.map((m) => ({ ...m })),
    trentStatus: {
      id: "adelaide",
      label: "In Adelaide, SA",
      detail: "Available for pitch consultations",
      tone: "available",
      updatedAt: h(1),
    },
    blackoutDates: [],
    fieldJobs: [],
    pitchReports: [
      {
        id: "pr_seed_1",
        venue: "West Torrens Centre Square — Pitch 4",
        date: formatDateISO(new Date()),
        moisturePct: "24.5%",
        cleggCiv: "285 CIV",
        cutHeightMm: "4.0 mm",
        rollingWeight: "1,200 kg staged",
        notes: "Clean smectite bind, zero surface cracking. Ready for 45-min light consolidation pass tomorrow morning.",
        createdAt: h(4),
      },
    ],
    botControls: {
      approvedAnswers: [
        "All MowMaster machinery pricing is POA (Price on Application) based on freight, ballast configuration, and club specification.",
        "Consultations are 30-minute video calls (Monday–Friday, Adelaide ACDT).",
      ],
      blockedTopics: [
        "Never mention SACA or Karen Rolton Oval.",
        "Do not quote exact dollar prices without Trent's approval.",
      ],
      flaggedMessageIds: [],
      aiCategories: ["Urgent Replies", "Consultations", "Equipment Quotes", "Field Operations"],
    },
    siteContent: {
      bio: "For over 25 years, my work has lived at the intersection of geotechnical soil science and high-stakes tournament preparation — bringing a First-Class fast bowler's eye to every square.",
      contactEmail: "trent@tkturfservices.com.au",
      contactLocation: "Adelaide, South Australia (Australia-wide & International Advisory)",
      heroTagline: "The Science Beneath 22 Yards",
      updatedAt: d(2),
    },
    siteEditRequests: [],
    customTodos: [
      {
        id: "todo_seed_2",
        title: "Inspect Glenelg Oval centre square & rolling moisture",
        category: "Field Operations",
        priority: "urgent",
        done: false,
        createdAt: h(1),
      },
      {
        id: "todo_seed_3",
        title: "Send MC22 Pro quote & freight ETA to Barossa District",
        category: "Equipment Quotes",
        priority: "urgent",
        done: false,
        createdAt: h(2),
      },
      {
        id: "todo_seed_4",
        title: "Confirm crane lift window for Melbourne Grammar drop-in trays",
        category: "Consultations",
        priority: "later",
        done: false,
        createdAt: h(3),
      },
      {
        id: "todo_seed_1",
        title: "Check moisture & Clegg readings before Friday prep",
        category: "Field Operations",
        priority: "later",
        done: false,
        createdAt: h(4),
      },
      {
        id: "todo_rent_1",
        companyId: "tk_rentals",
        title: "Confirm Noah's $620 overdue rent transfer (Unley)",
        category: "Rent",
        priority: "urgent",
        done: false,
        createdAt: h(1),
      },
      {
        id: "todo_rent_2",
        companyId: "tk_rentals",
        title: "Text Sophia plumber time for Glenelg tap",
        category: "Maintenance",
        priority: "urgent",
        done: false,
        createdAt: h(2),
      },
      {
        id: "todo_rent_3",
        companyId: "tk_rentals",
        title: "Pay Q1 Glenelg strata levy ($410)",
        category: "Bills",
        priority: "later",
        done: false,
        createdAt: h(5),
      },
    ],
    projects: [
      {
        id: "proj_seed_1",
        companyId: "tk_turf",
        code: "TK-2026-014",
        name: "Pre-Season Wicket Renovation & Retainer",
        clientName: "St Peter's College Adelaide",
        contactName: "Lachlan Reid",
        venue: "Main Oval · Adelaide SA",
        startDate: "2026-09-15",
        targetEndDate: "2027-03-30",
        contractType: "Season Retainer",
        contractValueAud: 42000,
        invoicedAud: 28000,
        status: "active",
        scopeSummary: "6 Centre Wickets · Soil Agronomy & Match Prep",
        wicketsCount: 6,
        cleggCiv: 325,
        moisturePct: 24,
        cutHeightMm: 7.5,
        visitsCompleted: 8,
        visitsPlanned: 12,
        equipmentAssigned: "MC22 Pro Wicket Mower · 1.5T Roller",
        milestones: [
          { id: "m1", label: "Clay profile & soil core lab analysis", done: true },
          { id: "m2", label: "Pre-season scarification & top-dressing", done: true },
          { id: "m3", label: "Mid-season Clegg & moisture audit", done: true },
          { id: "m4", label: "Finals series match-day pitch sign-off", done: false },
        ],
        notes: [
          {
            id: "pn1",
            body: "Wicket #2 and #3 hit 325 GM with uniform 24% moisture after heavy rolling. Ready for First XI fixture.",
            createdAt: d(1),
          },
        ],
        updatedAt: h(4),
      },
      {
        id: "proj_seed_2",
        companyId: "tk_academy",
        code: "22Y-2026-018",
        name: "Drop-In Wicket Tray Engineering",
        clientName: "Melbourne Grammar Cricket",
        contactName: "Marcus Henderson",
        venue: "South Yarra Oval · Melbourne VIC",
        startDate: "2026-10-20",
        targetEndDate: "2027-02-28",
        contractType: "Fixed Contract",
        contractValueAud: 68500,
        invoicedAud: 34250,
        status: "active",
        scopeSummary: "4 Portable Drop-In Trays · Clay Compaction & Advisory",
        wicketsCount: 4,
        cleggCiv: 340,
        moisturePct: 22,
        cutHeightMm: 7.0,
        visitsCompleted: 5,
        visitsPlanned: 10,
        equipmentAssigned: "MC26 Wide-Table Mower · SC18 Scarifier",
        milestones: [
          { id: "m5", label: "Tray drainage & sub-base inspection", done: true },
          { id: "m6", label: "Clay blend moisture equilibration", done: true },
          { id: "m7", label: "Crane lift & centre square levelling", done: false },
          { id: "m8", label: "Post-install bounce & pace calibration", done: false },
        ],
        notes: [
          {
            id: "pn2",
            body: "Clay compaction at 340 GM across trays 1–4. Scheduling crane installation for next Tuesday morning.",
            createdAt: d(2),
          },
        ],
        updatedAt: h(10),
      },
      {
        id: "proj_seed_3",
        companyId: "tk_machinery",
        code: "TM-2026-021",
        name: "Outfield Renovation & Machinery Supply",
        clientName: "Barossa District Cricket",
        contactName: "Sam Gallagher",
        venue: "Tanunda Recreation Park · SA",
        startDate: "2027-01-10",
        targetEndDate: "2027-04-15",
        contractType: "Advisory + Supply",
        contractValueAud: 31000,
        invoicedAud: 0,
        status: "proposal",
        scopeSummary: "5 Centre Wickets · SC18 Scarifier Commissioning",
        wicketsCount: 5,
        cleggCiv: 295,
        moisturePct: 27,
        cutHeightMm: 9.0,
        visitsCompleted: 1,
        visitsPlanned: 6,
        equipmentAssigned: "SC18 Turf Scarifier · Pitch Roller",
        milestones: [
          { id: "m9", label: "Initial site walk & turf audit", done: true },
          { id: "m10", label: "Contract & equipment POA sign-off", done: false },
          { id: "m11", label: "Machine delivery & curator handover", done: false },
        ],
        notes: [
          {
            id: "pn3",
            body: "Club committee reviewing final contract value ($31k AUD incl. SC18 setup and 6 seasonal visits).",
            createdAt: d(3),
          },
        ],
        updatedAt: d(1),
      },
      {
        id: "proj_seed_4",
        companyId: "tk_turf",
        code: "TK-2026-009",
        name: "Summer Carnival Pitch Readiness",
        clientName: "Adelaide Metro Turf",
        contactName: "David Clarke",
        venue: "Parklands Precinct · Adelaide SA",
        startDate: "2026-07-01",
        targetEndDate: "2026-11-18",
        contractType: "Tournament Prep",
        contractValueAud: 24500,
        invoicedAud: 24500,
        status: "completed",
        scopeSummary: "8 Match Wickets · 5-Day Carnival Rotation",
        wicketsCount: 8,
        cleggCiv: 335,
        moisturePct: 23,
        cutHeightMm: 7.0,
        visitsCompleted: 10,
        visitsPlanned: 10,
        equipmentAssigned: "MC22 Pro Wicket Mower",
        milestones: [
          { id: "m12", label: "Pre-carnival thatch removal", done: true },
          { id: "m13", label: "Daily match pitch rolling schedule", done: true },
          { id: "m14", label: "Post-tournament recovery report", done: true },
        ],
        notes: [
          {
            id: "pn4",
            body: "All 8 pitches delivered consistent pace and bounce across the 5-day carnival. Final invoice settled.",
            createdAt: d(14),
          },
        ],
        updatedAt: d(12),
      },
      {
        id: "proj_seed_5",
        companyId: "tk_machinery",
        code: "TM-2026-024",
        name: "MC26 Fleet Commissioning & Training",
        clientName: "Geelong Turf Precinct",
        contactName: "Tom Henderson",
        venue: "Kardinia South · Geelong VIC",
        startDate: "2026-11-05",
        targetEndDate: "2027-02-20",
        contractType: "Advisory + Supply",
        contractValueAud: 54000,
        invoicedAud: 27000,
        status: "active",
        scopeSummary: "2x MC26 Wide-Table Mowers + Curator Training",
        wicketsCount: 7,
        cleggCiv: 318,
        moisturePct: 25,
        cutHeightMm: 8.0,
        visitsCompleted: 3,
        visitsPlanned: 6,
        equipmentAssigned: "2x MC26 Wide-Table Mower",
        milestones: [
          { id: "m15", label: "Fleet delivery & blade calibration", done: true },
          { id: "m16", label: "Curator cylinder-grinding workshop", done: true },
          { id: "m17", label: "90-day mechanical service check", done: false },
        ],
        notes: [
          {
            id: "pn5",
            body: "Both MC26 units commissioned on site. Head curator signed off on cut quality.",
            createdAt: d(2),
          },
        ],
        updatedAt: h(6),
      },
      {
        id: "proj_seed_6",
        companyId: "tk_academy",
        code: "22Y-2026-027",
        name: "Portable Wicket Drainage & Compaction Audit",
        clientName: "Perth Coastal Oval",
        contactName: "Ben Mitchell",
        venue: "Fremantle Precinct · WA",
        startDate: "2026-11-28",
        targetEndDate: "2027-03-10",
        contractType: "Fixed Contract",
        contractValueAud: 38000,
        invoicedAud: 19000,
        status: "active",
        scopeSummary: "3 Drop-In Wickets · Sub-Surface Moisture Telemetry",
        wicketsCount: 3,
        cleggCiv: 332,
        moisturePct: 21,
        cutHeightMm: 6.5,
        visitsCompleted: 2,
        visitsPlanned: 6,
        equipmentAssigned: "Clegg Impact Hammer · Moisture Probe",
        milestones: [
          { id: "m18", label: "Baseline infiltration & clay lab report", done: true },
          { id: "m19", label: "Rolling weight progression plan", done: false },
          { id: "m20", label: "Match-week pace verification", done: false },
        ],
        notes: [
          {
            id: "pn6",
            body: "Initial readings strong at 332 GM. Adjusting watering cycle to hold 22% moisture in coastal wind.",
            createdAt: d(1),
          },
        ],
        updatedAt: h(8),
      },
      {
        id: "proj_seed_7",
        companyId: "tk_turf",
        code: "TK-2026-029",
        name: "Glenelg Oval Wicket Inspection & Drainage",
        clientName: "Glenelg District Cricket Club",
        contactName: "Craig Hollis",
        venue: "Gliderol Oval · Glenelg SA",
        startDate: "2026-12-01",
        targetEndDate: "2027-03-20",
        contractType: "Season Retainer",
        contractValueAud: 29500,
        invoicedAud: 14750,
        status: "active",
        scopeSummary: "5 Centre Wickets · Wet-Weather Drainage & Match Prep",
        wicketsCount: 5,
        cleggCiv: 268,
        moisturePct: 31,
        cutHeightMm: 8.5,
        visitsCompleted: 3,
        visitsPlanned: 8,
        equipmentAssigned: "Clegg Impact Hammer · Moisture Probe",
        milestones: [
          { id: "m21", label: "Surface infiltration & drainage check", done: true },
          { id: "m22", label: "Wet-weather cover & rolling protocol", done: false },
          { id: "m23", label: "Mid-season pace & bounce sign-off", done: false },
        ],
        notes: [
          {
            id: "pn7",
            body: "Square sitting at 31% moisture after overnight showers — hold off heavy rolling until rain clears.",
            createdAt: h(3),
          },
        ],
        updatedAt: h(2),
      },
      {
        id: "proj_rent_1",
        companyId: "tk_rentals",
        code: "KR-01",
        name: "14 Osmond Tce, Norwood SA",
        clientName: "Emma & Liam Dawson",
        contactName: "0412 384 920",
        venue: "14 Osmond Tce, Norwood SA",
        startDate: "2026-07-01",
        targetEndDate: "2027-06-30",
        contractType: "Fixed Lease",
        contractValueAud: 680,
        invoicedAud: 2720,
        status: "active",
        scopeSummary: "$680 / wk · Paid via PayID",
        wicketsCount: 3,
        cleggCiv: 0,
        moisturePct: 0,
        cutHeightMm: 0,
        visitsCompleted: 2,
        visitsPlanned: 4,
        equipmentAssigned: "CBS Bond #SA-88412",
        rentAmountAud: 680,
        rentPeriod: "wk",
        nextDueDate: formatDateISO(new Date(now + 6 * 86400_000)),
        rentStatus: "paid",
        bondAud: 2720,
        rentHistory: [
          { id: "rh_1", date: formatDateISO(new Date(now - 1 * 86400_000)), amountAud: 680, method: "PayID", status: "paid" },
          { id: "rh_2", date: formatDateISO(new Date(now - 8 * 86400_000)), amountAud: 680, method: "PayID", status: "paid" },
          { id: "rh_3", date: formatDateISO(new Date(now - 15 * 86400_000)), amountAud: 680, method: "PayID", status: "paid" },
        ],
        milestones: [
          { id: "rm1", label: "Bond lodged ($2,720 · CBS SA)", done: true },
          { id: "rm2", label: "SA Form 2 lease signed", done: true },
          { id: "rm3", label: "Dec quarterly inspection", done: false },
        ],
        notes: [
          {
            id: "rpn1",
            body: "Always pays on time every Friday via PayID. Looking to renew for another 12 months in June.",
            createdAt: d(3),
          },
        ],
        updatedAt: h(6),
      },
      {
        id: "proj_rent_2",
        companyId: "tk_rentals",
        code: "KR-02",
        name: "8/42 Jetty Rd, Glenelg SA",
        clientName: "Sophia Nguyen",
        contactName: "0411 742 308",
        venue: "8/42 Jetty Rd, Glenelg SA",
        startDate: "2026-04-15",
        targetEndDate: "2027-04-15",
        contractType: "Fixed Lease",
        contractValueAud: 540,
        invoicedAud: 2160,
        status: "active",
        scopeSummary: "$540 / wk · Due in 2 days",
        wicketsCount: 2,
        cleggCiv: 0,
        moisturePct: 0,
        cutHeightMm: 0,
        visitsCompleted: 2,
        visitsPlanned: 4,
        equipmentAssigned: "CBS Bond #SA-79104",
        rentAmountAud: 540,
        rentPeriod: "wk",
        nextDueDate: formatDateISO(new Date(now + 2 * 86400_000)),
        rentStatus: "due_soon",
        bondAud: 2160,
        rentHistory: [
          { id: "rh_4", date: formatDateISO(new Date(now - 5 * 86400_000)), amountAud: 540, method: "Bank Transfer", status: "paid" },
          { id: "rh_5", date: formatDateISO(new Date(now - 12 * 86400_000)), amountAud: 540, method: "Bank Transfer", status: "paid" },
        ],
        milestones: [
          { id: "rm4", label: "Bond lodged ($2,160 · CBS SA)", done: true },
          { id: "rm5", label: "Fix dripping kitchen mixer tap", done: false },
          { id: "rm6", label: "Send April lease renewal offer", done: false },
        ],
        notes: [
          {
            id: "rpn2",
            body: "Reported slow drip on kitchen tap — plumber booked this week.",
            createdAt: h(3),
          },
        ],
        updatedAt: h(3),
      },
      {
        id: "proj_rent_3",
        companyId: "tk_rentals",
        code: "KR-03",
        name: "27 King William Rd, Unley SA",
        clientName: "Noah Williams",
        contactName: "0423 519 840",
        venue: "27 King William Rd, Unley SA",
        startDate: "2026-09-01",
        targetEndDate: "2027-08-31",
        contractType: "Fixed Lease",
        contractValueAud: 620,
        invoicedAud: 2480,
        status: "active",
        scopeSummary: "$620 / wk · 2 days overdue",
        wicketsCount: 2,
        cleggCiv: 0,
        moisturePct: 0,
        cutHeightMm: 0,
        visitsCompleted: 1,
        visitsPlanned: 4,
        equipmentAssigned: "CBS Bond #SA-90315",
        rentAmountAud: 620,
        rentPeriod: "wk",
        nextDueDate: formatDateISO(new Date(now - 2 * 86400_000)),
        rentStatus: "overdue",
        bondAud: 2480,
        rentHistory: [
          { id: "rh_6", date: formatDateISO(new Date(now - 9 * 86400_000)), amountAud: 620, method: "PayID", status: "paid" },
          { id: "rh_7", date: formatDateISO(new Date(now - 16 * 86400_000)), amountAud: 620, method: "PayID", status: "paid" },
        ],
        milestones: [
          { id: "rm7", label: "Bond lodged ($2,480 · CBS SA)", done: true },
          { id: "rm8", label: "Follow up overdue $620 weekly rent", done: false },
        ],
        notes: [
          {
            id: "rpn3",
            body: "Texted today — transferring $620 tonight via PayID once pay clears.",
            createdAt: h(1),
          },
        ],
        updatedAt: h(1),
      },
    ],
    rentalRepairs: [
      {
        id: "rep_1",
        property: "8/42 Jetty Rd, Glenelg SA",
        tenantName: "Sophia Nguyen",
        title: "Kitchen mixer tap slow drip",
        tradie: "Adelaide Plumbing Co",
        costAud: 185,
        status: "booked",
        createdAt: h(3),
      },
      {
        id: "rep_2",
        property: "14 Osmond Tce, Norwood SA",
        tenantName: "Emma & Liam Dawson",
        title: "Side gate latch alignment",
        tradie: "Eastside Handyman SA",
        costAud: 120,
        status: "open",
        createdAt: d(2),
      },
      {
        id: "rep_3",
        property: "27 King William Rd, Unley SA",
        tenantName: "Noah Williams",
        title: "Annual smoke alarm compliance check",
        tradie: "Eastside Electrical SA",
        costAud: 110,
        status: "done",
        createdAt: d(14),
      },
    ],
    rentalExpenses: [
      {
        id: "exp_1",
        property: "14 Osmond Tce, Norwood SA",
        category: "SA Water",
        title: "Q4 SA Water supply & usage",
        amountAud: 264,
        date: formatDateISO(new Date(now - 4 * 86400_000)),
      },
      {
        id: "exp_2",
        property: "8/42 Jetty Rd, Glenelg SA",
        category: "Council Rates",
        title: "City of Holdfast Bay Q2 Rates",
        amountAud: 412,
        date: formatDateISO(new Date(now - 11 * 86400_000)),
      },
      {
        id: "exp_3",
        property: "All Properties",
        category: "Insurance",
        title: "Terri Scheer Landlord Insurance (Monthly)",
        amountAud: 195,
        date: formatDateISO(new Date(now - 18 * 86400_000)),
      },
      {
        id: "exp_4",
        property: "27 King William Rd, Unley SA",
        category: "Repairs",
        title: "Smoke alarm compliance certificate",
        amountAud: 110,
        date: formatDateISO(new Date(now - 14 * 86400_000)),
      },
    ],
    rentalUsers: [
      {
        id: "ru_1",
        name: "Trent Kelly",
        role: "owner",
        roleLabel: "Owner · Full Access",
        phone: "0418 820 100",
        email: "trent@tkturfservices.com.au",
        accessActive: true,
      },
      {
        id: "ru_2",
        name: "Sarah Kelly",
        role: "owner",
        roleLabel: "Co-Owner · Full Access",
        phone: "0418 820 101",
        email: "sarah@kellyrentals.com.au",
        accessActive: true,
      },
      {
        id: "ru_3",
        name: "David Chen CPA",
        role: "accountant",
        roleLabel: "Accountant · Tax & Ledger Only",
        phone: "08 8223 4410",
        email: "d.chen@adelaidecpa.com.au",
        accessActive: true,
      },
      {
        id: "ru_4",
        name: "Adelaide Plumbing Co",
        role: "tradie",
        roleLabel: "Plumber · Norwood & Glenelg",
        phone: "0419 552 800",
        email: "jobs@adelaideplumbing.com.au",
        accessActive: true,
      },
      {
        id: "ru_5",
        name: "Eastside Electrical SA",
        role: "tradie",
        roleLabel: "Electrician · Smoke Alarms",
        phone: "0402 331 940",
        email: "service@eastsideelectrical.com.au",
        accessActive: true,
      },
      {
        id: "ru_6",
        name: "Emma & Liam Dawson",
        role: "tenant",
        roleLabel: "Tenant Portal · 14 Osmond Tce",
        phone: "0412 384 920",
        email: "emma.dawson@outlook.com.au",
        property: "14 Osmond Tce, Norwood SA",
        accessActive: true,
      },
      {
        id: "ru_7",
        name: "Sophia Nguyen",
        role: "tenant",
        roleLabel: "Tenant Portal · 8/42 Jetty Rd",
        phone: "0411 742 308",
        email: "sophia.nguyen@gmail.com",
        property: "8/42 Jetty Rd, Glenelg SA",
        accessActive: true,
      },
      {
        id: "ru_8",
        name: "Noah Williams",
        role: "tenant",
        roleLabel: "Tenant Portal · 27 King William Rd",
        phone: "0423 519 840",
        email: "noah.williams@icloud.com",
        property: "27 King William Rd, Unley SA",
        accessActive: false,
      },
    ],
  };
}

async function readFromRedis(): Promise<CrmDatabase | null> {
  if (!REDIS_URL || !REDIS_TOKEN) return null;
  try {
    const res = await fetch(`${REDIS_URL}/get/${REDIS_KEY}`, {
      headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.result) return null;
    return typeof data.result === "string" ? JSON.parse(data.result) : data.result;
  } catch {
    return null;
  }
}

async function writeToRedis(db: CrmDatabase): Promise<void> {
  if (!REDIS_URL || !REDIS_TOKEN) return;
  try {
    await fetch(`${REDIS_URL}/set/${REDIS_KEY}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${REDIS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(db),
    });
  } catch (err) {
    console.warn("Redis sync skipped:", err);
  }
}

function hydrateDb(parsed: Partial<CrmDatabase> | null): CrmDatabase {
  const seed = createSeedDatabase();
  if (!parsed) return seed;

  const mergeRentalSeeds = <T extends { id: string; companyId?: CompanyWorkspaceId }>(
    existing: T[] | undefined,
    seedItems: T[]
  ): T[] => {
    if (!Array.isArray(existing)) return seedItems;
    const hasRentals = existing.some((item) => item.companyId === "tk_rentals");
    if (hasRentals) return existing;
    const rentalSeeds = seedItems.filter((item) => item.companyId === "tk_rentals");
    return [...existing, ...rentalSeeds];
  };

  const hydratedProjects = Array.isArray(parsed.projects)
    ? parsed.projects.map((p) => ({
        ...p,
        companyId: p.companyId || "tk_turf",
      }))
    : seed.projects;

  return {
    conversations: parsed.conversations || {},
    bookings: mergeRentalSeeds(parsed.bookings, seed.bookings),
    quotes: Array.isArray(parsed.quotes) ? parsed.quotes : seed.quotes,
    emails: mergeRentalSeeds(parsed.emails, seed.emails),
    linkedin: Array.isArray(parsed.linkedin) ? parsed.linkedin : seed.linkedin,
    tenantMessages:
      Array.isArray(parsed.tenantMessages) && parsed.tenantMessages.length > 0
        ? parsed.tenantMessages
        : seed.tenantMessages,
    pageViews: Array.isArray(parsed.pageViews) ? parsed.pageViews : seed.pageViews,
    machinery: Array.isArray(parsed.machinery) ? parsed.machinery : seed.machinery,
    trentStatus: parsed.trentStatus || seed.trentStatus,
    blackoutDates: Array.isArray(parsed.blackoutDates) ? parsed.blackoutDates : seed.blackoutDates,
    fieldJobs: Array.isArray(parsed.fieldJobs) ? parsed.fieldJobs : seed.fieldJobs,
    pitchReports: Array.isArray(parsed.pitchReports) ? parsed.pitchReports : seed.pitchReports,
    botControls: parsed.botControls || seed.botControls,
    siteContent: parsed.siteContent || seed.siteContent,
    siteEditRequests: Array.isArray(parsed.siteEditRequests)
      ? parsed.siteEditRequests
      : seed.siteEditRequests,
    customTodos: mergeRentalSeeds(parsed.customTodos, seed.customTodos),
    projects: mergeRentalSeeds(hydratedProjects, seed.projects).map((p) => {
      if (p.companyId === "tk_rentals") {
        const seedMatch = seed.projects.find((sp) => sp.id === p.id);
        return {
          ...p,
          status: "active" as const,
          name: seedMatch ? seedMatch.name : p.name,
          venue: seedMatch ? seedMatch.venue : p.venue,
          rentHistory:
            Array.isArray(p.rentHistory) && p.rentHistory.length > 0
              ? p.rentHistory
              : seedMatch?.rentHistory || [],
        };
      }
      return p;
    }),
    rentalRepairs:
      Array.isArray(parsed.rentalRepairs) && parsed.rentalRepairs.length > 0
        ? parsed.rentalRepairs
        : seed.rentalRepairs,
    rentalExpenses:
      Array.isArray(parsed.rentalExpenses) && parsed.rentalExpenses.length > 0
        ? parsed.rentalExpenses
        : seed.rentalExpenses,
    rentalUsers:
      Array.isArray(parsed.rentalUsers) && parsed.rentalUsers.length > 0
        ? parsed.rentalUsers
        : seed.rentalUsers,
    googleAuth: parsed.googleAuth ?? null,
  };
}

export async function readDb(): Promise<CrmDatabase> {
  if (REDIS_URL && REDIS_TOKEN) {
    const remote = await readFromRedis();
    if (remote) {
      memoryDb = hydrateDb(remote);
      return memoryDb;
    }
  }
  if (memoryDb) return memoryDb;
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    memoryDb = hydrateDb(JSON.parse(raw));
  } catch {
    memoryDb = createSeedDatabase();
  }
  return memoryDb;
}

async function writeDb(db: CrmDatabase): Promise<void> {
  memoryDb = db;
  if (REDIS_URL && REDIS_TOKEN) {
    await writeToRedis(db);
  }
  try {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.warn("Unable to persist CRM file (continuing in-memory):", err);
  }
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatDateISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function isWeekdayISO(dateStr: string): boolean {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return false;
  const dow = new Date(y, m - 1, d).getDay();
  return dow !== 0 && dow !== 6;
}

export function isPastDateISO(dateStr: string): boolean {
  const todayStr = formatDateISO(new Date());
  return dateStr < todayStr;
}

export function formatFriendlyDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString("en-AU", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ============================================================================
// BOOKINGS & AVAILABILITY
// ============================================================================

export async function getAllBookings(includeAll = false): Promise<BookingRecord[]> {
  const db = await readDb();
  return includeAll ? db.bookings : db.bookings.filter((b) => b.status === "confirmed");
}

export async function getBookedSlotsForDate(dateStr: string): Promise<string[]> {
  const bookings = await getAllBookings(false);
  return bookings.filter((b) => b.date === dateStr).map((b) => b.time);
}

export async function getAvailableSlotsForDate(dateStr: string) {
  const db = await readDb();
  const isWeekday = isWeekdayISO(dateStr);
  const isPast = isPastDateISO(dateStr);
  const isBlackout = db.blackoutDates.includes(dateStr);
  const bookedSlots = await getBookedSlotsForDate(dateStr);

  if (!isWeekday || isPast || isBlackout) {
    return {
      date: dateStr,
      friendlyDate: formatFriendlyDate(dateStr),
      isWeekday,
      isPast,
      isBlackout,
      availableSlots: [] as string[],
      bookedSlots,
    };
  }

  const availableSlots = TIME_SLOTS.filter((slot) => !bookedSlots.includes(slot));
  return {
    date: dateStr,
    friendlyDate: formatFriendlyDate(dateStr),
    isWeekday,
    isPast,
    isBlackout,
    availableSlots,
    bookedSlots,
  };
}

export async function getUpcomingAvailability(daysCount = 7) {
  const results: Array<{
    date: string;
    friendlyDate: string;
    availableSlots: string[];
  }> = [];

  const cursor = new Date();
  let safety = 0;

  while (results.length < daysCount && safety < 30) {
    const iso = formatDateISO(cursor);
    if (isWeekdayISO(iso) && !isPastDateISO(iso)) {
      const info = await getAvailableSlotsForDate(iso);
      if (info.availableSlots.length > 0) {
        results.push({
          date: iso,
          friendlyDate: info.friendlyDate,
          availableSlots: info.availableSlots,
        });
      }
    }
    cursor.setDate(cursor.getDate() + 1);
    safety++;
  }

  return results;
}

export async function createBooking(
  input: Omit<BookingRecord, "id" | "status" | "createdAt">
): Promise<{ ok: true; booking: BookingRecord } | { ok: false; error: string }> {
  const normalizedTime = normalizeTimeSlot(input.time);
  if (!normalizedTime) {
    return {
      ok: false,
      error: `Invalid time slot "${input.time}". Available slots are: ${TIME_SLOTS.join(", ")}.`,
    };
  }
  if (!isWeekdayISO(input.date)) {
    return {
      ok: false,
      error: `${input.date} falls on a weekend. Consultations are available Monday to Friday.`,
    };
  }
  if (isPastDateISO(input.date)) {
    return {
      ok: false,
      error: `${input.date} is in the past. Please choose today or a future weekday.`,
    };
  }

  const db = await readDb();
  const conflict = db.bookings.find(
    (b) => b.status === "confirmed" && b.date === input.date && b.time === normalizedTime
  );
  if (conflict) {
    return {
      ok: false,
      error: `The slot ${normalizedTime} on ${formatFriendlyDate(input.date)} is already booked. Please choose another time.`,
    };
  }

  const booking: BookingRecord = {
    ...input,
    time: normalizedTime,
    id: generateId("bk"),
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };

  db.bookings.unshift(booking);

  if (input.sessionId && db.conversations[input.sessionId]) {
    const conv = db.conversations[input.sessionId];
    conv.visitorName = conv.visitorName || input.name;
    conv.visitorEmail = conv.visitorEmail || input.email;
    conv.visitorOrg = conv.visitorOrg || input.organization;
    conv.updatedAt = new Date().toISOString();
  }

  await writeDb(db);
  return { ok: true, booking };
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingRecord["status"]
): Promise<BookingRecord | null> {
  const db = await readDb();
  const item = db.bookings.find((b) => b.id === bookingId);
  if (!item) return null;
  item.status = status;
  await writeDb(db);
  return item;
}

function normalizeTimeSlot(raw: string): TimeSlot | null {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, " ");
  const exact = TIME_SLOTS.find((s) => s === cleaned);
  if (exact) return exact;

  const map: Record<string, TimeSlot> = {
    "9:00 AM": "09:00 AM",
    "09:00": "09:00 AM",
    "9:00": "09:00 AM",
    "9AM": "09:00 AM",
    "9 AM": "09:00 AM",
    "10:30": "10:30 AM",
    "10:30AM": "10:30 AM",
    "1:30 PM": "01:30 PM",
    "1:30PM": "01:30 PM",
    "13:30": "01:30 PM",
    "3:00 PM": "03:00 PM",
    "3:00PM": "03:00 PM",
    "3PM": "03:00 PM",
    "3 PM": "03:00 PM",
    "15:00": "03:00 PM",
    "4:30 PM": "04:30 PM",
    "4:30PM": "04:30 PM",
    "16:30": "04:30 PM",
  };
  return map[cleaned] || null;
}

// ============================================================================
// QUOTES
// ============================================================================

export async function createQuote(
  input: Omit<QuoteRecord, "id" | "status" | "createdAt">
): Promise<QuoteRecord> {
  const db = await readDb();
  const quote: QuoteRecord = {
    ...input,
    id: generateId("qt"),
    status: "new",
    createdAt: new Date().toISOString(),
  };
  db.quotes.unshift(quote);

  if (input.sessionId && db.conversations[input.sessionId]) {
    const conv = db.conversations[input.sessionId];
    conv.visitorName = conv.visitorName || input.name;
    conv.visitorEmail = conv.visitorEmail || input.email;
    conv.visitorOrg = conv.visitorOrg || input.organization;
    conv.updatedAt = new Date().toISOString();
  }

  await writeDb(db);
  return quote;
}

export async function updateQuote(
  quoteId: string,
  patch: Partial<Pick<QuoteRecord, "status" | "quotedPrice" | "notes">>
): Promise<QuoteRecord | null> {
  const db = await readDb();
  const item = db.quotes.find((q) => q.id === quoteId);
  if (!item) return null;
  if (patch.status) item.status = patch.status;
  if (patch.quotedPrice !== undefined) item.quotedPrice = patch.quotedPrice;
  if (patch.notes !== undefined) item.notes = patch.notes;
  await writeDb(db);
  return item;
}

export async function getAllQuotes(): Promise<QuoteRecord[]> {
  const db = await readDb();
  return db.quotes;
}

// ============================================================================
// CONVERSATIONS (Synced with Website Chatbot & PWA)
// ============================================================================

export async function getOrCreateConversation(sessionId: string): Promise<ConversationSession> {
  const db = await readDb();
  if (!db.conversations[sessionId]) {
    const now = new Date().toISOString();
    db.conversations[sessionId] = {
      id: sessionId,
      humanTakeover: false,
      unreadByTrent: 0,
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    await writeDb(db);
  }
  return db.conversations[sessionId];
}

export async function getConversation(sessionId: string): Promise<ConversationSession | null> {
  const db = await readDb();
  return db.conversations[sessionId] || null;
}

export async function appendMessage(
  sessionId: string,
  message: Omit<ChatMessage, "id" | "timestamp">
): Promise<ChatMessage> {
  const db = await readDb();
  const now = new Date().toISOString();
  if (!db.conversations[sessionId]) {
    db.conversations[sessionId] = {
      id: sessionId,
      humanTakeover: false,
      unreadByTrent: 0,
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
  }
  const conv = db.conversations[sessionId];
  const fullMessage: ChatMessage = {
    ...message,
    id: generateId("msg"),
    timestamp: now,
  };
  conv.messages.push(fullMessage);
  conv.updatedAt = now;

  if (message.role === "user") {
    conv.unreadByTrent += 1;
  } else if (message.role === "trent") {
    conv.unreadByTrent = 0;
  }

  await writeDb(db);
  return fullMessage;
}

export async function setHumanTakeover(
  sessionId: string,
  humanTakeover: boolean
): Promise<ConversationSession | null> {
  const db = await readDb();
  const conv = db.conversations[sessionId];
  if (!conv) return null;
  conv.humanTakeover = humanTakeover;
  conv.unreadByTrent = 0;
  conv.updatedAt = new Date().toISOString();
  await writeDb(db);
  return conv;
}

export async function listAllConversations(): Promise<ConversationSession[]> {
  const db = await readDb();
  return Object.values(db.conversations).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

// ============================================================================
// EMAIL & LINKEDIN INBOX
// ============================================================================

export async function createEmailInquiry(input: {
  fromName: string;
  fromEmail: string;
  organization?: string;
  subject?: string;
  body: string;
}): Promise<EmailThread> {
  const db = await readDb();
  const now = new Date().toISOString();
  const thread: EmailThread = {
    id: generateId("em"),
    fromName: input.fromName.trim(),
    fromEmail: input.fromEmail.trim(),
    organization: (input.organization || "Website Inquiry").trim(),
    subject: (input.subject || "Website Consultation Inquiry").trim(),
    status: "unread",
    createdAt: now,
    updatedAt: now,
    messages: [
      {
        id: generateId("emsg"),
        sender: "client",
        body: input.body.trim(),
        timestamp: now,
      },
    ],
  };
  db.emails.unshift(thread);
  await writeDb(db);
  return thread;
}

export async function replyEmailThread(
  threadId: string,
  body: string
): Promise<EmailThread | null> {
  const db = await readDb();
  const thread = db.emails.find((e) => e.id === threadId);
  if (!thread) return null;
  const now = new Date().toISOString();
  thread.messages.push({
    id: generateId("emsg"),
    sender: "trent",
    body: body.trim(),
    timestamp: now,
  });
  thread.status = "replied";
  thread.updatedAt = now;
  await writeDb(db);
  return thread;
}

export async function replyTenantMessage(
  threadId: string,
  body: string
): Promise<TenantMessageThread | null> {
  const db = await readDb();
  const thread = (db.tenantMessages || []).find((t) => t.id === threadId);
  if (!thread) return null;
  const now = new Date().toISOString();
  thread.messages.push({
    id: generateId("smsg"),
    sender: "trent",
    body: body.trim(),
    timestamp: now,
  });
  thread.status = "replied";
  thread.updatedAt = now;
  await writeDb(db);
  return thread;
}

export async function replyLinkedInThread(
  threadId: string,
  body: string
): Promise<LinkedInThread | null> {
  const db = await readDb();
  const thread = db.linkedin.find((l) => l.id === threadId);
  if (!thread) return null;
  const now = new Date().toISOString();
  thread.messages.push({
    id: generateId("limsg"),
    sender: "trent",
    body: body.trim(),
    timestamp: now,
  });
  thread.status = "replied";
  thread.updatedAt = now;
  await writeDb(db);
  return thread;
}

// ============================================================================
// ANALYTICS
// ============================================================================

export async function recordPageView(input: {
  path: string;
  country: string;
  region: string;
  city: string;
  visitorId: string;
}): Promise<PageViewRecord> {
  const db = await readDb();
  const pv: PageViewRecord = {
    id: generateId("pv"),
    path: input.path || "/",
    country: input.country || "Australia",
    region: input.region || "South Australia",
    city: input.city || "Adelaide",
    visitorId: input.visitorId || generateId("v"),
    timestamp: new Date().toISOString(),
  };
  db.pageViews.unshift(pv);
  // Keep last 500 views to stay lightweight
  if (db.pageViews.length > 500) {
    db.pageViews = db.pageViews.slice(0, 500);
  }
  await writeDb(db);
  return pv;
}

export async function getAnalyticsSummary() {
  const db = await readDb();
  const now = Date.now();
  const dayAgo = now - 24 * 3600_000;
  const weekAgo = now - 7 * 86400_000;

  const dayViews = db.pageViews.filter((p) => new Date(p.timestamp).getTime() >= dayAgo);
  const weekViews = db.pageViews.filter((p) => new Date(p.timestamp).getTime() >= weekAgo);

  const countUnique = (list: PageViewRecord[]) => new Set(list.map((p) => p.visitorId)).size;

  const groupBy = (list: PageViewRecord[], keyFn: (p: PageViewRecord) => string) => {
    const map = new Map<string, number>();
    for (const item of list) {
      const k = keyFn(item);
      map.set(k, (map.get(k) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);
  };

  return {
    storageMode: REDIS_URL && REDIS_TOKEN ? "cloud-redis" : "local-json",
    today: {
      pageViews: dayViews.length,
      uniqueVisitors: countUnique(dayViews),
      topPages: groupBy(dayViews, (p) => p.path).slice(0, 6),
      topLocations: groupBy(dayViews, (p) => `${p.country} · ${p.region}`).slice(0, 6),
    },
    week: {
      pageViews: weekViews.length,
      uniqueVisitors: countUnique(weekViews),
      topPages: groupBy(weekViews, (p) => p.path).slice(0, 6),
      topLocations: groupBy(weekViews, (p) => `${p.country} · ${p.region}`).slice(0, 6),
    },
  };
}

// ============================================================================
// MACHINERY FLEET CRUD (Synced between PWA, /machinery, and AI Chatbot)
// ============================================================================

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function getAllMachinery(): Promise<MachineryItem[]> {
  const db = await readDb();
  return db.machinery;
}

export async function createMachineryItem(
  input: Omit<MachineryItem, "slug"> & { slug?: string }
): Promise<MachineryItem> {
  const db = await readDb();
  let baseSlug = slugify(input.slug || input.name) || generateId("eq");
  if (db.machinery.some((m) => m.slug === baseSlug)) {
    baseSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  }

  const created: MachineryItem = {
    slug: baseSlug,
    name: input.name.trim(),
    modelCode: input.modelCode.trim(),
    category: input.category,
    badge: input.badge.trim() || "Commercial Specification",
    image: input.image.trim() || "/images/machinery/cricket-wicket-mower.jpg",
    shortDescription: input.shortDescription.trim(),
    fullDescription: input.fullDescription.trim() || input.shortDescription.trim(),
    trentNote:
      input.trentNote.trim() ||
      "Specified and calibrated by Trent Kelly for Australian fine turf standards.",
    idealFor:
      input.idealFor && input.idealFor.length > 0
        ? input.idealFor
        : ["Premier Cricket Clubs", "Schools & Councils"],
    keyFeatures:
      input.keyFeatures && input.keyFeatures.length > 0
        ? input.keyFeatures
        : ["Commercial-grade Australian fine turf engineering"],
    specs:
      input.specs && input.specs.length > 0
        ? input.specs
        : [{ label: "Application", value: "Cricket Turf Preparation" }],
  };

  db.machinery.unshift(created);
  await writeDb(db);
  return created;
}

export async function updateMachineryItem(
  slug: string,
  patch: Partial<Omit<MachineryItem, "slug">>
): Promise<MachineryItem | null> {
  const db = await readDb();
  const idx = db.machinery.findIndex((m) => m.slug === slug);
  if (idx === -1) return null;

  const existing = db.machinery[idx];
  const updated: MachineryItem = {
    ...existing,
    ...patch,
    slug: existing.slug,
  };
  db.machinery[idx] = updated;
  await writeDb(db);
  return updated;
}

export async function deleteMachineryItem(slug: string): Promise<boolean> {
  const db = await readDb();
  const before = db.machinery.length;
  db.machinery = db.machinery.filter((m) => m.slug !== slug);
  if (db.machinery.length === before) return false;
  await writeDb(db);
  return true;
}

// ============================================================================
// PHASE 1 & 2 WORKFLOWS: STATUS, BLACKOUTS, JOBS, PITCH REPORTS, BOT & SITE
// ============================================================================

export async function setTrentStatus(
  status: Omit<TrentStatus, "updatedAt">
): Promise<TrentStatus> {
  const db = await readDb();
  db.trentStatus = { ...status, updatedAt: new Date().toISOString() };
  await writeDb(db);
  return db.trentStatus;
}

export async function toggleBlackoutDate(dateStr: string): Promise<string[]> {
  const db = await readDb();
  if (db.blackoutDates.includes(dateStr)) {
    db.blackoutDates = db.blackoutDates.filter((d) => d !== dateStr);
  } else {
    db.blackoutDates = [...db.blackoutDates, dateStr].sort();
  }
  await writeDb(db);
  return db.blackoutDates;
}

export async function publishFieldJob(
  input: Omit<FieldJobRecord, "id" | "publishedAt" | "year">
): Promise<FieldJobRecord> {
  const db = await readDb();
  const job: FieldJobRecord = {
    ...input,
    id: generateId("job"),
    year: String(new Date().getFullYear()),
    publishedAt: new Date().toISOString(),
  };
  db.fieldJobs.unshift(job);
  await writeDb(db);
  return job;
}

export async function createPitchReport(
  input: Omit<PitchReportRecord, "id" | "createdAt">
): Promise<PitchReportRecord> {
  const db = await readDb();
  const report: PitchReportRecord = {
    ...input,
    id: generateId("pr"),
    createdAt: new Date().toISOString(),
  };
  db.pitchReports.unshift(report);
  await writeDb(db);
  return report;
}

export async function updateBotControls(
  patch: Partial<BotControls>
): Promise<BotControls> {
  const db = await readDb();
  db.botControls = {
    approvedAnswers: patch.approvedAnswers ?? db.botControls.approvedAnswers,
    blockedTopics: patch.blockedTopics ?? db.botControls.blockedTopics,
    flaggedMessageIds: patch.flaggedMessageIds ?? db.botControls.flaggedMessageIds,
    aiCategories: patch.aiCategories ?? db.botControls.aiCategories ?? [
      "Urgent Replies",
      "Consultations",
      "Equipment Quotes",
      "Field Operations",
    ],
  };
  await writeDb(db);
  return db.botControls;
}

export async function updateSiteContent(
  patch: Partial<Omit<SiteContentConfig, "updatedAt">>
): Promise<SiteContentConfig> {
  const db = await readDb();
  db.siteContent = {
    ...db.siteContent,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  await writeDb(db);
  return db.siteContent;
}

export async function createSiteEditRequest(input: {
  section: string;
  request: string;
}): Promise<SiteEditRequestRecord> {
  const db = await readDb();
  const record: SiteEditRequestRecord = {
    id: generateId("req"),
    section: input.section.trim() || "General",
    request: input.request.trim(),
    recipient: "Method & Motion",
    status: "sent",
    createdAt: new Date().toISOString(),
  };
  db.siteEditRequests.unshift(record);
  await writeDb(db);
  return record;
}

export type ChecklistSource =
  | "chat"
  | "email"
  | "linkedin"
  | "sms"
  | "booking"
  | "quote"
  | "custom";

export interface DailyChecklistItem {
  id: string;
  companyId?: CompanyWorkspaceId;
  source: ChecklistSource;
  sourceId: string;
  title: string;
  subtitle: string;
  priority: "urgent" | "later";
  done: boolean;
}

export async function createCustomTodo(input: {
  title: string;
  category?: string;
  priority?: "urgent" | "later";
  companyId?: CompanyWorkspaceId;
}): Promise<CustomTodoRecord> {
  const db = await readDb();
  const record: CustomTodoRecord = {
    id: generateId("todo"),
    companyId: input.companyId,
    title: input.title.trim(),
    category: (input.category || (input.companyId === "tk_rentals" ? "Rent" : "Field Operations")).trim(),
    priority: input.priority === "urgent" ? "urgent" : "later",
    done: false,
    createdAt: new Date().toISOString(),
  };
  db.customTodos.unshift(record);
  await writeDb(db);
  return record;
}

export async function deleteCustomTodo(todoId: string): Promise<boolean> {
  const db = await readDb();
  const before = db.customTodos.length;
  db.customTodos = db.customTodos.filter((t) => t.id !== todoId);
  if (db.customTodos.length !== before) {
    await writeDb(db);
    return true;
  }
  return false;
}

export async function toggleChecklistItem(
  source: ChecklistSource,
  sourceId: string,
  done: boolean
): Promise<boolean> {
  const db = await readDb();
  let changed = false;

  if (source === "chat") {
    const conv = db.conversations[sourceId];
    if (conv) {
      conv.unreadByTrent = done ? 0 : 1;
      conv.updatedAt = new Date().toISOString();
      changed = true;
    }
  } else if (source === "email") {
    const em = db.emails.find((e) => e.id === sourceId);
    if (em) {
      em.status = done ? "replied" : "unread";
      changed = true;
    }
  } else if (source === "linkedin") {
    const li = db.linkedin.find((l) => l.id === sourceId);
    if (li) {
      li.status = done ? "replied" : "unread";
      changed = true;
    }
  } else if (source === "sms") {
    const sms = (db.tenantMessages || []).find((s) => s.id === sourceId);
    if (sms) {
      sms.status = done ? "replied" : "unread";
      changed = true;
    }
  } else if (source === "booking") {
    const bk = db.bookings.find((b) => b.id === sourceId);
    if (bk) {
      bk.status = done ? "completed" : "confirmed";
      changed = true;
    }
  } else if (source === "quote") {
    const qt = db.quotes.find((q) => q.id === sourceId);
    if (qt) {
      qt.status = done ? "quoted" : "new";
      changed = true;
    }
  } else if (source === "custom") {
    const td = db.customTodos.find((t) => t.id === sourceId);
    if (td) {
      td.done = done;
      changed = true;
    }
  }

  if (changed) {
    await writeDb(db);
  }
  return changed;
}

export async function createProject(
  input: Omit<ProjectRecord, "id" | "code" | "milestones" | "notes" | "updatedAt"> & {
    code?: string;
    milestones?: ProjectMilestone[];
  }
): Promise<ProjectRecord> {
  const db = await readDb();
  const nextNum = String(db.projects.length + 28).padStart(3, "0");
  const isRental = input.companyId === "tk_rentals";
  const prefix =
    input.companyId === "tk_machinery"
      ? "TM"
      : input.companyId === "tk_academy"
      ? "22Y"
      : isRental
      ? "KR"
      : "TK";
  const rentAmt = isRental
    ? Number(input.rentAmountAud ?? input.contractValueAud) || 600
    : undefined;
  const rentPer: RentPeriod | undefined = isRental
    ? input.rentPeriod === "fn" || input.rentPeriod === "mo"
      ? input.rentPeriod
      : "wk"
    : undefined;
  const bondAmt = isRental
    ? Number(input.bondAud ?? input.invoicedAud) || (rentAmt || 600) * 4
    : undefined;
  const record: ProjectRecord = {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    companyId: input.companyId || "tk_turf",
    code:
      input.code?.trim() ||
      (isRental ? `KR-${String(db.projects.filter((p) => p.companyId === "tk_rentals").length + 1).padStart(2, "0")}` : `${prefix}-${new Date().getFullYear()}-${nextNum}`),
    name: input.name.trim(),
    clientName: input.clientName.trim(),
    contactName: input.contactName.trim(),
    venue: input.venue.trim(),
    startDate: input.startDate || new Date().toISOString().slice(0, 10),
    targetEndDate: input.targetEndDate || "",
    contractType: input.contractType || (isRental ? "Fixed Lease" : "Season Retainer"),
    contractValueAud: isRental ? rentAmt || 0 : Number(input.contractValueAud) || 0,
    invoicedAud: isRental ? bondAmt || 0 : Number(input.invoicedAud) || 0,
    status: input.status || "active",
    scopeSummary:
      input.scopeSummary.trim() ||
      (isRental ? `$${rentAmt}/${rentPer} · Residential Lease` : "Turf Agronomy & Wicket Advisory"),
    wicketsCount: Number(input.wicketsCount) || (isRental ? 2 : 4),
    cleggCiv: Number(input.cleggCiv) || (isRental ? 0 : 320),
    moisturePct: Number(input.moisturePct) || (isRental ? 0 : 24),
    cutHeightMm: Number(input.cutHeightMm) || (isRental ? 0 : 7.5),
    visitsCompleted: Number(input.visitsCompleted) || 0,
    visitsPlanned: Number(input.visitsPlanned) || (isRental ? 4 : 8),
    equipmentAssigned:
      input.equipmentAssigned.trim() || (isRental ? "CBS SA Bond Lodged" : "MC22 Pro Wicket Mower"),
    rentAmountAud: rentAmt,
    rentPeriod: rentPer,
    nextDueDate: isRental
      ? input.nextDueDate || formatDateISO(new Date(Date.now() + 7 * 86400_000))
      : undefined,
    rentStatus: isRental ? input.rentStatus || "paid" : undefined,
    bondAud: bondAmt,
    photos: Array.isArray(input.photos) ? input.photos : [],
    milestones:
      input.milestones && input.milestones.length > 0
        ? input.milestones
        : isRental
        ? [
            { id: `ms_${Date.now()}_1`, label: "Bond lodged (CBS SA)", done: true },
            { id: `ms_${Date.now()}_2`, label: "SA Form 2 lease signed", done: true },
            { id: `ms_${Date.now()}_3`, label: "Next quarterly inspection", done: false },
          ]
        : [
            { id: `ms_${Date.now()}_1`, label: "Initial site walk & soil core lab test", done: false },
            { id: `ms_${Date.now()}_2`, label: "Contract & scope sign-off", done: false },
            { id: `ms_${Date.now()}_3`, label: "Pre-season preparation & Clegg audit", done: false },
          ],
    notes: [],
    updatedAt: new Date().toISOString(),
  };
  db.projects.unshift(record);
  await writeDb(db);
  return record;
}

export async function markTenantRentPaid(projectId: string): Promise<ProjectRecord | null> {
  const db = await readDb();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) return null;
  const cycleDays = project.rentPeriod === "mo" ? 30 : project.rentPeriod === "fn" ? 14 : 7;
  const baseDate = project.nextDueDate ? new Date(`${project.nextDueDate}T00:00:00`) : new Date();
  const safeBase = Number.isNaN(baseDate.getTime()) || baseDate.getTime() < Date.now() ? new Date() : baseDate;
  safeBase.setDate(safeBase.getDate() + cycleDays);
  project.rentStatus = "paid";
  project.status = "active";
  project.nextDueDate = formatDateISO(safeBase);
  project.rentHistory = [
    {
      id: `rh_${Date.now()}`,
      date: formatDateISO(new Date()),
      amountAud: project.rentAmountAud || project.contractValueAud || 0,
      method: "PayID",
      status: "paid",
    },
    ...(project.rentHistory || []),
  ];
  project.updatedAt = new Date().toISOString();
  await writeDb(db);
  return project;
}

export async function createRentalRepair(input: {
  property: string;
  tenantName?: string;
  title: string;
  tradie?: string;
  costAud?: number;
}): Promise<RentalRepairRecord> {
  const db = await readDb();
  const record: RentalRepairRecord = {
    id: generateId("rep"),
    property: input.property.trim(),
    tenantName: (input.tenantName || "").trim(),
    title: input.title.trim(),
    tradie: (input.tradie || "Unassigned").trim(),
    costAud: Number(input.costAud) || 0,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  db.rentalRepairs = [record, ...(db.rentalRepairs || [])];
  await writeDb(db);
  return record;
}

export async function updateRentalRepairStatus(
  repairId: string,
  status: RentalRepairRecord["status"]
): Promise<RentalRepairRecord | null> {
  const db = await readDb();
  const list = db.rentalRepairs || [];
  const item = list.find((r) => r.id === repairId);
  if (!item) return null;
  item.status = status;
  await writeDb(db);
  return item;
}

export async function deleteRentalRepair(repairId: string): Promise<boolean> {
  const db = await readDb();
  const before = (db.rentalRepairs || []).length;
  db.rentalRepairs = (db.rentalRepairs || []).filter((r) => r.id !== repairId);
  if (db.rentalRepairs.length !== before) {
    await writeDb(db);
    return true;
  }
  return false;
}

export async function createRentalExpense(input: {
  property: string;
  category: RentalExpenseRecord["category"];
  title: string;
  amountAud: number;
  date?: string;
}): Promise<RentalExpenseRecord> {
  const db = await readDb();
  const record: RentalExpenseRecord = {
    id: generateId("exp"),
    property: input.property.trim() || "All Properties",
    category: input.category || "Other",
    title: input.title.trim(),
    amountAud: Number(input.amountAud) || 0,
    date: input.date || formatDateISO(new Date()),
  };
  db.rentalExpenses = [record, ...(db.rentalExpenses || [])];
  await writeDb(db);
  return record;
}

export async function deleteRentalExpense(expenseId: string): Promise<boolean> {
  const db = await readDb();
  const before = (db.rentalExpenses || []).length;
  db.rentalExpenses = (db.rentalExpenses || []).filter((e) => e.id !== expenseId);
  if (db.rentalExpenses.length !== before) {
    await writeDb(db);
    return true;
  }
  return false;
}

export async function createRentalUser(input: {
  name: string;
  role: RentalUserRecord["role"];
  roleLabel?: string;
  phone?: string;
  email?: string;
  property?: string;
}): Promise<RentalUserRecord> {
  const db = await readDb();
  const defaultLabel =
    input.role === "owner"
      ? "Co-Owner · Full Access"
      : input.role === "accountant"
      ? "Accountant · Tax & Ledger Only"
      : input.role === "tradie"
      ? "Trusted Tradie"
      : "Tenant Portal";
  const record: RentalUserRecord = {
    id: generateId("ru"),
    name: input.name.trim(),
    role: input.role,
    roleLabel: (input.roleLabel || defaultLabel).trim(),
    phone: (input.phone || "").trim(),
    email: (input.email || "").trim(),
    property: input.property?.trim() || undefined,
    accessActive: true,
  };
  db.rentalUsers = [record, ...(db.rentalUsers || [])];
  await writeDb(db);
  return record;
}

export async function toggleRentalUserAccess(
  userId: string,
  accessActive: boolean
): Promise<RentalUserRecord | null> {
  const db = await readDb();
  const user = (db.rentalUsers || []).find((u) => u.id === userId);
  if (!user) return null;
  user.accessActive = accessActive;
  await writeDb(db);
  return user;
}

export async function deleteRentalUser(userId: string): Promise<boolean> {
  const db = await readDb();
  const before = (db.rentalUsers || []).length;
  db.rentalUsers = (db.rentalUsers || []).filter((u) => u.id !== userId);
  if (db.rentalUsers.length !== before) {
    await writeDb(db);
    return true;
  }
  return false;
}

export async function updateProject(
  projectId: string,
  patch: Partial<Omit<ProjectRecord, "id">>
): Promise<ProjectRecord | null> {
  const db = await readDb();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) return null;
  Object.assign(project, patch, { updatedAt: new Date().toISOString() });
  await writeDb(db);
  return project;
}

export async function toggleProjectMilestone(
  projectId: string,
  milestoneId: string,
  done: boolean
): Promise<ProjectRecord | null> {
  const db = await readDb();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) return null;
  const ms = project.milestones.find((m) => m.id === milestoneId);
  if (!ms) return null;
  ms.done = done;
  project.updatedAt = new Date().toISOString();
  await writeDb(db);
  return project;
}

export async function addProjectNote(
  projectId: string,
  body: string
): Promise<ProjectRecord | null> {
  const db = await readDb();
  const project = db.projects.find((p) => p.id === projectId);
  if (!project || !body.trim()) return null;
  project.notes.unshift({
    id: `pn_${Date.now()}`,
    body: body.trim(),
    createdAt: new Date().toISOString(),
  });
  project.updatedAt = new Date().toISOString();
  await writeDb(db);
  return project;
}

export async function deleteProject(projectId: string): Promise<boolean> {
  const db = await readDb();
  const before = db.projects.length;
  db.projects = db.projects.filter((p) => p.id !== projectId);
  if (db.projects.length !== before) {
    await writeDb(db);
    return true;
  }
  return false;
}

export async function getGoogleAuth(): Promise<GoogleOAuthRecord | null> {
  const db = await readDb();
  return db.googleAuth || null;
}

export async function saveGoogleAuth(record: GoogleOAuthRecord): Promise<GoogleOAuthRecord> {
  const db = await readDb();
  db.googleAuth = record;
  await writeDb(db);
  return record;
}

export async function clearGoogleAuth(): Promise<void> {
  const db = await readDb();
  db.googleAuth = null;
  await writeDb(db);
}
