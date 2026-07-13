/**
 * PATCH/DELETE /api/admin/banners/[id] — Editar y eliminar un banner
 */

import { NextRequest, NextResponse } from "next/server";
import {
  requireAdmin,
  updateBanner,
  deleteBanner,
  bannerSchema,
} from "@/lib/admin-utils";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;

    const body = await request.json();
    const validation = bannerSchema.partial().safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const data = await updateBanner(Number(id), validation.data);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("PATCH /api/admin/banners/[id]:", message);
    return NextResponse.json(
      { error: message },
      { status: message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;

    await deleteBanner(Number(id));

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("DELETE /api/admin/banners/[id]:", message);
    return NextResponse.json(
      { error: message },
      { status: message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}
