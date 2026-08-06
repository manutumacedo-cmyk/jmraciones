/**
 * POST /api/admin/products/[id]/variants — Crear una ración (variante) para un producto
 */

import { NextRequest, NextResponse } from "next/server";
import {
  requireAdmin,
  createVariant,
  variantSchema,
  validationMessage,
  friendlyDbError,
} from "@/lib/admin-utils";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;

    const body = await request.json();
    const validation = variantSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: validationMessage(validation.error),
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = await createVariant(Number(id), validation.data);

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("POST /api/admin/products/[id]/variants:", message);
    return NextResponse.json(
      { error: friendlyDbError(message) },
      { status: message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}
