"use client";

import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import Icon from "./Icons";

export default function Player({ src, poster, title, autoPlay = true }) {
  const videoRef = useRef(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;
    let hls;
    setError(null);
    setLoading(true);

    const onReady = () => setLoading(false);
    video.addEventListener("loadeddata", onReady);

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      // Native HLS (Safari)
      video.src = src;
      if (autoPlay) video.play().catch(() => {});
    } else if (Hls.isSupported()) {
      hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setLoading(false);
        if (autoPlay) video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          setLoading(false);
          setError("Não foi possível carregar o stream.");
        }
      });
    } else {
      setError("Seu navegador não suporta este formato de vídeo.");
      setLoading(false);
    }

    return () => {
      video.removeEventListener("loadeddata", onReady);
      if (hls) hls.destroy();
    };
  }, [src, autoPlay]);

  return (
    <div className="player">
      <video
        ref={videoRef}
        poster={poster}
        controls
        playsInline
        className="player-video"
      />
      {loading && !error && (
        <div className="player-overlay">
          <div className="player-spinner" />
        </div>
      )}
      {error && (
        <div className="player-overlay">
          <div className="player-error">
            <Icon name="close" size={28} />
            <p>{error}</p>
            <span className="dim">{title}</span>
          </div>
        </div>
      )}
    </div>
  );
}
