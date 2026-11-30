import { promises as fs } from "fs";
import path from "path";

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
  date: string; // YYYY-MM-DD
  time: string; // e.g. "09:00 AM"
  name: string;
  email: string;
  phone?: string;
  organization: string;
  venueType: string;
  notes?: string;
  source: "chatbot" | "booking_modal" | "pwa";
  status: "confirmed" | "cancelled";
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
  source: "chatbot" | "machinery_page";
  status: "new" | "replied";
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

interface CrmDatabase {
  conversations: Record<string, ConversationSession>;
  bookings: BookingRecord[];
  quotes: QuoteRecord[];
}

const DATA_FILE =
  process.env.VERCEL === "1"
    ? "/tmp/trent-crm.json"
    : path.join(process.cwd(), ".data", "trent-crm.json");

let memoryDb: CrmDatabase | null = null;

async function readDb(): Promise<CrmDatabase> {
  if (memoryDb) return memoryDb;
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as CrmDatabase;
    memoryDb = {
      conversations: parsed.conversations || {},
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
    };
  } catch {
    memoryDb = {
      conversations: {},
      bookings: [],
      quotes: [],
    };
  }
  return memoryDb;
}

async function writeDb(db: CrmDatabase): Promise<void> {
  memoryDb = db;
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

// Format local Date to YYYY-MM-DD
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

export async function getAllBookings(): Promise<BookingRecord[]> {
  const db = await readDb();
  return db.bookings.filter((b) => b.status === "confirmed");
}

export async function getBookedSlotsForDate(dateStr: string): Promise<string[]> {
  const bookings = await getAllBookings();
  return bookings.filter((b) => b.date === dateStr).map((b) => b.time);
}

export async function getAvailableSlotsForDate(dateStr: string): Promise<{
  date: string;
  friendlyDate: string;
  isWeekday: boolean;
  isPast: boolean;
  availableSlots: string[];
  bookedSlots: string[];
}> {
  const isWeekday = isWeekdayISO(dateStr);
  const isPast = isPastDateISO(dateStr);
  const bookedSlots = await getBookedSlotsForDate(dateStr);

  if (!isWeekday || isPast) {
    return {
      date: dateStr,
      friendlyDate: formatFriendlyDate(dateStr),
      isWeekday,
      isPast,
      availableSlots: [],
      bookedSlots,
    };
  }

  const availableSlots = TIME_SLOTS.filter((slot) => !bookedSlots.includes(slot));
  return {
    date: dateStr,
    friendlyDate: formatFriendlyDate(dateStr),
    isWeekday,
    isPast,
    availableSlots,
    bookedSlots,
  };
}

export async function getUpcomingAvailability(daysCount = 7): Promise<
  Array<{
    date: string;
    friendlyDate: string;
    availableSlots: string[];
  }>
> {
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

  // Sync visitor details onto conversation if linked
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

function normalizeTimeSlot(raw: string): TimeSlot | null {
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, " ");
  // Direct match
  const exact = TIME_SLOTS.find((s) => s === cleaned);
  if (exact) return exact;

  // Match common variations like "9:00 AM", "9am", "13:30", "1:30pm", "15:00", "16:30"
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

export async function getAllQuotes(): Promise<QuoteRecord[]> {
  const db = await readDb();
  return db.quotes;
}

// ============================================================================
// CONVERSATIONS (Synced with future PWA)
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
