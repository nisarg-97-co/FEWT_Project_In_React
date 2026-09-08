import { useApp, mediaKey } from '../context/AppContext';
function UserActions({ movie, compact = false }) {
 const { watchlist, watched, favorites, toggleWatchlist, toggleWatched, toggleFavorite }=useApp(); const key=mediaKey(movie);
 const isWatchlisted=watchlist.includes(key), isWatched=watched.includes(key), isFavorite=favorites.includes(key);
 return <div className={`user-actions ${compact?'compact':''}`}><button type="button" className={isWatchlisted?'action-button active':'action-button'} onClick={()=>toggleWatchlist(movie)}>{isWatchlisted?'✓ Saved':'+ Watchlist'}</button><button type="button" className={isWatched?'action-button active':'action-button'} onClick={()=>toggleWatched(movie)}>{isWatched?'✓ Watched':'○ Watched'}</button><button type="button" className={isFavorite?'action-button favorite active':'action-button favorite'} onClick={()=>toggleFavorite(movie)}>{isFavorite?'♥':'♡'} {compact?'':'Favorite'}</button></div>;
}
export default UserActions;
