import { NextRequest, NextResponse } from "next/server";
import {
  createCustomTodo,
  createPitchReport,
  createQuote,
  createSiteEditRequest,
  deleteCustomTodo,
  publishFieldJob,
  replyEmailThread,
  replyLinkedInThread,
  setTrentStatus,
  toggleBlackoutDate,
  toggleChecklistItem,
  updateBookingStatus,
  updateBotControls,
  updateQuote,
  updateSiteContent,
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

    if (action === "set_status") {
      const status = await setTrentStatus({
        id: String(body.id || "custom"),
        label: String(body.label || "In Adelaide, SA"),
        detail: String(body.detail || "Available for consultations"),
        tone: body.tone || "available",
      });
      return NextResponse.json({ ok: true, status });
    }

    if (action === "toggle_blackout") {
      const blackoutDates = await toggleBlackoutDate(String(body.date || ""));
      return NextResponse.json({ ok: true, blackoutDates });
    }

    if (action === "toggle_checklist_item") {
      const source = String(body.source || "") as
        | "chat"
        | "email"
        | "linkedin"
        | "booking"
        | "quote"
        | "custom";
      const sourceId = String(body.sourceId || "");
      const done = Boolean(body.done);
      const ok = await toggleChecklistItem(source, sourceId, done);
      if (!ok) {
        return NextResponse.json({ error: "Checklist item not found" }, { status: 404 });
      }
      return NextResponse.json({ ok: true, source, sourceId, done });
    }

    if (action === "create_custom_todo") {
      if (!body.title || !String(body.title).trim()) {
        return NextResponse.json({ error: "Task title is required" }, { status: 400 });
      }
      const todo = await createCustomTodo({
        title: String(body.title),
        category: body.category ? String(body.category) : undefined,
        priority: body.priority === "urgent" ? "urgent" : "later",
      });
      return NextResponse.json({ ok: true, todo }, { status: 201 });
    }

    if (action === "delete_custom_todo") {
      const ok = await deleteCustomTodo(String(body.todoId || ""));
      return NextResponse.json({ ok });
    }

    if (action === "publish_job") {
      if (!body.venuePermissionConfirmed) {
        return NextResponse.json(
          { error: "Venue photo permission must be confirmed before publishing." },
          { status: 400 }
        );
      }
      const job = await publishFieldJob({
        venue: String(body.venue || "Cricket Ground"),
        title: String(body.title || "Surface Preparation"),
        summary: String(body.summary || ""),
        voiceNotes: String(body.voiceNotes || ""),
        photo: String(body.photo || "/images/pitch-tournament.png"),
        venuePermissionConfirmed: true,
      });
      return NextResponse.json({ ok: true, job }, { status: 201 });
    }

    if (action === "create_pitch_report") {
      const report = await createPitchReport({
        venue: String(body.venue || "Turf Wicket Block"),
        date: String(body.date || new Date().toISOString().slice(0, 10)),
        moisturePct: String(body.moisturePct || "24%"),
        cleggCiv: String(body.cleggCiv || "280 CIV"),
        cutHeightMm: String(body.cutHeightMm || "4.0 mm"),
        rollingWeight: String(body.rollingWeight || "1,000 kg"),
        notes: String(body.notes || ""),
      });
      return NextResponse.json({ ok: true, report }, { status: 201 });
    }

    if (action === "update_bot_controls") {
      const botControls = await updateBotControls({
        approvedAnswers: Array.isArray(body.approvedAnswers) ? body.approvedAnswers : undefined,
        blockedTopics: Array.isArray(body.blockedTopics) ? body.blockedTopics : undefined,
        flaggedMessageIds: Array.isArray(body.flaggedMessageIds)
          ? body.flaggedMessageIds
          : undefined,
        aiCategories: Array.isArray(body.aiCategories) ? body.aiCategories : undefined,
      });
      return NextResponse.json({ ok: true, botControls });
    }

    if (action === "create_site_edit_request") {
      if (!body.request || !String(body.request).trim()) {
        return NextResponse.json({ error: "Request text is required." }, { status: 400 });
      }
      const record = await createSiteEditRequest({
        section: String(body.section || "Homepage"),
        request: String(body.request),
      });
      return NextResponse.json({ ok: true, request: record }, { status: 201 });
    }

    if (action === "update_site_content") {
      const siteContent = await updateSiteContent({
        bio: body.bio !== undefined ? String(body.bio) : undefined,
        contactEmail: body.contactEmail !== undefined ? String(body.contactEmail) : undefined,
        contactLocation:
          body.contactLocation !== undefined ? String(body.contactLocation) : undefined,
        heroTagline: body.heroTagline !== undefined ? String(body.heroTagline) : undefined,
      });
      return NextResponse.json({ ok: true, siteContent });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/admin/actions error:", err);
    return NextResponse.json({ error: "Action failed" }, { status: 500 });
  }
}
