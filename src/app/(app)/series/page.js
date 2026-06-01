import { prisma } from "@/lib/prisma";
import MediaCard from "@/components/MediaCard";
import Icon from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function SeriesPage() {
  const series = await prisma.title.findMany({
    where: { type: "SERIES" },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Séries</h1>
          <p className="page-sub">{series.length} séries para maratonar.</p>
        </div>
      </header>

      {series.length === 0 ? (
        <div className="empty">
          <span className="ico"><Icon name="series" size={48} /></span>
          <p>Nenhuma série cadastrada ainda.</p>
        </div>
      ) : (
        <div className="grid">
          {series.map((s) => (
            <MediaCard key={s.id} title={s} />
          ))}
        </div>
      )}
    </div>
  );
}
