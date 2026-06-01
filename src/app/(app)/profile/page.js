import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Icon from "@/components/Icons";
import SubscribeButton from "@/components/SubscribeButton";

export const dynamic = "force-dynamic";

const STATUS_LABEL = {
  ACTIVE: "Ativa",
  PENDING: "Pagamento pendente",
  CANCELED: "Cancelada",
  INACTIVE: "Sem assinatura",
};

export default async function ProfilePage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { subscription: true, _count: { select: { watchlist: true } } },
  });

  const status = user.subscription?.status || "INACTIVE";
  const isActive = status === "ACTIVE" || user.role === "ADMIN";

  return (
    <div className="page page-narrow">
      <header className="page-header">
        <div>
          <h1 className="page-title">Meu perfil</h1>
          <p className="page-sub">Gerencie sua conta e assinatura.</p>
        </div>
      </header>

      <div className="profile-grid">
        <div className="panel card-surface">
          <h3>Conta</h3>
          <div className="kv"><span>Nome</span><strong>{user.name || "—"}</strong></div>
          <div className="kv"><span>Email</span><strong>{user.email}</strong></div>
          <div className="kv">
            <span>Tipo</span>
            <strong>
              {user.role === "ADMIN" ? "Administrador" : isActive ? "Premium" : "Grátis"}
            </strong>
          </div>
          <div className="kv"><span>Membro desde</span><strong>{new Date(user.createdAt).toLocaleDateString("pt-BR")}</strong></div>
        </div>

        <div className="panel card-surface">
          <h3>Assinatura</h3>
          <div className="kv">
            <span>Status</span>
            <strong>
              <span className={`chip ${isActive ? "active" : "inactive"}`}>
                {STATUS_LABEL[status]}
              </span>
            </strong>
          </div>
          {user.subscription?.currentPeriodEnd && (
            <div className="kv">
              <span>Renova em</span>
              <strong>{new Date(user.subscription.currentPeriodEnd).toLocaleDateString("pt-BR")}</strong>
            </div>
          )}
          <div className="kv"><span>Plano</span><strong>QPCSR Premium</strong></div>

          <div style={{ marginTop: "1.5rem" }}>
            {isActive ? (
              <div className="empty" style={{ padding: "1rem 0" }}>
                <span className="ico" style={{ color: "var(--success)" }}>
                  <Icon name="check" size={32} />
                </span>
                <p className="muted">Você tem acesso completo, incluindo o Ao Vivo.</p>
              </div>
            ) : (
              <SubscribeButton label="Assinar Premium agora" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
