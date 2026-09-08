import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

function HeroCarousel({ movies, onTrailerOpen }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
  }, [movies]);

  useEffect(() => {
    if (movies.length < 2) return undefined;
    const interval = setInterval(() => setCurrentIndex((previous) => (previous + 1) % movies.length), 6000);
    return () => clearInterval(interval);
  }, [movies.length]);

  if (!movies.length) return null;
  const current = movies[currentIndex] || movies[0];
  const detailsPath = current.mediaType === 'tv' ? `/tv/${current.id}` : `/movies/${current.id}`;

  return (
    <section className="hero">
      <div className="hero-background" style={current.backdrop ? { backgroundImage: `url(${current.backdrop})` } : undefined} />
      <div className="hero-overlay" />
      <div className="hero-content">
        <div className="hero-badge">{current.mediaType === 'tv' ? 'Featured Series' : 'Featured Movie'}</div>
        <h1 className="hero-title">{current.title}</h1>
        <div className="hero-meta"><span>{current.year}</span><span>{current.cert}</span><span>{current.runtime}</span><span>⭐ {current.rating}</span></div>
        {current.tagline && <p className="hero-tagline">{current.tagline}</p>}
        <p className="hero-description">{current.plot}</p>
        <div className="hero-actions">
          <Link className="primary-button" to={detailsPath}>View Details</Link>
          {current.trailerYoutubeId && <button className="secondary-button" onClick={() => onTrailerOpen(current)}>▶ Watch Trailer</button>}
        </div>
      </div>
      {movies.length > 1 && <div className="hero-indicators">{movies.map((movie, index) => <button key={`${movie.mediaType}-${movie.id}`} className={index === currentIndex ? 'hero-indicator active' : 'hero-indicator'} onClick={() => setCurrentIndex(index)} aria-label={`Show ${movie.title}`} />)}</div>}
    </section>
  );
}

export default HeroCarousel;
