"use client";

import { useState } from "react";
import Player from "./Player";
import Icon from "./Icons";

export default function LiveClient({ channels }) {
  const [current, setCurrent] = useState(channels[0]);

  return (
    <div className="live-layout">
      <div>
        <Player
          key={current.id}
          src={current.streamUrl}
          poster={current.logoUrl}
          title={current.name}
        />
        <div className="live-now">
          <div className="hero-badges" style={{ marginTop: "1rem" }}>
            <span className="badge badge-live"><span className="live-dot" /> AO VIVO</span>
            {current.category && <span className="badge badge-free">{current.category}</span>}
          </div>
          <h1>{current.name}</h1>
          {current.description && <p className="muted">{current.description}</p>}
        </div>
      </div>

      <div className="channel-list">
        {channels.map((ch) => (
          <button
            key={ch.id}
            className={`channel-item ${ch.id === current.id ? "active" : ""}`}
            onClick={() => setCurrent(ch)}
          >
            {ch.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="channel-logo" src={ch.logoUrl} alt="" />
            ) : (
              <span className="channel-logo" style={{ display: "grid", placeItems: "center" }}>
                <Icon name="live" size={22} />
              </span>
            )}
            <span className="channel-info">
              <strong>{ch.name}</strong>
              <span>{ch.category || "Canal"}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
