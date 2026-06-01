import { prisma } from "@/lib/prisma";
import MediaCard from "@/components/MediaCard";
import Icon from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }) {
  const q = (searchParams?.q || "").trim();

  let results = [];
  if (q) {
    results = await prisma.title.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { genre: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
        ],
      },
      orderBy: { rating: "desc" },
    });
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Pesquisar</h1>
          <p className="page-sub">Encontre filmes e séries pelo nome, gênero ou descrição.</p>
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
              <MediaCard key={t.id} title={t} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
