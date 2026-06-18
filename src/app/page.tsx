import { runMonteCarloSimulations } from "@/lib/model/montecarlo";
import { getTournamentHighlights, type HighlightMatch } from "@/lib/model";
import { getDb } from "@/lib/db";
import { GroupSection } from "@/components/GroupSection";

export const revalidate = 3600;

type TodayFixture = {
  id: number;
  date: string;
  time: string;
  group_name: string;
  matchday: number;
  home: string;
  home_short: string;
  away: string;
  away_short: string;
  homeWin: number;
  draw: number;
  awayWin: number;
  over25: number;
  btts: number;
};

export default function Home() {
  let prediction;
  try {
    prediction = runMonteCarloSimulations(10000);
  } catch {
    prediction = null;
  }

  const db = getDb();
  const todayStr = new Date().toISOString().split("T")[0];

  const rawToday = db
    .prepare(
      `SELECT f.id, f.date, f.time, f.group_name, f.matchday,
           ht.name as home, ht.short_name as home_short,
           at.name as away, at.short_name as away_short
    FROM fixtures f
    JOIN teams ht ON f.home_team_id = ht.id
    JOIN teams at ON f.away_team_id = at.id
    WHERE f.date = ?
    ORDER BY f.time`
    )
    .all(todayStr) as Array<{
    id: number;
    date: string;
    time: string;
    group_name: string;
    matchday: number;
    home: string;
    home_short: string;
    away: string;
    away_short: string;
  }>;

  const todayMatches: TodayFixture[] = rawToday.map((f) => {
    const preds = db
      .prepare(
        `SELECT market, selection, probability FROM predictions
      WHERE fixture_id = ? AND market IN ('1X2', 'over_under', 'btts')`
      )
      .all(f.id) as Array<{
      market: string;
      selection: string;
      probability: number;
    }>;

    return {
      ...f,
      homeWin:
        preds.find((p) => p.market === "1X2" && p.selection === "home")
          ?.probability ?? 0,
      draw:
        preds.find((p) => p.market === "1X2" && p.selection === "draw")
          ?.probability ?? 0,
      awayWin:
        preds.find((p) => p.market === "1X2" && p.selection === "away")
          ?.probability ?? 0,
      over25:
        preds.find(
          (p) => p.market === "over_under" && p.selection === "over_2.5"
        )?.probability ?? 0,
      btts:
        preds.find((p) => p.market === "btts" && p.selection === "yes")
          ?.probability ?? 0,
    };
  });

  const totalPredictions = db
    .prepare("SELECT COUNT(*) as c FROM predictions")
    .get() as { c: number };
  const totalPlayers = db
    .prepare("SELECT COUNT(*) as c FROM players")
    .get() as { c: number };

  const topFavorites = prediction?.champion.slice(0, 8) || [];
  const groups = [
    "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L",
  ];
  const highlights = getTournamentHighlights();

  const highlightCards: Array<{
    label: string;
    match: HighlightMatch;
    display: string;
    color: string;
  }> = [
    highlights.closestMatch && {
      label: "Partido Mas Parejo",
      match: highlights.closestMatch,
      display: `Dif. 1X2: ${(highlights.closestMatch.value * 100).toFixed(1)} pts`,
      color: "#00ff88",
    },
    highlights.mostGoals && {
      label: "Festival de Goles",
      match: highlights.mostGoals,
      display: `+3.5 goles: ${(highlights.mostGoals.value * 100).toFixed(0)}%`,
      color: "#f59e0b",
    },
    highlights.mostCorners && {
      label: "Mas Corners Esperados",
      match: highlights.mostCorners,
      display: `+11.5 corners: ${(highlights.mostCorners.value * 100).toFixed(0)}%`,
      color: "#3b82f6",
    },
    highlights.mostRedCardRisk && {
      label: "Mayor Riesgo de Roja",
      match: highlights.mostRedCardRisk,
      display: `Tarjeta roja: ${(highlights.mostRedCardRisk.value * 100).toFixed(0)}%`,
      color: "#ef4444",
    },
  ].filter(
    (
      c
    ): c is { label: string; match: HighlightMatch; display: string; color: string } =>
      Boolean(c)
  );

  const startDate = new Date("2026-06-11T12:00:00Z");
  const currentDate = new Date(todayStr + "T12:00:00Z");
  const tournamentDay =
    Math.floor(
      (currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    ) + 1;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">

      {/* Tournament status bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {tournamentDay >= 1 && (
            <span className="text-xs font-mono text-[#737373]">
              DIA {tournamentDay} · FASE DE GRUPOS
            </span>
          )}
          <span className="text-xs font-mono text-[#ef4444] bg-[#ef4444]/10 px-2 py-0.5 rounded">
            EN CURSO
          </span>
        </div>
        {highlights.lastUpdated && (
          <span className="text-xs font-mono text-[#737373]">
            Modelo:{" "}
            {new Date(highlights.lastUpdated).toLocaleString("es-CO", {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </span>
        )}
      </div>

      {/* HOY - partidos del dia */}
      {todayMatches.length > 0 && (
        <section className="card-terminal p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-1.5 h-1.5 rounded-full bg-[#ef4444] animate-pulse" />
            <h2 className="text-sm font-mono text-[#737373] uppercase tracking-wider">
              Partidos de Hoy &middot;{" "}
              {new Date(todayStr + "T12:00:00Z").toLocaleDateString("es-CO", {
                day: "numeric",
                month: "long",
              })}
            </h2>
            <span className="ml-auto text-xs font-mono text-[#ef4444]">
              {todayMatches.length} PARTIDOS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {todayMatches.map((match) => {
              const maxProb = Math.max(match.homeWin, match.draw, match.awayWin);
              const favorite =
                match.homeWin === maxProb
                  ? "home"
                  : match.awayWin === maxProb
                  ? "away"
                  : "draw";

              return (
                <a
                  key={match.id}
                  href={`/partido/${match.id}`}
                  className="bg-[#0a0a0f] border border-[#1e1e2a] p-4 rounded hover:border-[#00ff88] transition-colors group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono text-[#a855f7] bg-[#a855f7]/10 px-2 py-0.5 rounded">
                      GRP {match.group_name} &middot; J{match.matchday}
                    </span>
                    <span className="text-xs font-mono text-[#737373]">
                      {match.time} HS
                    </span>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1 text-center">
                      <p
                        className={`text-2xl font-bold tracking-tight ${
                          favorite === "home" ? "text-[#00ff88]" : ""
                        }`}
                      >
                        {match.home_short}
                      </p>
                      <p className="text-xs text-[#737373] mt-0.5">
                        {match.home}
                      </p>
                    </div>
                    <div className="px-4 text-center">
                      <p className="text-base font-bold text-[#1e1e2a]">VS</p>
                    </div>
                    <div className="flex-1 text-center">
                      <p
                        className={`text-2xl font-bold tracking-tight ${
                          favorite === "away" ? "text-[#00ff88]" : ""
                        }`}
                      >
                        {match.away_short}
                      </p>
                      <p className="text-xs text-[#737373] mt-0.5">
                        {match.away}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1 mb-3">
                    {[
                      {
                        label: "1",
                        prob: match.homeWin,
                        active: favorite === "home",
                      },
                      {
                        label: "X",
                        prob: match.draw,
                        active: favorite === "draw",
                      },
                      {
                        label: "2",
                        prob: match.awayWin,
                        active: favorite === "away",
                      },
                    ].map(({ label, prob, active }) => (
                      <div
                        key={label}
                        className={`text-center py-2 rounded ${
                          active
                            ? "bg-[#00ff88]/5 border border-[#00ff88]/20"
                            : "bg-[#12121a]"
                        }`}
                      >
                        <p className="text-[10px] text-[#737373] font-mono">
                          {label}
                        </p>
                        <p
                          className={`text-sm font-bold ${
                            active ? "text-[#00ff88]" : "text-[#737373]"
                          }`}
                        >
                          {(prob * 100).toFixed(0)}%
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between text-xs font-mono text-[#737373]">
                    <span>+2.5G: {(match.over25 * 100).toFixed(0)}%</span>
                    <span>BTTS: {(match.btts * 100).toFixed(0)}%</span>
                    <span className="text-[#00ff88] group-hover:underline">
                      Analisis →
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      )}

      {/* Proyeccion de campeon */}
      <section className="card-terminal p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
          <h2 className="text-sm font-mono text-[#737373] uppercase tracking-wider">
            Proyeccion de Campeon (10,000 simulaciones)
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {topFavorites.slice(0, 4).map((team, i) => (
            <div
              key={team.teamId}
              className="bg-[#0a0a0f] border border-[#1e1e2a] p-4 rounded"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#737373] font-mono">
                  #{i + 1}
                </span>
                <span className="text-xs text-[#00ff88] font-mono">
                  {(team.probability * 100).toFixed(1)}%
                </span>
              </div>
              <p className="text-lg font-bold truncate">{team.teamName}</p>
              <div className="prob-bar mt-2">
                <div
                  className="prob-fill"
                  style={{ width: `${team.probability * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
        {topFavorites.length > 4 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            {topFavorites.slice(4, 8).map((team, i) => (
              <div
                key={team.teamId}
                className="bg-[#0a0a0f] border border-[#1e1e2a] p-3 rounded"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-[#737373] font-mono">
                    #{i + 5}
                  </span>
                  <span className="text-xs text-[#00ff88] font-mono">
                    {(team.probability * 100).toFixed(1)}%
                  </span>
                </div>
                <p className="text-sm font-bold truncate">{team.teamName}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Partidos destacados */}
      {highlightCards.length > 0 && (
        <section className="card-terminal p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-[#a855f7]" />
            <h2 className="text-sm font-mono text-[#737373] uppercase tracking-wider">
              Partidos Destacados
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {highlightCards.map((highlight) => (
              <a
                key={highlight.label}
                href={`/partido/${highlight.match.fixtureId}`}
                className="bg-[#0a0a0f] border border-[#1e1e2a] p-4 rounded hover:border-[#a855f7] transition-colors"
              >
                <p className="text-xs text-[#737373] font-mono uppercase tracking-wider mb-2">
                  {highlight.label}
                </p>
                <p className="text-sm font-bold truncate mb-2">
                  {highlight.match.homeShort} vs {highlight.match.awayShort}
                </p>
                <p
                  className="text-lg font-bold"
                  style={{ color: highlight.color }}
                >
                  {highlight.display}
                </p>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Bota de Oro */}
      <section className="card-terminal p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]" />
          <h2 className="text-sm font-mono text-[#737373] uppercase tracking-wider">
            Bota de Oro
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {prediction?.goldenBoot.slice(0, 5).map((player, i) => (
            <div
              key={player.playerId}
              className="bg-[#0a0a0f] border border-[#1e1e2a] p-3 rounded"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-[#737373] font-mono">
                  #{i + 1}
                </span>
                <span className="text-xs text-[#f59e0b] font-mono">
                  {(player.probability * 100).toFixed(1)}%
                </span>
              </div>
              <p className="text-sm font-bold truncate">
                {player.playerName || `Jugador ${player.playerId}`}
              </p>
              <p className="text-xs text-[#737373]">
                {player.teamName || "Sin equipo"}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Grupos */}
      <section className="card-terminal p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
          <h2 className="text-sm font-mono text-[#737373] uppercase tracking-wider">
            Grupos y Partidos
          </h2>
        </div>
        <div className="space-y-4">
          {groups.map((groupName) => {
            const groupStanding = prediction?.groupStandings.find(
              (g) => g.groupName === groupName
            );
            return (
              <GroupSection
                key={groupName}
                groupName={groupName}
                standings={groupStanding?.standings || []}
              />
            );
          })}
        </div>
      </section>

      {/* Stats del torneo */}
      <section className="card-terminal p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1.5 h-1.5 rounded-full bg-[#06b6d4]" />
          <h2 className="text-sm font-mono text-[#737373] uppercase tracking-wider">
            Estadisticas del Torneo
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#0a0a0f] border border-[#1e1e2a] p-4 rounded">
            <p className="text-xs text-[#737373] font-mono mb-1">EQUIPOS</p>
            <p className="stat-number text-[#06b6d4]">48</p>
          </div>
          <div className="bg-[#0a0a0f] border border-[#1e1e2a] p-4 rounded">
            <p className="text-xs text-[#737373] font-mono mb-1">PARTIDOS</p>
            <p className="stat-number text-[#06b6d4]">72</p>
          </div>
          <div className="bg-[#0a0a0f] border border-[#1e1e2a] p-4 rounded">
            <p className="text-xs text-[#737373] font-mono mb-1">JUGADORES</p>
            <p className="stat-number text-[#06b6d4]">{totalPlayers.c}</p>
          </div>
          <div className="bg-[#0a0a0f] border border-[#1e1e2a] p-4 rounded">
            <p className="text-xs text-[#737373] font-mono mb-1">PREDICCIONES</p>
            <p className="stat-number text-[#06b6d4]">{totalPredictions.c}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
