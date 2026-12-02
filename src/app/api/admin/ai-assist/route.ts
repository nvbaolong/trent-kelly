import { NextRequest, NextResponse } from "next/server";
import { getAnalyticsSummary, listAllConversations, readDb } from "@/lib/store";

const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.8-flash";

async function askGemini(prompt: string, maxTokens = 320): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

  const run = async (model: string) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.45, maxOutputTokens: maxTokens },
      }),
    });
    if (!res.ok) throw new Error(`Gemini ${res.status}`);
    const data = await res.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    return parts
      .map((p: { text?: string }) => p.text || "")
      .join("")
      .trim();
  };

  try {
    return await run(PRIMARY_MODEL);
  } catch {
    return await run(FALLBACK_MODEL);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mode } = body;

    if (mode === "assistant_command") {
      const command = String(body.command || "").trim();
      const [db, analytics, conversations] = await Promise.all([
        readDb(),
        getAnalyticsSummary(),
        listAllConversations(),
      ]);

      const unreadChats = conversations.filter((c) => c.unreadByTrent > 0).length;
      const unreadEmails = db.emails.filter((e) => e.status === "unread");
      const unreadLinkedIn = db.linkedin.filter((l) => l.status === "unread");
      const upcomingBookings = db.bookings.filter((b) => b.status === "confirmed");
      const openQuotes = db.quotes.filter((q) => q.status === "new" || q.status === "quoted");

      const prompt = `You are Trent Kelly's Personal AI Chief of Staff inside his TK Turf Console PWA.
Answer Trent directly, warmly, and ultra-concisely (max 3–4 short bullet points or 3 sentences) in Australian English using his LIVE business data below:

LIVE DATA SNAPSHOT:
- Trent's Status: ${db.trentStatus.label} (${db.trentStatus.detail})
- Website Traffic: ${analytics.today.uniqueVisitors} visitors today (${analytics.today.pageViews} views), ${analytics.week.uniqueVisitors} visitors this week (${analytics.week.pageViews} views). Top region: ${analytics.week.topLocations[0]?.label || "Australia · South Australia"}.
- Inbox Needing Reply: ${unreadChats} live website chats, ${unreadEmails.length} emails (${unreadEmails.map((e) => `${e.fromName}: ${e.subject}`).join("; ") || "none"}), ${unreadLinkedIn.length} LinkedIn messages (${unreadLinkedIn.map((l) => l.senderName).join(", ") || "none"}).
- Confirmed Upcoming Calls (${upcomingBookings.length}): ${upcomingBookings.map((b) => `${b.date} ${b.time} with ${b.name} (${b.organization})`).join("; ") || "none"}.
- Open Equipment Quotes (${openQuotes.length}): ${openQuotes.map((q) => `${q.name} (${q.organization}) for ${q.items.join(", ")}`).join("; ") || "none"}.
- Active Machinery Fleet: ${db.machinery.length} models (${db.machinery.map((m) => m.name).join(", ")}).
- Latest Pitch Report: ${db.pitchReports[0] ? `${db.pitchReports[0].venue} (${db.pitchReports[0].moisturePct}, ${db.pitchReports[0].cleggCiv})` : "none"}.

Trent's request: "${command}"

Rules:
- NEVER mention SACA or Karen Rolton Oval.
- Be proactive: suggest the single fastest 1-tap next step (e.g., "Tap Inbox to approve the draft to Lachlan" or "Tap Field to publish a job").`;

      const reply = await askGemini(prompt, 320);
      return NextResponse.json({ ok: true, reply });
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
- Sound like Trent personally — direct, practical, knowledgeable about cricket turf & MowMaster equipment.
- NEVER mention SACA or Karen Rolton Oval.
- Output ONLY the reply text ready to send (no quotes, no subject line, no preamble).`;

      const draft = await askGemini(prompt, 260);
      return NextResponse.json({ ok: true, draft });
    }

    if (mode === "job_writeup") {
      const venue = String(body.venue || "Cricket Venue");
      const notes = String(body.notes || "");

      const prompt = `Turn Trent Kelly's rough field notes into a crisp public case study entry for the TK Turf Services website.
Venue: ${venue}
Field / voice notes: ${notes}

Rules:
- Professional Australian English, grounded and factual (no hype or fake stats).
- NEVER mention SACA or Karen Rolton Oval.
- Return STRICT JSON only in this exact format:
{"title":"Short 4-6 word job headline","summary":"Two concise sentences describing the turf work and outcome."}`;

      const raw = await askGemini(prompt, 260);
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

    if (mode === "ask_change") {
      const request = String(body.request || "");
      const currentBio = String(body.currentBio || "");
      const currentTagline = String(body.currentTagline || "");

      const prompt = `Trent Kelly asked to update his TK Turf Services website copy:
Request: "${request}"
Current Bio: "${currentBio}"
Current Hero Tagline: "${currentTagline}"

Decide which field to update ("bio" or "heroTagline"), write the improved replacement text in authentic Australian English (NEVER mention SACA or Karen Rolton Oval), and return STRICT JSON only:
{"field":"bio","before":"...","after":"...","reason":"One short sentence explaining the edit."}`;

      const raw = await askGemini(prompt, 320);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return NextResponse.json({ ok: true, proposal: parsed });
      }
      return NextResponse.json({
        ok: true,
        proposal: {
          field: "bio",
          before: currentBio,
          after: currentBio,
          reason: "Could not parse change automatically — please edit directly below.",
        },
      });
    }

    return NextResponse.json({ error: "Unknown AI assist mode" }, { status: 400 });
  } catch (err) {
    console.error("POST /api/admin/ai-assist error:", err);
    return NextResponse.json({ error: "AI assistant unavailable right now" }, { status: 500 });
  }
}
