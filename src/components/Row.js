"use client";

import { useRef } from "react";
import MediaCard from "./MediaCard";
import Icon from "./Icons";

export default function Row({ heading, items }) {
  const trackRef = useRef(null);

  if (!items || items.length === 0) return null;

  const scroll = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className="row">
      <div className="row-head">
        <h2 className="row-title">{heading}</h2>
        <div className="row-controls">
          <button className="icon-btn" onClick={() => scroll(-1)} aria-label="Anterior">
            <Icon name="chevronLeft" size={20} />
          </button>
          <button className="icon-btn" onClick={() => scroll(1)} aria-label="Próximo">
            <Icon name="chevronRight" size={20} />
          </button>
        </div>
      </div>
      <div className="row-track" ref={trackRef}>
        {items.map((item) => (
          <div className="row-item" key={item.id}>
            <MediaCard title={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
