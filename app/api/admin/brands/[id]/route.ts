/**
 * PATCH/DELETE /api/admin/brands/[id] — Editar o eliminar una marca
 */

import { NextRequest, NextResponse } from "next/server";
import {
  requireAdmin,
  updateBrand,
  deleteBrand,
  brandUpdateSchema,
} from "@/lib/admin-utils";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request);

    const { id } = await params;
    const brandId = Number(id);
    if (isNaN(brandId)) {
      return NextResponse.json({ error: "Invalid brand ID" }, { status: 400 });
    }

    const body = await request.json();
    const validation = brandUpdateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const data = await updateBrand(brandId, validation.data);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("PATCH /api/admin/brands/[id]:", message);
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
    const brandId = Number(id);
    if (isNaN(brandId)) {
      return NextResponse.json({ error: "Invalid brand ID" }, { status: 400 });
    }

    await deleteBrand(brandId);

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("DELETE /api/admin/brands/[id]:", message);
    return NextResponse.json(
      { error: message },
      { status: message.includes("Unauthorized") ? 403 : 400 }
    );
  }
}
