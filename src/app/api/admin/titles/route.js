import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, errorResponse } from "@/lib/guard";

export async function GET() {
  try {
    await requireAdmin();
    const titles = await prisma.title.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { episodes: true } } },
    });
    return NextResponse.json(titles);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const d = await request.json();
    const title = await prisma.title.create({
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
    return NextResponse.json(title, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
