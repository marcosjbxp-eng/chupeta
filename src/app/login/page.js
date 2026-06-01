import { redirect } from "next/navigation";
import { auth } from "@/auth";
import LoginForm from "@/components/LoginForm";
import Icon from "@/components/Icons";

export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: "live", text: "Canais ao vivo em alta definição" },
  { icon: "movie", text: "Filmes para todos os gostos" },
  { icon: "series", text: "Séries completas para maratonar" },
];

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/home");

  return (
    <div className="auth">
      <aside className="auth-aside">
        <div className="brand-inline">
          <span className="brand-mark"><Icon name="playCircle" size={24} /></span>
          QPCSR<span className="brand-accent">.tv</span>
        </div>
        <div>
          <h1>Seu streaming, do jeito que você quer.</h1>
          <p>Filmes, séries e canais ao vivo em um só lugar. Comece grátis hoje.</p>
          <div className="auth-features">
            {FEATURES.map((f) => (
              <div className="auth-feature" key={f.text}>
                <span className="ico"><Icon name={f.icon} size={22} /></span>
                {f.text}
              </div>
            ))}
          </div>
        </div>
        <p className="dim">© {new Date().getFullYear()} QPCSR Stream</p>
      </aside>

      <div className="auth-panel">
        <LoginForm />
      </div>
    </div>
  );
}
