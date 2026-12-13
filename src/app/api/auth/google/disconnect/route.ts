import { NextResponse } from "next/server";
import { clearGoogleAuth } from "@/lib/store";

export async function POST() {
  await clearGoogleAuth();
  return NextResponse.json({ ok: true });
}
