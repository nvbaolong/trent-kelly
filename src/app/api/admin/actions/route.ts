import { NextRequest, NextResponse } from "next/server";
import {
  createQuote,
  replyEmailThread,
  replyLinkedInThread,
  updateBookingStatus,
  updateQuote,
} from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "reply_email") {
      const updated = await replyEmailThread(String(body.threadId), String(body.body || ""));
      if (!updated) return NextResponse.json({ error: "Email thread not found" }, { status: 404 });
      return NextResponse.json({ ok: true, thread: updated });
    }

    if (action === "reply_linkedin") {
      const updated = await replyLinkedInThread(String(body.threadId), String(body.body || ""));
      if (!updated)
        return NextResponse.json({ error: "LinkedIn thread not found" }, { status: 404 });
      return NextResponse.json({ ok: true, thread: updated });
    }

    if (action === "update_booking") {
      const updated = await updateBookingStatus(String(body.bookingId), body.status);
      if (!updated) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
      return NextResponse.json({ ok: true, booking: updated });
    }

    if (action === "update_quote") {
      const updated = await updateQuote(String(body.quoteId), {
        status: body.status,
        quotedPrice: body.quotedPrice,
        notes: body.notes,
      });
      if (!updated) return NextResponse.json({ error: "Quote not found" }, { status: 404 });
      return NextResponse.json({ ok: true, quote: updated });
    }

    if (action === "create_quote") {
      const quote = await createQuote({
        name: String(body.name || "Club Inquiry"),
        email: String(body.email || ""),
        organization: String(body.organization || "Cricket Club"),
        items: Array.isArray(body.items) ? body.items : [],
        notes: body.notes ? String(body.notes) : undefined,
        source: "machinery_page",
      });
      return NextResponse.json({ ok: true, quote }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/admin/actions error:", err);
    return NextResponse.json({ error: "Action failed" }, { status: 500 });
  }
}
