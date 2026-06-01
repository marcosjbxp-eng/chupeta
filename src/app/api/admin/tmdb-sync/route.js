import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, errorResponse } from "@/lib/guard";
import * as tmdb from "@/lib/tmdb";

export async function POST(request) {
  try {
    await requireAdmin();
  } catch (err) {
    return errorResponse(err);
  }

  if (!process.env.TMDB_API_KEY) {
    return NextResponse.json(
      { error: "TMDB_API_KEY não configurada" },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const type = body.type || "all"; // "movies", "tv", "all"
  const limit = Number(body.limit) || 100;

  const result = { movies: 0, series: 0, errors: [] };

  try {
    // Sync popular movies
    if (type === "all" || type === "movies") {
      const { items } = await tmdb.getPopularMovies(1);
      for (const movie of items.slice(0, limit)) {
        try {
          await prisma.title.upsert({
            where: { tmdbId: movie.id },
            update: {
              title: movie.title,
              genre: movie.genre,
              year: movie.year,
              rating: movie.rating,
              description: movie.description,
              posterUrl: movie.posterUrl,
              backdropUrl: movie.backdropUrl,
            },
            create: {
              tmdbId: movie.id,
              type: "MOVIE",
              title: movie.title,
              genre: movie.genre,
              year: movie.year,
              rating: movie.rating,
              description: movie.description,
              posterUrl: movie.posterUrl,
              backdropUrl: movie.backdropUrl,
            },
          });
          result.movies++;
        } catch (err) {
          result.errors.push(`Movie ${movie.title}: ${err.message}`);
        }
      }
    }

    // Sync popular TV series
    if (type === "all" || type === "tv") {
      const { items } = await tmdb.getPopularTv(1);
      for (const series of items.slice(0, limit)) {
        try {
          const existing = await prisma.title.findUnique({
            where: { tmdbId: series.id },
            include: { episodes: true },
          });

          const title = await prisma.title.upsert({
            where: { tmdbId: series.id },
            update: {
              title: series.title,
              genre: series.genre,
              year: series.year,
              rating: series.rating,
              description: series.description,
              posterUrl: series.posterUrl,
              backdropUrl: series.backdropUrl,
            },
            create: {
              tmdbId: series.id,
              type: "SERIES",
              title: series.title,
              genre: series.genre,
              year: series.year,
              rating: series.rating,
              description: series.description,
              posterUrl: series.posterUrl,
              backdropUrl: series.backdropUrl,
            },
          });

          // Sync first season episodes (limit to 1 season per series to avoid quota)
          if (!existing || existing.episodes.length === 0) {
            try {
              const episodes = await tmdb.getTvSeason(series.id, 1);
              for (const ep of episodes) {
                await prisma.episode.upsert({
                  where: {
                    titleId_season_number: {
                      titleId: title.id,
                      season: ep.season,
                      number: ep.number,
                    },
                  },
                  update: {
                    name: ep.name,
                    description: ep.description,
                    duration: ep.duration,
                  },
                  create: {
                    titleId: title.id,
                    season: ep.season,
                    number: ep.number,
                    name: ep.name,
                    description: ep.description,
                    duration: ep.duration,
                  },
                });
              }
            } catch {
              // skip episode fetch
            }
          }
          result.series++;
        } catch (err) {
          result.errors.push(`Series ${series.title}: ${err.message}`);
        }
      }
    }

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err.message, results: result },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await requireAdmin();
  } catch (err) {
    return errorResponse(err);
  }

  const counts = await prisma.$transaction([
    prisma.title.count({ where: { type: "MOVIE" } }),
    prisma.title.count({ where: { type: "SERIES" } }),
    prisma.episode.count(),
  ]);

  return NextResponse.json({
    tmdbConfigured: Boolean(process.env.TMDB_API_KEY),
    db: {
      movies: counts[0],
      series: counts[1],
      episodes: counts[2],
    },
  });
}
