import { calculateMatchProbabilities, calculateExpectedGoals } from "./poisson";
import { calculateCardProbabilities } from "./cards";
import { calculateCornerProbabilities } from "./corners";
import { calculateScorerProbabilities } from "./scorers";
import { getDb } from "../db";

export interface FullPrediction {
  fixtureId: number;
  homeTeam: string;
  awayTeam: string;
  markets: {
    result1X2: { home: number; draw: number; away: number };
    doubleChance: { homeOrDraw: number; homeOrAway: number; drawOrAway: number };
    overUnder: { over1_5: number; over2_5: number; over3_5: number };
    btts: { yes: number; no: number };
    exactScores: Array<{ home: number; away: number; probability: number }>;
    cards: { over3_5: number; over4_5: number; redCard: number };
    corners: { over9_5: number; over10_5: number; over11_5: number };
    cleanSheet: { home: number; away: number };
    scorers: Array<{
      playerName: string;
      anytime: number;
      firstGoal: number;
    }>;
  };
  confidence: "high" | "medium" | "low";
  calculatedAt: string;
}

const HOST_NATIONS = new Set(["USA", "Mexico", "Canada"]);
// Partidos del Mundial se juegan en sede neutral; anfitriones reciben un pequeno bonus
const HOME_ADVANTAGE_NEUTRAL = 1.0;
const HOME_ADVANTAGE_HOST = 1.08;

export function predictMatch(fixtureId: number): FullPrediction | null {
  const db = getDb();
  const fixture = db.prepare(`
    SELECT f.*,
           ht.name as home_name, ht.attack_strength as home_attack, ht.defense_strength as home_defense,
           ht.id as home_id,
           at.name as away_name, at.attack_strength as away_attack, at.defense_strength as away_defense,
           at.id as away_id
    FROM fixtures f
    JOIN teams ht ON f.home_team_id = ht.id
    JOIN teams at ON f.away_team_id = at.id
    WHERE f.id = ?
  `).get(fixtureId) as {
    id: number;
    home_name: string;
    home_attack: number;
    home_defense: number;
    home_id: number;
    away_name: string;
    away_attack: number;
    away_defense: number;
    away_id: number;
  } | undefined;

  if (!fixture) return null;

  const homeAdvantage = HOST_NATIONS.has(fixture.home_name)
    ? HOME_ADVANTAGE_HOST
    : HOME_ADVANTAGE_NEUTRAL;

  const { homeLambda, awayLambda } = calculateExpectedGoals(
    fixture.home_attack,
    fixture.home_defense,
    fixture.away_attack,
    fixture.away_defense,
    homeAdvantage
  );

  const matchProbs = calculateMatchProbabilities(homeLambda, awayLambda);

  // Partidos parejos (probabilidades de 1X2 cercanas) son mas friccionados:
  // mas faltas, mas tarjetas y mas corners. Un partido con un favorito claro
  // tiende a tener menos intensidad.
  const matchCloseness = 1 - Math.abs(matchProbs.homeWin - matchProbs.awayWin);
  const matchIntensity = 0.75 + 0.5 * matchCloseness;

  const cardProbs = calculateCardProbabilities(matchIntensity);
  const cornerProbs = calculateCornerProbabilities(homeLambda, awayLambda, matchIntensity);

  const homeScorers = calculateScorerProbabilities(fixture.home_id, homeLambda);
  const awayScorers = calculateScorerProbabilities(fixture.away_id, awayLambda);

  const allScorers = [...homeScorers, ...awayScorers]
    .sort((a, b) => b.anytimeProbability - a.anytimeProbability)
    .slice(0, 5);

  const homeOrDraw = matchProbs.homeWin + matchProbs.draw;
  const homeOrAway = matchProbs.homeWin + matchProbs.awayWin;
  const drawOrAway = matchProbs.draw + matchProbs.awayWin;

  return {
    fixtureId,
    homeTeam: fixture.home_name,
    awayTeam: fixture.away_name,
    markets: {
      result1X2: {
        home: matchProbs.homeWin,
        draw: matchProbs.draw,
        away: matchProbs.awayWin,
      },
      doubleChance: {
        homeOrDraw,
        homeOrAway,
        drawOrAway,
      },
      overUnder: {
        over1_5: matchProbs.over1_5,
        over2_5: matchProbs.over2_5,
        over3_5: matchProbs.over3_5,
      },
      btts: {
        yes: matchProbs.btts,
        no: 1 - matchProbs.btts,
      },
      exactScores: matchProbs.exactScores.map(s => ({
        home: s.homeGoals,
        away: s.awayGoals,
        probability: s.probability,
      })),
      cards: {
        over3_5: cardProbs.over3_5,
        over4_5: cardProbs.over4_5,
        redCard: cardProbs.redCard,
      },
      corners: {
        over9_5: cornerProbs.over9_5,
        over10_5: cornerProbs.over10_5,
        over11_5: cornerProbs.over11_5,
      },
      cleanSheet: {
        home: matchProbs.homeCleanSheet,
        away: matchProbs.awayCleanSheet,
      },
      scorers: allScorers.map((s) => ({
        playerName: s.playerName,
        anytime: s.anytimeProbability,
        firstGoal: s.firstGoalProbability,
      })),
    },
    confidence: getConfidenceLevel(matchProbs),
    calculatedAt: new Date().toISOString(),
  };
}

function getConfidenceLevel(probs: { homeWin: number; draw: number; awayWin: number }): "high" | "medium" | "low" {
  const maxProb = Math.max(probs.homeWin, probs.draw, probs.awayWin);
  if (maxProb > 0.6) return "high";
  if (maxProb > 0.4) return "medium";
  return "low";
}

export function savePrediction(prediction: FullPrediction) {
  const db = getDb();
  const m = prediction.markets;

  const entries: Array<{ market: string; selection: string; probability: number }> = [
    { market: "1X2", selection: "home", probability: m.result1X2.home },
    { market: "1X2", selection: "draw", probability: m.result1X2.draw },
    { market: "1X2", selection: "away", probability: m.result1X2.away },
    { market: "double_chance", selection: "1X", probability: m.doubleChance.homeOrDraw },
    { market: "double_chance", selection: "12", probability: m.doubleChance.homeOrAway },
    { market: "double_chance", selection: "X2", probability: m.doubleChance.drawOrAway },
    { market: "over_under", selection: "over_1.5", probability: m.overUnder.over1_5 },
    { market: "over_under", selection: "over_2.5", probability: m.overUnder.over2_5 },
    { market: "over_under", selection: "over_3.5", probability: m.overUnder.over3_5 },
    { market: "btts", selection: "yes", probability: m.btts.yes },
    { market: "btts", selection: "no", probability: m.btts.no },
    { market: "clean_sheet", selection: "home", probability: m.cleanSheet.home },
    { market: "clean_sheet", selection: "away", probability: m.cleanSheet.away },
    { market: "cards", selection: "over_3.5", probability: m.cards.over3_5 },
    { market: "cards", selection: "over_4.5", probability: m.cards.over4_5 },
    { market: "cards", selection: "red_card", probability: m.cards.redCard },
    { market: "corners", selection: "over_9.5", probability: m.corners.over9_5 },
    { market: "corners", selection: "over_10.5", probability: m.corners.over10_5 },
    { market: "corners", selection: "over_11.5", probability: m.corners.over11_5 },
    ...m.exactScores.map((score) => ({
      market: "exact_score",
      selection: `${score.home}-${score.away}`,
      probability: score.probability,
    })),
  ];

  const insertCurrent = db.prepare(`
    INSERT INTO predictions (fixture_id, market, selection, probability, confidence, model_version)
    VALUES (?, ?, ?, ?, ?, 'v1')
  `);

  const insertHistory = db.prepare(`
    INSERT INTO prediction_history (fixture_id, market, selection, probability, predicted_at, model_version)
    VALUES (?, ?, ?, ?, ?, 'v1')
  `);

  const predictedAt = prediction.calculatedAt;

  const transaction = db.transaction(() => {
    db.prepare("DELETE FROM predictions WHERE fixture_id = ?").run(prediction.fixtureId);

    for (const entry of entries) {
      insertCurrent.run(prediction.fixtureId, entry.market, entry.selection, entry.probability, prediction.confidence);
      insertHistory.run(prediction.fixtureId, entry.market, entry.selection, entry.probability, predictedAt);
    }
  });

  transaction();
}

export interface HighlightMatch {
  fixtureId: number;
  homeTeam: string;
  homeShort: string;
  awayTeam: string;
  awayShort: string;
  value: number;
}

export interface TournamentHighlights {
  closestMatch: HighlightMatch | null;
  mostRedCardRisk: HighlightMatch | null;
  mostCorners: HighlightMatch | null;
  mostGoals: HighlightMatch | null;
  lastUpdated: string | null;
}

const HIGHLIGHT_FIELDS = `
  f.id as fixtureId,
  ht.name as homeTeam, ht.short_name as homeShort,
  at.name as awayTeam, at.short_name as awayShort
`;

const HIGHLIGHT_JOIN = `
  FROM predictions p
  JOIN fixtures f ON f.id = p.fixture_id
  JOIN teams ht ON f.home_team_id = ht.id
  JOIN teams at ON f.away_team_id = at.id
`;

// Encuentra el partido con mayor (o menor) probabilidad para un mercado
// y seleccion dados, usado para destacar partidos en el dashboard.
function topMatchBySelection(
  db: ReturnType<typeof getDb>,
  market: string,
  selection: string,
  order: "ASC" | "DESC"
): HighlightMatch | null {
  const row = db.prepare(`
    SELECT ${HIGHLIGHT_FIELDS}, p.probability as value
    ${HIGHLIGHT_JOIN}
    WHERE p.market = ? AND p.selection = ?
    ORDER BY p.probability ${order}
    LIMIT 1
  `).get(market, selection) as HighlightMatch | undefined;

  return row || null;
}

export function getTournamentHighlights(): TournamentHighlights {
  const db = getDb();

  const closestMatch = db.prepare(`
    SELECT ${HIGHLIGHT_FIELDS},
      ABS(
        MAX(CASE WHEN p.selection = 'home' THEN p.probability END) -
        MAX(CASE WHEN p.selection = 'away' THEN p.probability END)
      ) as value
    ${HIGHLIGHT_JOIN}
    WHERE p.market = '1X2'
    GROUP BY f.id
    ORDER BY value ASC
    LIMIT 1
  `).get() as HighlightMatch | undefined;

  const mostRedCardRisk = topMatchBySelection(db, "cards", "red_card", "DESC");
  const mostCorners = topMatchBySelection(db, "corners", "over_11.5", "DESC");
  const mostGoals = topMatchBySelection(db, "over_under", "over_3.5", "DESC");

  const lastUpdatedRow = db.prepare(
    "SELECT MAX(created_at) as t FROM predictions"
  ).get() as { t: string | null };

  return {
    closestMatch: closestMatch || null,
    mostRedCardRisk,
    mostCorners,
    mostGoals,
    lastUpdated: lastUpdatedRow.t,
  };
}
