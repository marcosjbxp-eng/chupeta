import MediaCard from "@/components/MediaCard";
import Icon from "@/components/Icons";
import { searchMulti } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }) {
  const q = (searchParams?.q || "").trim();

  let results = [];
  if (q) {
    const data = await searchMulti(q);
    results = data.items;
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Pesquisar</h1>
          <p className="page-sub">Encontre filmes e séries no catálogo do TMDb.</p>
        </div>
      </header>

      <form className="search-bar" action="/search" method="get">
        <span className="ico"><Icon name="search" size={22} /></span>
        <input
          className="input"
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Buscar títulos..."
          autoFocus
          autoComplete="off"
        />
      </form>

      {!q ? (
        <div className="empty">
          <span className="ico"><Icon name="search" size={48} /></span>
          <p>Digite algo para começar a busca.</p>
        </div>
      ) : results.length === 0 ? (
        <div className="empty">
          <span className="ico"><Icon name="search" size={48} /></span>
          <p>Nenhum resultado para “{q}”.</p>
        </div>
      ) : (
        <>
          <p className="muted" style={{ marginBottom: "1rem" }}>
            {results.length} resultado(s) para “{q}”
          </p>
          <div className="grid">
            {results.map((t) => (
              <MediaCard key={`${t.mediaType}-${t.id}`} title={t} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
