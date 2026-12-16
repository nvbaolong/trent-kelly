import { NextRequest, NextResponse } from "next/server";
import {
  createSiteEditRequest,
  formatDateISO,
  getAnalyticsSummary,
  listAllConversations,
  readDb,
  setTrentStatus,
  toggleBlackoutDate,
  updateBookingStatus,
} from "@/lib/store";

const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.8-flash";

interface GeminiPart {
  text?: string;
  functionCall?: {
    name: string;
    args?: Record<string, unknown>;
  };
  functionResponse?: {
    name: string;
    response: Record<string, unknown>;
  };
}

interface GeminiContent {
  role: "user" | "model";
  parts: GeminiPart[];
}

const ASSISTANT_TOOLS = [
  {
    functionDeclarations: [
      {
        name: "suggest_email_reply",
        description:
          "Prepare a suggested email reply draft for Trent to review and send himself. NEVER sends the email automatically.",
        parameters: {
          type: "OBJECT",
          properties: {
            threadId: { type: "STRING", description: "Email thread ID (e.g. em_seed_1)." },
            body: { type: "STRING", description: "Suggested reply text in concise Australian English." },
          },
          required: ["threadId", "body"],
        },
      },
      {
        name: "suggest_chat_reply",
        description:
          "Prepare a suggested website live chat reply draft for Trent to review and send himself. NEVER sends the message automatically.",
        parameters: {
          type: "OBJECT",
          properties: {
            sessionId: { type: "STRING", description: "Chat session ID." },
            body: { type: "STRING", description: "Suggested reply text for Trent to review and send." },
          },
          required: ["sessionId", "body"],
        },
      },
      {
        name: "update_booking_status",
        description:
          "Mark a consultation booking as completed or cancelled.",
        parameters: {
          type: "OBJECT",
          properties: {
            bookingId: { type: "STRING", description: "Booking ID (e.g. bk_seed_1)." },
            status: {
              type: "STRING",
              description: "New status: completed or cancelled.",
            },
          },
          required: ["bookingId", "status"],
        },
      },
      {
        name: "toggle_blackout_date",
        description:
          "Block or unblock a weekday on Trent's consultation calendar.",
        parameters: {
          type: "OBJECT",
          properties: {
            date: { type: "STRING", description: "Date in YYYY-MM-DD format." },
          },
          required: ["date"],
        },
      },
      {
        name: "set_trent_status",
        description:
          "Update Trent's live website status banner (adelaide, onsite, regional, or matchprep).",
        parameters: {
          type: "OBJECT",
          properties: {
            id: { type: "STRING", description: "adelaide | onsite | regional | matchprep" },
            label: { type: "STRING", description: "Short status label e.g. On-Site" },
            detail: { type: "STRING", description: "Short detail e.g. Replies evening" },
            tone: { type: "STRING", description: "available | onsite | regional | busy" },
          },
          required: ["id", "label", "detail", "tone"],
        },
      },
      {
        name: "send_site_edit_to_method_and_motion",
        description:
          "Submit a website edit request to Method & Motion on Trent's behalf.",
        parameters: {
          type: "OBJECT",
          properties: {
            section: { type: "STRING", description: "Homepage | Bio & Career | Machinery | Contact | Other" },
            request: { type: "STRING", description: "Clear description of the requested site change." },
          },
          required: ["section", "request"],
        },
      },
    ],
  },
];

async function callGeminiRaw(
  contents: GeminiContent[],
  systemText?: string,
  tools?: typeof ASSISTANT_TOOLS,
  maxTokens = 360
) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

  const run = async (model: string) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const payload: Record<string, unknown> = {
      contents,
      generationConfig: { temperature: 0.4, maxOutputTokens: maxTokens },
    };
    if (systemText) {
      payload.system_instruction = { parts: [{ text: systemText }] };
    }
    if (tools) {
      payload.tools = tools;
    }
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Gemini ${res.status} (${model})`);
    return res.json();
  };

  try {
    return await run(PRIMARY_MODEL);
  } catch {
    return await run(FALLBACK_MODEL);
  }
}

async function askGeminiSimple(prompt: string, maxTokens = 300): Promise<string> {
  const data = await callGeminiRaw(
    [{ role: "user", parts: [{ text: prompt }] }],
    undefined,
    undefined,
    maxTokens
  );
  const parts: GeminiPart[] = data?.candidates?.[0]?.content?.parts || [];
  return parts
    .map((p) => p.text || "")
    .join("")
    .trim();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode = body.mode || (body.prompt || body.command ? "assistant_command" : "");

    if (mode === "assistant_command") {
      const command = String(body.command || body.prompt || "").trim();
      const history: Array<{ role: "trent" | "ai"; text: string }> = Array.isArray(body.history)
        ? body.history.slice(-8)
        : [];

      const [db, analytics, conversations] = await Promise.all([
        readDb(),
        getAnalyticsSummary(),
        listAllConversations(),
      ]);

      const todayISO = formatDateISO(new Date());
      const systemPrompt = `You are **Trent AI**, Trent Kelly's personal voice-first AI executive assistant covering ALL 4 of Trent's workspaces: TK Turf Services, TK Turf Machinery, 22 Yards Consulting, and Kelly Rentals (residential rental property & tenant management in Adelaide, SA).
You ONLY take actions when Trent explicitly commands you to.
CRITICAL REPLY RULE: For any email, tenant SMS, website live chat, or LinkedIn reply, NEVER send it automatically — ALWAYS use suggest_email_reply or suggest_chat_reply (or write a suggested draft) so Trent can review and press Send himself.

TODAY: ${todayISO}

LIVE ALL-WORKSPACES SNAPSHOT:
- Status: ${db.trentStatus.label} (${db.trentStatus.detail})
- Traffic: ${analytics.today.uniqueVisitors} visitors today, ${analytics.week.uniqueVisitors} this week.
- Active Turf Projects (TK Turf / Machinery / 22 Yards):
${(db.projects || [])
  .filter((p) => p.companyId !== "tk_rentals")
  .map((p) => `  • [${p.companyId || "tk_turf"}] ${p.name} (${p.clientName}, ${p.status}) — Clegg ${p.cleggCiv} GM, Moisture ${p.moisturePct}%, Value $${p.contractValueAud}`)
  .join("\n")}
- Kelly Rentals Tenants (Adelaide SA):
${(db.projects || [])
  .filter((p) => p.companyId === "tk_rentals")
  .map((p) => `  • [tk_rentals] ${p.clientName} at ${p.name} (${p.contactName}) — Rent $${p.rentAmountAud || p.contractValueAud}/${p.rentPeriod || "wk"}, Next Due ${p.nextDueDate || "soon"}, Status: ${p.rentStatus || "paid"}, Bond $${p.bondAud || p.invoicedAud}`)
  .join("\n") || "  (none)"}
- Tenant SMS Messages (Kelly Rentals):
${(db.tenantMessages || [])
  .map((s) => `  • [${s.id}] (${s.status}) ${s.tenantName} (${s.phone}, ${s.property}): ${s.messages[s.messages.length - 1]?.body || ""}`)
  .join("\n") || "  (none)"}
- Unread Emails:
${db.emails
  .map((e) => `  • [${e.id}] (${e.status}) ${e.fromName} <${e.fromEmail}> (${e.organization}) — "${e.subject}": ${e.messages[e.messages.length - 1]?.body || ""}`)
  .join("\n")}
- Website Live Chats:
${conversations
  .slice(0, 5)
  .map((c) => `  • [${c.id}] ${c.visitorName || "Visitor"} (unread: ${c.unreadByTrent}): ${c.messages[c.messages.length - 1]?.content || ""}`)
  .join("\n") || "  (none)"}
- LinkedIn Inbox (suggest-only, Trent copies & sends):
${db.linkedin
  .map((l) => `  • [${l.id}] (${l.status}) ${l.senderName} (${l.company}): ${l.messages[l.messages.length - 1]?.body || ""}`)
  .join("\n")}
- Bookings:
${db.bookings
  .map((b) => `  • [${b.id}] (${b.status}) ${b.date} ${b.time} — ${b.name} (${b.organization}) · ${b.venueType}`)
  .join("\n")}
- Blackout Dates: ${db.blackoutDates.join(", ") || "none"}
- Open Equipment Quotes:
${db.quotes
  .map((q) => `  • [${q.id}] (${q.status}) ${q.name} (${q.organization}) — ${q.items.join(", ")}`)
  .join("\n")}

RULES:
- Speak concisely and naturally in friendly Australian English (2–3 short sentences max — your response will be read aloud via Text-to-Speech!).
- NO markdown asterisks, hashtags, or bullet symbols — write clean spoken plain sentences.
- NEVER mention SACA or Karen Rolton Oval.
- For emails or live chats: ALWAYS suggest a draft via suggest_email_reply / suggest_chat_reply and tell Trent the draft is ready for him to review and press Send.
- Only call booking, blackout, status, or site-edit tools when Trent explicitly instructs you to.`;

      const contents: GeminiContent[] = history.map((m) => ({
        role: m.role === "trent" ? "user" : "model",
        parts: [{ text: m.text }],
      }));
      contents.push({ role: "user", parts: [{ text: command }] });

      const actionsExecuted: string[] = [];
      const suggestedDrafts: Array<{
        channel: "email" | "chat";
        threadId: string;
        recipient: string;
        subject?: string;
        body: string;
      }> = [];
      let replyText = "";

      for (let round = 0; round < 3; round++) {
        const data = await callGeminiRaw(contents, systemPrompt, ASSISTANT_TOOLS, 360);
        const parts: GeminiPart[] = data?.candidates?.[0]?.content?.parts || [];
        const fnCalls = parts.filter((p) => p.functionCall);

        if (fnCalls.length === 0) {
          replyText = parts
            .map((p) => p.text || "")
            .join("")
            .trim();
          break;
        }

        contents.push({ role: "model", parts });

        const responseParts: GeminiPart[] = [];
        for (const p of fnCalls) {
          const fn = p.functionCall!;
          const args = (fn.args || {}) as Record<string, unknown>;
          let resObj: Record<string, unknown> = {};

          if (fn.name === "suggest_email_reply") {
            const tid = String(args.threadId || "");
            const draftBody = String(args.body || "").trim();
            const em = db.emails.find((e) => e.id === tid);
            if (em && draftBody) {
              suggestedDrafts.push({
                channel: "email",
                threadId: em.id,
                recipient: em.fromName,
                subject: em.subject,
                body: draftBody,
              });
              resObj = { ok: true, draftOnly: true, to: em.fromName, note: "Draft prepared for Trent to review and press Send." };
            } else {
              resObj = { ok: false, error: "Email thread not found" };
            }
          } else if (fn.name === "suggest_chat_reply") {
            const sid = String(args.sessionId || "");
            const draftBody = String(args.body || "").trim();
            const chat = conversations.find((c) => c.id === sid);
            if (draftBody) {
              suggestedDrafts.push({
                channel: "chat",
                threadId: sid,
                recipient: chat?.visitorName || `Visitor · ${sid.slice(-5)}`,
                body: draftBody,
              });
              resObj = { ok: true, draftOnly: true, note: "Draft prepared for Trent to review and press Send." };
            } else {
              resObj = { ok: false, error: "Empty draft body" };
            }
          } else if (fn.name === "update_booking_status") {
            const st = args.status === "cancelled" ? "cancelled" : "completed";
            const updated = await updateBookingStatus(String(args.bookingId), st);
            if (updated) {
              actionsExecuted.push(`Marked ${updated.name}'s booking as ${st}`);
              resObj = { ok: true, booking: updated };
            } else {
              resObj = { ok: false, error: "Booking not found" };
            }
          } else if (fn.name === "toggle_blackout_date") {
            const dStr = String(args.date || "");
            const dates = await toggleBlackoutDate(dStr);
            actionsExecuted.push(`Updated blackout calendar (${dStr})`);
            resObj = { ok: true, blackoutDates: dates };
          } else if (fn.name === "set_trent_status") {
            const st = await setTrentStatus({
              id: String(args.id || "onsite"),
              label: String(args.label || "On-Site"),
              detail: String(args.detail || "Replies evening"),
              tone: (args.tone as "available" | "onsite" | "regional" | "busy") || "onsite",
            });
            actionsExecuted.push(`Updated live status to ${st.label}`);
            resObj = { ok: true, status: st };
          } else if (fn.name === "send_site_edit_to_method_and_motion") {
            const record = await createSiteEditRequest({
              section: String(args.section || "Homepage"),
              request: String(args.request || ""),
            });
            actionsExecuted.push(`Sent site edit request to Method & Motion`);
            resObj = { ok: true, record };
          } else {
            resObj = { ok: false, error: "Unknown tool" };
          }

          responseParts.push({
            functionResponse: { name: fn.name, response: resObj },
          });
        }

        contents.push({ role: "user", parts: responseParts });
      }

      return NextResponse.json({
        ok: true,
        reply: replyText || "Done! I've taken care of that for you.",
        actionsExecuted,
        suggestedDrafts,
      });
    }

    if (mode === "draft_reply") {
      const channel = String(body.channel || "email");
      const senderName = String(body.senderName || "there");
      const context = String(body.context || "");
      const toneHint = String(body.toneHint || "").trim();
      const currentDraft = String(body.currentDraft || "").trim();

      const prompt = `You are drafting a direct ${channel} reply on behalf of Trent Kelly (Director of TK Turf Services, Master Turf Curator in Adelaide).
Channel: ${channel}
Recipient: ${senderName}
Incoming message/thread:
${context}
${currentDraft ? `Current draft in the reply box:\n${currentDraft}` : ""}
${toneHint ? `Tone / edit instruction: ${toneHint}` : "Write a helpful, ready-to-send reply."}

STRICT RULES:
- Natural, warm, concise Australian English (2-4 sentences max).
- NEVER mention SACA or Karen Rolton Oval.
- Output ONLY the exact reply body text ready to go into the reply input box.
- NEVER include any preamble, explanation, subject line, quotes, markdown, or AI assistant commentary (no "Sure, here is a draft" or "I have prepared a reply").`;

      const rawDraft = await askGeminiSimple(prompt, 260);
      const draft = rawDraft
        .replace(/^```[\w]*\n?/i, "")
        .replace(/\n?```$/i, "")
        .replace(/^Subject:[^\n]*\n+/i, "")
        .replace(/^["']([\s\S]*)["']$/, "$1")
        .trim();
      return NextResponse.json({ ok: true, draft });
    }

    if (mode === "job_writeup") {
      const venue = String(body.venue || "Cricket Venue");
      const notes = String(body.notes || "");

      const prompt = `Turn Trent Kelly's rough field notes into a crisp public case study entry for the TK Turf Services website.
Venue: ${venue}
Field / voice notes: ${notes}

Rules:
- Professional Australian English, grounded and factual.
- NEVER mention SACA or Karen Rolton Oval.
- Return STRICT JSON only:
{"title":"Short 4-6 word job headline","summary":"Two concise sentences describing the turf work and outcome."}`;

      const raw = await askGeminiSimple(prompt, 260);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return NextResponse.json({
          ok: true,
          title: String(parsed.title || "Championship Surface Preparation"),
          summary: String(parsed.summary || notes),
        });
      }
      return NextResponse.json({
        ok: true,
        title: "Turf Curation & Surface Preparation",
        summary: raw || notes,
      });
    }

    if (mode === "extract_project") {
      const instruction = String(body.instruction || "").trim();
      const currentForm = body.currentForm || {};
      const isRental = body.companyId === "tk_rentals";
      const todayIso = formatDateISO(new Date());

      const prompt = isRental
        ? `You are Trent Kelly's AI assistant for Kelly Rentals (residential property & tenant management in Adelaide, South Australia).
Today's date is ${todayIso}.
Current tenant form state: ${JSON.stringify(currentForm)}

Trent's spoken/typed instruction:
"${instruction}"

Extract any tenant & rental fields mentioned or implied by Trent and return STRICT JSON ONLY (no markdown fences):
{
  "reply": "Short friendly Australian English confirmation (1 sentence).",
  "fields": {
    "clientName": "Tenant full name (e.g. Sarah Jenkins)",
    "name": "Property street address (e.g. 9 The Parade, Norwood)",
    "contactName": "Tenant mobile phone (e.g. 0415 222 888)",
    "venue": "Property short type & suburb (e.g. 2 Bed Unit · Norwood SA)",
    "rentAmountAud": "numeric string e.g. 650",
    "rentPeriod": "wk | fn | mo",
    "nextDueDate": "YYYY-MM-DD",
    "rentStatus": "paid | due_soon | overdue",
    "bondAud": "numeric string e.g. 2600",
    "targetEndDate": "Lease end date YYYY-MM-DD"
  }
}

Rules:
- ONLY include keys inside "fields" that Trent actually mentioned or clearly implied.
- Convert relative dates like "next Friday" to YYYY-MM-DD based on ${todayIso}.`
        : `You are Trent Kelly's AI project assistant for TK Turf Services (cricket turf agronomy, wicket engineering & machinery supply).
Today's date is ${todayIso}.
Current project form state: ${JSON.stringify(currentForm)}

Trent's spoken/typed instruction:
"${instruction}"

Extract any project fields mentioned or implied by Trent and return STRICT JSON ONLY (no markdown fences):
{
  "reply": "Short friendly Australian English confirmation (1-2 sentences) summarizing which fields you filled.",
  "fields": {
    "name": "string (only include if mentioned/inferred)",
    "clientName": "string",
    "contactName": "string",
    "venue": "string",
    "startDate": "YYYY-MM-DD",
    "targetEndDate": "YYYY-MM-DD",
    "contractType": "Season Retainer | Fixed Contract | Advisory + Supply | Tournament Prep",
    "contractValueAud": "numeric string e.g. 45000",
    "invoicedAud": "numeric string",
    "status": "proposal | active | completed",
    "wicketsCount": "numeric string",
    "cleggCiv": "numeric string",
    "moisturePct": "numeric string",
    "cutHeightMm": "numeric string",
    "visitsCompleted": "numeric string",
    "visitsPlanned": "numeric string",
    "equipmentAssigned": "string"
  }
}

Rules:
- ONLY include keys inside "fields" that Trent actually mentioned or clearly implied. Omit untouched fields.
- NEVER mention SACA or Karen Rolton Oval.
- Convert shorthand like "$45k" to "45000", relative dates like "next Monday" to YYYY-MM-DD based on ${todayIso}.`;

      const raw = await askGeminiSimple(prompt, 420);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          const parsed = JSON.parse(jsonMatch[0]);
          const fields =
            parsed.fields && typeof parsed.fields === "object" ? parsed.fields : {};
          return NextResponse.json({
            ok: true,
            reply: String(parsed.reply || "Sorted — I've updated the project fields for you."),
            fields,
          });
        } catch {
          // fall through
        }
      }
      return NextResponse.json({
        ok: true,
        reply: raw || "Got it — let me know which details you'd like me to fill in.",
        fields: {},
      });
    }

    return NextResponse.json({ error: "Unknown AI assist mode" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/admin/ai-assist error:", err);
    return NextResponse.json({ error: "AI assistant unavailable right now" }, { status: 500 });
  }
}
