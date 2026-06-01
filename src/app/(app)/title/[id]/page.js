import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import TitleView from "@/components/TitleView";

export const dynamic = "force-dynamic";

export default async function TitlePage({ params }) {
  const title = await prisma.title.findUnique({
    where: { id: params.id },
    include: { episodes: { orderBy: [{ season: "asc" }, { number: "asc" }] } },
  });

  if (!title) notFound();

  return (
    <div className="page">
      <TitleView title={title} />
    </div>
  );
}
