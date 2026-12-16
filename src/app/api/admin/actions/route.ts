import { NextRequest, NextResponse } from "next/server";
import { sendRealGmailReply } from "@/lib/google-oauth";
import {
  addProjectNote,
  createCustomTodo,
  createPitchReport,
  createProject,
  createQuote,
  createRentalExpense,
  createRentalRepair,
  createRentalUser,
  createSiteEditRequest,
  deleteCustomTodo,
  deleteProject,
  deleteRentalExpense,
  deleteRentalRepair,
  deleteRentalUser,
  markTenantRentPaid,
  publishFieldJob,
  replyEmailThread,
  replyLinkedInThread,
  replyTenantMessage,
  setTrentStatus,
  toggleBlackoutDate,
  toggleChecklistItem,
  toggleProjectMilestone,
  toggleRentalUserAccess,
  updateBookingStatus,
  updateBotControls,
  updateProject,
  updateQuote,
  updateRentalRepairStatus,
  updateSiteContent,
} from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action } = body;

    if (action === "reply_email") {
      const threadId = String(body.threadId || "");
      const replyBody = String(body.body || "");
      if (threadId.startsWith("gmail_")) {
        const sent = await sendRealGmailReply(threadId, replyBody);
        if (!sent) {
          return NextResponse.json(
            { error: "Failed to send Gmail reply. Reconnect Google in Settings." },
            { status: 502 }
          );
        }
        return NextResponse.json({ ok: true, sentViaGmail: true });
      }
      const updated = await replyEmailThread(threadId, replyBody);
      if (!updated) return NextResponse.json({ error: "Email thread not found" }, { status: 404 });
      return NextResponse.json({ ok: true, thread: updated });
    }

    if (action === "reply_linkedin") {
      const updated = await replyLinkedInThread(String(body.threadId), String(body.body || ""));
      if (!updated)
        return NextResponse.json({ error: "LinkedIn thread not found" }, { status: 404 });
      return NextResponse.json({ ok: true, thread: updated });
    }

    if (action === "reply_tenant_sms") {
      const updated = await replyTenantMessage(String(body.threadId), String(body.body || ""));
      if (!updated)
        return NextResponse.json({ error: "Tenant message thread not found" }, { status: 404 });
      return NextResponse.json({ ok: true, thread: updated });
    }

    if (action === "mark_rent_paid") {
      const updated = await markTenantRentPaid(String(body.projectId || ""));
      if (!updated) return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
      return NextResponse.json({ ok: true, project: updated });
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
        | "sms"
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
        companyId:
          body.companyId === "tk_rentals" ||
          body.companyId === "tk_machinery" ||
          body.companyId === "tk_academy" ||
          body.companyId === "tk_turf"
            ? body.companyId
            : undefined,
      });
      return NextResponse.json({ ok: true, todo }, { status: 201 });
    }

    if (action === "delete_custom_todo") {
      const ok = await deleteCustomTodo(String(body.todoId || ""));
      return NextResponse.json({ ok });
    }

    if (action === "create_project") {
      if (!body.name || !String(body.name).trim() || !body.clientName || !String(body.clientName).trim()) {
        return NextResponse.json(
          { error: "Project name and client name are required" },
          { status: 400 }
        );
      }
      const project = await createProject({
        companyId:
          body.companyId === "tk_machinery" ||
          body.companyId === "tk_academy" ||
          body.companyId === "tk_rentals"
            ? body.companyId
            : "tk_turf",
        code: body.code ? String(body.code) : undefined,
        name: String(body.name),
        clientName: String(body.clientName),
        contactName: String(body.contactName || ""),
        venue: String(body.venue || ""),
        startDate: String(body.startDate || new Date().toISOString().slice(0, 10)),
        targetEndDate: String(body.targetEndDate || ""),
        contractType: body.contractType || (body.companyId === "tk_rentals" ? "Fixed Lease" : "Season Retainer"),
        contractValueAud: Number(body.contractValueAud) || 0,
        invoicedAud: Number(body.invoicedAud) || 0,
        status: body.status || "active",
        scopeSummary: String(body.scopeSummary || ""),
        wicketsCount: Number(body.wicketsCount) || 4,
        cleggCiv: Number(body.cleggCiv) || 320,
        moisturePct: Number(body.moisturePct) || 24,
        cutHeightMm: Number(body.cutHeightMm) || 7.5,
        visitsCompleted: Number(body.visitsCompleted) || 0,
        visitsPlanned: Number(body.visitsPlanned) || 8,
        equipmentAssigned: String(body.equipmentAssigned || ""),
        rentAmountAud: body.rentAmountAud !== undefined ? Number(body.rentAmountAud) : undefined,
        rentPeriod:
          body.rentPeriod === "fn" || body.rentPeriod === "mo" || body.rentPeriod === "wk"
            ? body.rentPeriod
            : undefined,
        nextDueDate: body.nextDueDate ? String(body.nextDueDate) : undefined,
        rentStatus:
          body.rentStatus === "paid" || body.rentStatus === "due_soon" || body.rentStatus === "overdue"
            ? body.rentStatus
            : undefined,
        bondAud: body.bondAud !== undefined ? Number(body.bondAud) : undefined,
        photos: Array.isArray(body.photos) ? body.photos.map(String) : [],
      });
      return NextResponse.json({ ok: true, project }, { status: 201 });
    }

    if (action === "update_project") {
      const updated = await updateProject(String(body.projectId || ""), body.patch || {});
      if (!updated) return NextResponse.json({ error: "Project not found" }, { status: 404 });
      return NextResponse.json({ ok: true, project: updated });
    }

    if (action === "toggle_project_milestone") {
      const updated = await toggleProjectMilestone(
        String(body.projectId || ""),
        String(body.milestoneId || ""),
        Boolean(body.done)
      );
      if (!updated) return NextResponse.json({ error: "Project milestone not found" }, { status: 404 });
      return NextResponse.json({ ok: true, project: updated });
    }

    if (action === "add_project_note") {
      const updated = await addProjectNote(
        String(body.projectId || ""),
        String(body.body || "")
      );
      if (!updated) return NextResponse.json({ error: "Project not found" }, { status: 404 });
      return NextResponse.json({ ok: true, project: updated });
    }

    if (action === "delete_project") {
      const ok = await deleteProject(String(body.projectId || ""));
      return NextResponse.json({ ok });
    }

    if (action === "create_rental_repair") {
      if (!body.title || !String(body.title).trim()) {
        return NextResponse.json({ error: "Repair title is required." }, { status: 400 });
      }
      const repair = await createRentalRepair({
        property: String(body.property || "All Properties"),
        tenantName: String(body.tenantName || ""),
        title: String(body.title),
        tradie: String(body.tradie || "Unassigned"),
        costAud: Number(body.costAud) || 0,
      });
      return NextResponse.json({ ok: true, repair }, { status: 201 });
    }

    if (action === "update_rental_repair_status") {
      const status =
        body.status === "booked" || body.status === "done" ? body.status : "open";
      const repair = await updateRentalRepairStatus(String(body.repairId || ""), status);
      if (!repair) return NextResponse.json({ error: "Repair not found" }, { status: 404 });
      return NextResponse.json({ ok: true, repair });
    }

    if (action === "delete_rental_repair") {
      const ok = await deleteRentalRepair(String(body.repairId || ""));
      return NextResponse.json({ ok });
    }

    if (action === "create_rental_expense") {
      if (!body.title || !String(body.title).trim()) {
        return NextResponse.json({ error: "Expense title is required." }, { status: 400 });
      }
      const expense = await createRentalExpense({
        property: String(body.property || "All Properties"),
        category: (["SA Water", "Council Rates", "Insurance", "Repairs", "Strata / ESL", "Other"].includes(
          String(body.category || "")
        )
          ? body.category
          : "Other") as "SA Water" | "Council Rates" | "Insurance" | "Repairs" | "Strata / ESL" | "Other",
        title: String(body.title),
        amountAud: Number(body.amountAud) || 0,
        date: body.date ? String(body.date) : undefined,
      });
      return NextResponse.json({ ok: true, expense }, { status: 201 });
    }

    if (action === "delete_rental_expense") {
      const ok = await deleteRentalExpense(String(body.expenseId || ""));
      return NextResponse.json({ ok });
    }

    if (action === "create_rental_user") {
      if (!body.name || !String(body.name).trim()) {
        return NextResponse.json({ error: "Name is required." }, { status: 400 });
      }
      const role = (["owner", "accountant", "tradie", "tenant"].includes(String(body.role || ""))
        ? body.role
        : "tradie") as "owner" | "accountant" | "tradie" | "tenant";
      const user = await createRentalUser({
        name: String(body.name),
        role,
        roleLabel: body.roleLabel ? String(body.roleLabel) : undefined,
        phone: String(body.phone || ""),
        email: String(body.email || ""),
        property: body.property ? String(body.property) : undefined,
      });
      return NextResponse.json({ ok: true, user }, { status: 201 });
    }

    if (action === "toggle_rental_user_access") {
      const user = await toggleRentalUserAccess(
        String(body.userId || ""),
        Boolean(body.accessActive)
      );
      if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
      return NextResponse.json({ ok: true, user });
    }

    if (action === "delete_rental_user") {
      const ok = await deleteRentalUser(String(body.userId || ""));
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
