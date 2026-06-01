import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, errorResponse } from "@/lib/guard";

export async function PUT(request, { params }) {
  try {
    await requireAdmin();
    const data = await request.json();
    const channel = await prisma.channel.update({
      where: { id: params.id },
      data: {
        name: data.name,
        description: data.description || null,
        logoUrl: data.logoUrl || null,
        streamUrl: data.streamUrl,
        category: data.category || null,
        order: Number(data.order) || 0,
      },
    });
    return NextResponse.json(channel);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(_request, { params }) {
  try {
    await requireAdmin();
    await prisma.channel.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
