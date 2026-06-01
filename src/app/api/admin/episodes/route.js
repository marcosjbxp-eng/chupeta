import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, errorResponse } from "@/lib/guard";

export async function POST(request) {
  try {
    await requireAdmin();
    const d = await request.json();
    const episode = await prisma.episode.create({
      data: {
        titleId: d.titleId,
        season: Number(d.season) || 1,
        number: Number(d.number) || 1,
        name: d.name,
        description: d.description || null,
        streamUrl: d.streamUrl,
        duration: d.duration ? Number(d.duration) : null,
      },
    });
    return NextResponse.json(episode, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 });
    await prisma.episode.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
