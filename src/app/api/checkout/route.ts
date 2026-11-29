// app/api/checkout/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { orders, orderItems } from "@/lib/schema";
import { productsData } from "@/data/products";
import { randomUUID } from "crypto";
import { sendOrderEmails } from "@/lib/emails";

// Rate limiting simple (in-memory, pour production utiliser Redis/Upstash)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX = 5; // 5 requêtes par fenêtre

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return true;
  }
  if (record.count >= RATE_LIMIT_MAX) {
    return false;
  }
  record.count++;
  return true;
}

// Générer un numéro de commande lisible: HW-YYYYMMDD-XXXXXX
function generateOrderNumber(): string {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = randomUUID().slice(0, 6).toUpperCase();
  return `HW-${dateStr}-${randomPart}`;
}

export async function POST(request: Request) {
  try {
    // Rate limiting par IP
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Zu viele Anfragen. Bitte warten Sie einen Moment." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { customer, items } = body;

    // Validation serveur basique
    if (!customer || !items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Ungültige Bestelldaten" },
        { status: 400 }
      );
    }

    // Honeypot check
    if (customer.website) {
      // Silently succeed but don't create order
      return NextResponse.json({ success: true, orderNumber: "SPAM_BLOCKED" });
    }

    // Recalculer les prix côté serveur depuis productsData
    let subtotal = 0;
    const orderItemsData: Array<{
      productId: string;
      productName: string;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }> = [];

    for (const item of items) {
      const product = productsData.find((p) => p.id === item.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Produkt ${item.productId} nicht gefunden` },
          { status: 400 }
        );
      }
      if (item.quantity < 1 || item.quantity > 99) {
        return NextResponse.json(
          { error: `Ungültige Menge für ${product.name}` },
          { status: 400 }
        );
      }

      const lineTotal = product.price * item.quantity;
      subtotal += lineTotal;

      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity: item.quantity,
        lineTotal,
      });
    }

    const shipping = subtotal > 150 ? 0 : 15.0;
    const total = subtotal + shipping;

    const orderNumber = generateOrderNumber();

    // Transaction pour créer la commande et ses articles
    const createdAt = new Date();
    await db.transaction(async (tx) => {
      // Créer la commande
      const [order] = await tx
        .insert(orders)
        .values({
          orderNumber,
          status: "NEW",
          customerName: `${customer.firstName} ${customer.lastName}`,
          email: customer.email,
          phone: customer.phone,
          streetAddress: customer.streetAddress,
          plz: customer.plz,
          ort: customer.ort,
          kanton: customer.kanton,
          note: customer.note || null,
          paymentMethod: customer.paymentMethod,
          subtotal: subtotal.toFixed(2),
          shipping: shipping.toFixed(2),
          total: total.toFixed(2),
          currency: "CHF",
        })
        .returning({ id: orders.id });

      // Créer les articles de commande
      await tx.insert(orderItems).values(
        orderItemsData.map((item) => ({
          orderId: order.id,
          productId: item.productId,
          productName: item.productName,
          unitPrice: item.unitPrice.toFixed(2),
          quantity: item.quantity,
          lineTotal: item.lineTotal.toFixed(2),
        }))
      );
    });

    // Envoyer les emails (admin + client) - ne pas faire échouer la commande si email échoue
    const emailData = {
      orderNumber,
      customerName: `${customer.firstName} ${customer.lastName}`,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      streetAddress: customer.streetAddress,
      plz: customer.plz,
      ort: customer.ort,
      kanton: customer.kanton,
      paymentMethod: customer.paymentMethod,
      subtotal,
      shipping,
      total,
      items: orderItemsData,
      note: customer.note || null,
      createdAt,
    };

    const emailResults = await sendOrderEmails(emailData);

    if (!emailResults.admin.success) {
      console.error(`Admin email failed for order ${orderNumber}:`, emailResults.admin.error);
    }
    if (!emailResults.customer.success) {
      console.error(`Customer email failed for order ${orderNumber}:`, emailResults.customer.error);
    }

    console.log(`Nouvelle commande: ${orderNumber}`, {
      customer: customer.email,
      total,
      items: orderItemsData.length,
      emails: {
        admin: emailResults.admin.success ? "sent" : "failed",
        customer: emailResults.customer.success ? "sent" : "failed",
      },
    });

    return NextResponse.json({ success: true, orderNumber });
  } catch (error) {
    console.error("Erreur lors de la création de la commande:", error);
    return NextResponse.json(
      { error: "Fehler beim Erstellen der Bestellung. Bitte versuchen Sie es erneut." },
      { status: 500 }
    );
  }
}