import { connection, NextRequest, NextResponse } from "next/server";
import {
  createMachineryItem,
  deleteMachineryItem,
  getAllMachinery,
  updateMachineryItem,
} from "@/lib/store";

export async function GET(req: NextRequest) {
  await connection();
  try {
    const q = (req.nextUrl.searchParams.get("q") || "").trim().toLowerCase();
    const category = (req.nextUrl.searchParams.get("category") || "").trim();

    let items = await getAllMachinery();
    if (category && category !== "All Equipment") {
      items = items.filter((m) => m.category === category);
    }
    if (q) {
      items = items.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.modelCode.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          m.shortDescription.toLowerCase().includes(q) ||
          m.badge.toLowerCase().includes(q)
      );
    }
    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/machinery error:", err);
    return NextResponse.json({ error: "Failed to load machinery" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name || !body.modelCode || !body.category || !body.shortDescription) {
      return NextResponse.json(
        { error: "Name, model code, category, and short description are required." },
        { status: 400 }
      );
    }

    const item = await createMachineryItem({
      name: String(body.name),
      modelCode: String(body.modelCode),
      category: body.category,
      badge: String(body.badge || "Commercial Specification"),
      image: String(body.image || "/images/machinery/cricket-wicket-mower.jpg"),
      shortDescription: String(body.shortDescription),
      fullDescription: String(body.fullDescription || body.shortDescription),
      trentNote: String(body.trentNote || ""),
      idealFor: Array.isArray(body.idealFor) ? body.idealFor : [],
      keyFeatures: Array.isArray(body.keyFeatures) ? body.keyFeatures : [],
      specs: Array.isArray(body.specs) ? body.specs : [],
    });

    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch (err) {
    console.error("POST /api/machinery error:", err);
    return NextResponse.json({ error: "Failed to create machinery item" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const slug = String(body.slug || "").trim();
    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }

    const updated = await updateMachineryItem(slug, {
      name: body.name !== undefined ? String(body.name).trim() : undefined,
      modelCode: body.modelCode !== undefined ? String(body.modelCode).trim() : undefined,
      category: body.category,
      badge: body.badge !== undefined ? String(body.badge).trim() : undefined,
      image: body.image !== undefined ? String(body.image).trim() : undefined,
      shortDescription:
        body.shortDescription !== undefined ? String(body.shortDescription).trim() : undefined,
      fullDescription:
        body.fullDescription !== undefined ? String(body.fullDescription).trim() : undefined,
      trentNote: body.trentNote !== undefined ? String(body.trentNote).trim() : undefined,
      idealFor: Array.isArray(body.idealFor) ? body.idealFor : undefined,
      keyFeatures: Array.isArray(body.keyFeatures) ? body.keyFeatures : undefined,
      specs: Array.isArray(body.specs) ? body.specs : undefined,
    });

    if (!updated) {
      return NextResponse.json({ error: "Machinery item not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, item: updated });
  } catch (err) {
    console.error("PUT /api/machinery error:", err);
    return NextResponse.json({ error: "Failed to update machinery item" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const slug = (req.nextUrl.searchParams.get("slug") || "").trim();
    if (!slug) {
      return NextResponse.json({ error: "Missing slug" }, { status: 400 });
    }
    const ok = await deleteMachineryItem(slug);
    if (!ok) {
      return NextResponse.json({ error: "Machinery item not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, slug });
  } catch (err) {
    console.error("DELETE /api/machinery error:", err);
    return NextResponse.json({ error: "Failed to delete machinery item" }, { status: 500 });
  }
}
