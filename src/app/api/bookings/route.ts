import { NextRequest, NextResponse } from "next/server";
import {
  createBooking,
  getAllBookings,
  getAvailableSlotsForDate,
  getUpcomingAvailability,
  TIME_SLOTS,
} from "@/lib/store";

export async function GET(req: NextRequest) {
  try {
    const date = req.nextUrl.searchParams.get("date");

    if (date) {
      const availability = await getAvailableSlotsForDate(date);
      return NextResponse.json({
        ...availability,
        allSlots: TIME_SLOTS,
      });
    }

    const [bookings, upcoming] = await Promise.all([
      getAllBookings(),
      getUpcomingAvailability(10),
    ]);

    return NextResponse.json({
      bookings,
      upcoming,
      allSlots: TIME_SLOTS,
    });
  } catch (err) {
    console.error("GET /api/bookings error:", err);
    return NextResponse.json({ error: "Failed to load bookings" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      date,
      time,
      name,
      email,
      phone,
      organization,
      venueType,
      notes,
      source = "booking_modal",
      sessionId,
    } = body;

    if (!date || !time || !name || !email) {
      return NextResponse.json(
        { error: "Missing required fields: date, time, name, email" },
        { status: 400 }
      );
    }

    const result = await createBooking({
      date,
      time,
      name: String(name).trim(),
      email: String(email).trim(),
      phone: phone ? String(phone).trim() : undefined,
      organization: String(organization || "Independent / Club").trim(),
      venueType: String(venueType || "Turf Wicket Block (Couch/Rye)").trim(),
      notes: notes ? String(notes).trim() : undefined,
      source,
      sessionId,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch (err) {
    console.error("POST /api/bookings error:", err);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
