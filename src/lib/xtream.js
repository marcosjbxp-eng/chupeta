// Xtream Codes API client — connects to the IPTV provider.
// All data is fetched server-side and proxied to avoid exposing credentials.

const HOSTS = [
  process.env.IPTV_HOST,
  ...(process.env.IPTV_ALT_HOSTS || "").split(",").filter(Boolean),
].filter(Boolean);

const USER = process.env.IPTV_USERNAME || "";
const PASS = process.env.IPTV_PASSWORD || "";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

export function isXtreamConfigured() {
  return Boolean(HOSTS.length && USER && PASS);
}

export function getCredentials() {
  return { hosts: HOSTS, username: USER, password: PASS };
}

// Build stream URL for the client (goes through our proxy, not direct).
export function liveStreamUrl(streamId) {
  return `/api/stream/live/${streamId}`;
}
export function vodStreamUrl(streamId) {
  return `/api/stream/vod/${streamId}`;
}
export function seriesStreamUrl(episodeId) {
  return `/api/stream/series/${episodeId}`;
}

// Direct URL (server-side only — used by the proxy).
export function directLiveUrl(host, streamId) {
  return `${host}/live/${USER}/${PASS}/${streamId}.m3u8`;
}
export function directVodUrl(host, streamId) {
  return `${host}/movie/${USER}/${PASS}/${streamId}.m3u8`;
}
export function directSeriesUrl(host, episodeId) {
  return `${host}/series/${USER}/${PASS}/${episodeId}.m3u8`;
}

// Try each host until one works.
async function tryFetch(path, params = {}) {
  const qs = new URLSearchParams({ username: USER, password: PASS, ...params });
  const url = (host) => `${host}${path}?${qs}`;

  for (const host of HOSTS) {
    try {
      const res = await fetch(url(host), {
        headers: { "User-Agent": UA },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) continue;
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("html")) continue; // Cloudflare challenge page
      return await res.json();
    } catch {
      // try next host
    }
  }
  return null;
}

// ─── API endpoints ─────────────────────────────────────────

export async function authenticate() {
  return tryFetch("/player_api.php");
}

export async function getLiveCategories() {
  return tryFetch("/player_api.php", { action: "get_live_categories" }) || [];
}

export async function getLiveStreams(categoryId) {
  const params = { action: "get_live_streams" };
  if (categoryId) params.category_id = categoryId;
  return tryFetch("/player_api.php", params) || [];
}

export async function getVodCategories() {
  return tryFetch("/player_api.php", { action: "get_vod_categories" }) || [];
}

export async function getVodStreams(categoryId) {
  const params = { action: "get_vod_streams" };
  if (categoryId) params.category_id = categoryId;
  return tryFetch("/player_api.php", params) || [];
}

export async function getSeriesCategories() {
  return tryFetch("/player_api.php", { action: "get_series_categories" }) || [];
}

export async function getSeries(categoryId) {
  const params = { action: "get_series" };
  if (categoryId) params.category_id = categoryId;
  return tryFetch("/player_api.php", params) || [];
}

export async function getSeriesInfo(seriesId) {
  return tryFetch("/player_api.php", { action: "get_series_info", series_id: seriesId });
}

export async function getVodInfo(vodId) {
  return tryFetch("/player_api.php", { action: "get_vod_info", vod_id: vodId });
}

// ─── M3U parser (fallback when API is Cloudflare-blocked) ──

export async function fetchM3U() {
  for (const host of HOSTS) {
    try {
      const url = `${host}/get.php?username=${USER}&password=${PASS}&type=m3u_plus&output=ts`;
      const res = await fetch(url, {
        headers: { "User-Agent": UA },
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) continue;
      const text = await res.text();
      if (text.startsWith("#EXTM3U")) return parseM3U(text);
    } catch {
      // next
    }
  }
  return null;
}

function parseM3U(text) {
  const lines = text.split("\n");
  const channels = [];
  let current = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith("#EXTINF:")) {
      current = {};
      // Parse attributes
      const attrMatch = line.match(/tvg-id="([^"]*)"/);
      const nameMatch = line.match(/tvg-name="([^"]*)"/);
      const logoMatch = line.match(/tvg-logo="([^"]*)"/);
      const groupMatch = line.match(/group-title="([^"]*)"/);
      const titleMatch = line.match(/,(.+)$/);

      current.tvgId = attrMatch?.[1] || "";
      current.tvgName = nameMatch?.[1] || "";
      current.logo = logoMatch?.[1] || "";
      current.group = groupMatch?.[1] || "";
      current.title = titleMatch?.[1]?.trim() || current.tvgName || "";
    } else if (line.startsWith("http") && current) {
      current.url = line;
      channels.push(current);
      current = null;
    }
  }

  // Group by category
  const categories = {};
  const live = [];
  const vod = [];

  for (const ch of channels) {
    if (!categories[ch.group]) categories[ch.group] = [];
    categories[ch.group].push(ch);

    // Heuristic: /live/ in URL → live, /movie/ → vod, else live
    if (ch.url.includes("/movie/")) vod.push(ch);
    else live.push(ch);
  }

  return { total: channels.length, categories, live, vod, all: channels };
}
