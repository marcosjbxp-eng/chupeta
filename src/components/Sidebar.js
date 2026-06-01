"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { signOut } from "next-auth/react";
import Icon from "./Icons";

const NAV = [
  { href: "/home", label: "Início", icon: "home" },
  { href: "/live", label: "Ao Vivo", icon: "live", pro: true },
  { href: "/movies", label: "Filmes", icon: "movie" },
  { href: "/series", label: "Séries", icon: "series" },
  { href: "/search", label: "Pesquisar", icon: "search" },
];

export default function Sidebar({ user }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = user?.subscriptionStatus === "ACTIVE" || user?.role === "ADMIN";

  return (
    <>
      <button
        className="sidebar-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-label="Abrir menu"
      >
        <Icon name={open ? "close" : "menu"} />
      </button>

      <aside className={`sidebar ${open ? "is-open" : ""}`} onClick={() => setOpen(false)}>
        <Link href="/home" className="brand">
          <span className="brand-mark">
            <Icon name="playCircle" size={26} />
          </span>
          <span className="brand-text">
            QPCSR<span className="brand-accent">.tv</span>
          </span>
        </Link>

        <nav className="nav">
          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${active ? "active" : ""}`}
              >
                <Icon name={item.icon} size={22} />
                <span>{item.label}</span>
                {item.pro && !isActive && (
                  <Icon name="lock" size={15} className="nav-lock" />
                )}
              </Link>
            );
          })}

          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className={`nav-item ${pathname.startsWith("/admin") ? "active" : ""}`}
            >
              <Icon name="shield" size={22} />
              <span>Admin</span>
            </Link>
          )}
        </nav>

        {!isActive && (
          <Link href="/subscribe" className="upsell">
            <Icon name="crown" size={20} />
            <div>
              <strong>Seja Premium</strong>
              <span>Desbloqueie o Ao Vivo</span>
            </div>
          </Link>
        )}

        <div className="sidebar-foot">
          <Link href="/profile" className="side-user">
            <span className="avatar">
              {user?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.image} alt="" />
              ) : (
                <Icon name="user" size={20} />
              )}
            </span>
            <div className="side-user-info">
              <strong>{user?.name || "Minha conta"}</strong>
              <span className={`plan-tag ${isActive ? "pro" : "free"}`}>
                {isActive ? "Premium" : "Grátis"}
              </span>
            </div>
          </Link>
          <button className="icon-btn" onClick={() => signOut({ callbackUrl: "/login" })} aria-label="Sair">
            <Icon name="logout" size={20} />
          </button>
        </div>
      </aside>
    </>
  );
}
