import { getDb } from "@/lib/db";

type FixtureWithPreds = {
  id: number;
  date: string;
  time: string;
  matchday: number;
  status: string;
  venue: string;
  home: string;
  home_short: string;
  away: string;
  away_short: string;
  homeWin: number;
  draw: number;
  awayWin: number;
  over25: number;
  btts: number;
  topScore: string | null;
  topScoreProb: number;
};

export default async function GroupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const groupName = id.toUpperCase();

  const db = getDb();

  const teams = db
    .prepare(
      "SELECT id, name, short_name, fifa_ranking, attack_strength, defense_strength FROM teams WHERE group_name = ? ORDER BY fifa_ranking"
    )
    .all(groupName) as Array<{
    id: number;
    name: string;
    short_name: string;
    fifa_ranking: number;
    attack_strength: number;
    defense_strength: number;
  }>;

  const rawFixtures = db
    .prepare(
      `SELECT f.id, f.date, f.time, f.matchday, f.status, f.venue,
           ht.name as home, ht.short_name as home_short,
           at.name as away, at.short_name as away_short
    FROM fixtures f
    JOIN teams ht ON f.home_team_id = ht.id
    JOIN teams at ON f.away_team_id = at.id
    WHERE f.group_name = ?
    ORDER BY f.matchday, f.date, f.time`
    )
    .all(groupName) as Array<{
    id: number;
    date: string;
    time: string;
    matchday: number;
    status: string;
    venue: string;
    home: string;
    home_short: string;
    away: string;
    away_short: string;
  }>;

  const todayStr = new Date().toISOString().split("T")[0];

  const fixturesWithPreds: FixtureWithPreds[] = rawFixtures.map((f) => {
    const preds = db
      .prepare(
        `SELECT market, selection, probability FROM predictions
      WHERE fixture_id = ? AND market IN ('1X2', 'over_under', 'btts', 'exact_score')
      ORDER BY market, probability DESC`
      )
      .all(f.id) as Array<{
      market: string;
      selection: string;
      probability: number;
    }>;

    const exactScores = preds
      .filter((p) => p.market === "exact_score")
      .slice(0, 1);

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
      topScore: exactScores[0]?.selection ?? null,
      topScoreProb: exactScores[0]?.probability ?? 0,
    };
  });

  const matchdays = [1, 2, 3];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <a
          href="/"
          className="text-[#737373] hover:text-[#00ff88] text-xs font-mono transition-colors"
        >
          ← INICIO
        </a>
        <span className="text-[#1e1e2a]">/</span>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
          <h1 className="text-xl font-bold">
            <span className="text-[#3b82f6] font-mono">GRUPO</span>
            <span className="ml-2">{groupName}</span>
          </h1>
        </div>
      </div>

      {/* Teams */}
      <section className="card-terminal p-6">
        <h2 className="text-xs font-mono text-[#737373] uppercase tracking-wider mb-4">
          Equipos
        </h2>
        <div className="space-y-2">
          {teams.map((team, i) => (
            <div
              key={team.id}
              className="flex items-center gap-3 bg-[#0a0a0f] border border-[#1e1e2a] p-3 rounded"
            >
              <span className="text-xs text-[#737373] font-mono w-4">
                {i + 1}
              </span>
              <div className="flex-1">
                <span className="font-bold text-sm">{team.name}</span>
                <span className="ml-2 text-xs text-[#737373] font-mono">
                  {team.short_name}
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <div>
                  <span className="text-[#737373]">FIFA </span>
                  <span className="text-[#e5e5e5]">#{team.fifa_ranking}</span>
                </div>
                <div>
                  <span className="text-[#737373]">ATK </span>
                  <span className="text-[#22c55e]">
                    {team.attack_strength.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-[#737373]">DEF </span>
                  <span className="text-[#ef4444]">
                    {team.defense_strength.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Fixtures por jornada */}
      {matchdays.map((matchday) => {
        const dayFixtures = fixturesWithPreds.filter(
          (f) => f.matchday === matchday
        );
        if (dayFixtures.length === 0) return null;

        return (
          <section key={matchday} className="card-terminal p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
              <h2 className="text-xs font-mono text-[#737373] uppercase tracking-wider">
                Jornada {matchday}
              </h2>
            </div>

            <div className="space-y-4">
              {dayFixtures.map((f) => {
                const maxProb = Math.max(f.homeWin, f.draw, f.awayWin);
                const favorite =
                  f.homeWin === maxProb
                    ? "home"
                    : f.awayWin === maxProb
                    ? "away"
                    : "draw";
                const isToday = f.date === todayStr;
                const isPast = f.date < todayStr;

                return (
                  <a
                    key={f.id}
                    href={`/partido/${f.id}`}
                    className={`block bg-[#0a0a0f] p-4 rounded transition-colors ${
                      isToday
                        ? "border border-[#ef4444]/40 hover:border-[#ef4444]"
                        : isPast
                        ? "border border-[#1e1e2a] opacity-70 hover:border-[#a855f7]"
                        : "border border-[#1e1e2a] hover:border-[#a855f7]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-mono text-[#737373]">
                        {new Date(
                          f.date + "T12:00:00Z"
                        ).toLocaleDateString("es-CO", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}{" "}
                        · {f.time}
                      </span>
                      {isToday && (
                        <span className="text-xs font-mono text-[#ef4444] bg-[#ef4444]/10 px-2 py-0.5 rounded animate-pulse">
                          HOY
                        </span>
                      )}
                      {isPast && (
                        <span className="text-xs font-mono text-[#737373] bg-[#1e1e2a] px-2 py-0.5 rounded">
                          JUGADO
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex-1 text-center">
                        <p
                          className={`text-xl font-bold tracking-tight ${
                            favorite === "home" ? "text-[#00ff88]" : ""
                          }`}
                        >
                          {f.home_short}
                        </p>
                        <p className="text-xs text-[#737373] mt-0.5">
                          {f.home}
                        </p>
                      </div>
                      <div className="px-4 text-center">
                        <p className="text-xs text-[#737373] font-mono">VS</p>
                      </div>
                      <div className="flex-1 text-center">
                        <p
                          className={`text-xl font-bold tracking-tight ${
                            favorite === "away" ? "text-[#00ff88]" : ""
                          }`}
                        >
                          {f.away_short}
                        </p>
                        <p className="text-xs text-[#737373] mt-0.5">
                          {f.away}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1 mb-3">
                      {[
                        {
                          label: "1",
                          prob: f.homeWin,
                          active: favorite === "home",
                        },
                        {
                          label: "X",
                          prob: f.draw,
                          active: favorite === "draw",
                        },
                        {
                          label: "2",
                          prob: f.awayWin,
                          active: favorite === "away",
                        },
                      ].map(({ label, prob, active }) => (
                        <div
                          key={label}
                          className={`text-center py-1.5 rounded ${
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

                    <div className="flex items-center justify-between text-xs font-mono text-[#737373]">
                      <span>+2.5G: {(f.over25 * 100).toFixed(0)}%</span>
                      <span>BTTS: {(f.btts * 100).toFixed(0)}%</span>
                      {f.topScore && (
                        <span>
                          Score: {f.topScore} (
                          {(f.topScoreProb * 100).toFixed(1)}%)
                        </span>
                      )}
                      <span className="text-[#a855f7]">Ver todo →</span>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
