import Link from "next/link";
import Icon from "./Icons";

export default function MediaCard({ title }) {
  const type = title.mediaType || (title.type === "SERIES" ? "tv" : "movie");
  const href = `/title/${type}/${title.id}`;
  const isSeries = type === "tv";

  return (
    <Link href={href} className="card" aria-label={title.title}>
      <div className="card-poster">
        {title.posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={title.posterUrl} alt={title.title} loading="lazy" />
        ) : (
          <div className="card-poster-fallback">
            <Icon name={isSeries ? "series" : "movie"} size={40} />
          </div>
        )}
        <div className="card-hover">
          <span className="card-play">
            <Icon name="play" size={22} />
          </span>
        </div>
        {isSeries && <span className="card-tag">Série</span>}
      </div>
      <div className="card-meta">
        <strong className="card-title">{title.title}</strong>
        <span className="card-sub">
          {title.year ? title.year : ""}
          {title.rating ? (
            <span className="card-rating">
              <Icon name="star" size={13} /> {title.rating.toFixed(1)}
            </span>
          ) : null}
        </span>
      </div>
    </Link>
  );
}
