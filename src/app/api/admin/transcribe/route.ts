import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const PRIMARY_STT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_STT_MODEL = "gemini-3.8-flash";

async function transcribeWithGemini(
  apiKey: string,
  model: string,
  base64Audio: string,
  mimeType: string
): Promise<string | null> {
  const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Audio,
              },
            },
            {
              text: "Transcribe this voice message accurately into clean plain text (in the language spoken, typically Australian English or Vietnamese). Return ONLY the exact spoken words with no quotes, labels, or extra commentary. If there is only silence or noise, return an empty string.",
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 300,
      },
    }),
  });

  if (!res.ok) return null;

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };

  const text = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || "")
    .join(" ")
    .trim();

  return text ?? "";
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({ ok: false, error: "GEMINI_API_KEY is not configured" }, { status: 500 });
    }

    const formData = await req.formData();
    const file = formData.get("audio");
    if (!file || !(file instanceof Blob)) {
      return NextResponse.json({ ok: false, error: "Audio file is required" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    if (arrayBuffer.byteLength < 100) {
      return NextResponse.json({ ok: true, transcript: "" });
    }

    // Normalize codec parameters (e.g. "audio/webm;codecs=opus" -> "audio/webm")
    const rawMime = file.type || "audio/webm";
    const cleanMime = rawMime.split(";")[0].trim() || "audio/webm";
    const base64Audio = Buffer.from(arrayBuffer).toString("base64");

    let transcript = await transcribeWithGemini(apiKey, PRIMARY_STT_MODEL, base64Audio, cleanMime);
    if (transcript === null) {
      transcript = await transcribeWithGemini(apiKey, FALLBACK_STT_MODEL, base64Audio, cleanMime);
    }

    if (transcript === null) {
      return NextResponse.json({ ok: false, error: "Transcription failed" }, { status: 502 });
    }

    return NextResponse.json({ ok: true, transcript: transcript.trim() });
  } catch (err) {
    console.error("[POST /api/admin/transcribe]", err);
    return NextResponse.json({ ok: false, error: "Transcription error" }, { status: 500 });
  }
}
