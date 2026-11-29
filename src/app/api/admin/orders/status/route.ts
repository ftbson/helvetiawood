// app/api/admin/orders/status/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { orders } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";

const VALID_STATUSES = ["NEW", "CONFIRMED", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

export async function PATCH(request: Request) {
  try {
    // Verify admin authentication
    const cookieStore = await cookies();
    const token = cookieStore.get("admin_token")?.value;

    if (token !== "authenticated_admin_holz_session") {
      return NextResponse.json(
        { error: "Nicht autorisiert" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { orderId, status } = body;

    if (!orderId || !status) {
      return NextResponse.json(
        { error: "orderId und status sind erforderlich" },
        { status: 400 }
      );
    }

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Ungültiger Status" },
        { status: 400 }
      );
    }

    // Update order status
    const [updatedOrder] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning({ id: orders.id, orderNumber: orders.orderNumber, status: orders.status });

    if (!updatedOrder) {
      return NextResponse.json(
        { error: "Bestellung nicht gefunden" },
        { status: 404 }
      );
    }

    console.log(`Order status updated: ${updatedOrder.orderNumber} -> ${status}`);

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error) {
    console.error("Fehler beim Aktualisieren des Bestellstatus:", error);
    return NextResponse.json(
      { error: "Fehler beim Aktualisieren des Status" },
      { status: 500 }
    );
  }
}