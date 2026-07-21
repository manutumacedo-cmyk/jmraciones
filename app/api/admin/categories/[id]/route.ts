/**
 * PATCH/DELETE /api/admin/categories/[id] — Editar o eliminar una categoría
 */

import { NextRequest, NextResponse } from "next/server";
import {
  requireAdmin,
  updateCategory,
  deleteCategory,
  categoryUpdateSchema,
} from "@/lib/admin-utils";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request);

    const { id } = await params;
    const categoryId = Number(id);
    if (isNaN(categoryId)) {
      return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
    }

    const body = await request.json();
    const validation = categoryUpdateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.flatten() },
        { status: 400 }
      );
    }

    const data = await updateCategory(categoryId, validation.data);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("PATCH /api/admin/categories/[id]:", message);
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
    const categoryId = Number(id);
    if (isNaN(categoryId)) {
      return NextResponse.json({ error: "Invalid category ID" }, { status: 400 });
    }

    await deleteCategory(categoryId);

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("DELETE /api/admin/categories/[id]:", message);
    return NextResponse.json(
      { error: message },
      { status: message.includes("Unauthorized") ? 403 : 400 }
    );
  }
}
