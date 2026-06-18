import { predictMatch } from "@/lib/model";

export default async function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const fixtureId = parseInt(id);
  
  let prediction;
  try {
    prediction = predictMatch(fixtureId);
  } catch {
    prediction = null;
  }

  if (!prediction) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="card-terminal p-6 text-center">
          <p className="text-[#737373]">Partido no encontrado</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="card-terminal p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-center flex-1">
            <p className="text-2xl font-bold">{prediction.homeTeam}</p>
            <p className="text-xs text-[#737373] font-mono mt-1">LOCAL</p>
          </div>
          <div className="px-6">
            <span className="text-4xl font-bold text-[#00ff88]">VS</span>
          </div>
          <div className="text-center flex-1">
            <p className="text-2xl font-bold">{prediction.awayTeam}</p>
            <p className="text-xs text-[#737373] font-mono mt-1">VISITANTE</p>
          </div>
        </div>
        <div className="text-center">
          <span
            className={`text-xs font-mono px-2 py-1 rounded ${
              prediction.confidence === "high"
                ? "bg-[#22c55e]/20 text-[#22c55e]"
                : prediction.confidence === "medium"
                ? "bg-[#f59e0b]/20 text-[#f59e0b]"
                : "bg-[#ef4444]/20 text-[#ef4444]"
            }`}
          >
            CONFIANZA: {prediction.confidence.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card-terminal p-6">
          <h3 className="text-sm font-mono text-[#737373] uppercase tracking-wider mb-4">
            Resultado 1X2
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Local</span>
              <div className="flex items-center gap-3">
                <div className="prob-bar w-24">
                  <div
                    className="prob-fill"
                    style={{
                      width: `${prediction.markets.result1X2.home * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-mono font-bold w-12 text-right">
                  {(prediction.markets.result1X2.home * 100).toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Empate</span>
              <div className="flex items-center gap-3">
                <div className="prob-bar w-24">
                  <div
                    className="prob-fill"
                    style={{
                      width: `${prediction.markets.result1X2.draw * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-mono font-bold w-12 text-right">
                  {(prediction.markets.result1X2.draw * 100).toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Visitante</span>
              <div className="flex items-center gap-3">
                <div className="prob-bar w-24">
                  <div
                    className="prob-fill"
                    style={{
                      width: `${prediction.markets.result1X2.away * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-mono font-bold w-12 text-right">
                  {(prediction.markets.result1X2.away * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="card-terminal p-6">
          <h3 className="text-sm font-mono text-[#737373] uppercase tracking-wider mb-4">
            Doble Oportunidad
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">1X (Local o Empate)</span>
              <span className="text-sm font-mono font-bold">
                {(prediction.markets.doubleChance.homeOrDraw * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">12 (Local o Visitante)</span>
              <span className="text-sm font-mono font-bold">
                {(prediction.markets.doubleChance.homeOrAway * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">X2 (Empate o Visitante)</span>
              <span className="text-sm font-mono font-bold">
                {(prediction.markets.doubleChance.drawOrAway * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div className="card-terminal p-6">
          <h3 className="text-sm font-mono text-[#737373] uppercase tracking-wider mb-4">
            Over/Under Goles
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Over 1.5</span>
              <div className="flex items-center gap-3">
                <div className="prob-bar w-24">
                  <div
                    className="prob-fill"
                    style={{
                      width: `${prediction.markets.overUnder.over1_5 * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-mono font-bold w-12 text-right">
                  {(prediction.markets.overUnder.over1_5 * 100).toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Over 2.5</span>
              <div className="flex items-center gap-3">
                <div className="prob-bar w-24">
                  <div
                    className="prob-fill"
                    style={{
                      width: `${prediction.markets.overUnder.over2_5 * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-mono font-bold w-12 text-right">
                  {(prediction.markets.overUnder.over2_5 * 100).toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Over 3.5</span>
              <div className="flex items-center gap-3">
                <div className="prob-bar w-24">
                  <div
                    className="prob-fill"
                    style={{
                      width: `${prediction.markets.overUnder.over3_5 * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-mono font-bold w-12 text-right">
                  {(prediction.markets.overUnder.over3_5 * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="card-terminal p-6">
          <h3 className="text-sm font-mono text-[#737373] uppercase tracking-wider mb-4">
            BTTS (Ambos Marcan)
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Si</span>
              <div className="flex items-center gap-3">
                <div className="prob-bar w-24">
                  <div
                    className="prob-fill"
                    style={{
                      width: `${prediction.markets.btts.yes * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-mono font-bold w-12 text-right">
                  {(prediction.markets.btts.yes * 100).toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">No</span>
              <div className="flex items-center gap-3">
                <div className="prob-bar w-24">
                  <div
                    className="prob-fill"
                    style={{
                      width: `${prediction.markets.btts.no * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-mono font-bold w-12 text-right">
                  {(prediction.markets.btts.no * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="card-terminal p-6">
          <h3 className="text-sm font-mono text-[#737373] uppercase tracking-wider mb-4">
            Marcadores Exactos (Top 5)
          </h3>
          <div className="space-y-2">
            {prediction.markets.exactScores.map((score, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-sm font-mono">
                  {score.home} - {score.away}
                </span>
                <span className="text-sm font-mono text-[#00ff88]">
                  {(score.probability * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-terminal p-6">
          <h3 className="text-sm font-mono text-[#737373] uppercase tracking-wider mb-4">
            Tarjetas
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Over 3.5 Amarillas</span>
              <span className="text-sm font-mono font-bold">
                {(prediction.markets.cards.over3_5 * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Over 4.5 Amarillas</span>
              <span className="text-sm font-mono font-bold">
                {(prediction.markets.cards.over4_5 * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Tarjeta Roja</span>
              <span className="text-sm font-mono font-bold text-[#ef4444]">
                {(prediction.markets.cards.redCard * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div className="card-terminal p-6">
          <h3 className="text-sm font-mono text-[#737373] uppercase tracking-wider mb-4">
            Corners
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Over 9.5</span>
              <span className="text-sm font-mono font-bold">
                {(prediction.markets.corners.over9_5 * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Over 10.5</span>
              <span className="text-sm font-mono font-bold">
                {(prediction.markets.corners.over10_5 * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Over 11.5</span>
              <span className="text-sm font-mono font-bold">
                {(prediction.markets.corners.over11_5 * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div className="card-terminal p-6">
          <h3 className="text-sm font-mono text-[#737373] uppercase tracking-wider mb-4">
            Clean Sheet
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">{prediction.homeTeam} a cero</span>
              <span className="text-sm font-mono font-bold">
                {(prediction.markets.cleanSheet.home * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">{prediction.awayTeam} a cero</span>
              <span className="text-sm font-mono font-bold">
                {(prediction.markets.cleanSheet.away * 100).toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {prediction.markets.scorers.length > 0 && (
        <div className="card-terminal p-6">
          <h3 className="text-sm font-mono text-[#737373] uppercase tracking-wider mb-4">
            Goleadores
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {prediction.markets.scorers.map((scorer, i) => (
              <div
                key={i}
                className="bg-[#0a0a0f] border border-[#1e1e2a] p-3 rounded"
              >
                <p className="text-sm font-bold truncate">{scorer.playerName}</p>
                <div className="flex items-center justify-between mt-2 text-xs font-mono">
                  <span className="text-[#737373]">
                    Cualquier momento:{" "}
                    <span className="text-[#00ff88]">
                      {(scorer.anytime * 100).toFixed(1)}%
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#737373]">
                    Primer gol:{" "}
                    <span className="text-[#f59e0b]">
                      {(scorer.firstGoal * 100).toFixed(1)}%
                    </span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
