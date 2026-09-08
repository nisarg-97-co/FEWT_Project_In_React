import { Link } from 'react-router-dom';
import { useApp, mediaKey } from '../context/AppContext';
import UserActions from './UserActions';
import RatingControl from './RatingControl';

function MovieCard({ movie, onTrailerOpen }) {
  const { ratings } = useApp();
  const key = mediaKey(movie);
  const path = movie.mediaType === 'tv' ? `/tv/${movie.id}` : `/movies/${movie.id}`;

  return (
    <article className="movie-card">
      <div className="movie-poster-wrapper">
        {movie.poster ? <img className="movie-poster" src={movie.poster} alt={movie.title} loading="lazy" /> : <div className="movie-poster poster-placeholder">N BOX</div>}
        <div className="movie-card-overlay">
          <Link className="card-details-button" to={path}>View Details</Link>
          {movie.trailerYoutubeId && onTrailerOpen && <button className="card-trailer-button" onClick={() => onTrailerOpen(movie)}>▶ Trailer</button>}
        </div>
        <span className="movie-rating">⭐ {movie.rating}</span>
        {ratings[key] && <span className="your-rating-badge">You ★ {ratings[key]}</span>}
      </div>
      <div className="movie-card-content">
        <div className="movie-card-title-row"><h3>{movie.title}</h3><span className="movie-year">{movie.year}</span></div>
        <div className="movie-card-meta"><span>{movie.mediaType === 'tv' ? 'TV Series' : movie.runtime}</span><span>•</span><span>{movie.director}</span></div>
        <div className="movie-genres">{movie.genres.slice(0, 2).map((genre) => <span className="genre-tag" key={genre}>{genre}</span>)}</div>
        <RatingControl movie={movie} compact />
        <UserActions movie={movie} compact />
      </div>
    </article>
  );
}

export default MovieCard;
