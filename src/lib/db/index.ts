import Database from "better-sqlite3";
import path from "path";
import { autoSeedIfNeeded } from "./auto-seed";

const DB_PATH = process.env.VERCEL
  ? path.join("/tmp", "mundial.db")
  : path.join(process.cwd(), "mundial.db");

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
    initSchema(_db);
    autoSeedIfNeeded(_db);
  }
  return _db;
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY,
      api_id INTEGER,
      name TEXT NOT NULL,
      short_name TEXT,
      country_code TEXT,
      group_name TEXT,
      flag_url TEXT,
      fifa_ranking INTEGER,
      attack_strength REAL DEFAULT 1.0,
      defense_strength REAL DEFAULT 1.0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY,
      api_id INTEGER,
      team_id INTEGER REFERENCES teams(id),
      name TEXT NOT NULL,
      position TEXT,
      goals_per_minute REAL DEFAULT 0,
      total_goals INTEGER DEFAULT 0,
      total_minutes INTEGER DEFAULT 0,
      yellow_cards INTEGER DEFAULT 0,
      red_cards INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS fixtures (
      id INTEGER PRIMARY KEY,
      api_id INTEGER UNIQUE,
      home_team_id INTEGER REFERENCES teams(id),
      away_team_id INTEGER REFERENCES teams(id),
      matchday INTEGER,
      group_name TEXT,
      stage TEXT DEFAULT 'group',
      venue TEXT,
      date TEXT,
      time TEXT,
      status TEXT DEFAULT 'scheduled',
      home_score INTEGER,
      away_score INTEGER,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS match_events (
      id INTEGER PRIMARY KEY,
      fixture_id INTEGER REFERENCES fixtures(id),
      player_id INTEGER REFERENCES players(id),
      team_id INTEGER REFERENCES teams(id),
      event_type TEXT,
      minute INTEGER,
      detail TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS match_stats (
      id INTEGER PRIMARY KEY,
      fixture_id INTEGER REFERENCES fixtures(id),
      team_id INTEGER REFERENCES teams(id),
      shots_on_target INTEGER DEFAULT 0,
      shots_off_target INTEGER DEFAULT 0,
      possession REAL DEFAULT 50,
      corners INTEGER DEFAULT 0,
      fouls INTEGER DEFAULT 0,
      yellow_cards INTEGER DEFAULT 0,
      red_cards INTEGER DEFAULT 0,
      offsides INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS predictions (
      id INTEGER PRIMARY KEY,
      fixture_id INTEGER REFERENCES fixtures(id),
      market TEXT NOT NULL,
      selection TEXT NOT NULL,
      probability REAL NOT NULL,
      confidence TEXT DEFAULT 'medium',
      model_version TEXT DEFAULT 'v1',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS prediction_history (
      id INTEGER PRIMARY KEY,
      fixture_id INTEGER REFERENCES fixtures(id),
      market TEXT NOT NULL,
      selection TEXT NOT NULL,
      probability REAL NOT NULL,
      predicted_at TEXT NOT NULL,
      actual_result TEXT,
      was_correct INTEGER,
      model_version TEXT DEFAULT 'v1',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_fixtures_date ON fixtures(date);
    CREATE INDEX IF NOT EXISTS idx_fixtures_group ON fixtures(group_name);
    CREATE INDEX IF NOT EXISTS idx_predictions_fixture ON predictions(fixture_id);
    CREATE INDEX IF NOT EXISTS idx_predictions_market ON predictions(market);
    CREATE INDEX IF NOT EXISTS idx_teams_group ON teams(group_name);
  `);
}
