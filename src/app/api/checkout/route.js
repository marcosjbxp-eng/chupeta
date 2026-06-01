import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getPreApproval, isMpConfigured } from "@/lib/mercadopago";
import { PLAN } from "@/lib/plan";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  if (!isMpConfigured()) {
    return NextResponse.json(
      { error: "Pagamento não configurado no servidor" },
      { status: 503 }
    );
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    "http://localhost:3000";

  const externalRef = `user_${session.user.id}`;

  try {
    const result = await getPreApproval().create({
      body: {
        reason: PLAN.reason,
        external_reference: externalRef,
        payer_email: session.user.email,
        back_url: `${baseUrl}/profile?status=success`,
        auto_recurring: {
          frequency: PLAN.frequency,
          frequency_type: PLAN.frequency_type,
          transaction_amount: PLAN.price,
          currency_id: PLAN.currency,
        },
        status: "pending",
      },
    });

    await prisma.subscription.upsert({
      where: { userId: session.user.id },
      update: {
        status: "PENDING",
        preapprovalId: result.id,
        externalRef,
      },
      create: {
        userId: session.user.id,
        status: "PENDING",
        preapprovalId: result.id,
        externalRef,
      },
    });

    const checkoutUrl = result.init_point || result.sandbox_init_point;
    return NextResponse.json({ url: checkoutUrl });
  } catch (err) {
    console.error("MercadoPago checkout error:", err?.message || err);
    return NextResponse.json(
      { error: "Não foi possível iniciar o pagamento" },
      { status: 502 }
    );
  }
}
