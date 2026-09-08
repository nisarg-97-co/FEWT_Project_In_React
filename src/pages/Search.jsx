import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import MovieGrid from '../components/MovieGrid';
import SearchBar from '../components/SearchBar';
import TrailerModal from '../components/TrailerModal';
import { getMultiSearch, hasTmdbConfig } from '../api/tmdb';

function Search() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [results, setResults] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [trailer, setTrailer] = useState(null);

  useEffect(() => {
    setQuery(params.get('q') || '');
  }, [params]);

  useEffect(() => {
    const clean = query.trim();
    if (!clean) { setResults([]); setLoading(false); return undefined; }
    if (!hasTmdbConfig()) { setError('TMDB credentials are missing.'); return undefined; }
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true); setError('');
      try {
        const data = await getMultiSearch(clean);
        if (active) setResults(data);
      } catch (e) {
        if (active) setError(e.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 450);
    return () => { active = false; clearTimeout(timer); };
  }, [query]);

  const visible = filter === 'all' ? results : results.filter((item) => item.mediaType === filter);

  const updateQuery = (value) => {
    setQuery(value);
    const next = new URLSearchParams(params);
    if (value.trim()) next.set('q', value.trim()); else next.delete('q');
    setParams(next, { replace: true });
  };

  return <main className="movies-page">
    <section className="movies-header"><span className="section-label">N BOX SEARCH</span><h1>Search Everything</h1><p>Search movies and TV shows from the same live TMDB catalogue.</p></section>
    <section className="movies-controls"><SearchBar value={query} onChange={updateQuery} /><div className="filter-row"><div className="filter-group"><label htmlFor="search-filter">Type</label><select id="search-filter" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">Everything</option><option value="movie">Movies</option><option value="tv">TV Shows</option></select></div></div></section>
    <section className="movies-results"><div className="results-heading"><span>{query.trim() ? `${visible.length} results` : 'Start typing to search'}</span><span className="results-hint">One debounced multi-search request</span></div>{error && <div className="api-notice">{error}</div>}{loading && !results.length && <div className="api-loading">Searching TMDB…</div>}{!loading && query.trim() && <MovieGrid movies={visible} onTrailerOpen={setTrailer} />}</section>
    <TrailerModal movie={trailer} onClose={() => setTrailer(null)} />
  </main>;
}

export default Search;
