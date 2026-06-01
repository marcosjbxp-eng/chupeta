import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, errorResponse } from "@/lib/guard";

export async function GET(_request, { params }) {
  try {
    await requireAdmin();
    const title = await prisma.title.findUnique({
      where: { id: params.id },
      include: { episodes: { orderBy: [{ season: "asc" }, { number: "asc" }] } },
    });
    if (!title) return NextResponse.json({ error: "Não encontrado" }, { status: 404 });
    return NextResponse.json(title);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function PUT(request, { params }) {
  try {
    await requireAdmin();
    const d = await request.json();
    const title = await prisma.title.update({
      where: { id: params.id },
      data: {
        type: d.type === "SERIES" ? "SERIES" : "MOVIE",
        title: d.title,
        description: d.description || null,
        posterUrl: d.posterUrl || null,
        backdropUrl: d.backdropUrl || null,
        year: d.year ? Number(d.year) : null,
        genre: d.genre || null,
        rating: d.rating ? Number(d.rating) : null,
        streamUrl: d.streamUrl || null,
        trailerUrl: d.trailerUrl || null,
        featured: Boolean(d.featured),
      },
    });
    return NextResponse.json(title);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function DELETE(_request, { params }) {
  try {
    await requireAdmin();
    await prisma.title.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
