import { getDb } from "../db";
import { calculateExpectedGoals } from "./poisson";

interface Player {
  id: number;
  name: string;
  team_id: number;
  goals_per_minute: number;
  team_name: string;
}

export interface TournamentPrediction {
  champion: Array<{ teamId: number; teamName: string; probability: number }>;
  goldenBoot: Array<{ playerId: number; playerName: string; teamName: string; probability: number }>;
  groupStandings: Array<{
    groupName: string;
    standings: Array<{
      teamId: number;
      teamName: string;
      points: number;
      goalDifference: number;
      goalsFor: number;
      goalsAgainst: number;
    }>;
  }>;
}

export function runMonteCarloSimulations(
  iterations: number = 10000
): TournamentPrediction {
  const db = getDb();
  const teams = db.prepare("SELECT * FROM teams ORDER BY group_name, fifa_ranking").all() as Array<{
    id: number;
    name: string;
    group_name: string;
    attack_strength: number;
    defense_strength: number;
  }>;

  const groups = [...new Set(teams.map((t) => t.group_name))];

  const players = db.prepare(`
    SELECT p.id, p.name, p.team_id, p.goals_per_minute, t.name as team_name
    FROM players p
    JOIN teams t ON p.team_id = t.id
    WHERE p.position != 'Goalkeeper'
  `).all() as Player[];

  const championCounts = new Map<number, number>();
  const goldenBootCounts = new Map<number, { goals: number; count: number }>();
  const groupStandings = new Map<string, Map<number, { points: number; gd: number; gf: number; ga: number }>>();

  teams.forEach((t) => championCounts.set(t.id, 0));
  groups.forEach((g) => {
    const standings = new Map<number, { points: number; gd: number; gf: number; ga: number }>();
    teams.filter((t) => t.group_name === g).forEach((t) => {
      standings.set(t.id, { points: 0, gd: 0, gf: 0, ga: 0 });
    });
    groupStandings.set(g, standings);
  });

  for (let i = 0; i < iterations; i++) {
    const simulation = simulateTournament(teams, groups, players);
    
    championCounts.set(
      simulation.champion,
      (championCounts.get(simulation.champion) || 0) + 1
    );

    simulation.topScorers.forEach((scorer) => {
      const existing = goldenBootCounts.get(scorer.playerId) || { goals: 0, count: 0 };
      goldenBootCounts.set(scorer.playerId, {
        goals: existing.goals + scorer.goals,
        count: existing.count + 1,
      });
    });

    simulation.groupStandings.forEach((groupResult) => {
      const standings = groupStandings.get(groupResult.group);
      if (standings) {
        const teamStanding = standings.get(groupResult.teamId);
        if (teamStanding) {
          teamStanding.points += groupResult.points;
          teamStanding.gd += groupResult.goalDifference;
          teamStanding.gf += groupResult.goalsFor;
          teamStanding.ga += groupResult.goalsAgainst;
        }
      }
    });
  }

  const champion = Array.from(championCounts.entries())
    .map(([teamId, count]) => {
      const team = teams.find((t) => t.id === teamId)!;
      return {
        teamId,
        teamName: team.name,
        probability: count / iterations,
      };
    })
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 10);

  const goldenBoot = Array.from(goldenBootCounts.entries())
    .map(([playerId, data]) => {
      const player = db.prepare("SELECT p.name, t.name as team_name FROM players p JOIN teams t ON p.team_id = t.id WHERE p.id = ?").get(playerId) as { name: string; team_name: string } | undefined;
      return {
        playerId,
        playerName: player?.name || "",
        teamName: player?.team_name || "",
        probability: data.count / iterations,
      };
    })
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 10);

  const groupStandingsResult = groups.map((groupName) => {
    const standings = groupStandings.get(groupName)!;
    const standingsArray = Array.from(standings.entries())
      .map(([teamId, data]) => {
        const team = teams.find((t) => t.id === teamId)!;
        return {
          teamId,
          teamName: team.name,
          points: data.points / iterations,
          goalDifference: data.gd / iterations,
          goalsFor: data.gf / iterations,
          goalsAgainst: data.ga / iterations,
        };
      })
      .sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference);

    return { groupName, standings: standingsArray };
  });

  return { champion, goldenBoot, groupStandings: groupStandingsResult };
}

function simulateTournament(
  teams: Array<{
    id: number;
    name: string;
    group_name: string;
    attack_strength: number;
    defense_strength: number;
  }>,
  groups: string[],
  players: Player[]
): {
  champion: number;
  topScorers: Array<{ playerId: number; goals: number }>;
  groupStandings: Array<{
    group: string;
    teamId: number;
    points: number;
    goalDifference: number;
    goalsFor: number;
    goalsAgainst: number;
  }>;
} {
  const groupResults: Array<{
    group: string;
    teamId: number;
    points: number;
    goalDifference: number;
    goalsFor: number;
    goalsAgainst: number;
  }> = [];

  const groupWinners: number[] = [];
  const groupRunnersUp: number[] = [];

  groups.forEach((groupName) => {
    const groupTeams = teams.filter((t) => t.group_name === groupName);
    const groupStandings = simulateGroupStage(groupTeams);
    groupResults.push(
      ...groupStandings.map((s) => ({ group: groupName, ...s }))
    );
    groupWinners.push(groupStandings[0].teamId);
    groupRunnersUp.push(groupStandings[1].teamId);
  });

  const advanceTeams: number[] = [];
  for (let i = 0; i < groupWinners.length; i++) {
    advanceTeams.push(groupWinners[i]);
    advanceTeams.push(groupRunnersUp[(i + 1) % groupRunnersUp.length]);
  }

  let champion = advanceTeams[0];
  const teamProgress = new Map<number, number>();

  groupResults.forEach((r) => {
    teamProgress.set(r.teamId, (teamProgress.get(r.teamId) || 0) + 1);
  });

  while (advanceTeams.length > 1) {
    const nextRound: number[] = [];
    for (let i = 0; i < advanceTeams.length; i += 2) {
      if (i + 1 < advanceTeams.length) {
        const homeTeam = teams.find((t) => t.id === advanceTeams[i])!;
        const awayTeam = teams.find((t) => t.id === advanceTeams[i + 1])!;
        const { homeLambda, awayLambda } = calculateExpectedGoals(
          homeTeam.attack_strength,
          homeTeam.defense_strength,
          awayTeam.attack_strength,
          awayTeam.defense_strength
        );
        const homeGoals = samplePoisson(homeLambda);
        const awayGoals = samplePoisson(awayLambda);
        if (homeGoals > awayGoals) {
          nextRound.push(advanceTeams[i]);
          teamProgress.set(advanceTeams[i], (teamProgress.get(advanceTeams[i]) || 0) + 1);
        } else if (awayGoals > homeGoals) {
          nextRound.push(advanceTeams[i + 1]);
          teamProgress.set(advanceTeams[i + 1], (teamProgress.get(advanceTeams[i + 1]) || 0) + 1);
        } else {
          const winner = Math.random() > 0.5 ? advanceTeams[i] : advanceTeams[i + 1];
          nextRound.push(winner);
          teamProgress.set(winner, (teamProgress.get(winner) || 0) + 1);
        }
      } else {
        nextRound.push(advanceTeams[i]);
        teamProgress.set(advanceTeams[i], (teamProgress.get(advanceTeams[i]) || 0) + 1);
      }
    }
    advanceTeams.length = 0;
    advanceTeams.push(...nextRound);
  }

  champion = advanceTeams[0];

  const topScorers = simulateTopScorers(players, teamProgress);

  return { champion, topScorers, groupStandings: groupResults };
}

function simulateGroupStage(
  teams: Array<{
    id: number;
    name: string;
    attack_strength: number;
    defense_strength: number;
  }>
): Array<{
  teamId: number;
  points: number;
  goalDifference: number;
  goalsFor: number;
  goalsAgainst: number;
}> {
  const standings = teams.map((t) => ({
    teamId: t.id,
    points: 0,
    goalDifference: 0,
    goalsFor: 0,
    goalsAgainst: 0,
  }));

  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      const home = teams[i];
      const away = teams[j];
      const { homeLambda, awayLambda } = calculateExpectedGoals(
        home.attack_strength,
        home.defense_strength,
        away.attack_strength,
        away.defense_strength
      );
      const homeGoals = samplePoisson(homeLambda);
      const awayGoals = samplePoisson(awayLambda);

      const homeStanding = standings.find((s) => s.teamId === home.id)!;
      const awayStanding = standings.find((s) => s.teamId === away.id)!;

      homeStanding.goalsFor += homeGoals;
      homeStanding.goalsAgainst += awayGoals;
      awayStanding.goalsFor += awayGoals;
      awayStanding.goalsAgainst += homeGoals;

      homeStanding.goalDifference += homeGoals - awayGoals;
      awayStanding.goalDifference += awayGoals - homeGoals;

      if (homeGoals > awayGoals) {
        homeStanding.points += 3;
      } else if (homeGoals < awayGoals) {
        awayStanding.points += 3;
      } else {
        homeStanding.points += 1;
        awayStanding.points += 1;
      }
    }
  }

  return standings.sort(
    (a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor
  );
}

// Algoritmo de Knuth para muestrear de una distribucion Poisson(lambda).
function samplePoisson(lambda: number): number {
  if (lambda <= 0) return 0;
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L);
  return k - 1;
}

function simulateTopScorers(
  players: Player[],
  teamProgress?: Map<number, number>
): Array<{ playerId: number; goals: number }> {
  const scored = players.map((p) => {
    const matchesPlayed = teamProgress?.get(p.team_id) || 3;
    const minutesPlayed = matchesPlayed * 90;
    const baseGoals = p.goals_per_minute * minutesPlayed;
    const goals = Math.max(0, Math.floor(baseGoals * (0.5 + Math.random())));
    return { playerId: p.id, goals };
  });

  scored.sort((a, b) => b.goals - a.goals);
  return scored.slice(0, 5);
}
