import { connection, NextResponse } from "next/server";
import { getAnalyticsSummary, listAllConversations, readDb } from "@/lib/store";

export async function GET() {
  await connection();
  try {
    const [db, analytics, conversations] = await Promise.all([
      readDb(),
      getAnalyticsSummary(),
      listAllConversations(),
    ]);

    const unreadChats = conversations.filter((c) => c.unreadByTrent > 0).length;
    const unreadEmails = db.emails.filter((e) => e.status === "unread").length;
    const unreadLinkedIn = db.linkedin.filter((l) => l.status === "unread").length;
    const activeBookings = db.bookings.filter((b) => b.status === "confirmed").length;
    const newQuotes = db.quotes.filter((q) => q.status === "new").length;

    return NextResponse.json({
      analytics,
      conversations,
      emails: db.emails,
      linkedin: db.linkedin,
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
      counters: {
        totalContacts:
          conversations.length + db.emails.length + db.bookings.length + db.quotes.length,
        needsReply: unreadChats + unreadEmails + unreadLinkedIn,
        unreadChats,
        unreadEmails,
        unreadLinkedIn,
        activeBookings,
        newQuotes,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/overview error:", err);
    return NextResponse.json({ error: "Failed to load admin overview" }, { status: 500 });
  }
}
