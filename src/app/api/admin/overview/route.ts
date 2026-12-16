import { connection, NextResponse } from "next/server";
import { fetchRealGmailThreads, getGoogleOAuthConfig } from "@/lib/google-oauth";
import {
  DailyChecklistItem,
  getAnalyticsSummary,
  getGoogleAuth,
  listAllConversations,
  readDb,
} from "@/lib/store";

export async function GET() {
  await connection();
  try {
    const [db, analytics, conversations, googleAuth] = await Promise.all([
      readDb(),
      getAnalyticsSummary(),
      listAllConversations(),
      getGoogleAuth(),
    ]);

    const realGmail = googleAuth ? await fetchRealGmailThreads(10) : null;
    const allEmails = realGmail && realGmail.length > 0 ? [...realGmail, ...db.emails] : db.emails;

    const unreadChats = conversations.filter((c) => c.unreadByTrent > 0).length;
    const unreadEmails = allEmails.filter((e) => e.status === "unread").length;
    const unreadLinkedIn = db.linkedin.filter((l) => l.status === "unread").length;
    const tenantMessages = db.tenantMessages || [];
    const unreadTenantSms = tenantMessages.filter((s) => s.status === "unread").length;
    const activeBookings = db.bookings.filter((b) => b.status === "confirmed").length;
    const newQuotes = db.quotes.filter((q) => q.status === "new").length;

    // Unified real-time daily checklist synced across Inbox, Calendar, Rentals & Fleet Quotes
    const dailyChecklist: DailyChecklistItem[] = [
      ...conversations.slice(0, 6).map((c) => {
        const lastUserMsg =
          [...c.messages].reverse().find((m) => m.role === "user")?.content ||
          "Website chat enquiry";
        return {
          id: `chat:${c.id}`,
          source: "chat" as const,
          sourceId: c.id,
          title: `Website Chat: ${c.visitorName || "Visitor"}`,
          subtitle: lastUserMsg,
          priority: "urgent" as const,
          done: c.unreadByTrent === 0,
        };
      }),
      ...allEmails
        .slice(0, 8)
        .map((e) => ({
          id: `email:${e.id}`,
          companyId: e.companyId,
          source: "email" as const,
          sourceId: e.id,
          title: `Reply to ${e.fromName}`,
          subtitle: `${e.organization} · ${e.subject}`,
          priority: "urgent" as const,
          done: e.status === "replied",
        })),
      ...tenantMessages.slice(0, 6).map((s) => ({
        id: `sms:${s.id}`,
        companyId: "tk_rentals" as const,
        source: "sms" as const,
        sourceId: s.id,
        title: `SMS: ${s.tenantName}`,
        subtitle: `${s.property} · ${s.messages[s.messages.length - 1]?.body || ""}`,
        priority: "urgent" as const,
        done: s.status === "replied",
      })),
      ...db.linkedin.slice(0, 4).map((l) => ({
        id: `linkedin:${l.id}`,
        source: "linkedin" as const,
        sourceId: l.id,
        title: `LinkedIn: ${l.senderName}`,
        subtitle: l.company,
        priority: "urgent" as const,
        done: l.status === "replied",
      })),
      ...db.bookings
        .filter((b) => b.status !== "cancelled")
        .slice(0, 8)
        .map((b) => ({
          id: `booking:${b.id}`,
          companyId: b.companyId,
          source: "booking" as const,
          sourceId: b.id,
          title: b.companyId === "tk_rentals" ? b.name : `Call with ${b.name}`,
          subtitle: `${b.organization} · ${b.date} ${b.time}`,
          priority: "urgent" as const,
          done: b.status === "completed",
        })),
      ...db.quotes
        .filter((q) => q.status !== "archived")
        .slice(0, 4)
        .map((q) => ({
          id: `quote:${q.id}`,
          source: "quote" as const,
          sourceId: q.id,
          title: `POA Quote: ${q.organization}`,
          subtitle: q.items.join(", "),
          priority: "later" as const,
          done: q.status === "quoted" || q.status === "won",
        })),
      ...(db.customTodos || []).map((t) => ({
        id: `custom:${t.id}`,
        companyId: t.companyId,
        source: "custom" as const,
        sourceId: t.id,
        title: t.title,
        subtitle: t.category,
        priority: t.priority,
        done: t.done,
      })),
    ];

    const turfChecklist = dailyChecklist.filter((i) => i.companyId !== "tk_rentals");
    const total = turfChecklist.length;
    const done = turfChecklist.filter((i) => i.done).length;
    const remaining = total - done;
    const urgentRemaining = turfChecklist.filter((i) => !i.done && i.priority === "urgent").length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 100;

    const { configured: googleConfigured } = getGoogleOAuthConfig();

    return NextResponse.json({
      analytics,
      conversations,
      emails: allEmails,
      googleAuth: {
        configured: googleConfigured,
        connected: Boolean(googleAuth),
        email: googleAuth?.email || null,
        name: googleAuth?.name || null,
        picture: googleAuth?.picture || null,
        connectedAt: googleAuth?.connectedAt || null,
        liveGmailCount: realGmail ? realGmail.length : 0,
      },
      linkedin: db.linkedin,
      tenantMessages,
      bookings: db.bookings,
      quotes: db.quotes,
      machinery: db.machinery,
      trentStatus: db.trentStatus,
      blackoutDates: db.blackoutDates,
      fieldJobs: db.fieldJobs,
      pitchReports: db.pitchReports,
      botControls: db.botControls,
      siteContent: db.siteContent,
      siteEditRequests: db.siteEditRequests,
      projects: db.projects || [],
      rentalRepairs: db.rentalRepairs || [],
      rentalExpenses: db.rentalExpenses || [],
      rentalUsers: db.rentalUsers || [],
      customTodos: db.customTodos || [],
      dailyChecklist,
      checklistSummary: {
        total,
        done,
        remaining,
        urgentRemaining,
        pct,
      },
      counters: {
        totalContacts:
          conversations.length + allEmails.length + db.bookings.length + db.quotes.length + tenantMessages.length,
        needsReply: unreadChats + allEmails.filter((e) => e.companyId !== "tk_rentals" && e.status === "unread").length + unreadLinkedIn,
        unreadChats,
        unreadEmails,
        unreadLinkedIn,
        unreadTenantSms,
        activeBookings,
        newQuotes,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/overview error:", err);
    return NextResponse.json({ error: "Failed to load admin overview" }, { status: 500 });
  }
}
