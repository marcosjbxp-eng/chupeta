import { auth } from "@/auth";
import { getCredentials, directSeriesUrl } from "@/lib/xtream";

// Proxy series episode stream — available to all authenticated users.
export async function GET(_request, { params }) {
  const session = await auth();
  if (!session?.user) {
    return new Response("Não autenticado", { status: 401 });
  }

  const { hosts } = getCredentials();
  const episodeId = params.id;

  for (const host of hosts) {
    try {
      const url = directSeriesUrl(host, episodeId);
      const upstream = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) continue;

      const ct = upstream.headers.get("content-type") || "application/octet-stream";

      if (ct.includes("mpegurl") || ct.includes("m3u8")) {
        const body = await upstream.text();
        return new Response(body, {
          headers: {
            "Content-Type": "application/vnd.apple.mpegurl",
            "Cache-Control": "no-cache",
            "Access-Control-Allow-Origin": "*",
          },
        });
      }

      return new Response(upstream.body, {
        headers: {
          "Content-Type": ct,
          "Cache-Control": "no-cache",
          "Access-Control-Allow-Origin": "*",
        },
      });
    } catch {
      continue;
    }
  }

  return new Response("Stream indisponível", { status: 502 });
}
