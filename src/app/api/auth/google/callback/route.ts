import { NextRequest, NextResponse } from "next/server";
import { exchangeGoogleCode } from "@/lib/google-oauth";

function resolveOrigin(req: NextRequest): string {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return req.nextUrl.origin;
}

function parseState(raw: string | null): { platform: "web" | "ios"; scheme: string } {
  if (!raw) return { platform: "web", scheme: "tkconsole" };
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as {
      platform?: string;
      scheme?: string;
    };
    return {
      platform: parsed.platform === "ios" ? "ios" : "web",
      scheme: (parsed.scheme || "tkconsole").replace(/[^a-zA-Z0-9+-]/g, ""),
    };
  } catch {
    return { platform: "web", scheme: "tkconsole" };
  }
}

export async function GET(req: NextRequest) {
  const origin = resolveOrigin(req);
  const code = req.nextUrl.searchParams.get("code");
  const error = req.nextUrl.searchParams.get("error");
  const { platform, scheme } = parseState(req.nextUrl.searchParams.get("state"));

  if (error || !code) {
    if (platform === "ios") {
      return NextResponse.redirect(
        `${scheme}://oauth-callback?status=cancelled&message=${encodeURIComponent(
          error || "Sign in cancelled"
        )}`
      );
    }
    return NextResponse.redirect(new URL(`/admin?oauth=cancelled`, origin));
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const record = await exchangeGoogleCode(code, redirectUri);

    if (platform === "ios") {
      return NextResponse.redirect(
        `${scheme}://oauth-callback?status=connected&email=${encodeURIComponent(
          record.email
        )}&name=${encodeURIComponent(record.name)}`
      );
    }
    return NextResponse.redirect(
      new URL(`/admin?oauth=connected&email=${encodeURIComponent(record.email)}`, origin)
    );
  } catch (err) {
    console.error("Google OAuth callback failed:", err);
    const msg = err instanceof Error ? err.message : "OAuth exchange failed";
    if (platform === "ios") {
      return NextResponse.redirect(
        `${scheme}://oauth-callback?status=error&message=${encodeURIComponent(msg)}`
      );
    }
    return NextResponse.redirect(new URL(`/admin?oauth=error`, origin));
  }
}
