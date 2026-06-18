import { runMonteCarloSimulations } from "@/lib/model/montecarlo";

export const revalidate = 3600;

const STAGE_LABELS = ["Clasif.", "32vos", "16vos", "Cuartos", "Semis", "Final", "Campeón"];
const STAGE_COLORS = [
  "#737373",
  "#3b82f6",
  "#06b6d4",
  "#a855f7",
  "#f59e0b",
  "#ef4444",
  "#00ff88",
];

function ProbBar({ value, color }: { value: number; color: string }) {
  const pct = Math.round(value * 100);
  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 h-1 bg-[#1e1e2a] rounded overflow-hidden">
        <div
          className="h-full rounded transition-all"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-xs font-mono w-8 text-right" style={{ color }}>
        {pct}%
      </span>
    </div>
  );
}

export default function BracketPage() {
  let prediction;
  try {
    prediction = runMonteCarloSimulations(10000);
  } catch {
    prediction = null;
  }

  if (!prediction) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="card-terminal p-6 text-center">
          <p className="text-[#737373]">Error generando proyecciones</p>
        </div>
      </div>
    );
  }

  const { groupStandings, stageProbabilities } = prediction;
  const top16 = stageProbabilities.slice(0, 16);
  const top4 = stageProbabilities.slice(0, 4);
  const groups = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">

      {/* Header */}
      <div className="flex items-center gap-3">
        <a href="/" className="text-[#737373] hover:text-[#00ff88] text-xs font-mono transition-colors">
          ← INICIO
        </a>
        <span className="text-[#1e1e2a]">/</span>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
          <h1 className="text-xl font-bold font-mono tracking-tight">
            BRACKET <span className="text-[#737373]">2026</span>
          </h1>
        </div>
        <span className="text-xs font-mono text-[#737373] ml-auto">
          10,000 simulaciones Monte Carlo
        </span>
      </div>

      {/* Top 4 campeones destacados */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {top4.map((team, i) => {
          const medals = ["🥇", "🥈", "🥉", "4°"];
          const colors = ["#00ff88", "#e5e5e5", "#f59e0b", "#737373"];
          return (
            <div
              key={team.teamId}
              className="card-terminal p-5 flex flex-col gap-3"
              style={{ borderColor: i === 0 ? "#00ff88" : undefined }}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg">{medals[i]}</span>
                <span
                  className="text-2xl font-bold font-mono"
                  style={{ color: colors[i] }}
                >
                  {(team.champion * 100).toFixed(1)}%
                </span>
              </div>
              <p className="text-base font-bold truncate">{team.teamName}</p>
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono text-[#737373]">
                  <span>Final</span>
                  <span>{(team.final * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between text-xs font-mono text-[#737373]">
                  <span>Semis</span>
                  <span>{(team.sf * 100).toFixed(0)}%</span>
                </div>
                <div className="flex justify-between text-xs font-mono text-[#737373]">
                  <span>Cuartos</span>
                  <span>{(team.qf * 100).toFixed(0)}%</span>
                </div>
              </div>
              <div className="prob-bar mt-1">
                <div
                  className="prob-fill"
                  style={{
                    width: `${team.champion * 100}%`,
                    background: colors[i],
                  }}
                />
              </div>
            </div>
          );
        })}
      </section>

      {/* Mapa de grupos — quien clasifica */}
      <section className="card-terminal p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-1.5 h-1.5 rounded-full bg-[#3b82f6]" />
          <h2 className="text-sm font-mono text-[#737373] uppercase tracking-wider">
            Clasificacion por Grupo (proyectada)
          </h2>
          <span className="ml-auto text-xs font-mono text-[#22c55e]">
            VERDE = avanza &nbsp; GRIS = elimina
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {groups.map((g) => {
            const group = groupStandings.find((gs) => gs.groupName === g);
            if (!group) return null;
            return (
              <a
                key={g}
                href={`/grupo/${g}`}
                className="bg-[#0a0a0f] border border-[#1e1e2a] rounded p-3 hover:border-[#3b82f6] transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-[#3b82f6] font-mono">
                    GRP {g}
                  </span>
                  <span className="text-[10px] font-mono text-[#737373]">
                    PROJ
                  </span>
                </div>
                <div className="space-y-1">
                  {group.standings.map((team, pos) => {
                    const advances = pos < 2;
                    const stageProb = stageProbabilities.find(
                      (s) => s.teamId === team.teamId
                    );
                    return (
                      <div
                        key={team.teamId}
                        className={`flex items-center justify-between text-xs py-0.5 px-1.5 rounded ${
                          advances
                            ? "bg-[#22c55e]/8"
                            : "opacity-50"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-mono w-3 ${
                              advances ? "text-[#22c55e]" : "text-[#737373]"
                            }`}
                          >
                            {pos + 1}
                          </span>
                          <span
                            className={`font-bold truncate max-w-[90px] ${
                              advances ? "text-[#e5e5e5]" : "text-[#737373]"
                            }`}
                          >
                            {team.teamName}
                          </span>
                        </div>
                        <span
                          className="font-mono text-[10px]"
                          style={{
                            color: advances ? "#22c55e" : "#737373",
                          }}
                        >
                          {stageProb
                            ? `${(stageProb.groups * 100).toFixed(0)}%`
                            : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Bracket visual — camino al título */}
      <section className="card-terminal p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
          <h2 className="text-sm font-mono text-[#737373] uppercase tracking-wider">
            Camino al Titulo — Top 16 Candidatos
          </h2>
        </div>

        {/* Stage header */}
        <div className="grid grid-cols-7 gap-1 mb-3 sticky top-0 bg-[#12121a] py-2 z-10">
          {["EQUIPO", "CLASIF.", "32VOS", "16VOS", "CUARTOS", "SEMIS", "FINAL / CAMP"].map(
            (label, i) => (
              <div
                key={label}
                className={`text-[10px] font-mono text-[#737373] uppercase tracking-wider ${
                  i === 0 ? "col-span-1" : "text-center"
                }`}
              >
                {label}
              </div>
            )
          )}
        </div>

        <div className="space-y-1">
          {top16.map((team, i) => {
            const stages = [
              team.groups,
              team.r32,
              team.r16,
              team.qf,
              team.sf,
              team.champion,
            ];
            const stageColors = [
              "#3b82f6",
              "#06b6d4",
              "#a855f7",
              "#f59e0b",
              "#ef4444",
              "#00ff88",
            ];
            return (
              <div
                key={team.teamId}
                className={`grid grid-cols-7 gap-1 items-center py-2 px-2 rounded ${
                  i < 4 ? "bg-[#0a0a0f]" : "bg-[#0a0a0f]/50"
                }`}
              >
                {/* Team name */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#737373] font-mono w-4">
                    {i + 1}
                  </span>
                  <span
                    className={`text-xs font-bold truncate ${
                      i < 4 ? "text-[#e5e5e5]" : "text-[#737373]"
                    }`}
                  >
                    {team.teamName}
                  </span>
                </div>

                {/* Stage probability bars */}
                {stages.map((prob, si) => (
                  <div key={si} className="flex flex-col items-center gap-0.5">
                    <span
                      className="text-xs font-mono font-bold"
                      style={{ color: prob > 0.1 ? stageColors[si] : "#737373" }}
                    >
                      {(prob * 100).toFixed(0)}%
                    </span>
                    <div className="w-full h-1 bg-[#1e1e2a] rounded overflow-hidden">
                      <div
                        className="h-full rounded"
                        style={{
                          width: `${Math.min(prob * 100, 100)}%`,
                          background: stageColors[si],
                          opacity: prob > 0.05 ? 1 : 0.3,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bracket de semifinales proyectado */}
      <section className="card-terminal p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-1.5 h-1.5 rounded-full bg-[#f59e0b]" />
          <h2 className="text-sm font-mono text-[#737373] uppercase tracking-wider">
            Proyeccion Semifinales y Final
          </h2>
        </div>

        {/* Bracket visual simplificado */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          {/* Semi 1 */}
          <div className="space-y-2">
            <p className="text-[10px] font-mono text-[#737373] uppercase tracking-wider mb-3 text-center">
              Semifinal 1
            </p>
            {top4.slice(0, 2).map((team) => (
              <div
                key={team.teamId}
                className="bg-[#0a0a0f] border border-[#1e1e2a] p-3 rounded"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">{team.teamName}</span>
                  <span className="text-xs font-mono text-[#f59e0b]">
                    {(team.sf * 100).toFixed(0)}%
                  </span>
                </div>
                <ProbBar value={team.sf} color="#f59e0b" />
              </div>
            ))}
            <div className="text-center text-xs font-mono text-[#737373] py-1">
              ↓ Ganador avanza a Final
            </div>
          </div>

          {/* Final */}
          <div className="space-y-2">
            <p className="text-[10px] font-mono text-[#737373] uppercase tracking-wider mb-3 text-center">
              Final Proyectada
            </p>
            {top4.slice(0, 2).map((team) => (
              <div
                key={team.teamId}
                className="bg-[#0a0a0f] border border-[#00ff88]/30 p-3 rounded"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-bold">{team.teamName}</span>
                  <span className="text-sm font-bold text-[#00ff88]">
                    {(team.champion * 100).toFixed(1)}%
                  </span>
                </div>
                <ProbBar value={team.champion} color="#00ff88" />
              </div>
            ))}
            <div className="text-center pt-2">
              <span className="text-xs font-mono text-[#00ff88] bg-[#00ff88]/10 px-3 py-1 rounded">
                FINAL PROYECTADA
              </span>
            </div>
          </div>

          {/* Semi 2 */}
          <div className="space-y-2">
            <p className="text-[10px] font-mono text-[#737373] uppercase tracking-wider mb-3 text-center">
              Semifinal 2
            </p>
            {top4.slice(2, 4).map((team) => (
              <div
                key={team.teamId}
                className="bg-[#0a0a0f] border border-[#1e1e2a] p-3 rounded"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold">{team.teamName}</span>
                  <span className="text-xs font-mono text-[#f59e0b]">
                    {(team.sf * 100).toFixed(0)}%
                  </span>
                </div>
                <ProbBar value={team.sf} color="#f59e0b" />
              </div>
            ))}
            <div className="text-center text-xs font-mono text-[#737373] py-1">
              ↓ Ganador avanza a Final
            </div>
          </div>
        </div>
      </section>

      {/* Tabla completa todas las etapas */}
      <section className="card-terminal p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-1.5 h-1.5 rounded-full bg-[#06b6d4]" />
          <h2 className="text-sm font-mono text-[#737373] uppercase tracking-wider">
            Probabilidades Completas — Todos los Equipos
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-[#1e1e2a]">
                <th className="text-left text-[#737373] py-2 pr-4 w-6">#</th>
                <th className="text-left text-[#737373] py-2 pr-4">Equipo</th>
                {STAGE_LABELS.map((label, i) => (
                  <th
                    key={label}
                    className="text-center py-2 px-2"
                    style={{ color: STAGE_COLORS[i] }}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stageProbabilities.map((team, i) => {
                const stages = [
                  team.groups,
                  team.r32,
                  team.r16,
                  team.qf,
                  team.sf,
                  team.final,
                  team.champion,
                ];
                return (
                  <tr
                    key={team.teamId}
                    className={`border-b border-[#1e1e2a]/50 hover:bg-[#1e1e2a]/30 transition-colors ${
                      i < 8 ? "" : "opacity-70"
                    }`}
                  >
                    <td className="py-2 pr-4 text-[#737373]">{i + 1}</td>
                    <td className="py-2 pr-4 font-bold text-[#e5e5e5]">
                      {team.teamName}
                    </td>
                    {stages.map((prob, si) => (
                      <td key={si} className="text-center py-2 px-2">
                        <span
                          style={{
                            color:
                              prob > 0.5
                                ? STAGE_COLORS[si]
                                : prob > 0.2
                                ? STAGE_COLORS[si] + "cc"
                                : prob > 0.05
                                ? "#737373"
                                : "#3a3a3a",
                          }}
                        >
                          {prob > 0.005 ? `${(prob * 100).toFixed(1)}%` : "—"}
                        </span>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
