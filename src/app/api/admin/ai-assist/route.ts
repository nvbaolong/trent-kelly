import { NextRequest, NextResponse } from "next/server";
import {
  appendMessage,
  createSiteEditRequest,
  formatDateISO,
  getAnalyticsSummary,
  listAllConversations,
  readDb,
  replyEmailThread,
  setHumanTakeover,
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
        name: "reply_email",
        description:
          "Send a reply to a client email thread in Trent's inbox on Trent's behalf.",
        parameters: {
          type: "OBJECT",
          properties: {
            threadId: { type: "STRING", description: "Email thread ID (e.g. em_seed_1)." },
            body: { type: "STRING", description: "Reply text in concise Australian English." },
          },
          required: ["threadId", "body"],
        },
      },
      {
        name: "reply_website_chat",
        description:
          "Reply directly to a website visitor's live chat session as Trent Kelly.",
        parameters: {
          type: "OBJECT",
          properties: {
            sessionId: { type: "STRING", description: "Chat session ID." },
            body: { type: "STRING", description: "Reply text to send to the visitor." },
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
    const { mode } = body;

    if (mode === "assistant_command") {
      const command = String(body.command || "").trim();
      const history: Array<{ role: "trent" | "ai"; text: string }> = Array.isArray(body.history)
        ? body.history.slice(-8)
        : [];

      const [db, analytics, conversations] = await Promise.all([
        readDb(),
        getAnalyticsSummary(),
        listAllConversations(),
      ]);

      const todayISO = formatDateISO(new Date());
      const systemPrompt = `You are **Trent AI**, Trent Kelly's personal voice-first AI executive assistant for TK Turf Services (Adelaide, SA).
You can DIRECTLY execute tasks on Trent's behalf using your tools: reply to emails, reply to website live chats, complete/cancel bookings, block dates, update Trent's live status, or send site edit requests to Method & Motion.

TODAY: ${todayISO}

LIVE WORKSPACE SNAPSHOT:
- Status: ${db.trentStatus.label} (${db.trentStatus.detail})
- Traffic: ${analytics.today.uniqueVisitors} visitors today, ${analytics.week.uniqueVisitors} this week.
- Unread Emails:
${db.emails
  .map((e) => `  • [${e.id}] (${e.status}) ${e.fromName} <${e.fromEmail}> (${e.organization}) — "${e.subject}": ${e.messages[e.messages.length - 1]?.body || ""}`)
  .join("\n")}
- Website Live Chats:
${conversations
  .slice(0, 5)
  .map((c) => `  • [${c.id}] ${c.visitorName || "Visitor"} (unread: ${c.unreadByTrent}): ${c.messages[c.messages.length - 1]?.content || ""}`)
  .join("\n") || "  (none)"}
- LinkedIn Inbox (copy-only, cannot send directly):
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
- When Trent asks you to handle an email, chat, booking, blackout date, status, or site edit, CALL THE TOOL IMMEDIATELY and confirm cleanly what you did.`;

      const contents: GeminiContent[] = history.map((m) => ({
        role: m.role === "trent" ? "user" : "model",
        parts: [{ text: m.text }],
      }));
      contents.push({ role: "user", parts: [{ text: command }] });

      const actionsExecuted: string[] = [];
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

          if (fn.name === "reply_email") {
            const updated = await replyEmailThread(String(args.threadId), String(args.body || ""));
            if (updated) {
              actionsExecuted.push(`Replied to ${updated.fromName} via Email`);
              resObj = { ok: true, to: updated.fromName };
            } else {
              resObj = { ok: false, error: "Email thread not found" };
            }
          } else if (fn.name === "reply_website_chat") {
            const sid = String(args.sessionId);
            await appendMessage(sid, { role: "trent", content: String(args.body || "") });
            await setHumanTakeover(sid, true);
            actionsExecuted.push(`Replied to live website chat (${sid.slice(-5)})`);
            resObj = { ok: true };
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
      });
    }

    if (mode === "draft_reply") {
      const channel = String(body.channel || "chat");
      const senderName = String(body.senderName || "there");
      const context = String(body.context || "");
      const toneHint = String(body.toneHint || "");

      const prompt = `You are drafting a reply on behalf of Trent Kelly (Director of TK Turf Services, former Australian First-Class fast bowler & Master Turf Curator in Adelaide).
Channel: ${channel}
Recipient: ${senderName}
Incoming message/thread:
${context}
${toneHint ? `Extra instruction: ${toneHint}` : ""}

Rules:
- Natural, warm, concise Australian English (2–4 sentences max).
- NEVER mention SACA or Karen Rolton Oval.
- Output ONLY the reply text ready to send.`;

      const draft = await askGeminiSimple(prompt, 260);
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
      const todayIso = formatDateISO(new Date());

      const prompt = `You are Trent Kelly's AI project assistant for TK Turf Services (cricket turf agronomy, wicket engineering & machinery supply).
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
