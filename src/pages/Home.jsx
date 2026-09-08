import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import HeroCarousel from '../components/HeroCarousel';
import MovieGrid from '../components/MovieGrid';
import TrailerModal from '../components/TrailerModal';
import { getPopular, getTopRated, getTrending, hasTmdbConfig } from '../api/tmdb';
import TmdbStatus from '../components/TmdbStatus';

function Home() {
  const [trailerMovie, setTrailerMovie] = useState(null);
  const [trending, setTrending] = useState([]);
  const [movies, setMovies] = useState([]);
  const [tv, setTv] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!hasTmdbConfig()) {
      setError('TMDB credentials are missing. Add VITE_TMDB_READ_TOKEN to .env.local.');
      setLoading(false);
      return () => { active = false; };
    }

    Promise.allSettled([
      getTrending('all', 'week'),
      getPopular('movie'),
      getPopular('tv'),
      getTopRated('movie'),
    ]).then((results) => {
      if (!active) return;
      const [trend, movie, series, rated] = results;
      if (trend.status === 'fulfilled') setTrending(trend.value);
      if (movie.status === 'fulfilled') setMovies(movie.value);
      if (series.status === 'fulfilled') setTv(series.value);
      if (rated.status === 'fulfilled') setTopRated(rated.value);
      if (results.some((result) => result.status === 'rejected')) {
        setError('Some TMDB sections could not be loaded. Available sections remain usable.');
      }
      setLoading(false);
    });

    return () => { active = false; };
  }, []);

  const featured = trending.filter((item) => item.backdrop).slice(0, 6);

  return (
    <main className="home-page">
      <TmdbStatus />
      {loading && <div className="api-loading">Loading live TMDB catalogue…</div>}
      {error && <div className="api-notice">{error}</div>}
      {!loading && !error && !featured.length && <div className="api-loading">No TMDB content is available right now.</div>}

      <HeroCarousel movies={featured} onTrailerOpen={setTrailerMovie} />

      {trending.length > 0 && <section className="content-section">
        <div className="section-heading">
          <div><span className="section-label">DISCOVER</span><h2>Trending This Week</h2></div>
          <Link className="section-link" to="/search">Search Everything →</Link>
        </div>
        <MovieGrid movies={trending.slice(0, 8)} onTrailerOpen={setTrailerMovie} />
      </section>}

      {movies.length > 0 && <section className="content-section home-section-muted">
        <div className="section-heading">
          <div><span className="section-label">MOVIES</span><h2>Popular Movies</h2></div>
          <Link className="section-link" to="/movies">View Movies →</Link>
        </div>
        <MovieGrid movies={movies.slice(0, 8)} onTrailerOpen={setTrailerMovie} />
      </section>}

      {tv.length > 0 && <section className="content-section">
        <div className="section-heading">
          <div><span className="section-label">SERIES</span><h2>Popular TV Shows</h2></div>
          <Link className="section-link" to="/tv">View TV →</Link>
        </div>
        <MovieGrid movies={tv.slice(0, 8)} onTrailerOpen={setTrailerMovie} />
      </section>}

      {topRated.length > 0 && <section className="content-section home-section-muted">
        <div className="section-heading">
          <div><span className="section-label">TOP RATED</span><h2>Highest Rated Movies</h2></div>
          <Link className="section-link" to="/movies?sort=vote_average.desc">See all →</Link>
        </div>
        <MovieGrid movies={topRated.slice(0, 8)} onTrailerOpen={setTrailerMovie} />
      </section>}

      <section className="community-callout">
        <div>
          <span className="section-label">YOUR MEDIA DIARY</span>
          <h2>Don’t just watch. Remember what you thought.</h2>
          <p>Rate films and series, write reviews, save your next watch and build a profile around your taste.</p>
        </div>
        <Link className="primary-button" to="/movies">Start Exploring</Link>
      </section>

      <TrailerModal movie={trailerMovie} onClose={() => setTrailerMovie(null)} />
    </main>
  );
}

export default Home;
