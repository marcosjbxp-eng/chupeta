"use client";

import { useState, useEffect } from "react";
import Player from "./Player";
import Icon from "./Icons";
import { movieEmbedUrl, episodeEmbedUrl } from "@/lib/embedmovies";

export default function TitleView({ title, type, initialSeason, initialEpisodes = [] }) {
  const isSeries = type === "tv";
  const seasons = title.seasonList || [];

  const [activeSeason, setActiveSeason] = useState(initialSeason || 1);
  const [episodes, setEpisodes] = useState(initialEpisodes);
  const [loadingEps, setLoadingEps] = useState(false);
  const [playing, setPlaying] = useState(null);

  useEffect(() => {
    if (!isSeries) return;
    if (activeSeason === initialSeason) {
      setEpisodes(initialEpisodes);
      return;
    }
    let cancelled = false;
    setLoadingEps(true);
    fetch(`/api/tmdb/season?tv=${title.id}&season=${activeSeason}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setEpisodes(data.episodes || []);
      })
      .finally(() => !cancelled && setLoadingEps(false));
    return () => { cancelled = true; };
  }, [activeSeason, title.id, isSeries, initialSeason, initialEpisodes]);

  function playMovie() {
    setPlaying({ src: movieEmbedUrl(title.id), label: title.title });
  }
  function playEpisode(ep) {
    setPlaying({
      src: episodeEmbedUrl(title.id, ep.season, ep.number),
      label: `${title.title} — T${ep.season}:E${ep.number}`,
    });
  }

  return (
    <>
      {playing ? (
        <div style={{ marginBottom: "1.5rem" }}>
          <Player src={playing.src} title={playing.label} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "0.75rem", gap: "1rem", flexWrap: "wrap" }}>
            <p className="muted">
              Reproduzindo: <strong>{playing.label}</strong>
            </p>
            <button className="btn btn-ghost" onClick={() => setPlaying(null)}>
              <Icon name="close" size={18} /> Fechar player
            </button>
          </div>
        </div>
      ) : (
        <section className="hero detail-hero">
          <div className="hero-bg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={title.backdropUrl || title.posterUrl} alt="" />
          </div>
          <div className="hero-content">
            <div className="hero-badges">
              <span className="badge badge-free">{isSeries ? "Série" : "Filme"}</span>
              {title.genre && <span className="badge badge-free">{title.genre}</span>}
            </div>
            <h1 className="hero-title">{title.title}</h1>
            <div className="hero-meta">
              {title.year && <span>{title.year}</span>}
              {title.rating ? (
                <span className="card-rating">
                  <Icon name="star" size={16} /> {title.rating.toFixed(1)}
                </span>
              ) : null}
              {isSeries && seasons.length > 0 && <span>{seasons.length} temporada(s)</span>}
            </div>
            <p className="hero-desc">{title.description}</p>
            <div className="hero-actions">
              {isSeries ? (
                episodes[0] && (
                  <button className="btn btn-primary" onClick={() => playEpisode(episodes[0])}>
                    <Icon name="play" size={20} /> Assistir T{activeSeason}:E{episodes[0].number}
                  </button>
                )
              ) : (
                <button className="btn btn-primary" onClick={playMovie}>
                  <Icon name="play" size={20} /> Assistir agora
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {isSeries && (
        <section>
          <h2 className="section-title">Episódios</h2>
          {seasons.length > 1 && (
            <div className="season-tabs">
              {seasons.map((s) => (
                <button
                  key={s.number}
                  className={`season-tab ${s.number === activeSeason ? "active" : ""}`}
                  onClick={() => setActiveSeason(s.number)}
                >
                  {s.name || `Temporada ${s.number}`}
                </button>
              ))}
            </div>
          )}
          {loadingEps ? (
            <p className="muted">Carregando episódios...</p>
          ) : (
            <div className="episodes">
              {episodes.map((ep) => (
                <button key={ep.id} className="episode" onClick={() => playEpisode(ep)}>
                  <span className="episode-num">{ep.number}</span>
                  <span className="episode-body">
                    <strong>{ep.name}</strong>
                    <span>{ep.description}{ep.duration ? ` · ${ep.duration} min` : ""}</span>
                  </span>
                  <Icon name="playCircle" size={26} />
                </button>
              ))}
              {episodes.length === 0 && <p className="muted">Nenhum episódio nesta temporada.</p>}
            </div>
          )}
        </section>
      )}
    </>
  );
}
