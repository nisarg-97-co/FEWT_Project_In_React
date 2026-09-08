import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import MovieGrid from '../components/MovieGrid';
import TrailerModal from '../components/TrailerModal';
import { discover, getGenres, hasTmdbConfig, searchTitles } from '../api/tmdb';

function Movies() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [genre, setGenre] = useState('');
  const [sort, setSort] = useState(params.get('sort') || 'popularity.desc');
  const [items, setItems] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailer, setTrailer] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const requestId = useRef(0);

  useEffect(() => {
    if (!hasTmdbConfig()) return;
    getGenres('movie').then(setGenres).catch(() => {});
  }, []);

  useEffect(() => {
    if (!hasTmdbConfig()) {
      setError('TMDB credentials are missing.');
      setLoading(false);
      return undefined;
    }

    const id = ++requestId.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      setPage(1);
      try {
        const result = q.trim()
          ? await searchTitles(q, 'movie', 1)
          : await discover('movie', { page: 1, sort_by: sort, ...(genre ? { with_genres: genre } : {}) });
        if (id !== requestId.current) return;
        setItems(result);
        setHasMore(result.length > 0);
      } catch (e) {
        if (id === requestId.current) setError(e.message);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    }, q.trim() ? 450 : 120);

    return () => clearTimeout(timer);
  }, [q, sort, genre]);

  const loadMore = async () => {
    if (loading || !hasMore || q.trim()) return;
    const nextPage = page + 1;
    setLoading(true);
    try {
      const result = await discover('movie', { page: nextPage, sort_by: sort, ...(genre ? { with_genres: genre } : {}) });
      setItems((current) => [...current, ...result.filter((item) => !current.some((existing) => existing.id === item.id))]);
      setPage(nextPage);
      setHasMore(result.length > 0);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="movies-page">
      <section className="movies-header"><span className="section-label">LIVE TMDB MOVIE LIBRARY</span><h1>Explore Movies</h1><p>Every title, poster, rating, cast member and detail page comes from TMDB. Your personal activity remains local to N BOX.</p></section>
      <section className="movies-controls">
        <SearchBar value={q} onChange={setQ} />
        <div className="filter-row">
          <div className="filter-group"><label htmlFor="movie-genre">Genre</label><select id="movie-genre" value={genre} onChange={(e) => setGenre(e.target.value)}><option value="">All</option>{genres.map((g) => <option value={g.id} key={g.id}>{g.name}</option>)}</select></div>
          <div className="filter-group"><label htmlFor="movie-sort">Sort</label><select id="movie-sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="popularity.desc">Popular</option><option value="vote_average.desc">Highest rated</option><option value="primary_release_date.desc">Newest</option><option value="revenue.desc">Highest revenue</option><option value="title.asc">Title A–Z</option></select></div>
        </div>
      </section>
      <section className="movies-results">
        <div className="results-heading"><span>{loading && !items.length ? 'Loading…' : `${items.length} movies loaded`}</span><span className="results-hint">Cached + deduplicated TMDB requests</span></div>
        {error && <div className="api-notice"><strong>TMDB:</strong> {error}</div>}
        <MovieGrid movies={items} onTrailerOpen={setTrailer} />
        {!q.trim() && items.length > 0 && <div className="load-more-wrap"><button className="secondary-button" disabled={loading} onClick={loadMore}>{loading ? 'Loading…' : 'Load More Movies'}</button></div>}
      </section>
      <TrailerModal movie={trailer} onClose={() => setTrailer(null)} />
    </main>
  );
}

export default Movies;
