const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';
const token = import.meta.env.VITE_TMDB_READ_TOKEN?.trim() || '';
const apiKey = import.meta.env.VITE_TMDB_API_KEY?.trim() || '';

// TMDB application authentication: prefer the Read Access Token, but keep the
// v3 API key as a safe fallback for local development if the token is rejected.
const credentials = Object.freeze({ token, apiKey });

const CACHE_VERSION = 'nbox-tmdb-v5-auth-fallback';
const MIN_REQUEST_GAP_MS = 140;
const DEFAULT_TIMEOUT_MS = 12000;
const MAX_RETRIES = 3;
const HEALTH_TTL_MS = 60 * 1000;
const MAX_PAGES = 500;

const TTL = {
  list: 5 * 60 * 1000,
  search: 2 * 60 * 1000,
  details: 30 * 60 * 1000,
  genres: 24 * 60 * 60 * 1000,
};

const memoryCache = new Map();
const inFlight = new Map();
let lastRequestAt = 0;
let requestQueue = Promise.resolve();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function cacheKey(path, params = {}) {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${String(value)}`)
    .join('&');
  return `${CACHE_VERSION}:${path}?${query}`;
}

function readPersistentCache(key) {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const entry = JSON.parse(raw);
    return entry && entry.data ? entry : null;
  } catch {
    return null;
  }
}

function readCache(key, allowStale = false) {
  const memory = memoryCache.get(key);
  const entry = memory || readPersistentCache(key);
  if (!entry) return null;
  if (entry.expiresAt > Date.now() || allowStale) return entry.data;
  return null;
}

function writeCache(key, data, ttl) {
  const entry = { data, expiresAt: Date.now() + ttl, cachedAt: Date.now() };
  memoryCache.set(key, entry);
  try {
    sessionStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Storage can be disabled/full. Memory caching still works.
  }
}

function enqueue(task) {
  const run = requestQueue.then(async () => {
    const wait = Math.max(0, MIN_REQUEST_GAP_MS - (Date.now() - lastRequestAt));
    if (wait) await sleep(wait);
    lastRequestAt = Date.now();
    return task();
  });
  requestQueue = run.catch(() => {});
  return run;
}

async function fetchWithTimeout(url, headers) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);
  try {
    return await fetch(url, { method: 'GET', headers, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function retryDelay(attempt, response) {
  const retryAfter = response?.headers?.get('retry-after');
  const retrySeconds = Number(retryAfter);
  if (Number.isFinite(retrySeconds) && retrySeconds >= 0) {
    return Math.min(retrySeconds * 1000, 12000);
  }
  return Math.min(650 * (2 ** attempt) + Math.random() * 350, 10000);
}

function makeError(status, message, details = {}) {
  const error = new Error(message || `TMDB request failed (${status}).`);
  error.status = status;
  error.tmdbStatusCode = details.tmdbStatusCode;
  error.authentication = details.authentication || false;
  return error;
}

function buildRequest(path, params, authMode) {
  const url = new URL(`${TMDB_BASE_URL}${path}`);
  Object.entries(params).forEach(([name, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(name, value);
    }
  });

  const headers = { accept: 'application/json' };
  if (authMode === 'bearer' && credentials.token) {
    headers.Authorization = `Bearer ${credentials.token}`;
  } else if (authMode === 'api-key' && credentials.apiKey) {
    url.searchParams.set('api_key', credentials.apiKey);
  }

  return { url, headers };
}

async function performRequest(path, params, authMode) {
  const { url, headers } = buildRequest(path, params, authMode);
  const response = await fetchWithTimeout(url, headers);
  const text = await response.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch { /* non-json response */ }

  if (response.ok) return { body, response };

  const status = response.status;
  const tmdbMessage = body?.status_message;
  const authentication = status === 401;
  const error = makeError(
    status,
    authentication
      ? 'TMDB authentication failed. The Read Access Token was rejected.'
      : status === 404
        ? 'TMDB could not find this title.'
        : status === 422
          ? (tmdbMessage || 'TMDB rejected the request.')
          : status === 429
            ? 'TMDB is rate limiting requests. Please try again in a moment.'
            : status >= 500
              ? 'TMDB is temporarily unavailable. Showing cached data when possible.'
              : (tmdbMessage || `TMDB request failed (${status}).`),
    { tmdbStatusCode: body?.status_code, authentication },
  );
  error.retryAfter = response.headers.get('retry-after');
  throw error;
}


async function tmdbFetch(path, params = {}, options = {}) {
  if (!credentials.token && !credentials.apiKey) {
    throw makeError(0, 'TMDB credentials are missing. Add VITE_TMDB_READ_TOKEN or VITE_TMDB_API_KEY to .env.local.');
  }

  const { cache = 'list', force = false } = options;
  const finalParams = { language: 'en-US', ...params };
  const key = cacheKey(path, finalParams);
  const ttl = TTL[cache] ?? TTL.list;

  if (!force) {
    const cached = readCache(key);
    if (cached) return cached;
  }

  if (inFlight.has(key)) return inFlight.get(key);
  const stale = readCache(key, true);

  const promise = enqueue(async () => {
    const authModes = credentials.token && credentials.apiKey
      ? ['bearer', 'api-key']
      : credentials.token
        ? ['bearer']
        : ['api-key'];

    let lastError;

    for (const authMode of authModes) {
      for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
        try {
          const { body } = await performRequest(path, finalParams, authMode);
          writeCache(key, body, ttl);
          if (authMode === 'api-key' && credentials.token) {
            // Keep the app usable when a stale/invalid token is present.
            lastHealthCheck = {
              ok: true,
              method: 'api-key-fallback',
              checkedAt: Date.now(),
              warning: 'Read Access Token rejected; v3 API key fallback is working.',
            };
          }
          return body;
        } catch (error) {
          lastError = error?.name === 'AbortError'
            ? makeError(0, 'TMDB request timed out. Please try again.')
            : error;

          // A 401 is an authentication/configuration problem. Do not retry the
          // same credential; immediately try the API-key fallback if available.
          if (lastError?.authentication) break;

          const networkFailure = lastError?.name === 'TypeError' || lastError?.status === 0;
          const retryable = networkFailure || lastError?.status === 429 || lastError?.status >= 500;
          if (!retryable || attempt === MAX_RETRIES) break;

          await sleep(retryDelay(attempt, null));
        }
      }

      if (!lastError?.authentication) break;
    }

    throw lastError || makeError(0, 'TMDB request failed.');
  }).catch((error) => {
    if (stale) return stale;
    throw error;
  });

  inFlight.set(key, promise);
  try {
    return await promise;
  } finally {
    inFlight.delete(key);
  }
}

export async function checkTmdbConnection(force = false) {
  if (!force && lastHealthCheck && Date.now() - lastHealthCheck.checkedAt < HEALTH_TTL_MS) {
    return lastHealthCheck;
  }

  if (!credentials.token && !credentials.apiKey) {
    lastHealthCheck = { ok: false, method: 'none', checkedAt: Date.now(), message: 'No TMDB credentials found.' };
    return lastHealthCheck;
  }

  const authModes = credentials.token && credentials.apiKey
    ? ['bearer', 'api-key']
    : credentials.token
      ? ['bearer']
      : ['api-key'];

  for (const authMode of authModes) {
    try {
      await performRequest('/configuration', { language: 'en-US' }, authMode);
      lastHealthCheck = {
        ok: true,
        method: authMode,
        checkedAt: Date.now(),
        warning: authMode === 'api-key' && credentials.token
          ? 'Read Access Token rejected; API key fallback is working.'
          : '',
      };
      return lastHealthCheck;
    } catch (error) {
      if (!error?.authentication) {
        lastHealthCheck = { ok: false, method: authMode, checkedAt: Date.now(), message: error.message };
        return lastHealthCheck;
      }
    }
  }

  lastHealthCheck = {
    ok: false,
    method: 'none',
    checkedAt: Date.now(),
    message: 'TMDB rejected both the Read Access Token and API key.',
  };
  return lastHealthCheck;
}

export const tmdbImage = (path, size = 'w500') => (
  path ? `${IMAGE_BASE_URL}/${size}${path}` : ''
);

const FALLBACK_GENRES = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Science Fiction',
  10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western', 10759: 'Action & Adventure',
  10762: 'Kids', 10763: 'News', 10764: 'Reality', 10765: 'Sci-Fi & Fantasy', 10766: 'Soap',
  10767: 'Talk', 10768: 'War & Politics',
};

function formatRuntime(minutes) {
  if (!minutes) return '—';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h${m ? ` ${m}m` : ''}` : `${m}m`;
}

function getGenreNames(item) {
  if (Array.isArray(item.genres) && item.genres.length) return item.genres.map((g) => g.name);
  return (item.genre_ids || []).map((id) => FALLBACK_GENRES[id]).filter(Boolean);
}

function getCertification(item, mediaType) {
  if (mediaType === 'movie') {
    const results = item.release_dates?.results || [];
    const us = results.find((x) => x.iso_3166_1 === 'US');
    return us?.release_dates?.find((x) => x.certification)?.certification || '—';
  }
  const results = item.content_ratings?.results || [];
  const us = results.find((x) => x.iso_3166_1 === 'US');
  return us?.rating || '—';
}

function getDirector(item, mediaType) {
  if (mediaType === 'tv') {
    return item.created_by?.map((person) => person.name).join(', ') || '—';
  }
  return item.credits?.crew?.filter((person) => person.job === 'Director').map((person) => person.name).join(', ') || '—';
}

function normalize(item, mediaType) {
  const type = mediaType || item.media_type || 'movie';
  const isTv = type === 'tv';
  const title = isTv ? item.name : item.title;
  const date = isTv ? item.first_air_date : item.release_date;

  return {
    id: item.id,
    mediaType: type,
    title: title || 'Untitled',
    year: Number((date || '').slice(0, 4)) || '—',
    date: date || '',
    rating: Number(item.vote_average || 0).toFixed(1),
    voteCount: item.vote_count || 0,
    popularity: item.popularity || 0,
    cert: getCertification(item, type),
    runtime: isTv
      ? formatRuntime(item.episode_run_time?.[0])
      : formatRuntime(item.runtime),
    genres: getGenreNames(item),
    tagline: item.tagline || '',
    plot: item.overview || 'No overview available.',
    director: getDirector(item, type),
    country: item.origin_country?.join(', ') || item.production_countries?.map((c) => c.name).join(', ') || '—',
    language: item.original_language?.toUpperCase() || '—',
    budget: item.budget ? `$${item.budget.toLocaleString()}` : '—',
    boxOffice: item.revenue ? `$${item.revenue.toLocaleString()}` : '—',
    status: item.status || '—',
    type: item.type || (isTv ? 'TV Series' : 'Movie'),
    poster: tmdbImage(item.poster_path, 'w500'),
    backdrop: tmdbImage(item.backdrop_path, 'original'),
    trailerYoutubeId: item.videos?.results?.find((v) => v.site === 'YouTube' && v.type === 'Trailer')?.key
      || item.videos?.results?.find((v) => v.site === 'YouTube')?.key || null,
    cast: (item.credits?.cast || []).slice(0, 10).map((actor) => ({
      id: actor.id,
      name: actor.name,
      role: actor.character || '',
      avatar: tmdbImage(actor.profile_path, 'w185'),
    })),
    recommendations: (item.recommendations?.results || []).slice(0, 12).map((related) => normalize(related, type)),
    similar: (item.similar?.results || []).slice(0, 12).map((related) => normalize(related, type)),
    seasons: (item.seasons || []).filter((season) => season.season_number > 0).map((season) => ({
      id: season.id,
      seasonNumber: season.season_number,
      name: season.name,
      episodeCount: season.episode_count || 0,
      airDate: season.air_date || '',
      poster: tmdbImage(season.poster_path, 'w342'),
    })),
  };
}

export async function getTrending(mediaType = 'all', timeWindow = 'week', page = 1) {
  const safePage = Math.min(Math.max(Number(page) || 1, 1), MAX_PAGES);
  const data = await tmdbFetch(`/trending/${mediaType}/${timeWindow}`, { page: safePage }, { cache: 'list' });
  return (data.results || []).filter((item) => item.media_type !== 'person').map((item) => normalize(item, item.media_type || mediaType));
}

export async function getPopular(mediaType = 'movie', page = 1) {
  const safePage = Math.min(Math.max(Number(page) || 1, 1), MAX_PAGES);
  const data = await tmdbFetch(`/${mediaType}/popular`, { page: safePage }, { cache: 'list' });
  return (data.results || []).map((item) => normalize(item, mediaType));
}

export async function getTopRated(mediaType = 'movie', page = 1) {
  const safePage = Math.min(Math.max(Number(page) || 1, 1), MAX_PAGES);
  const data = await tmdbFetch(`/${mediaType}/top_rated`, { page: safePage }, { cache: 'list' });
  return (data.results || []).map((item) => normalize(item, mediaType));
}

export async function discover(mediaType = 'movie', params = {}) {
  const data = await tmdbFetch(`/discover/${mediaType}`, {
    include_adult: false,
    include_video: false,
    watch_region: 'US',
    ...params,
  }, { cache: 'list' });
  return (data.results || []).map((item) => normalize(item, mediaType));
}

export async function searchTitles(query, mediaType = 'multi', page = 1) {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];
  const safePage = Math.min(Math.max(Number(page) || 1, 1), MAX_PAGES);
  const data = await tmdbFetch(`/search/${mediaType}`, {
    query: cleanQuery,
    include_adult: false,
    page: safePage,
  }, { cache: 'search' });
  return (data.results || [])
    .filter((item) => item.media_type !== 'person')
    .map((item) => normalize(item, item.media_type || mediaType));
}

export async function getDetails(mediaType, id) {
  const type = mediaType === 'tv' ? 'tv' : 'movie';
  const safeId = encodeURIComponent(String(id));
  const append = type === 'tv'
    ? 'videos,credits,recommendations,similar,content_ratings'
    : 'videos,credits,recommendations,similar,release_dates';
  const data = await tmdbFetch(`/${type}/${safeId}`, { append_to_response: append }, { cache: 'details' });
  return normalize(data, type);
}

export async function getGenres(mediaType) {
  const type = mediaType === 'tv' ? 'tv' : 'movie';
  const data = await tmdbFetch(`/genre/${type}/list`, {}, { cache: 'genres' });
  return data.genres || [];
}

export async function getMultiSearch(query, page = 1) {
  return searchTitles(query, 'multi', page);
}

export function hasTmdbConfig() {
  return Boolean(credentials.token || credentials.apiKey);
}

export function getTmdbCredentialStatus() {
  return {
    hasReadToken: Boolean(credentials.token),
    hasApiKey: Boolean(credentials.apiKey),
  };
}

export function clearTmdbCache() {
  memoryCache.clear();
  lastHealthCheck = null;
  try {
    Object.keys(sessionStorage).filter((key) => key.startsWith(`${CACHE_VERSION}:`)).forEach((key) => sessionStorage.removeItem(key));
  } catch {
    // Ignore storage errors.
  }
}
