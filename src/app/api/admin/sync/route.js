import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, errorResponse } from "@/lib/guard";
import * as xtream from "@/lib/xtream";

// POST /api/admin/sync — import channels/movies/series from the IPTV provider.
// Tries the Xtream Codes API first, falls back to M3U parsing if blocked.
export async function POST(request) {
  try {
    await requireAdmin();
  } catch (err) {
    return errorResponse(err);
  }

  if (!xtream.isXtreamConfigured()) {
    return NextResponse.json(
      { error: "IPTV provider não configurado (verificar IPTV_HOST/USERNAME/PASSWORD no .env)" },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const mode = body.mode || "all"; // "live", "movies", "series", "all"
  const maxItems = Number(body.maxItems) || 500; // cap to avoid timeout

  const result = { live: 0, movies: 0, series: 0, errors: [] };

  // ─── Try Xtream API first ───
  const authData = await xtream.authenticate();
  const apiAvailable = Boolean(authData?.user_info);

  if (apiAvailable) {
    // --- Live channels ---
    if (mode === "all" || mode === "live") {
      try {
        const streams = await xtream.getLiveStreams();
        const batch = (streams || []).slice(0, maxItems);
        for (const s of batch) {
          const xid = String(s.stream_id);
          await prisma.channel.upsert({
            where: { xtreamId: xid },
            update: {
              name: s.name || `Canal ${xid}`,
              category: s.category_name || s.category_id || null,
              logoUrl: s.stream_icon || null,
              streamUrl: xtream.liveStreamUrl(xid),
            },
            create: {
              xtreamId: xid,
              name: s.name || `Canal ${xid}`,
              category: s.category_name || s.category_id || null,
              logoUrl: s.stream_icon || null,
              streamUrl: xtream.liveStreamUrl(xid),
              order: s.num || 0,
            },
          });
          result.live++;
        }
      } catch (err) {
        result.errors.push(`live: ${err.message}`);
      }
    }

    // --- VOD (movies) ---
    if (mode === "all" || mode === "movies") {
      try {
        const vods = await xtream.getVodStreams();
        const batch = (vods || []).slice(0, maxItems);
        for (const v of batch) {
          const xid = String(v.stream_id);
          await prisma.title.upsert({
            where: { xtreamId: xid },
            update: {
              title: v.name || `Filme ${xid}`,
              genre: v.category_name || v.genre || null,
              posterUrl: v.stream_icon || v.cover || null,
              year: v.year ? Number(v.year) : null,
              rating: v.rating ? Number(v.rating) : null,
              streamUrl: xtream.vodStreamUrl(xid),
            },
            create: {
              xtreamId: xid,
              type: "MOVIE",
              title: v.name || `Filme ${xid}`,
              genre: v.category_name || v.genre || null,
              posterUrl: v.stream_icon || v.cover || null,
              year: v.year ? Number(v.year) : null,
              rating: v.rating ? Number(v.rating) : null,
              streamUrl: xtream.vodStreamUrl(xid),
              description: v.plot || null,
            },
          });
          result.movies++;
        }
      } catch (err) {
        result.errors.push(`movies: ${err.message}`);
      }
    }

    // --- Series ---
    if (mode === "all" || mode === "series") {
      try {
        const seriesList = await xtream.getSeries();
        const batch = (seriesList || []).slice(0, maxItems);
        for (const s of batch) {
          const xid = String(s.series_id);
          const existing = await prisma.title.findUnique({ where: { xtreamId: xid } });
          let titleId;

          if (existing) {
            await prisma.title.update({
              where: { id: existing.id },
              data: {
                title: s.name || existing.title,
                genre: s.category_name || s.genre || existing.genre,
                posterUrl: s.cover || existing.posterUrl,
                year: s.year ? Number(s.year) : existing.year,
                rating: s.rating ? Number(s.rating) : existing.rating,
              },
            });
            titleId = existing.id;
          } else {
            const created = await prisma.title.create({
              data: {
                xtreamId: xid,
                type: "SERIES",
                title: s.name || `Série ${xid}`,
                genre: s.category_name || s.genre || null,
                posterUrl: s.cover || null,
                backdropUrl: s.backdrop_path?.[0] || null,
                year: s.year ? Number(s.year) : null,
                rating: s.rating ? Number(s.rating) : null,
                description: s.plot || null,
              },
            });
            titleId = created.id;
          }

          // Fetch episodes for this series
          try {
            const info = await xtream.getSeriesInfo(s.series_id);
            if (info?.episodes) {
              for (const [seasonNum, episodes] of Object.entries(info.episodes)) {
                for (const ep of episodes) {
                  const epXid = String(ep.id);
                  await prisma.episode.upsert({
                    where: { xtreamId: epXid },
                    update: {
                      name: ep.title || `Episódio ${ep.episode_num}`,
                      streamUrl: xtream.seriesStreamUrl(epXid),
                      duration: ep.info?.duration ? parseDuration(ep.info.duration) : null,
                    },
                    create: {
                      xtreamId: epXid,
                      titleId,
                      season: Number(seasonNum) || 1,
                      number: Number(ep.episode_num) || 1,
                      name: ep.title || `Episódio ${ep.episode_num}`,
                      streamUrl: xtream.seriesStreamUrl(epXid),
                      duration: ep.info?.duration ? parseDuration(ep.info.duration) : null,
                      description: ep.info?.plot || null,
                    },
                  });
                }
              }
            }
          } catch {
            // skip episode fetch failures
          }
          result.series++;
        }
      } catch (err) {
        result.errors.push(`series: ${err.message}`);
      }
    }

    return NextResponse.json({ source: "api", ...result });
  }

  // ─── Fallback: parse M3U ───
  const m3u = await xtream.fetchM3U();
  if (!m3u) {
    return NextResponse.json(
      {
        error: "Não foi possível conectar ao provedor IPTV. O servidor pode estar protegido por Cloudflare ou fora do ar. Tente novamente mais tarde.",
        attempted_hosts: xtream.getCredentials().hosts,
      },
      { status: 502 }
    );
  }

  // Import from M3U
  if (mode === "all" || mode === "live") {
    const batch = m3u.live.slice(0, maxItems);
    for (const ch of batch) {
      const xid = `m3u_${ch.tvgId || ch.title}`.slice(0, 255);
      await prisma.channel.upsert({
        where: { xtreamId: xid },
        update: {
          name: ch.title,
          category: ch.group || null,
          logoUrl: ch.logo || null,
          streamUrl: ch.url,
        },
        create: {
          xtreamId: xid,
          name: ch.title,
          category: ch.group || null,
          logoUrl: ch.logo || null,
          streamUrl: ch.url,
          order: result.live,
        },
      });
      result.live++;
    }
  }

  if (mode === "all" || mode === "movies") {
    const batch = m3u.vod.slice(0, maxItems);
    for (const v of batch) {
      const xid = `m3u_vod_${v.tvgId || v.title}`.slice(0, 255);
      await prisma.title.upsert({
        where: { xtreamId: xid },
        update: {
          title: v.title,
          genre: v.group || null,
          posterUrl: v.logo || null,
          streamUrl: v.url,
        },
        create: {
          xtreamId: xid,
          type: "MOVIE",
          title: v.title,
          genre: v.group || null,
          posterUrl: v.logo || null,
          streamUrl: v.url,
        },
      });
      result.movies++;
    }
  }

  return NextResponse.json({ source: "m3u", total_m3u: m3u.total, ...result });
}

// Status check
export async function GET() {
  try {
    await requireAdmin();
  } catch (err) {
    return errorResponse(err);
  }

  const configured = xtream.isXtreamConfigured();
  const { hosts } = xtream.getCredentials();
  let apiStatus = "unknown";
  let m3uStatus = "unknown";

  if (configured) {
    const auth = await xtream.authenticate();
    apiStatus = auth?.user_info ? "connected" : "blocked_or_unavailable";

    if (apiStatus !== "connected") {
      const m3u = await xtream.fetchM3U();
      m3uStatus = m3u ? `available (${m3u.total} entries)` : "unavailable";
    }
  }

  const counts = await prisma.$transaction([
    prisma.channel.count(),
    prisma.title.count({ where: { type: "MOVIE" } }),
    prisma.title.count({ where: { type: "SERIES" } }),
    prisma.episode.count(),
    prisma.channel.count({ where: { xtreamId: { not: null } } }),
    prisma.title.count({ where: { xtreamId: { not: null } } }),
  ]);

  return NextResponse.json({
    configured,
    hosts,
    apiStatus,
    m3uStatus,
    db: {
      channels: counts[0],
      movies: counts[1],
      series: counts[2],
      episodes: counts[3],
      synced_channels: counts[4],
      synced_titles: counts[5],
    },
  });
}

function parseDuration(d) {
  if (!d) return null;
  if (typeof d === "number") return d;
  const str = String(d);
  // "01:23:45" or "45" (minutes)
  const parts = str.split(":").map(Number);
  if (parts.length === 3) return parts[0] * 60 + parts[1];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return Number(str) || null;
}
