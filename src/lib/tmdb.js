const BASE = "https://api.themoviedb.org/3";
const KEY = process.env.TMDB_API_KEY || "";
const LANG = "pt-BR";
const IMG = "https://image.tmdb.org/t/p";

async function tmdbFetch(path, params = {}) {
  const qs = new URLSearchParams({ api_key: KEY, language: LANG, ...params });
  const res = await fetch(`${BASE}${path}?${qs}`, { next: { revalidate: 3600 } });
  if (!res.ok) return null;
  return res.json();
}

export function posterUrl(path, size = "w500") {
  return path ? `${IMG}/${size}${path}` : null;
}

export function backdropUrl(path, size = "w1280") {
  return path ? `${IMG}/${size}${path}` : null;
}

function normalizeMovie(m) {
  return {
    id: m.id,
    mediaType: "movie",
    title: m.title || m.name,
    description: m.overview || null,
    posterUrl: posterUrl(m.poster_path),
    backdropUrl: backdropUrl(m.backdrop_path),
    year: m.release_date ? Number(m.release_date.slice(0, 4)) : null,
    genre: (m.genres || []).map((g) => g.name).join(", ") || null,
    genreIds: m.genre_ids || [],
    rating: m.vote_average || null,
  };
}

function normalizeTv(s) {
  return {
    id: s.id,
    mediaType: "tv",
    title: s.name || s.title,
    description: s.overview || null,
    posterUrl: posterUrl(s.poster_path),
    backdropUrl: backdropUrl(s.backdrop_path),
    year: s.first_air_date ? Number(s.first_air_date.slice(0, 4)) : null,
    genre: (s.genres || []).map((g) => g.name).join(", ") || null,
    genreIds: s.genre_ids || [],
    rating: s.vote_average || null,
    seasons: s.number_of_seasons || null,
  };
}

function normalizeAny(item) {
  const type = item.media_type || (item.title ? "movie" : "tv");
  return type === "movie" ? normalizeMovie(item) : normalizeTv(item);
}

export async function getTrending() {
  const data = await tmdbFetch("/trending/all/week");
  if (!data?.results) return [];
  return data.results
    .filter((r) => r.media_type === "movie" || r.media_type === "tv")
    .map(normalizeAny);
}

export async function getPopularMovies(page = 1) {
  const data = await tmdbFetch("/movie/popular", { page });
  if (!data?.results) return { items: [], totalPages: 0 };
  return { items: data.results.map(normalizeMovie), totalPages: data.total_pages };
}

export async function getPopularTv(page = 1) {
  const data = await tmdbFetch("/tv/popular", { page });
  if (!data?.results) return { items: [], totalPages: 0 };
  return { items: data.results.map(normalizeTv), totalPages: data.total_pages };
}

export async function discoverMovies(page = 1, genreId) {
  const params = { page, sort_by: "popularity.desc" };
  if (genreId) params.with_genres = genreId;
  const data = await tmdbFetch("/discover/movie", params);
  if (!data?.results) return { items: [], totalPages: 0 };
  return { items: data.results.map(normalizeMovie), totalPages: data.total_pages };
}

export async function discoverTv(page = 1, genreId) {
  const params = { page, sort_by: "popularity.desc" };
  if (genreId) params.with_genres = genreId;
  const data = await tmdbFetch("/discover/tv", params);
  if (!data?.results) return { items: [], totalPages: 0 };
  return { items: data.results.map(normalizeTv), totalPages: data.total_pages };
}

export async function searchMulti(query, page = 1) {
  if (!query) return { items: [], totalPages: 0 };
  const data = await tmdbFetch("/search/multi", { query, page });
  if (!data?.results) return { items: [], totalPages: 0 };
  return {
    items: data.results
      .filter((r) => r.media_type === "movie" || r.media_type === "tv")
      .map(normalizeAny),
    totalPages: data.total_pages,
  };
}

export async function getMovieDetails(id) {
  const data = await tmdbFetch(`/movie/${id}`);
  if (!data) return null;
  return normalizeMovie(data);
}

export async function getTvDetails(id) {
  const data = await tmdbFetch(`/tv/${id}`);
  if (!data) return null;
  const normalized = normalizeTv(data);
  normalized.seasonList = (data.seasons || [])
    .filter((s) => s.season_number > 0)
    .map((s) => ({
      number: s.season_number,
      name: s.name,
      episodeCount: s.episode_count,
      posterUrl: posterUrl(s.poster_path),
    }));
  return normalized;
}

export async function getTvSeason(tvId, seasonNumber) {
  const data = await tmdbFetch(`/tv/${tvId}/season/${seasonNumber}`);
  if (!data?.episodes) return [];
  return data.episodes.map((ep) => ({
    id: ep.id,
    number: ep.episode_number,
    season: ep.season_number,
    name: ep.name,
    description: ep.overview || null,
    duration: ep.runtime || null,
    stillUrl: posterUrl(ep.still_path, "w300"),
  }));
}

export async function getMovieGenres() {
  const data = await tmdbFetch("/genre/movie/list");
  return data?.genres || [];
}

export async function getTvGenres() {
  const data = await tmdbFetch("/genre/tv/list");
  return data?.genres || [];
}
