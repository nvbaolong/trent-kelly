import { NextRequest, NextResponse } from "next/server";
import { appendMessage, getConversation, setHumanTakeover } from "@/lib/store";

// PWA Admin Reply API: allows Trent to reply directly to any visitor session
// and optionally toggle humanTakeover (pauses AI auto-replies while Trent chats)
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: sessionId } = await context.params;
    const body = await req.json();
    const { message, humanTakeover } = body;

    const existing = await getConversation(sessionId);
    if (!existing) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    if (typeof humanTakeover === "boolean") {
      await setHumanTakeover(sessionId, humanTakeover);
    }

    let savedMessage = null;
    if (message && String(message).trim()) {
      savedMessage = await appendMessage(sessionId, {
        role: "trent",
        content: String(message).trim(),
      });
      // Automatically enable human takeover when Trent sends a manual reply
      if (humanTakeover === undefined) {
        await setHumanTakeover(sessionId, true);
      }
    }

    const updated = await getConversation(sessionId);
    return NextResponse.json({
      message: savedMessage,
      conversation: updated,
    });
  } catch (err) {
    console.error("POST /api/conversations/[id]/reply error:", err);
    return NextResponse.json({ error: "Failed to send reply" }, { status: 500 });
  }
}
