/**
 * GET/POST /api/admin/banners — Listar y crear banners promocionales
 */

import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getBanners, createBanner, bannerSchema } from "@/lib/admin-utils";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const data = await getBanners();

    return NextResponse.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("GET /api/admin/banners:", message);
    return NextResponse.json(
      { error: message },
      { status: message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);

    const body = await request.json();
    const validation = bannerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const data = await createBanner(validation.data);

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("POST /api/admin/banners:", message);
    return NextResponse.json(
      { error: message },
      { status: message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}
