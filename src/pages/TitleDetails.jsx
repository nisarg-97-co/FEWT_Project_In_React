import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import TrailerModal from '../components/TrailerModal';
import RatingControl from '../components/RatingControl';
import UserActions from '../components/UserActions';
import ReviewSection from '../components/ReviewSection';
import MovieGrid from '../components/MovieGrid';
import { getDetails, hasTmdbConfig } from '../api/tmdb';

function TitleDetails() {
  const { mediaType: routeType, id } = useParams();
  const mediaType = routeType === 'tv' ? 'tv' : 'movie';
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailer, setTrailer] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setItem(null);
    if (!hasTmdbConfig()) {
      setError('TMDB credentials are missing.');
      setLoading(false);
      return () => { active = false; };
    }
    getDetails(mediaType, id)
      .then((result) => { if (active) setItem(result); })
      .catch((e) => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [mediaType, id]);

  if (loading) return <main className="details-page"><div className="api-loading">Loading live title details…</div></main>;
  if (error || !item) return <main className="details-page"><div className="empty-state"><h2>{error || 'Title not found'}</h2><Link className="primary-button" to={mediaType === 'tv' ? '/tv' : '/movies'}>Back to {mediaType === 'tv' ? 'TV' : 'Movies'}</Link></div></main>;

  const related = item.recommendations.length ? item.recommendations : item.similar;

  return (
    <main className="details-page">
      <section className="details-hero" style={{ backgroundImage: item.backdrop ? `url(${item.backdrop})` : undefined }}>
        <div className="details-overlay" />
        <div className="details-content">
          <Link className="back-button" to={mediaType === 'tv' ? '/tv' : '/movies'}>← Back</Link>
          <div className="details-main">
            {item.poster ? <img className="details-poster" src={item.poster} alt={item.title} /> : <div className="details-poster poster-placeholder">No poster</div>}
            <div className="details-info">
              <span className="section-label">{mediaType === 'tv' ? 'TV SERIES' : 'MOVIE'} DETAILS</span>
              <h1>{item.title}</h1>
              {item.tagline && <p className="details-tagline">{item.tagline}</p>}
              <div className="details-meta"><span>{item.year}</span><span>{item.cert}</span><span>{item.runtime}</span><span>⭐ {item.rating}</span><span>{item.voteCount.toLocaleString()} votes</span></div>
              <div className="details-genres">{item.genres.map((genre) => <span className="genre-tag" key={genre}>{genre}</span>)}</div>
              <p className="details-plot">{item.plot}</p>
              <div className="details-actions">
                {item.trailerYoutubeId && <button className="primary-button" onClick={() => setTrailer(item)}>▶ Watch Trailer</button>}
                <UserActions movie={item} />
              </div>
              <RatingControl movie={item} />
            </div>
          </div>
        </div>
      </section>

      <section className="details-section">
        <div className="info-grid">
          <div className="info-item"><span>{mediaType === 'tv' ? 'Creators' : 'Director'}</span><strong>{item.director}</strong></div>
          <div className="info-item"><span>Country</span><strong>{item.country}</strong></div>
          <div className="info-item"><span>Language</span><strong>{item.language}</strong></div>
          <div className="info-item"><span>Status</span><strong>{item.status}</strong></div>
          <div className="info-item"><span>{mediaType === 'tv' ? 'Type' : 'Budget'}</span><strong>{mediaType === 'tv' ? item.type : item.budget}</strong></div>
          <div className="info-item"><span>{mediaType === 'tv' ? 'TMDB Votes' : 'Box Office'}</span><strong>{mediaType === 'tv' ? item.voteCount.toLocaleString() : item.boxOffice}</strong></div>
        </div>
      </section>

      {mediaType === 'tv' && item.seasons.length > 0 && <section className="details-section">
        <div className="section-heading"><div><span className="section-label">SERIES</span><h2>Seasons</h2></div><span className="review-count">{item.seasons.length} seasons</span></div>
        <div className="season-grid">{item.seasons.map((season) => <article className="season-card" key={season.id}>{season.poster ? <img src={season.poster} alt={season.name} /> : <div className="season-placeholder">N BOX</div>}<div><h3>{season.name}</h3><p>{season.episodeCount} episodes{season.airDate ? ` • ${season.airDate.slice(0, 4)}` : ''}</p></div></article>)}</div>
      </section>}

      {item.cast.length > 0 && <section className="details-section">
        <div className="section-heading"><div><span className="section-label">CAST</span><h2>Main Cast</h2></div></div>
        <div className="cast-grid">{item.cast.map((actor) => <div className="cast-card" key={actor.id || actor.name}>{actor.avatar ? <img className="cast-avatar-image" src={actor.avatar} alt={actor.name} /> : <div className="cast-avatar">{actor.name.slice(0, 2).toUpperCase()}</div>}<div><h3>{actor.name}</h3><p>{actor.role}</p></div></div>)}</div>
      </section>}

      <ReviewSection movie={item} />

      {related.length > 0 && <section className="details-section">
        <div className="section-heading"><div><span className="section-label">DISCOVER MORE</span><h2>{item.recommendations.length ? 'Recommended For You' : 'Similar Titles'}</h2></div></div>
        <MovieGrid movies={related} onTrailerOpen={setTrailer} />
      </section>}

      <TrailerModal movie={trailer} onClose={() => setTrailer(null)} />
    </main>
  );
}

export default TitleDetails;
