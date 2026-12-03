import { NextRequest, NextResponse } from "next/server";

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const PRIMARY_TTS_MODEL = "gemini-3.8-flash-lite-tts";
const FALLBACK_TTS_MODEL = "gemini-2.5-flash-preview-tts";

/**
 * Wrap raw 16-bit mono PCM (L16) bytes in a standard 44-byte RIFF WAV header
 * so iOS Safari, Android Chrome, and Desktop <audio> play it natively.
 */
function wrapPcmAsWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): Buffer {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // AudioFormat = 1 (PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

async function synthesizeWithGemini(
  apiKey: string,
  model: string,
  text: string,
  voiceName: string
): Promise<{ audio: Buffer; mimeType: string } | null> {
  const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = `Speak the following text naturally in a warm, relaxed, realistic Australian English accent, like a real Aussie personal assistant talking to a mate. Do not add extra words or sound effects:\n\n${text}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName,
            },
          },
        },
      },
    }),
  });

  if (!res.ok) {
    return null;
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          inlineData?: {
            mimeType?: string;
            data?: string;
          };
        }>;
      };
    }>;
  };

  const inline = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
  if (!inline?.data) return null;

  const raw = Buffer.from(inline.data, "base64");
  const mime = (inline.mimeType || "audio/wav").toLowerCase();

  if (mime.includes("wav") || mime.includes("mpeg") || mime.includes("mp3") || mime.includes("ogg")) {
    return { audio: raw, mimeType: mime };
  }

  // Raw PCM L16 fallback -> wrap in standard WAV header
  const rateMatch = mime.match(/rate=(\d+)/);
  const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
  return {
    audio: wrapPcmAsWav(raw, sampleRate, 1, 16),
    mimeType: "audio/wav",
  };
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({ ok: false, error: "GEMINI_API_KEY is not configured" }, { status: 500 });
    }

    const body = (await req.json()) as { text?: string; voiceName?: string };
    const cleanText = (body.text || "")
      .replace(/[*_`#>\[\]()]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 600);

    if (!cleanText) {
      return NextResponse.json({ ok: false, error: "Text is required" }, { status: 400 });
    }

    const voiceName = body.voiceName || "Puck";

    let result = await synthesizeWithGemini(apiKey, PRIMARY_TTS_MODEL, cleanText, voiceName);
    if (!result) {
      result = await synthesizeWithGemini(apiKey, FALLBACK_TTS_MODEL, cleanText, voiceName);
    }

    if (!result) {
      return NextResponse.json({ ok: false, error: "Neural TTS synthesis failed" }, { status: 502 });
    }

    return new NextResponse(new Uint8Array(result.audio), {
      status: 200,
      headers: {
        "Content-Type": result.mimeType,
        "Content-Length": String(result.audio.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[POST /api/admin/tts]", err);
    return NextResponse.json({ ok: false, error: "TTS server error" }, { status: 500 });
  }
}
