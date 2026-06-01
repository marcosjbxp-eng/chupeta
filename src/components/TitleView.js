"use client";

import { useState, useMemo } from "react";
import Player from "./Player";
import Icon from "./Icons";

export default function TitleView({ title }) {
  const isSeries = title.type === "SERIES";
  const seasons = useMemo(() => {
    if (!isSeries) return [];
    return [...new Set(title.episodes.map((e) => e.season))].sort((a, b) => a - b);
  }, [title, isSeries]);

  const [activeSeason, setActiveSeason] = useState(seasons[0] || 1);
  const [playing, setPlaying] = useState(null); // {src, label}

  const seasonEpisodes = title.episodes.filter((e) => e.season === activeSeason);

  function playMovie() {
    if (title.streamUrl) setPlaying({ src: title.streamUrl, label: title.title });
  }
  function playEpisode(ep) {
    setPlaying({ src: ep.streamUrl, label: `${title.title} — T${ep.season}:E${ep.number}` });
  }

  return (
    <>
      {playing ? (
        <div style={{ marginBottom: "1.5rem" }}>
          <Player src={playing.src} poster={title.backdropUrl} title={playing.label} />
          <p className="muted" style={{ marginTop: "0.75rem" }}>
            Reproduzindo: <strong>{playing.label}</strong>
          </p>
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
              {title.rating && (
                <span className="card-rating">
                  <Icon name="star" size={16} /> {title.rating.toFixed(1)}
                </span>
              )}
              {isSeries && <span>{seasons.length} temporada(s)</span>}
            </div>
            <p className="hero-desc">{title.description}</p>
            <div className="hero-actions">
              {isSeries ? (
                seasonEpisodes[0] && (
                  <button className="btn btn-primary" onClick={() => playEpisode(seasonEpisodes[0])}>
                    <Icon name="play" size={20} /> Assistir T{activeSeason}:E{seasonEpisodes[0].number}
                  </button>
                )
              ) : (
                <button className="btn btn-primary" onClick={playMovie} disabled={!title.streamUrl}>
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
                  key={s}
                  className={`season-tab ${s === activeSeason ? "active" : ""}`}
                  onClick={() => setActiveSeason(s)}
                >
                  Temporada {s}
                </button>
              ))}
            </div>
          )}
          <div className="episodes">
            {seasonEpisodes.map((ep) => (
              <button key={ep.id} className="episode" onClick={() => playEpisode(ep)}>
                <span className="episode-num">{ep.number}</span>
                <span className="episode-body">
                  <strong>{ep.name}</strong>
                  <span>{ep.description}{ep.duration ? ` · ${ep.duration} min` : ""}</span>
                </span>
                <Icon name="playCircle" size={26} />
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
