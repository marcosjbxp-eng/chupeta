import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import Icon from "@/components/Icons";

export default async function AdminLayout({ children }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/home");

  return (
    <div className="app-main">
      <div className="page">
        <header className="page-header">
          <div className="brand-inline">
            <span className="brand-mark"><Icon name="shield" size={22} /></span>
            Painel Admin
          </div>
          <Link href="/home" className="btn btn-ghost">
            <Icon name="chevronLeft" size={18} /> Voltar ao site
          </Link>
        </header>
        {children}
      </div>
    </div>
  );
}
