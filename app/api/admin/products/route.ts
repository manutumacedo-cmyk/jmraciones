/**
 * GET/POST /api/admin/products — Listar y crear productos
 */

import { NextRequest, NextResponse } from "next/server";
import {
  requireAdmin,
  getAdminProducts,
  createProduct,
  productSchema,
  validationMessage,
  friendlyDbError,
} from "@/lib/admin-utils";

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const data = await getAdminProducts();

    return NextResponse.json({ success: true, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("GET /api/admin/products:", message);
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
    const validation = productSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: validationMessage(validation.error),
          details: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = await createProduct(validation.data);

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("POST /api/admin/products:", message);
    return NextResponse.json(
      { error: friendlyDbError(message) },
      { status: message.includes("Unauthorized") ? 403 : 500 }
    );
  }
}
