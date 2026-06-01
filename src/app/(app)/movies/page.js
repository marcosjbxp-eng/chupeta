import { prisma } from "@/lib/prisma";
import MediaCard from "@/components/MediaCard";
import Icon from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function MoviesPage() {
  const movies = await prisma.title.findMany({
    where: { type: "MOVIE" },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Filmes</h1>
          <p className="page-sub">{movies.length} títulos disponíveis para assistir agora.</p>
        </div>
      </header>

      {movies.length === 0 ? (
        <div className="empty">
          <span className="ico"><Icon name="movie" size={48} /></span>
          <p>Nenhum filme cadastrado ainda.</p>
        </div>
      ) : (
        <div className="grid">
          {movies.map((m) => (
            <MediaCard key={m.id} title={m} />
          ))}
        </div>
      )}
    </div>
  );
}
