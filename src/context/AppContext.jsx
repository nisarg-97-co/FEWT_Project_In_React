import { createContext, useContext, useEffect, useState } from 'react';
const AppContext = createContext(null);
const STORAGE_KEY = 'nbox-user-state-v2';
const DEFAULT_STATE = { watchlist: [], watched: [], favorites: [], ratings: {}, reviews: {}, libraryItems: {} };
export const mediaKey = (itemOrType, id) => typeof itemOrType === 'object' ? `${itemOrType.mediaType || 'movie'}-${itemOrType.id}` : `${itemOrType}-${id}`;
function loadState(){try{const saved=localStorage.getItem(STORAGE_KEY);return saved?{...DEFAULT_STATE,...JSON.parse(saved)}:DEFAULT_STATE}catch{return DEFAULT_STATE;}}
export function AppProvider({children}){
 const [state,setState]=useState(loadState);
 useEffect(()=>localStorage.setItem(STORAGE_KEY,JSON.stringify(state)),[state]);
 const toggle=(key,item)=>{const id=mediaKey(item);setState(c=>({...c,[key]:c[key].includes(id)?c[key].filter(x=>x!==id):[...c[key],id],libraryItems:{...c.libraryItems,[id]:item}}));};
 const setRating=(item,rating)=>{const id=mediaKey(item);setState(c=>({...c,ratings:{...c.ratings,[id]:rating}}));};
 const saveReview=(item,review)=>{const id=mediaKey(item);setState(c=>({...c,reviews:{...c.reviews,[id]:review.trim()}}));};
 const value={...state,toggleWatchlist:i=>toggle('watchlist',i),toggleWatched:i=>toggle('watched',i),toggleFavorite:i=>toggle('favorites',i),setRating,saveReview};
 return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(){const context=useContext(AppContext);if(!context)throw new Error('useApp must be used inside AppProvider');return context;}
