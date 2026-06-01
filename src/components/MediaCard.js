import Link from "next/link";
import Icon from "./Icons";

export default function MediaCard({ title }) {
  return (
    <Link href={`/title/${title.id}`} className="card" aria-label={title.title}>
      <div className="card-poster">
        {title.posterUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={title.posterUrl} alt={title.title} loading="lazy" />
        ) : (
          <div className="card-poster-fallback">
            <Icon name={title.type === "SERIES" ? "series" : "movie"} size={40} />
          </div>
        )}
        <div className="card-hover">
          <span className="card-play">
            <Icon name="play" size={22} />
          </span>
        </div>
        {title.type === "SERIES" && <span className="card-tag">Série</span>}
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
