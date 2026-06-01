import MediaCard from "@/components/MediaCard";
import Icon from "@/components/Icons";
import { discoverTv, getTvGenres } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function SeriesPage({ searchParams }) {
  const page = Math.max(1, Number(searchParams?.page) || 1);
  const genreId = searchParams?.genre || "";

  const [{ items, totalPages }, genres] = await Promise.all([
    discoverTv(page, genreId || undefined),
    getTvGenres(),
  ]);

  const next = Math.min(page + 1, totalPages);
  const prev = Math.max(page - 1, 1);
  const qs = (p) => {
    const sp = new URLSearchParams();
    if (genreId) sp.set("genre", genreId);
    sp.set("page", String(p));
    return `?${sp}`;
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Séries</h1>
          <p className="page-sub">
            Catálogo completo via TMDb · Página {page}
            {totalPages ? ` de ${Math.min(totalPages, 500)}` : ""}
          </p>
        </div>
      </header>

      <div className="genre-chips" style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
        <a href="/series" className={`chip ${!genreId ? "active" : ""}`}>Todas</a>
        {genres.map((g) => (
          <a
            key={g.id}
            href={`/series?genre=${g.id}`}
            className={`chip ${String(g.id) === String(genreId) ? "active" : ""}`}
          >
            {g.name}
          </a>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="empty">
          <span className="ico"><Icon name="series" size={48} /></span>
          <p>Nenhuma série encontrada. Verifique a configuração da TMDB_API_KEY.</p>
        </div>
      ) : (
        <>
          <div className="grid">
            {items.map((s) => (
              <MediaCard key={s.id} title={s} />
            ))}
          </div>

          <nav style={{ display: "flex", gap: "0.75rem", justifyContent: "center", marginTop: "2rem" }}>
            {page > 1 && (
              <a className="btn btn-ghost" href={qs(prev)}>
                <Icon name="chevronLeft" size={18} /> Anterior
              </a>
            )}
            {page < totalPages && page < 500 && (
              <a className="btn btn-primary" href={qs(next)}>
                Próxima <Icon name="chevronRight" size={18} />
              </a>
            )}
          </nav>
        </>
      )}
    </div>
  );
}
