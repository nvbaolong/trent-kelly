import { connection, NextRequest, NextResponse } from "next/server";
import { getAnalyticsSummary, recordPageView } from "@/lib/store";

const COUNTRY_NAMES: Record<string, string> = {
  AU: "Australia",
  US: "United States",
  GB: "United Kingdom",
  NZ: "New Zealand",
  IN: "India",
  VN: "Vietnam",
  SG: "Singapore",
  ZA: "South Africa",
  CA: "Canada",
};

export async function GET() {
  await connection();
  try {
    const summary = await getAnalyticsSummary();
    return NextResponse.json(summary);
  } catch (err) {
    console.error("GET /api/analytics error:", err);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const pagePath = String(body.path || "/").slice(0, 140);
    const visitorId = String(body.visitorId || "").slice(0, 64);

    // Skip tracking admin console views
    if (pagePath.startsWith("/admin")) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const rawCountry = req.headers.get("x-vercel-ip-country") || "AU";
    const country = COUNTRY_NAMES[rawCountry] || rawCountry;
    const region = decodeURIComponent(
      req.headers.get("x-vercel-ip-country-region") || "South Australia"
    );
    const city = decodeURIComponent(req.headers.get("x-vercel-ip-city") || "Adelaide");

    const record = await recordPageView({
      path: pagePath,
      country,
      region,
      city,
      visitorId,
    });

    return NextResponse.json({ ok: true, record }, { status: 201 });
  } catch (err) {
    console.error("POST /api/analytics error:", err);
    return NextResponse.json({ error: "Failed to track view" }, { status: 500 });
  }
}
