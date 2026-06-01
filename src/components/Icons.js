// Lightweight inline SVG icon set (stroke-based). No emoji in UI.
const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export function Icon({ name, size = 24, ...rest }) {
  const paths = ICONS[name] || ICONS.dot;
  return (
    <svg {...base} width={size} height={size} aria-hidden="true" {...rest}>
      {paths}
    </svg>
  );
}

const ICONS = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></>,
  live: <><rect x="2.5" y="6" width="19" height="13" rx="2.5" /><path d="m8 3 4 3 4-3" /><circle cx="12" cy="12.5" r="2.4" /></>,
  movie: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16M17 4v16M3 9h4M3 14h4M17 9h4M17 14h4" /></>,
  series: <><rect x="2.5" y="7" width="19" height="13" rx="2" /><path d="m8 3 4 4 4-4" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" /></>,
  shield: <><path d="M12 3 5 6v6c0 4.4 3 7.5 7 9 4-1.5 7-4.6 7-9V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
  play: <><path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none" /></>,
  playCircle: <><circle cx="12" cy="12" r="9" /><path d="M10 8.5v7l6-3.5z" fill="currentColor" stroke="none" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  check: <><path d="m5 12 5 5 9-11" /></>,
  star: <><path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.9 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3Z" /></>,
  logout: <><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 12H3m0 0 3-3m-3 3 3 3" /></>,
  google: <><path d="M21 12.2c0-.7-.06-1.4-.18-2H12v3.8h5.05a4.3 4.3 0 0 1-1.87 2.8v2.3h3.02C19.96 17.3 21 15 21 12.2Z" stroke="none" fill="currentColor" /><path d="M12 21c2.4 0 4.5-.8 6-2.2l-3-2.3c-.83.56-1.9.9-3 .9-2.3 0-4.27-1.55-4.97-3.65H3.9v2.36A9 9 0 0 0 12 21Z" stroke="none" fill="currentColor" opacity="0.85" /><path d="M7.03 13.75A5.4 5.4 0 0 1 7.03 10.3V7.94H3.9a9 9 0 0 0 0 8.12l3.13-2.31Z" stroke="none" fill="currentColor" opacity="0.7" /><path d="M12 6.6c1.3 0 2.46.45 3.38 1.33l2.53-2.53A9 9 0 0 0 3.9 7.94l3.13 2.36C7.73 8.18 9.7 6.6 12 6.6Z" stroke="none" fill="currentColor" opacity="0.55" /></>,
  lock: <><rect x="4.5" y="10.5" width="15" height="10" rx="2" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></>,
  chevronLeft: <><path d="m15 6-6 6 6 6" /></>,
  chevronRight: <><path d="m9 6 6 6-6 6" /></>,
  crown: <><path d="m3 7 4 4 5-6 5 6 4-4-1.5 12h-15L3 7Z" /></>,
  trash: <><path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2m-9 0 1 13h8l1-13" /></>,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m14 6 4 4" /></>,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  close: <><path d="M6 6l12 12M18 6 6 18" /></>,
  volume: <><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M16 9a4 4 0 0 1 0 6" /></>,
  expand: <><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></>,
  dot: <><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" /></>,
};

export default Icon;
