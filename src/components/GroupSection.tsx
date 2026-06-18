import { getDb } from "@/lib/db";

interface MatchPrediction {
  fixtureId: number;
  homeName: string;
  homeShort: string;
  awayName: string;
  awayShort: string;
  date: string;
  time: string;
  matchday: number;
  homeWin: number;
  draw: number;
  awayWin: number;
  over25: number;
  btts: number;
  confidence: string;
  isToday: boolean;
  isPast: boolean;
}

interface GroupSectionProps {
  groupName: string;
  standings: Array<{
    teamId: number;
    teamName: string;
    points: number;
    goalDifference: number;
    goalsFor: number;
    goalsAgainst: number;
  }>;
}

export function GroupSection({ groupName, standings }: GroupSectionProps) {
  const db = getDb();
  const todayStr = new Date().toISOString().split("T")[0];

  const fixtures = db
    .prepare(
      `SELECT f.id as fixtureId, f.date, f.time, f.matchday,
           ht.name as homeName, ht.short_name as homeShort,
           at.name as awayName, at.short_name as awayShort
    FROM fixtures f
    JOIN teams ht ON f.home_team_id = ht.id
    JOIN teams at ON f.away_team_id = at.id
    WHERE f.group_name = ?
    ORDER BY f.date, f.time`
    )
    .all(groupName) as Array<{
    fixtureId: number;
    date: string;
    time: string;
    matchday: number;
    homeName: string;
    homeShort: string;
    awayName: string;
    awayShort: string;
  }>;

  const matchPredictions: MatchPrediction[] = fixtures.map((f) => {
    const preds = db
      .prepare(
        `SELECT market, selection, probability FROM predictions
      WHERE fixture_id = ? AND market IN ('1X2', 'over_under', 'btts')`
      )
      .all(f.fixtureId) as Array<{
      market: string;
      selection: string;
      probability: number;
    }>;

    const homeWin =
      preds.find((p) => p.market === "1X2" && p.selection === "home")
        ?.probability || 0;
    const draw =
      preds.find((p) => p.market === "1X2" && p.selection === "draw")
        ?.probability || 0;
    const awayWin =
      preds.find((p) => p.market === "1X2" && p.selection === "away")
        ?.probability || 0;
    const over25 =
      preds.find(
        (p) => p.market === "over_under" && p.selection === "over_2.5"
      )?.probability || 0;
    const btts =
      preds.find((p) => p.market === "btts" && p.selection === "yes")
        ?.probability || 0;

    const maxProb = Math.max(homeWin, draw, awayWin);
    const confidence =
      maxProb > 0.6 ? "high" : maxProb > 0.4 ? "medium" : "low";

    return {
      ...f,
      homeWin,
      draw,
      awayWin,
      over25,
      btts,
      confidence,
      isToday: f.date === todayStr,
      isPast: f.date < todayStr,
    };
  });

  const todayCount = matchPredictions.filter((m) => m.isToday).length;

  return (
    <details className="bg-[#0a0a0f] border border-[#1e1e2a] rounded group">
      <summary className="flex items-center justify-between p-4 cursor-pointer hover:bg-[#12121a] transition-colors list-none">
        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-[#3b82f6]">
            Grupo {groupName}
          </span>
          <span className="text-xs text-[#737373] font-mono">
            {standings.length} equipos
          </span>
          {todayCount > 0 && (
            <span className="text-xs font-mono text-[#ef4444] bg-[#ef4444]/10 px-2 py-0.5 rounded animate-pulse">
              {todayCount} HOY
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#737373] font-mono">
            {fixtures.length} partidos
          </span>
          <svg
            className="w-4 h-4 text-[#737373] transition-transform group-open:rotate-180"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </summary>

      <div className="border-t border-[#1e1e2a] p-4 space-y-6">
        {standings.length > 0 && (
          <div>
            <h4 className="text-xs font-mono text-[#737373] uppercase tracking-wider mb-3">
              Tabla Proyectada (Monte Carlo)
            </h4>
            <div className="space-y-1">
              {standings.map((team, j) => (
                <div
                  key={team.teamId}
                  className={`flex items-center justify-between text-sm p-2 rounded ${
                    j < 2 ? "bg-[#12121a]" : "bg-[#0f0f17] opacity-60"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-mono w-4 ${
                        j < 2 ? "text-[#22c55e]" : "text-[#737373]"
                      }`}
                    >
                      {j + 1}
                    </span>
                    <span className={j < 2 ? "font-medium" : ""}>
                      {team.teamName}
                    </span>
                    {j < 2 && (
                      <span className="text-[9px] font-mono text-[#22c55e] bg-[#22c55e]/10 px-1 py-0.5 rounded">
                        CLASIFICA
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-mono">
                    <span
                      className={
                        j < 2 ? "text-[#00ff88]" : "text-[#737373]"
                      }
                    >
                      {team.points.toFixed(1)} pts
                    </span>
                    <span
                      className={
                        team.goalDifference > 0
                          ? "text-[#22c55e]"
                          : team.goalDifference < 0
                          ? "text-[#ef4444]"
                          : "text-[#737373]"
                      }
                    >
                      {team.goalDifference > 0 ? "+" : ""}
                      {team.goalDifference.toFixed(1)} DG
                    </span>
                    <span className="text-[#737373]">
                      {team.goalsFor.toFixed(0)}:{team.goalsAgainst.toFixed(0)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h4 className="text-xs font-mono text-[#737373] uppercase tracking-wider mb-3">
            Predicciones por Partido
          </h4>
          <div className="space-y-3">
            {matchPredictions.map((match) => {
              const maxProb = Math.max(match.homeWin, match.draw, match.awayWin);
              const favorite =
                match.homeWin === maxProb
                  ? "home"
                  : match.awayWin === maxProb
                  ? "away"
                  : "draw";

              return (
                <a
                  key={match.fixtureId}
                  href={`/partido/${match.fixtureId}`}
                  className={`block p-4 rounded transition-colors ${
                    match.isToday
                      ? "bg-[#12121a] border border-[#ef4444]/30 hover:border-[#ef4444]"
                      : match.isPast
                      ? "bg-[#0a0a0f] border border-[#1e1e2a] opacity-60 hover:border-[#a855f7]"
                      : "bg-[#12121a] border border-[#1e1e2a] hover:border-[#a855f7]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-[#737373] font-mono">
                      J{match.matchday} · {match.date} {match.time}
                    </span>
                    <div className="flex items-center gap-2">
                      {match.isToday && (
                        <span className="text-xs font-mono text-[#ef4444] bg-[#ef4444]/10 px-2 py-0.5 rounded animate-pulse">
                          HOY
                        </span>
                      )}
                      {match.isPast && (
                        <span className="text-xs font-mono text-[#737373] bg-[#1e1e2a] px-1.5 py-0.5 rounded">
                          JUGADO
                        </span>
                      )}
                      {!match.isToday && !match.isPast && (
                        <span
                          className={`text-xs font-mono px-2 py-0.5 rounded ${
                            match.confidence === "high"
                              ? "bg-[#00ff88]/10 text-[#00ff88]"
                              : match.confidence === "medium"
                              ? "bg-[#f59e0b]/10 text-[#f59e0b]"
                              : "bg-[#737373]/10 text-[#737373]"
                          }`}
                        >
                          {match.confidence === "high"
                            ? "ALTA"
                            : match.confidence === "medium"
                            ? "MEDIA"
                            : "BAJA"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <div className="text-center flex-1">
                      <p
                        className={`font-bold text-sm ${
                          favorite === "home" ? "text-[#00ff88]" : ""
                        }`}
                      >
                        {match.homeShort}
                      </p>
                      <p className="text-xs text-[#737373] truncate">
                        {match.homeName}
                      </p>
                    </div>
                    <div className="text-center mx-4">
                      <p className="text-xs text-[#737373] font-mono">VS</p>
                    </div>
                    <div className="text-center flex-1">
                      <p
                        className={`font-bold text-sm ${
                          favorite === "away" ? "text-[#00ff88]" : ""
                        }`}
                      >
                        {match.awayShort}
                      </p>
                      <p className="text-xs text-[#737373] truncate">
                        {match.awayName}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-3">
                    {[
                      { label: "LOCAL", prob: match.homeWin, active: favorite === "home" },
                      { label: "EMPATE", prob: match.draw, active: favorite === "draw" },
                      { label: "VISIT.", prob: match.awayWin, active: favorite === "away" },
                    ].map(({ label, prob, active }) => (
                      <div key={label} className="text-center">
                        <p className="text-xs text-[#737373] font-mono">{label}</p>
                        <p
                          className={`text-sm font-bold ${
                            active ? "text-[#22c55e]" : "text-[#e5e5e5]"
                          }`}
                        >
                          {(prob * 100).toFixed(0)}%
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#737373] font-mono">
                    <span>+2.5G: {(match.over25 * 100).toFixed(0)}%</span>
                    <span>BTTS: {(match.btts * 100).toFixed(0)}%</span>
                    <span className="text-[#a855f7]">Ver detalle →</span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </details>
  );
}
