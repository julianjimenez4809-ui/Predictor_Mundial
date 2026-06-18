import { getDb } from "../db";

export interface ScorerPrediction {
  playerId: number;
  playerName: string;
  teamId: number;
  teamName: string;
  anytimeProbability: number;
  firstGoalProbability: number;
  expectedGoals: number;
}

export function calculateScorerProbabilities(
  teamId: number,
  teamLambda: number
): ScorerPrediction[] {
  const db = getDb();
  const players = db.prepare(`
    SELECT p.*, t.name as team_name
    FROM players p
    JOIN teams t ON p.team_id = t.id
    WHERE p.team_id = ? AND p.position != 'Goalkeeper'
    ORDER BY p.goals_per_minute DESC
  `).all(teamId) as Array<{
    id: number;
    name: string;
    team_id: number;
    team_name: string;
    goals_per_minute: number;
    total_goals: number;
    total_minutes: number;
  }>;

  const totalGoalsPerMinute = players.reduce(
    (sum, p) => sum + p.goals_per_minute,
    0
  );

  return players.map((player) => {
    const share = totalGoalsPerMinute > 0
      ? player.goals_per_minute / totalGoalsPerMinute
      : 1 / players.length;

    const expectedGoals = teamLambda * share;
    const anytimeProbability = 1 - Math.exp(-expectedGoals);
    const firstGoalProbability = anytimeProbability * share;

    return {
      playerId: player.id,
      playerName: player.name,
      teamId: player.team_id,
      teamName: player.team_name,
      anytimeProbability,
      firstGoalProbability,
      expectedGoals,
    };
  });
}

export function getTopScorers(): Array<{
  playerId: number;
  playerName: string;
  teamName: string;
  goals: number;
  probability: number;
}> {
  const db = getDb();
  const players = db.prepare(`
    SELECT p.*, t.name as team_name
    FROM players p
    JOIN teams t ON p.team_id = t.id
    WHERE p.total_goals > 0
    ORDER BY p.total_goals DESC
    LIMIT 20
  `).all() as Array<{
    id: number;
    name: string;
    team_name: string;
    total_goals: number;
  }>;

  const maxGoals = players[0]?.total_goals || 1;

  return players.map((p) => ({
    playerId: p.id,
    playerName: p.name,
    teamName: p.team_name,
    goals: p.total_goals,
    probability: p.total_goals / maxGoals,
  }));
}
