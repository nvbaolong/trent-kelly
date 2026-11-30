import { NextRequest, NextResponse } from "next/server";
import { buildSystemPrompt } from "@/lib/knowledge-base";
import {
  appendMessage,
  BookingRecord,
  createBooking,
  createQuote,
  getAllMachinery,
  getAvailableSlotsForDate,
  getConversation,
  getOrCreateConversation,
  getUpcomingAvailability,
  QuoteRecord,
} from "@/lib/store";

const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.8-flash";
const MAX_HISTORY_MESSAGES = 12; // Cost-saving sliding window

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

const TOOL_DECLARATIONS = [
  {
    functionDeclarations: [
      {
        name: "get_available_slots",
        description:
          "Check Trent Kelly's real-time available 30-minute consultation call slots (Monday–Friday, Adelaide ACDT). Pass a specific date (YYYY-MM-DD) or omit date to get the next 7 available weekdays.",
        parameters: {
          type: "OBJECT",
          properties: {
            date: {
              type: "STRING",
              description: "Optional specific date in YYYY-MM-DD format (e.g. 2026-12-03).",
            },
          },
        },
      },
      {
        name: "book_consultation",
        description:
          "Book a confirmed 30-minute consultation call with Trent Kelly once you have checked availability and collected date, time, name, email, and club/organization.",
        parameters: {
          type: "OBJECT",
          properties: {
            date: {
              type: "STRING",
              description: "Date in YYYY-MM-DD format.",
            },
            time: {
              type: "STRING",
              description:
                "Time slot string, one of: 09:00 AM, 10:30 AM, 01:30 PM, 03:00 PM, 04:30 PM.",
            },
            name: {
              type: "STRING",
              description: "Visitor's full name.",
            },
            email: {
              type: "STRING",
              description: "Visitor's email address.",
            },
            phone: {
              type: "STRING",
              description: "Optional phone number.",
            },
            organization: {
              type: "STRING",
              description: "Cricket club, school, council, or stadium name.",
            },
            venueType: {
              type: "STRING",
              description:
                "Type of surface or venue (e.g., Turf Wicket Block, Drop-in Wickets, Council Oval, Practice Precinct).",
            },
            notes: {
              type: "STRING",
              description: "Summary of consultation topic, pitch issues, or equipment goals.",
            },
          },
          required: ["date", "time", "name", "email", "organization"],
        },
      },
      {
        name: "create_equipment_quote",
        description:
          "Submit a commercial B2B equipment quote request (POA) for one or more MowMaster / TK Turf Services machinery models.",
        parameters: {
          type: "OBJECT",
          properties: {
            name: {
              type: "STRING",
              description: "Visitor's full name.",
            },
            email: {
              type: "STRING",
              description: "Visitor's email address.",
            },
            organization: {
              type: "STRING",
              description: "Club, school, or council name.",
            },
            items: {
              type: "ARRAY",
              items: { type: "STRING" },
              description: "List of requested machinery names or model codes (e.g. MC22 Pro Wicket Cylinder Mower).",
            },
            notes: {
              type: "STRING",
              description: "Delivery location, turf type, or additional requirements.",
            },
          },
          required: ["name", "email", "organization", "items"],
        },
      },
    ],
  },
];

async function callGemini(
  apiKey: string,
  model: string,
  contents: GeminiContent[],
  systemPrompt: string
) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: systemPrompt }],
      },
      contents,
      tools: TOOL_DECLARATIONS,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 650,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API ${res.status} (${model}): ${errText.slice(0, 300)}`);
  }

  return res.json();
}

export async function GET(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get("sessionId");
    if (!sessionId) {
      return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
    }
    const conv = await getConversation(sessionId);
    return NextResponse.json({
      sessionId,
      humanTakeover: conv?.humanTakeover ?? false,
      messages: conv?.messages ?? [],
    });
  } catch (err) {
    console.error("GET /api/chat error:", err);
    return NextResponse.json({ error: "Failed to load chat" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const sessionId = String(body.sessionId || "").trim();
    const messageText = String(body.message || "").trim();

    if (!sessionId || !messageText) {
      return NextResponse.json(
        { error: "sessionId and message are required." },
        { status: 400 }
      );
    }

    const conv = await getOrCreateConversation(sessionId);
    const savedUserMsg = await appendMessage(sessionId, {
      role: "user",
      content: messageText,
    });

    // If Trent manually took over this chat via PWA, do not auto-reply with AI
    if (conv.humanTakeover) {
      return NextResponse.json({
        sessionId,
        humanTakeover: true,
        userMessage: savedUserMsg,
        assistantMessage: null,
      });
    }

    const updatedConv = await getConversation(sessionId);
    const recentMessages = (updatedConv?.messages || []).slice(-MAX_HISTORY_MESSAGES);

    const contents: GeminiContent[] = recentMessages.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    const liveMachinery = await getAllMachinery();
    const systemPrompt = buildSystemPrompt(liveMachinery);
    let createdBooking: BookingRecord | undefined;
    let createdQuote: QuoteRecord | undefined;
    let replyText = "";

    // Multi-step tool execution loop (max 4 rounds)
    for (let round = 0; round < 4; round++) {
      let data;
      try {
        data = await callGemini(apiKey, PRIMARY_MODEL, contents, systemPrompt);
      } catch (primaryErr) {
        console.warn("Primary model failed, trying fallback:", primaryErr);
        data = await callGemini(apiKey, FALLBACK_MODEL, contents, systemPrompt);
      }

      const candidate = data?.candidates?.[0];
      const parts: GeminiPart[] = candidate?.content?.parts || [];
      const functionCalls = parts.filter((p) => p.functionCall);

      if (functionCalls.length === 0) {
        replyText = parts
          .map((p) => p.text || "")
          .join("")
          .trim();
        break;
      }

      // Add model's functionCall turn
      contents.push({
        role: "model",
        parts,
      });

      // Execute all requested tools and feed results back
      const toolResponseParts: GeminiPart[] = [];

      for (const part of functionCalls) {
        const fn = part.functionCall!;
        const args = (fn.args || {}) as Record<string, unknown>;
        let resultPayload: Record<string, unknown> = {};

        if (fn.name === "get_available_slots") {
          const dateArg = args.date ? String(args.date).trim() : "";
          if (dateArg) {
            const slotInfo = await getAvailableSlotsForDate(dateArg);
            resultPayload = { ...slotInfo };
          } else {
            const upcoming = await getUpcomingAvailability(7);
            resultPayload = { upcomingDays: upcoming };
          }
        } else if (fn.name === "book_consultation") {
          const bookingRes = await createBooking({
            date: String(args.date || "").trim(),
            time: String(args.time || "").trim(),
            name: String(args.name || "").trim(),
            email: String(args.email || "").trim(),
            phone: args.phone ? String(args.phone).trim() : undefined,
            organization: String(args.organization || "Cricket Club / Venue").trim(),
            venueType: String(args.venueType || "Turf Wicket Block (Couch/Rye)").trim(),
            notes: args.notes ? String(args.notes).trim() : undefined,
            source: "chatbot",
            sessionId,
          });

          if (bookingRes.ok) {
            createdBooking = bookingRes.booking;
            resultPayload = {
              ok: true,
              booking: bookingRes.booking,
              message: "Consultation confirmed and saved to Trent's schedule.",
            };
          } else {
            resultPayload = {
              ok: false,
              error: bookingRes.error,
            };
          }
        } else if (fn.name === "create_equipment_quote") {
          const items = Array.isArray(args.items)
            ? args.items.map((x) => String(x))
            : [String(args.items || "Machinery Inquiry")];
          const quote = await createQuote({
            name: String(args.name || "").trim(),
            email: String(args.email || "").trim(),
            organization: String(args.organization || "Cricket Club / Venue").trim(),
            items,
            notes: args.notes ? String(args.notes).trim() : undefined,
            source: "chatbot",
            sessionId,
          });
          createdQuote = quote;
          resultPayload = {
            ok: true,
            quote,
            message: "Equipment quote request logged for Trent Kelly.",
          };
        } else {
          resultPayload = { error: `Unknown tool: ${fn.name}` };
        }

        toolResponseParts.push({
          functionResponse: {
            name: fn.name,
            response: resultPayload,
          },
        });
      }

      contents.push({
        role: "user",
        parts: toolResponseParts,
      });
    }

    if (!replyText) {
      replyText =
        "Thanks for reaching out! I've logged your inquiry for Trent Kelly — feel free to ask about our turf machinery, soil audits, or booking a 30-minute consultation.";
    }

    const savedAssistantMsg = await appendMessage(sessionId, {
      role: "assistant",
      content: replyText,
      metadata:
        createdBooking || createdQuote
          ? {
              booking: createdBooking,
              quote: createdQuote,
            }
          : undefined,
    });

    return NextResponse.json({
      sessionId,
      humanTakeover: false,
      userMessage: savedUserMsg,
      assistantMessage: savedAssistantMsg,
    });
  } catch (err) {
    console.error("POST /api/chat error:", err);
    return NextResponse.json(
      {
        error: "Unable to process chat right now. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}
