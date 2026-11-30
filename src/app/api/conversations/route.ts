import { connection, NextResponse } from "next/server";
import { getAllBookings, getAllQuotes, listAllConversations } from "@/lib/store";

// PWA Admin Inbox API: lists all chat conversations, bookings, and quote requests
export async function GET() {
  await connection();
  try {
    const [conversations, bookings, quotes] = await Promise.all([
      listAllConversations(),
      getAllBookings(),
      getAllQuotes(),
    ]);

    return NextResponse.json({
      conversations,
      bookings,
      quotes,
      summary: {
        totalConversations: conversations.length,
        unreadConversations: conversations.filter((c) => c.unreadByTrent > 0).length,
        totalBookings: bookings.length,
        totalQuotes: quotes.length,
      },
    });
  } catch (err) {
    console.error("GET /api/conversations error:", err);
    return NextResponse.json({ error: "Failed to load inbox data" }, { status: 500 });
  }
}
