/**
 * POST /api/admin/categories — Crear categoría (uso: alta rápida desde el editor de productos)
 */

import { NextRequest, NextResponse } from "next/server";
import {
  requireAdmin,
  createCategory,
  categorySchema,
  validationMessage,
  friendlyDbError,
} from "@/lib/admin-utils";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);

    const body = await request.json();
    const validation = categorySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: validationMessage(validation.error),
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = await createCategory(validation.data);

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("POST /api/admin/categories:", message);
    return NextResponse.json(
      { error: friendlyDbError(message) },
      { status: message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}
