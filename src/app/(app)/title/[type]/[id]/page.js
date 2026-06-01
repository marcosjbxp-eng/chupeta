import { notFound } from "next/navigation";
import TitleView from "@/components/TitleView";
import { getMovieDetails, getTvDetails, getTvSeason } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function TitlePage({ params }) {
  const { type, id } = params;
  if (type !== "movie" && type !== "tv") notFound();

  if (type === "movie") {
    const movie = await getMovieDetails(id);
    if (!movie) notFound();
    return (
      <div className="page">
        <TitleView title={movie} type="movie" />
      </div>
    );
  }

  const tv = await getTvDetails(id);
  if (!tv) notFound();

  // Pre-fetch first season
  const firstSeason = tv.seasonList?.[0]?.number || 1;
  const episodes = await getTvSeason(id, firstSeason);

  return (
    <div className="page">
      <TitleView
        title={tv}
        type="tv"
        initialSeason={firstSeason}
        initialEpisodes={episodes}
      />
    </div>
  );
}
