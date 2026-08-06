/**
 * PATCH/DELETE /api/admin/products/[id]/variants/[variantId] — Editar/eliminar una ración
 */

import { NextRequest, NextResponse } from "next/server";
import {
  requireAdmin,
  updateVariant,
  deleteVariant,
  variantSchema,
  validationMessage,
  friendlyDbError,
} from "@/lib/admin-utils";

interface RouteParams {
  params: Promise<{ id: string; variantId: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { variantId } = await params;

    const body = await request.json();
    const validation = variantSchema.partial().safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: validationMessage(validation.error),
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = await updateVariant(Number(variantId), validation.data);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("PATCH .../variants/[variantId]:", message);
    return NextResponse.json(
      { error: friendlyDbError(message) },
      { status: message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { variantId } = await params;

    await deleteVariant(Number(variantId));

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("DELETE .../variants/[variantId]:", message);
    return NextResponse.json(
      { error: friendlyDbError(message) },
      { status: message.includes("Unauthorized") ? 403 : 400 }
    );
  }
}
