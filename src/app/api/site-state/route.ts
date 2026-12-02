import { connection, NextResponse } from "next/server";
import { readDb } from "@/lib/store";

export async function GET() {
  await connection();
  try {
    const db = await readDb();
    return NextResponse.json({
      status: db.trentStatus,
      jobs: db.fieldJobs.filter((j) => j.venuePermissionConfirmed),
      siteContent: db.siteContent,
    });
  } catch (err) {
    console.error("GET /api/site-state error:", err);
    return NextResponse.json({ error: "Failed to load site state" }, { status: 500 });
  }
}
