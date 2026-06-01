import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPreApproval } from "@/lib/mercadopago";

// Mercado Pago notifies on preapproval (subscription) lifecycle events.
// We re-fetch the preapproval to get the authoritative status, then sync.
function mapStatus(mpStatus) {
  switch (mpStatus) {
    case "authorized":
      return "ACTIVE";
    case "paused":
    case "cancelled":
      return "CANCELED";
    case "pending":
      return "PENDING";
    default:
      return "INACTIVE";
  }
}

export async function POST(request) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const url = new URL(request.url);
  const type =
    body.type || body.topic || url.searchParams.get("type") || url.searchParams.get("topic");
  const id =
    body?.data?.id || url.searchParams.get("data.id") || url.searchParams.get("id");

  // Only care about preapproval (subscription) events.
  const isPreapproval = String(type || "").includes("preapproval");
  if (!isPreapproval || !id) {
    return NextResponse.json({ received: true });
  }

  try {
    const pre = await getPreApproval().get({ id });
    const status = mapStatus(pre.status);
    const externalRef = pre.external_reference;

    let userId = null;
    if (externalRef?.startsWith("user_")) {
      userId = externalRef.slice("user_".length);
    }

    if (!userId) {
      const sub = await prisma.subscription.findFirst({
        where: { preapprovalId: String(id) },
      });
      userId = sub?.userId || null;
    }

    if (userId) {
      const periodEnd =
        status === "ACTIVE"
          ? new Date(Date.now() + 31 * 24 * 60 * 60 * 1000)
          : null;

      await prisma.subscription.upsert({
        where: { userId },
        update: {
          status,
          preapprovalId: String(id),
          currentPeriodEnd: periodEnd,
        },
        create: {
          userId,
          status,
          preapprovalId: String(id),
          currentPeriodEnd: periodEnd,
        },
      });
    }
  } catch (err) {
    console.error("MercadoPago webhook error:", err?.message || err);
    // Return 200 so MP doesn't hammer retries on transient issues we logged.
  }

  return NextResponse.json({ received: true });
}

export async function GET() {
  return NextResponse.json({ ok: true });
}
