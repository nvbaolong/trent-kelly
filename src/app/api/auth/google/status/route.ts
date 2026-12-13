import { connection, NextResponse } from "next/server";
import { getGoogleOAuthConfig } from "@/lib/google-oauth";
import { getGoogleAuth } from "@/lib/store";

export async function GET() {
  await connection();
  const { configured } = getGoogleOAuthConfig();
  const auth = await getGoogleAuth();

  return NextResponse.json({
    configured,
    connected: Boolean(auth),
    email: auth?.email || null,
    name: auth?.name || null,
    picture: auth?.picture || null,
    connectedAt: auth?.connectedAt || null,
  });
}
