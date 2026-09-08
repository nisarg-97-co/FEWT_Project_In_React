import { mediaKey } from '../context/AppContext';
import MovieCard from './MovieCard';

function MovieGrid({ movies = [], onTrailerOpen }) {
  if (!movies.length) {
    return <div className="empty-state"><div className="empty-icon">🎬</div><h3>No titles found</h3><p>Try another search, genre or sorting option.</p></div>;
  }
  return <div className="movie-grid">{movies.map((movie) => <MovieCard key={mediaKey(movie)} movie={movie} onTrailerOpen={onTrailerOpen} />)}</div>;
}

export default MovieGrid;
