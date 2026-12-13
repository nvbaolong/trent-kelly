import { NextRequest, NextResponse } from "next/server";
import { buildGoogleAuthUrl, getGoogleOAuthConfig } from "@/lib/google-oauth";

function resolveOrigin(req: NextRequest): string {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return req.nextUrl.origin;
}

export async function GET(req: NextRequest) {
  const platform = req.nextUrl.searchParams.get("platform") === "ios" ? "ios" : "web";
  const scheme = (req.nextUrl.searchParams.get("scheme") || "tkconsole").replace(/[^a-zA-Z0-9+-]/g, "");
  const { configured } = getGoogleOAuthConfig();

  if (!configured) {
    if (platform === "ios") {
      return NextResponse.redirect(
        `${scheme}://oauth-callback?status=not_configured&message=${encodeURIComponent(
          "Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Vercel environment variables."
        )}`
      );
    }
    return NextResponse.redirect(new URL("/admin?oauth=not_configured", resolveOrigin(req)));
  }

  const origin = resolveOrigin(req);
  const redirectUri = `${origin}/api/auth/google/callback`;
  const statePayload = Buffer.from(
    JSON.stringify({ platform, scheme, ts: Date.now() }),
    "utf8"
  ).toString("base64url");

  const authUrl = buildGoogleAuthUrl(redirectUri, statePayload);
  return NextResponse.redirect(authUrl);
}
