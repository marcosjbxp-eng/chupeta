"use client";

import { useState } from "react";
import Icon from "./Icons";

export default function SubscribeButton({ label = "Assinar Premium", block = false }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleClick() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao iniciar pagamento");
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("Checkout indisponível");
      }
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <>
      {error && <div className="form-error">{error}</div>}
      <button
        className={`btn btn-primary ${block ? "btn-block" : ""}`}
        onClick={handleClick}
        disabled={loading}
      >
        <Icon name="crown" size={18} />
        {loading ? "Redirecionando..." : label}
      </button>
    </>
  );
}
