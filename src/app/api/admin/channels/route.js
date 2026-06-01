import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, errorResponse } from "@/lib/guard";

export async function GET() {
  try {
    await requireAdmin();
    const channels = await prisma.channel.findMany({ orderBy: { order: "asc" } });
    return NextResponse.json(channels);
  } catch (err) {
    return errorResponse(err);
  }
}

export async function POST(request) {
  try {
    await requireAdmin();
    const data = await request.json();
    const channel = await prisma.channel.create({
      data: {
        name: data.name,
        description: data.description || null,
        logoUrl: data.logoUrl || null,
        streamUrl: data.streamUrl,
        category: data.category || null,
        order: Number(data.order) || 0,
      },
    });
    return NextResponse.json(channel, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
