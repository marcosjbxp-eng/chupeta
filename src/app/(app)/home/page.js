import Link from "next/link";
import Row from "@/components/Row";
import Icon from "@/components/Icons";
import { getTrending, getPopularMovies, getPopularTv } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [trending, moviesRes, tvRes] = await Promise.all([
    getTrending(),
    getPopularMovies(),
    getPopularTv(),
  ]);

  const hero = trending[0];

  return (
    <div className="page">
      {hero && (
        <section className="hero">
          <div className="hero-bg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero.backdropUrl || hero.posterUrl} alt="" />
          </div>
          <div className="hero-content">
            <div className="hero-badges">
              <span className="badge badge-pro">Em alta</span>
              {hero.genre && <span className="badge badge-free">{hero.genre}</span>}
            </div>
            <h1 className="hero-title">{hero.title}</h1>
            <div className="hero-meta">
              {hero.year && <span>{hero.year}</span>}
              {hero.rating ? (
                <span className="card-rating">
                  <Icon name="star" size={16} /> {hero.rating.toFixed(1)}
                </span>
              ) : null}
              <span>{hero.mediaType === "tv" ? "Série" : "Filme"}</span>
            </div>
            <p className="hero-desc">{hero.description}</p>
            <div className="hero-actions">
              <Link
                href={`/title/${hero.mediaType}/${hero.id}`}
                className="btn btn-primary"
              >
                <Icon name="play" size={20} /> Assistir
              </Link>
              <Link
                href={`/title/${hero.mediaType}/${hero.id}`}
                className="btn btn-ghost"
              >
                <Icon name="plus" size={20} /> Mais informações
              </Link>
            </div>
          </div>
        </section>
      )}

      <Row heading="Em alta na semana" items={trending} />
      <Row heading="Filmes populares" items={moviesRes.items} />
      <Row heading="Séries populares" items={tvRes.items} />
    </div>
  );
}
