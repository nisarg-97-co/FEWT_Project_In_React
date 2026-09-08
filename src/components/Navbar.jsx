import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

function Navbar() {
  const [searchValue, setSearchValue] = useState('');
  const navigate = useNavigate();
  const { watchlist, watched } = useApp();

  const submit = (event) => {
    event.preventDefault();
    const query = searchValue.trim();
    if (query) navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="brand"><span className="brand-mark">N</span><span className="brand-text">N BOX</span></Link>
        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Home</NavLink>
          <NavLink to="/movies" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Movies</NavLink>
          <NavLink to="/tv" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>TV</NavLink>
          <NavLink to="/watchlist" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Watchlist <span className="nav-count">{watchlist.length}</span></NavLink>
          <NavLink to="/profile" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>Profile</NavLink>
        </nav>
        <div className="navbar-actions"><span className="nav-stat">{watched.length} watched</span><form className="navbar-search" onSubmit={submit}><span className="search-icon">⌕</span><input aria-label="Search N BOX" type="text" placeholder="Search movies, shows..." value={searchValue} onChange={(e) => setSearchValue(e.target.value)} />{searchValue && <button type="button" className="search-clear" onClick={() => setSearchValue('')}>×</button>}</form></div>
      </div>
    </header>
  );
}

export default Navbar;
