"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Icon from "./Icons";

export default function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState("login"); // login | register
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const isRegister = mode === "register";

  function update(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (isRegister) {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erro ao cadastrar");
      }

      const result = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (result?.error) throw new Error("Email ou senha inválidos");
      router.push("/home");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h2>{isRegister ? "Criar conta" : "Entrar"}</h2>
      <p className="sub">
        {isRegister
          ? "Cadastre-se grátis e comece a assistir."
          : "Bem-vindo de volta. Acesse sua conta."}
      </p>

      {error && <div className="form-error">{error}</div>}

      <button
        type="button"
        className="btn btn-ghost btn-block"
        onClick={() => signIn("google", { callbackUrl: "/home" })}
      >
        <Icon name="google" size={20} /> Continuar com Google
      </button>

      <div className="divider">ou</div>

      {isRegister && (
        <div className="field">
          <label htmlFor="name">Nome</label>
          <input
            id="name" name="name" className="input"
            value={form.name} onChange={update}
            placeholder="Seu nome" required
          />
        </div>
      )}

      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email" name="email" type="email" className="input"
          value={form.email} onChange={update}
          placeholder="voce@email.com" required autoComplete="email"
        />
      </div>

      <div className="field">
        <label htmlFor="password">Senha</label>
        <input
          id="password" name="password" type="password" className="input"
          value={form.password} onChange={update}
          placeholder="••••••••" required
          autoComplete={isRegister ? "new-password" : "current-password"}
        />
      </div>

      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? "Aguarde..." : isRegister ? "Criar conta" : "Entrar"}
      </button>

      <p className="switch-mode">
        {isRegister ? "Já tem conta?" : "Ainda não tem conta?"}{" "}
        <button type="button" onClick={() => { setMode(isRegister ? "login" : "register"); setError(null); }}>
          {isRegister ? "Entrar" : "Cadastre-se grátis"}
        </button>
      </p>
    </form>
  );
}
