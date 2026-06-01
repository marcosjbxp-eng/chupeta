import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { hasLiveAccess } from "@/lib/plan";
import LiveClient from "@/components/LiveClient";
import Icon from "@/components/Icons";

export const dynamic = "force-dynamic";

export default async function LivePage() {
  const session = await auth();

  // Authoritative check against the DB (reflects payment instantly).
  const sub = await prisma.subscription.findUnique({
    where: { userId: session.user.id },
  });
  const user = {
    role: session.user.role,
    subscriptionStatus: sub?.status || "INACTIVE",
  };

  if (!hasLiveAccess(user)) {
    return (
      <div className="page">
        <div className="locked">
          <div className="locked-card card-surface">
            <span className="locked-icon"><Icon name="crown" size={36} /></span>
            <h1>Ao Vivo é exclusivo Premium</h1>
            <p className="muted">
              Contas gratuitas têm acesso a filmes e séries. Assine o plano Premium
              para liberar todos os canais ao vivo em alta definição.
            </p>
            <Link href="/subscribe" className="btn btn-primary">
              <Icon name="crown" size={18} /> Assinar Premium
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const channels = await prisma.channel.findMany({ orderBy: { order: "asc" } });

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Ao Vivo</h1>
          <p className="page-sub">{channels.length} canais transmitindo agora.</p>
        </div>
        <span className="badge badge-live"><span className="live-dot" /> AO VIVO</span>
      </header>

      {channels.length === 0 ? (
        <div className="empty">
          <span className="ico"><Icon name="live" size={48} /></span>
          <p>Nenhum canal disponível no momento.</p>
        </div>
      ) : (
        <LiveClient channels={channels} />
      )}
    </div>
  );
}
