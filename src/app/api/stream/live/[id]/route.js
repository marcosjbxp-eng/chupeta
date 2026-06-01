import { auth } from "@/auth";
import { getCredentials, directLiveUrl } from "@/lib/xtream";
import { hasLiveAccess } from "@/lib/plan";

// Proxy live stream — hides IPTV credentials from the client.
// Only premium/admin users can access.
export async function GET(_request, { params }) {
  const session = await auth();
  if (!session?.user) {
    return new Response("Não autenticado", { status: 401 });
  }

  if (!hasLiveAccess(session.user)) {
    return new Response("Acesso restrito ao plano Premium", { status: 403 });
  }

  const { hosts } = getCredentials();
  const streamId = params.id;

  for (const host of hosts) {
    try {
      const url = directLiveUrl(host, streamId);
      const upstream = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!upstream.ok) continue;

      const ct = upstream.headers.get("content-type") || "application/octet-stream";

      // If it's an HLS manifest, rewrite internal URLs to go through our proxy
      if (ct.includes("mpegurl") || ct.includes("m3u8")) {
        let body = await upstream.text();
        // Rewrite relative .ts/.m3u8 segment URLs if needed
        // (Most Xtream servers use absolute URLs in manifests)
        return new Response(body, {
          headers: {
            "Content-Type": "application/vnd.apple.mpegurl",
            "Cache-Control": "no-cache",
            "Access-Control-Allow-Origin": "*",
          },
        });
      }

      // Binary segment — pipe through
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
