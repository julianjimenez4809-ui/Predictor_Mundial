interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CacheEntry<unknown>>();
const CACHE_TTL = 60 * 60 * 1000;

function getCacheKey(endpoint: string, params: Record<string, string | number>): string {
  const sorted = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  return `${endpoint}?${sorted}`;
}

function getFromCache<T>(key: string): T | null {
  const entry = cache.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setInCache<T>(key: string, data: T): void {
  cache.set(key, { data, timestamp: Date.now() });
}

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries: number = 3,
  delay: number = 1000
): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options);
      if (response.ok) return response;
      if (response.status === 429) {
        const retryAfter = response.headers.get("Retry-After");
        const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : delay * Math.pow(2, i);
        await new Promise((resolve) => setTimeout(resolve, waitTime));
        continue;
      }
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise((resolve) => setTimeout(resolve, delay * Math.pow(2, i)));
    }
  }
  throw new Error("Max retries exceeded");
}

const API_BASE = "https://api-football-v1.p.rapidapi.com/v3";

function getHeaders(): Record<string, string> {
  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) throw new Error("RAPIDAPI_KEY environment variable is required");
  return {
    "x-rapidapi-key": apiKey,
    "x-rapidapi-host": "api-football-v1.p.rapidapi.com",
  };
}

export interface ApiFixture {
  fixture: {
    id: number;
    date: string;
    timestamp: number;
    status: { short: string; long: string };
    venue: { name: string; city: string };
  };
  league: { id: number; name: string; round: string };
  teams: {
    home: { id: number; name: string; logo: string; winner?: boolean };
    away: { id: number; name: string; logo: string; winner?: boolean };
  };
  goals: { home: number | null; away: number | null };
  score: {
    halftime: { home: number | null; away: number | null };
    fulltime: { home: number | null; away: number | null };
  };
}

export interface ApiTeam {
  team: { id: number; name: string; code: string; country: string; logo: string };
  venue: { id: number; name: string; capacity: number };
}

export interface ApiPlayer {
  player: {
    id: number;
    name: string;
    age: number;
    position: string;
    nationality: string;
  };
  statistics: {
    games: { minutes: number; appears: number };
    goals: { total: number; assists: number };
    cards: { yellow: number; red: number };
  }[];
}

export interface ApiMatchEvent {
  team: { id: number; name: string };
  player: { id: number; name: string };
  type: string;
  detail: string;
  time: { elapsed: number; extra?: number };
}

export interface ApiMatchStat {
  team: { id: number; name: string };
  statistics: {
    type: string;
    value: string | number;
  }[];
}

export async function getFixturesByLeague(leagueId: number, season: number, round?: string): Promise<ApiFixture[]> {
  const params: Record<string, string | number> = { league: leagueId, season };
  if (round) params.round = round;
  
  const cacheKey = getCacheKey("/fixtures", params);
  const cached = getFromCache<ApiFixture[]>(cacheKey);
  if (cached) return cached;

  const queryParams = new URLSearchParams(params as Record<string, string>).toString();
  const response = await fetchWithRetry(`${API_BASE}/fixtures?${queryParams}`, {
    headers: getHeaders(),
  });
  const data = await response.json();
  const fixtures = data.response || [];
  setInCache(cacheKey, fixtures);
  return fixtures;
}

export async function getTeamById(teamId: number): Promise<ApiTeam | null> {
  const cacheKey = getCacheKey("/teams", { id: teamId });
  const cached = getFromCache<ApiTeam>(cacheKey);
  if (cached) return cached;

  const response = await fetchWithRetry(`${API_BASE}/teams?id=${teamId}`, {
    headers: getHeaders(),
  });
  const data = await response.json();
  const team = data.response?.[0] || null;
  if (team) setInCache(cacheKey, team);
  return team;
}

export async function getTeamPlayers(teamId: number, season: number): Promise<ApiPlayer[]> {
  const cacheKey = getCacheKey("/players", { team: teamId, season });
  const cached = getFromCache<ApiPlayer[]>(cacheKey);
  if (cached) return cached;

  const response = await fetchWithRetry(`${API_BASE}/players?team=${teamId}&season=${season}`, {
    headers: getHeaders(),
  });
  const data = await response.json();
  const players = data.response || [];
  setInCache(cacheKey, players);
  return players;
}

export async function getMatchEvents(fixtureId: number): Promise<ApiMatchEvent[]> {
  const cacheKey = getCacheKey("/fixtures/events", { fixture: fixtureId });
  const cached = getFromCache<ApiMatchEvent[]>(cacheKey);
  if (cached) return cached;

  const response = await fetchWithRetry(`${API_BASE}/fixtures/events?fixture=${fixtureId}`, {
    headers: getHeaders(),
  });
  const data = await response.json();
  const events = data.response || [];
  setInCache(cacheKey, events);
  return events;
}

export async function getMatchStatistics(fixtureId: number): Promise<ApiMatchStat[]> {
  const cacheKey = getCacheKey("/fixtures/statistics", { fixture: fixtureId });
  const cached = getFromCache<ApiMatchStat[]>(cacheKey);
  if (cached) return cached;

  const response = await fetchWithRetry(`${API_BASE}/fixtures/statistics?fixture=${fixtureId}`, {
    headers: getHeaders(),
  });
  const data = await response.json();
  const stats = data.response || [];
  setInCache(cacheKey, stats);
  return stats;
}

export async function getStandings(leagueId: number, season: number): Promise<unknown[]> {
  const cacheKey = getCacheKey("/standings", { league: leagueId, season });
  const cached = getFromCache<unknown[]>(cacheKey);
  if (cached) return cached;

  const response = await fetchWithRetry(`${API_BASE}/standings?league=${leagueId}&season=${season}`, {
    headers: getHeaders(),
  });
  const data = await response.json();
  const standings = data.response || [];
  setInCache(cacheKey, standings);
  return standings;
}
