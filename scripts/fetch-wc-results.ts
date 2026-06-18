/**
 * Trae los resultados reales del Mundial 2026 desde API-Football
 * y actualiza la DB con scores + status de cada partido.
 *
 * API-Football: FIFA World Cup = league 1, temporada 2026
 * Docs: https://www.api-football.com/documentation-v3
 *
 * Ejecutar: npx tsx scripts/fetch-wc-results.ts
 */

import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "mundial.db");
const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;

if (!RAPIDAPI_KEY) {
  console.error("Falta RAPIDAPI_KEY en .env.local");
  process.exit(1);
}

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

// API-Football: World Cup 2026 = league 1, season 2026
const LEAGUE_ID = 1;
const SEASON = 2026;

async function fetchFixtures(): Promise<ApiFixture[]> {
  const url = `https://api-football-v1.p.rapidapi.com/v3/fixtures?league=${LEAGUE_ID}&season=${SEASON}`;
  console.log("Consultando API-Football...");
  const res = await fetch(url, {
    headers: {
      "x-rapidapi-key": RAPIDAPI_KEY!,
      "x-rapidapi-host": "api-football-v1.p.rapidapi.com",
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }

  const json = await res.json();
  console.log(`Requests restantes: ${res.headers.get("x-ratelimit-requests-remaining") ?? "desconocido"}`);
  return json.response ?? [];
}

interface ApiFixture {
  fixture: {
    id: number;
    date: string;
    status: { short: string; long: string };
  };
  teams: {
    home: { id: number; name: string; winner?: boolean };
    away: { id: number; name: string; winner?: boolean };
  };
  goals: { home: number | null; away: number | null };
  score: {
    fulltime: { home: number | null; away: number | null };
  };
}

function mapStatus(apiStatus: string): string {
  if (["FT", "AET", "PEN"].includes(apiStatus)) return "finished";
  if (["1H", "HT", "2H", "ET", "P"].includes(apiStatus)) return "live";
  return "scheduled";
}

async function main() {
  let fixtures: ApiFixture[];
  try {
    fixtures = await fetchFixtures();
  } catch (e) {
    console.error("Error al consultar la API:", e);
    process.exit(1);
  }

  if (fixtures.length === 0) {
    console.log("La API devolvió 0 fixtures. Posibles causas:");
    console.log("  - El league_id o season son incorrectos");
    console.log("  - El plan free no incluye el Mundial 2026 aún");
    console.log("  - La temporada aún no está disponible en la API");
    process.exit(0);
  }

  console.log(`Fixtures recibidos de la API: ${fixtures.length}`);

  // Mapear api_id de teams locales para hacer match con la respuesta
  const teamsInDb = db.prepare("SELECT id, api_id, name FROM teams").all() as Array<{
    id: number; api_id: number; name: string;
  }>;
  const teamByApiId = new Map(teamsInDb.map((t) => [t.api_id, t]));

  const updateFixture = db.prepare(
    "UPDATE fixtures SET status = ?, home_score = ?, away_score = ?, updated_at = datetime('now') WHERE api_id = ?"
  );

  // También intentar hacer match por nombre si el api_id no está mapeado
  const teamByName = new Map(teamsInDb.map((t) => [t.name.toLowerCase(), t]));

  let updated = 0;
  let skipped = 0;

  for (const f of fixtures) {
    const status = mapStatus(f.fixture.status.short);
    const homeScore = f.score.fulltime.home ?? f.goals.home;
    const awayScore = f.score.fulltime.away ?? f.goals.away;

    // Buscar el fixture en nuestra DB por api_id de los equipos
    const homeTeam =
      teamByApiId.get(f.teams.home.id) ??
      teamByName.get(f.teams.home.name.toLowerCase());
    const awayTeam =
      teamByApiId.get(f.teams.away.id) ??
      teamByName.get(f.teams.away.name.toLowerCase());

    if (!homeTeam || !awayTeam) {
      console.log(`  No encontrado: ${f.teams.home.name} vs ${f.teams.away.name} (API IDs: ${f.teams.home.id}, ${f.teams.away.id})`);
      skipped++;
      continue;
    }

    const ourFixture = db.prepare(
      "SELECT id FROM fixtures WHERE home_team_id = ? AND away_team_id = ?"
    ).get(homeTeam.id, awayTeam.id) as { id: number } | undefined;

    if (!ourFixture) {
      skipped++;
      continue;
    }

    db.prepare(
      "UPDATE fixtures SET status = ?, home_score = ?, away_score = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(status, homeScore, awayScore, ourFixture.id);

    if (status === "finished") {
      console.log(`  ✓ ${homeTeam.name} ${homeScore ?? "?"} - ${awayScore ?? "?"} ${awayTeam.name} [${status}]`);
    }
    updated++;
  }

  console.log(`\nActualizados: ${updated}  Sin match: ${skipped}`);

  // Mostrar resumen de partidos terminados
  const finished = db.prepare(
    `SELECT f.date, f.home_score, f.away_score,
            ht.name as home, at.name as away
     FROM fixtures f
     JOIN teams ht ON f.home_team_id = ht.id
     JOIN teams at ON f.away_team_id = at.id
     WHERE f.status = 'finished'
     ORDER BY f.date`
  ).all() as Array<{ date: string; home_score: number; away_score: number; home: string; away: string }>;

  if (finished.length > 0) {
    console.log(`\nResultados registrados (${finished.length}):`);
    finished.forEach((f) =>
      console.log(`  ${f.date}  ${f.home} ${f.home_score} - ${f.away_score} ${f.away}`)
    );
  } else {
    console.log("\nNingún partido marcado como terminado aún.");
  }

  db.close();
}

main();
