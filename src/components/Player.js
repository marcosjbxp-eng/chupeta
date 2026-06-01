"use client";

import { useRef, useEffect } from "react";

export default function Player({ src, title }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !src) return;

    container.innerHTML = "";
    const iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.setAttribute("allowfullscreen", "true");
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute(
      "sandbox",
      "allow-scripts allow-same-origin allow-forms"
    );
    iframe.style.cssText =
      "width:100%;height:100%;border:none;position:absolute;top:0;left:0";
    iframe.title = title || "Player";
    container.appendChild(iframe);

    function blockNav(e) {
      if (e.target === iframe) return;
      const link = e.target.closest?.("a[target='_blank'], a[rel*='noopener']");
      if (link) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    document.addEventListener("click", blockNav, true);

    return () => {
      document.removeEventListener("click", blockNav, true);
    };
  }, [src, title]);

  return (
    <div className="player">
      <div
        ref={containerRef}
        style={{ position: "relative", width: "100%", paddingTop: "56.25%" }}
      />
    </div>
  );
}
