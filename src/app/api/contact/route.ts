import { NextRequest, NextResponse } from "next/server";
import { createEmailInquiry } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, organization, subject, message } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const thread = await createEmailInquiry({
      fromName: String(name),
      fromEmail: String(email),
      organization: organization ? String(organization) : undefined,
      subject: subject ? String(subject) : undefined,
      body: String(message),
    });

    return NextResponse.json({ ok: true, thread }, { status: 201 });
  } catch (err) {
    console.error("POST /api/contact error:", err);
    return NextResponse.json({ error: "Failed to send inquiry" }, { status: 500 });
  }
}
