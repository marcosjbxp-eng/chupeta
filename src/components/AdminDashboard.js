"use client";

import { useEffect, useState, useCallback } from "react";
import Icon from "./Icons";

const emptyChannel = { name: "", category: "", streamUrl: "", logoUrl: "", description: "", order: 0 };
const emptyTitle = {
  type: "MOVIE", title: "", genre: "", year: "", rating: "",
  posterUrl: "", backdropUrl: "", streamUrl: "", trailerUrl: "", description: "", featured: false,
};

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Erro na operação");
  return data;
}

export default function AdminDashboard() {
  const [tab, setTab] = useState("overview");
  const [channels, setChannels] = useState([]);
  const [titles, setTitles] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);

  const [channelModal, setChannelModal] = useState(null);
  const [titleModal, setTitleModal] = useState(null);
  const [epModal, setEpModal] = useState(null); // {title, episodes}
  const [syncStatus, setSyncStatus] = useState(null);
  const [syncing, setSyncing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [c, t, u] = await Promise.all([
        api("GET", "/api/admin/channels"),
        api("GET", "/api/admin/titles"),
        api("GET", "/api/admin/users"),
      ]);
      setChannels(c); setTitles(t); setUsers(u);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadSync = useCallback(async () => {
    try { const s = await api("GET", "/api/admin/sync"); setSyncStatus(s); }
    catch { setSyncStatus(null); }
  }, []);

  useEffect(() => { load(); loadSync(); }, [load, loadSync]);

  const movies = titles.filter((t) => t.type === "MOVIE");
  const series = titles.filter((t) => t.type === "SERIES");
  const activeSubs = users.filter((u) => u.subscription?.status === "ACTIVE").length;

  // ---- Channel actions ----
  async function saveChannel(data) {
    try {
      if (data.id) await api("PUT", `/api/admin/channels/${data.id}`, data);
      else await api("POST", "/api/admin/channels", data);
      setChannelModal(null);
      load();
    } catch (err) { setError(err.message); }
  }
  async function deleteChannel(id) {
    if (!confirm("Excluir este canal?")) return;
    try { await api("DELETE", `/api/admin/channels/${id}`); load(); }
    catch (err) { setError(err.message); }
  }

  // ---- Title actions ----
  async function saveTitle(data) {
    try {
      if (data.id) await api("PUT", `/api/admin/titles/${data.id}`, data);
      else await api("POST", "/api/admin/titles", data);
      setTitleModal(null);
      load();
    } catch (err) { setError(err.message); }
  }
  async function deleteTitle(id) {
    if (!confirm("Excluir este título e seus episódios?")) return;
    try { await api("DELETE", `/api/admin/titles/${id}`); load(); }
    catch (err) { setError(err.message); }
  }
  async function openEpisodes(t) {
    try {
      const full = await api("GET", `/api/admin/titles/${t.id}`);
      setEpModal({ title: full, episodes: full.episodes || [] });
    } catch (err) { setError(err.message); }
  }

  // ---- Sync IPTV ----
  async function runSync(mode = "all") {
    setSyncing(true);
    setError(null);
    try {
      const res = await api("POST", "/api/admin/sync", { mode, maxItems: 500 });
      setSyncStatus((prev) => ({ ...prev, lastSync: res }));
      load();
      loadSync();
    } catch (err) {
      setError(err.message);
    } finally {
      setSyncing(false);
    }
  }

  // ---- User actions ----
  async function updateUser(userId, patch) {
    try { await api("PATCH", "/api/admin/users", { userId, ...patch }); load(); }
    catch (err) { setError(err.message); }
  }

  return (
    <div>
      {error && <div className="form-error">{error}</div>}

      <div className="admin-tabs">
        {[
          ["overview", "Visão geral"],
          ["iptv", "IPTV Provider"],
          ["channels", "Canais"],
          ["catalog", "Filmes & Séries"],
          ["users", "Usuários"],
        ].map(([k, label]) => (
          <button key={k} className={`admin-tab ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="stat-grid">
          <Stat value={channels.length} label="Canais ao vivo" icon="live" />
          <Stat value={movies.length} label="Filmes" icon="movie" />
          <Stat value={series.length} label="Séries" icon="series" />
          <Stat value={users.length} label="Usuários" icon="user" />
          <Stat value={activeSubs} label="Assinantes ativos" icon="crown" />
        </div>
      )}

      {tab === "iptv" && (
        <div>
          <h2 className="section-title">Provedor IPTV</h2>
          {syncStatus ? (
            <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
              <div className="stat card-surface">
                <div className="stat-label">Status API</div>
                <div className="stat-value" style={{ fontSize: "var(--text-lg)" }}>
                  <span className={`chip ${syncStatus.apiStatus === "connected" ? "active" : "inactive"}`}>
                    {syncStatus.apiStatus === "connected" ? "Conectado" : "Bloqueado / Indisponível"}
                  </span>
                </div>
              </div>
              <div className="stat card-surface">
                <div className="stat-label">Hosts</div>
                <div className="stat-value" style={{ fontSize: "var(--text-sm)", wordBreak: "break-all" }}>
                  {(syncStatus.hosts || []).join(", ") || "Não configurado"}
                </div>
              </div>
              <div className="stat card-surface">
                <div className="stat-label">M3U Fallback</div>
                <div className="stat-value" style={{ fontSize: "var(--text-lg)" }}>
                  <span className={`chip ${syncStatus.m3uStatus?.includes("available") ? "active" : "inactive"}`}>
                    {syncStatus.m3uStatus || "Não testado"}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="muted">Verificando conexão com o provedor...</p>
          )}

          {syncStatus?.db && (
            <div className="stat-grid" style={{ marginTop: "var(--space-4)" }}>
              <Stat value={syncStatus.db.channels} label="Canais (total)" icon="live" />
              <Stat value={syncStatus.db.synced_channels} label="Canais do provedor" icon="live" />
              <Stat value={syncStatus.db.movies} label="Filmes (total)" icon="movie" />
              <Stat value={syncStatus.db.synced_titles} label="Títulos do provedor" icon="movie" />
            </div>
          )}

          <div className="toolbar" style={{ marginTop: "var(--space-6)" }}>
            <h3>Sincronizar conteúdo</h3>
          </div>
          <p className="muted" style={{ marginBottom: "var(--space-4)" }}>
            Importa canais, filmes e séries do provedor IPTV para o banco de dados.
            Se a API estiver bloqueada pelo Cloudflare, usa o fallback M3U.
          </p>
          <div style={{ display: "flex", gap: "var(--space-3)", flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={() => runSync("all")} disabled={syncing}>
              <Icon name="plus" size={18} /> {syncing ? "Sincronizando..." : "Sincronizar tudo"}
            </button>
            <button className="btn btn-ghost" onClick={() => runSync("live")} disabled={syncing}>
              <Icon name="live" size={18} /> Só canais ao vivo
            </button>
            <button className="btn btn-ghost" onClick={() => runSync("movies")} disabled={syncing}>
              <Icon name="movie" size={18} /> Só filmes
            </button>
            <button className="btn btn-ghost" onClick={() => runSync("series")} disabled={syncing}>
              <Icon name="series" size={18} /> Só séries
            </button>
          </div>

          {syncStatus?.lastSync && (
            <div className="panel card-surface" style={{ marginTop: "var(--space-5)" }}>
              <h3>Resultado da última sincronização</h3>
              <div className="kv"><span>Fonte</span><strong>{syncStatus.lastSync.source}</strong></div>
              <div className="kv"><span>Canais importados</span><strong>{syncStatus.lastSync.live}</strong></div>
              <div className="kv"><span>Filmes importados</span><strong>{syncStatus.lastSync.movies}</strong></div>
              <div className="kv"><span>Séries importadas</span><strong>{syncStatus.lastSync.series}</strong></div>
              {syncStatus.lastSync.errors?.length > 0 && (
                <div className="kv"><span>Erros</span><strong style={{ color: "var(--danger)" }}>{syncStatus.lastSync.errors.join("; ")}</strong></div>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "channels" && (
        <>
          <div className="toolbar">
            <h2 className="section-title" style={{ margin: 0 }}>Canais ao vivo</h2>
            <button className="btn btn-primary" onClick={() => setChannelModal(emptyChannel)}>
              <Icon name="plus" size={18} /> Novo canal
            </button>
          </div>
          <div className="panel card-surface" style={{ padding: 0, overflow: "hidden" }}>
            <table className="table">
              <thead><tr><th>Nome</th><th>Categoria</th><th>Stream</th><th></th></tr></thead>
              <tbody>
                {channels.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.name}</strong></td>
                    <td>{c.category || "—"}</td>
                    <td className="dim" style={{ maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.streamUrl}</td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-btn" onClick={() => setChannelModal(c)} aria-label="Editar"><Icon name="edit" size={18} /></button>
                        <button className="icon-btn" onClick={() => deleteChannel(c.id)} aria-label="Excluir"><Icon name="trash" size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {channels.length === 0 && <tr><td colSpan={4} className="dim">Nenhum canal.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "catalog" && (
        <>
          <div className="toolbar">
            <h2 className="section-title" style={{ margin: 0 }}>Filmes & Séries</h2>
            <button className="btn btn-primary" onClick={() => setTitleModal(emptyTitle)}>
              <Icon name="plus" size={18} /> Novo título
            </button>
          </div>
          <div className="panel card-surface" style={{ padding: 0, overflow: "hidden" }}>
            <table className="table">
              <thead><tr><th>Título</th><th>Tipo</th><th>Gênero</th><th>Ano</th><th>Nota</th><th></th></tr></thead>
              <tbody>
                {titles.map((t) => (
                  <tr key={t.id}>
                    <td><strong>{t.title}</strong>{t.featured && <span className="chip admin" style={{ marginLeft: 8 }}>destaque</span>}</td>
                    <td>{t.type === "SERIES" ? "Série" : "Filme"}</td>
                    <td>{t.genre || "—"}</td>
                    <td>{t.year || "—"}</td>
                    <td>{t.rating ?? "—"}</td>
                    <td>
                      <div className="row-actions">
                        {t.type === "SERIES" && (
                          <button className="icon-btn" onClick={() => openEpisodes(t)} aria-label="Episódios"><Icon name="series" size={18} /></button>
                        )}
                        <button className="icon-btn" onClick={() => setTitleModal({ ...t, year: t.year || "", rating: t.rating ?? "" })} aria-label="Editar"><Icon name="edit" size={18} /></button>
                        <button className="icon-btn" onClick={() => deleteTitle(t.id)} aria-label="Excluir"><Icon name="trash" size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
                {titles.length === 0 && <tr><td colSpan={6} className="dim">Nenhum título.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "users" && (
        <div className="panel card-surface" style={{ padding: 0, overflow: "hidden" }}>
          <table className="table">
            <thead><tr><th>Usuário</th><th>Email</th><th>Papel</th><th>Assinatura</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name || "—"}</strong></td>
                  <td className="dim">{u.email}</td>
                  <td>
                    <select className="input" style={{ padding: "0.4rem 0.6rem", width: "auto" }}
                      value={u.role} onChange={(e) => updateUser(u.id, { role: e.target.value })}>
                      <option value="USER">Usuário</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>
                  <td>
                    <select className="input" style={{ padding: "0.4rem 0.6rem", width: "auto" }}
                      value={u.subscription?.status || "INACTIVE"}
                      onChange={(e) => updateUser(u.id, { subscriptionStatus: e.target.value })}>
                      <option value="INACTIVE">Inativa</option>
                      <option value="PENDING">Pendente</option>
                      <option value="ACTIVE">Ativa</option>
                      <option value="CANCELED">Cancelada</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {channelModal && (
        <ChannelModal data={channelModal} onClose={() => setChannelModal(null)} onSave={saveChannel} />
      )}
      {titleModal && (
        <TitleModal data={titleModal} onClose={() => setTitleModal(null)} onSave={saveTitle} />
      )}
      {epModal && (
        <EpisodesModal state={epModal} onClose={() => setEpModal(null)} onChanged={() => openEpisodes(epModal.title)} setError={setError} />
      )}
    </div>
  );
}

function Stat({ value, label, icon }) {
  return (
    <div className="stat card-surface">
      <span className="ico" style={{ color: "var(--accent-400)" }}><Icon name={icon} size={24} /></span>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function Field({ label, children }) {
  return <div className="field"><label>{label}</label>{children}</div>;
}

function ChannelModal({ data, onClose, onSave }) {
  const [form, setForm] = useState(data);
  const up = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{form.id ? "Editar canal" : "Novo canal"}</h3>
        <Field label="Nome"><input className="input" value={form.name} onChange={up("name")} /></Field>
        <div className="modal-grid">
          <Field label="Categoria"><input className="input" value={form.category} onChange={up("category")} /></Field>
          <Field label="Ordem"><input className="input" type="number" value={form.order} onChange={up("order")} /></Field>
        </div>
        <Field label="URL do stream (HLS .m3u8)"><input className="input" value={form.streamUrl} onChange={up("streamUrl")} /></Field>
        <Field label="URL do logo"><input className="input" value={form.logoUrl} onChange={up("logoUrl")} /></Field>
        <Field label="Descrição"><input className="input" value={form.description} onChange={up("description")} /></Field>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}><Icon name="check" size={18} /> Salvar</button>
        </div>
      </div>
    </div>
  );
}

function TitleModal({ data, onClose, onSave }) {
  const [form, setForm] = useState(data);
  const up = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{form.id ? "Editar título" : "Novo título"}</h3>
        <div className="modal-grid">
          <Field label="Tipo">
            <select className="input" value={form.type} onChange={up("type")}>
              <option value="MOVIE">Filme</option>
              <option value="SERIES">Série</option>
            </select>
          </Field>
          <Field label="Gênero"><input className="input" value={form.genre} onChange={up("genre")} /></Field>
        </div>
        <Field label="Título"><input className="input" value={form.title} onChange={up("title")} /></Field>
        <div className="modal-grid">
          <Field label="Ano"><input className="input" type="number" value={form.year} onChange={up("year")} /></Field>
          <Field label="Nota (0-10)"><input className="input" type="number" step="0.1" value={form.rating} onChange={up("rating")} /></Field>
        </div>
        <Field label="URL do pôster"><input className="input" value={form.posterUrl} onChange={up("posterUrl")} /></Field>
        <Field label="URL do backdrop"><input className="input" value={form.backdropUrl} onChange={up("backdropUrl")} /></Field>
        {form.type === "MOVIE" && (
          <Field label="URL do stream (HLS .m3u8)"><input className="input" value={form.streamUrl} onChange={up("streamUrl")} /></Field>
        )}
        <Field label="Descrição"><input className="input" value={form.description} onChange={up("description")} /></Field>
        <label className="checkbox-row">
          <input type="checkbox" checked={!!form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
          Destacar na página inicial
        </label>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={() => onSave(form)}><Icon name="check" size={18} /> Salvar</button>
        </div>
      </div>
    </div>
  );
}

function EpisodesModal({ state, onClose, onChanged, setError }) {
  const { title, episodes } = state;
  const [form, setForm] = useState({ season: 1, number: (episodes.length + 1), name: "", streamUrl: "", description: "", duration: "" });
  const up = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function addEp() {
    try {
      await api("POST", "/api/admin/episodes", { ...form, titleId: title.id });
      setForm({ season: form.season, number: Number(form.number) + 1, name: "", streamUrl: "", description: "", duration: "" });
      onChanged();
    } catch (err) { setError(err.message); }
  }
  async function delEp(id) {
    try { await api("DELETE", `/api/admin/episodes?id=${id}`); onChanged(); }
    catch (err) { setError(err.message); }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Episódios — {title.title}</h3>
        <div className="episodes" style={{ marginBottom: "1.5rem", maxHeight: 240, overflowY: "auto" }}>
          {episodes.length === 0 && <p className="dim">Nenhum episódio ainda.</p>}
          {episodes.map((ep) => (
            <div className="episode" key={ep.id}>
              <span className="episode-num">T{ep.season}E{ep.number}</span>
              <span className="episode-body"><strong>{ep.name}</strong></span>
              <button className="icon-btn" onClick={() => delEp(ep.id)} aria-label="Excluir"><Icon name="trash" size={16} /></button>
            </div>
          ))}
        </div>
        <h3>Adicionar episódio</h3>
        <div className="modal-grid">
          <Field label="Temporada"><input className="input" type="number" value={form.season} onChange={up("season")} /></Field>
          <Field label="Número"><input className="input" type="number" value={form.number} onChange={up("number")} /></Field>
        </div>
        <Field label="Nome"><input className="input" value={form.name} onChange={up("name")} /></Field>
        <Field label="URL do stream (HLS .m3u8)"><input className="input" value={form.streamUrl} onChange={up("streamUrl")} /></Field>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Fechar</button>
          <button className="btn btn-primary" onClick={addEp}><Icon name="plus" size={18} /> Adicionar</button>
        </div>
      </div>
    </div>
  );
}
