import Link from "next/link";
import { prisma } from "@/lib/prisma";
import Row from "@/components/Row";
import Icon from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, movies, series, recent] = await Promise.all([
    prisma.title.findFirst({ where: { featured: true }, orderBy: { createdAt: "desc" } }),
    prisma.title.findMany({ where: { type: "MOVIE" }, orderBy: { rating: "desc" }, take: 14 }),
    prisma.title.findMany({ where: { type: "SERIES" }, orderBy: { rating: "desc" }, take: 14 }),
    prisma.title.findMany({ orderBy: { createdAt: "desc" }, take: 14 }),
  ]);

  const hero = featured || recent[0];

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
              <span className="badge badge-pro">Em destaque</span>
              {hero.genre && <span className="badge badge-free">{hero.genre}</span>}
            </div>
            <h1 className="hero-title">{hero.title}</h1>
            <div className="hero-meta">
              {hero.year && <span>{hero.year}</span>}
              {hero.rating && (
                <span className="card-rating">
                  <Icon name="star" size={16} /> {hero.rating.toFixed(1)}
                </span>
              )}
              <span>{hero.type === "SERIES" ? "Série" : "Filme"}</span>
            </div>
            <p className="hero-desc">{hero.description}</p>
            <div className="hero-actions">
              <Link href={`/title/${hero.id}`} className="btn btn-primary">
                <Icon name="play" size={20} /> Assistir
              </Link>
              <Link href={`/title/${hero.id}`} className="btn btn-ghost">
                <Icon name="plus" size={20} /> Mais informações
              </Link>
            </div>
          </div>
        </section>
      )}

      <Row heading="Adicionados recentemente" items={recent} />
      <Row heading="Filmes em alta" items={movies} />
      <Row heading="Séries populares" items={series} />
    </div>
  );
}
