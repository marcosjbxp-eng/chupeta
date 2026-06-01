import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const { titleId } = await request.json().catch(() => ({}));
  if (!titleId) {
    return NextResponse.json({ error: "titleId obrigatório" }, { status: 400 });
  }

  const existing = await prisma.watchlist.findUnique({
    where: { userId_titleId: { userId: session.user.id, titleId } },
  });

  if (existing) {
    await prisma.watchlist.delete({ where: { id: existing.id } });
    return NextResponse.json({ inList: false });
  }

  await prisma.watchlist.create({
    data: { userId: session.user.id, titleId },
  });
  return NextResponse.json({ inList: true });
}
