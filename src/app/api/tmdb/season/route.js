import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getTvSeason } from "@/lib/tmdb";

export async function GET(request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const tvId = searchParams.get("tv");
  const season = searchParams.get("season");
  if (!tvId || !season) {
    return NextResponse.json({ error: "Parâmetros faltando" }, { status: 400 });
  }
  const episodes = await getTvSeason(tvId, season);
  return NextResponse.json({ episodes });
}
