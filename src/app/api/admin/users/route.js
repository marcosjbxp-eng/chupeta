import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, errorResponse } from "@/lib/guard";

export async function GET() {
  try {
    await requireAdmin();
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        image: true,
        createdAt: true,
        subscription: { select: { status: true, currentPeriodEnd: true } },
      },
    });
    return NextResponse.json(users);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function PATCH(request) {
  try {
    await requireAdmin();
    const { userId, role, subscriptionStatus } = await request.json();
    if (!userId) return NextResponse.json({ error: "userId obrigatório" }, { status: 400 });

    if (role === "ADMIN" || role === "USER") {
      await prisma.user.update({ where: { id: userId }, data: { role } });
    }

    if (subscriptionStatus) {
      const periodEnd =
        subscriptionStatus === "ACTIVE"
          ? new Date(Date.now() + 31 * 24 * 60 * 60 * 1000)
          : null;
      await prisma.subscription.upsert({
        where: { userId },
        update: { status: subscriptionStatus, currentPeriodEnd: periodEnd },
        create: { userId, status: subscriptionStatus, currentPeriodEnd: periodEnd },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
