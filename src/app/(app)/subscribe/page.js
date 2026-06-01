import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Icon from "@/components/Icons";
import SubscribeButton from "@/components/SubscribeButton";
import { PLAN } from "@/lib/plan";

export const dynamic = "force-dynamic";

const BENEFITS = [
  "Todos os canais Ao Vivo em HD",
  "Catálogo completo de filmes",
  "Todas as séries, sem limites",
  "Sem anúncios durante a reprodução",
  "Assista na TV, PC ou celular",
];

export default async function SubscribePage() {
  const session = await auth();
  const sub = await prisma.subscription.findUnique({ where: { userId: session.user.id } });
  if (sub?.status === "ACTIVE" || session.user.role === "ADMIN") {
    redirect("/profile");
  }

  return (
    <div className="page page-narrow">
      <header className="page-header">
        <div>
          <h1 className="page-title">Seja Premium</h1>
          <p className="page-sub">Desbloqueie o Ao Vivo e aproveite tudo sem limites.</p>
        </div>
      </header>

      <div className="plan-card card-surface">
        <span className="badge badge-pro"><Icon name="crown" size={14} /> PREMIUM</span>
        <div className="plan-price">
          R$ {PLAN.price.toFixed(2).replace(".", ",")}
          <small> /mês</small>
        </div>
        <ul className="plan-list">
          {BENEFITS.map((b) => (
            <li key={b}>
              <span className="ck"><Icon name="check" size={18} /></span>
              {b}
            </li>
          ))}
        </ul>
        <SubscribeButton label="Assinar com Mercado Pago" block />
        <p className="dim" style={{ fontSize: "var(--text-sm)" }}>
          Pagamento seguro via Mercado Pago. Cancele quando quiser.
        </p>
      </div>
    </div>
  );
}
