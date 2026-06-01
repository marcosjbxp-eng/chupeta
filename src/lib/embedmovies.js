const EMBED_BASE = "https://myembed.biz";

export function movieEmbedUrl(tmdbId) {
  return `${EMBED_BASE}/filme/${tmdbId}`;
}

export function seriesEmbedUrl(tmdbId) {
  return `${EMBED_BASE}/serie/${tmdbId}`;
}

export function episodeEmbedUrl(tmdbId, season, episode) {
  return `${EMBED_BASE}/serie/${tmdbId}/${season}/${episode}`;
}
