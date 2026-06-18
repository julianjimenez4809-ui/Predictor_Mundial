/**
 * Recalcula strengths (fórmula exponencial) y regenera todas las predicciones.
 * Ejecutar: npx tsx scripts/recalculate-model.ts
 */

import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "mundial.db");
const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// ------------------------------------------------------------------ helpers
function factorial(n: number): number {
  if (n <= 1) return 1;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}
function poissonPMF(k: number, lam: number): number {
  if (lam <= 0) return k === 0 ? 1 : 0;
  return (Math.pow(lam, k) * Math.exp(-lam)) / factorial(k);
}
function poissonCDF(k: number, lam: number): number {
  let s = 0;
  for (let i = 0; i <= k; i++) s += poissonPMF(i, lam);
  return s;
}

function calcLambdas(ha: number, hd: number, aa: number, ad: number, homeAdv: number) {
  const avg = 1.35;
  return { hL: ha * ad * avg * homeAdv, aL: aa * hd * avg };
}

function matchProbs(hL: number, aL: number, maxG = 8) {
  let homeWin = 0, draw = 0, awayWin = 0;
  let over1_5 = 0, over2_5 = 0, over3_5 = 0, btts = 0;
  let homeCS = 0, awayCS = 0;
  const scores: Array<{ hg: number; ag: number; p: number }> = [];
  for (let h = 0; h <= maxG; h++) {
    for (let a = 0; a <= maxG; a++) {
      const p = poissonPMF(h, hL) * poissonPMF(a, aL);
      if (h > a) homeWin += p;
      else if (h === a) draw += p;
      else awayWin += p;
      if (h + a > 1.5) over1_5 += p;
      if (h + a > 2.5) over2_5 += p;
      if (h + a > 3.5) over3_5 += p;
      if (h > 0 && a > 0) btts += p;
      if (a === 0) homeCS += p;
      if (h === 0) awayCS += p;
      scores.push({ hg: h, ag: a, p });
    }
  }
  scores.sort((a, b) => b.p - a.p);
  return { homeWin, draw, awayWin, over1_5, over2_5, over3_5, btts, homeCS, awayCS, top5: scores.slice(0, 5) };
}

function cardProbs(intensity: number) {
  const eY = 3.5 * intensity;
  const eR = 0.2 * intensity;
  return {
    over3_5: 1 - poissonCDF(3, eY),
    over4_5: 1 - poissonCDF(4, eY),
    redCard: 1 - Math.exp(-eR),
  };
}

function cornerProbs(hL: number, aL: number, intensity: number) {
  const eC = (hL + aL) * 3.7 * intensity;
  return {
    over9_5: 1 - poissonCDF(9, eC),
    over10_5: 1 - poissonCDF(10, eC),
    over11_5: 1 - poissonCDF(11, eC),
  };
}

// ------------------------------------------------------------------ 1. limpia duplicados
const orphans = db.prepare(
  `SELECT id FROM teams
   WHERE id NOT IN (SELECT DISTINCT home_team_id FROM fixtures)
     AND id NOT IN (SELECT DISTINCT away_team_id FROM fixtures)`
).all() as Array<{ id: number }>;

if (orphans.length > 0) {
  const ids = orphans.map((o) => o.id).join(",");
  db.prepare(`DELETE FROM players WHERE team_id IN (${ids})`).run();
  db.prepare(`DELETE FROM teams WHERE id IN (${ids})`).run();
  console.log(`Eliminados ${orphans.length} equipos duplicados`);
} else {
  console.log("Sin duplicados");
}

// ------------------------------------------------------------------ 2. strengths exponencial
const HOST_NATIONS = new Set(["USA", "Mexico", "Canada"]);

const teams = db.prepare("SELECT id, name, fifa_ranking FROM teams").all() as Array<{
  id: number; name: string; fifa_ranking: number;
}>;

const updateStr = db.prepare("UPDATE teams SET attack_strength = ?, defense_strength = ? WHERE id = ?");

for (const t of teams) {
  const r = t.fifa_ranking || 50;
  let atk = 0.45 + 1.2 * Math.exp(-0.025 * (r - 1));
  const def = 0.5 + 0.7 * (1 - Math.exp(-0.02 * (r - 1)));
  if (HOST_NATIONS.has(t.name)) atk *= 1.08;
  updateStr.run(Math.round(atk * 1000) / 1000, Math.round(def * 1000) / 1000, t.id);
}
console.log(`Strengths actualizados para ${teams.length} equipos`);

const topTeams = db.prepare(
  "SELECT name, fifa_ranking, attack_strength, defense_strength FROM teams ORDER BY fifa_ranking LIMIT 15"
).all() as Array<{ name: string; fifa_ranking: number; attack_strength: number; defense_strength: number }>;

console.log("\nTop 15 equipos:");
topTeams.forEach((t) =>
  console.log(`  ${String(t.fifa_ranking).padStart(3)}. ${t.name.padEnd(25)} ATK:${t.attack_strength.toFixed(3)}  DEF:${t.defense_strength.toFixed(3)}`)
);

// ------------------------------------------------------------------ 3. recalcula predicciones
const fixtures = db.prepare(
  `SELECT f.id,
          ht.name as hname, ht.attack_strength as ha, ht.defense_strength as hd,
          at.name as aname, at.attack_strength as aa, at.defense_strength as ad
   FROM fixtures f
   JOIN teams ht ON f.home_team_id = ht.id
   JOIN teams at ON f.away_team_id = at.id`
).all() as Array<{
  id: number; hname: string; ha: number; hd: number;
  aname: string; aa: number; ad: number;
}>;

const insPred = db.prepare(`INSERT INTO predictions (fixture_id, market, selection, probability, confidence, model_version) VALUES (?, ?, ?, ?, ?, 'v2')`);
const insHist = db.prepare(`INSERT INTO prediction_history (fixture_id, market, selection, probability, predicted_at, model_version) VALUES (?, ?, ?, ?, datetime('now'), 'v2')`);
const delPred = db.prepare("DELETE FROM predictions WHERE fixture_id = ?");

function saveFixture(f: typeof fixtures[0]) {
  const homeAdv = HOST_NATIONS.has(f.hname) ? 1.08 : 1.0;
  const { hL, aL } = calcLambdas(f.ha, f.hd, f.aa, f.ad, homeAdv);
  const mp = matchProbs(hL, aL);
  const matchCloseness = 1 - Math.abs(mp.homeWin - mp.awayWin);
  const intensity = 0.75 + 0.5 * matchCloseness;
  const cp = cardProbs(intensity);
  const cnp = cornerProbs(hL, aL, intensity);

  const maxP = Math.max(mp.homeWin, mp.draw, mp.awayWin);
  const conf = maxP > 0.6 ? "high" : maxP > 0.4 ? "medium" : "low";

  const entries = [
    ["1X2", "home", mp.homeWin],
    ["1X2", "draw", mp.draw],
    ["1X2", "away", mp.awayWin],
    ["double_chance", "1X", mp.homeWin + mp.draw],
    ["double_chance", "12", mp.homeWin + mp.awayWin],
    ["double_chance", "X2", mp.draw + mp.awayWin],
    ["over_under", "over_1.5", mp.over1_5],
    ["over_under", "over_2.5", mp.over2_5],
    ["over_under", "over_3.5", mp.over3_5],
    ["btts", "yes", mp.btts],
    ["btts", "no", 1 - mp.btts],
    ["clean_sheet", "home", mp.homeCS],
    ["clean_sheet", "away", mp.awayCS],
    ["cards", "over_3.5", cp.over3_5],
    ["cards", "over_4.5", cp.over4_5],
    ["cards", "red_card", cp.redCard],
    ["corners", "over_9.5", cnp.over9_5],
    ["corners", "over_10.5", cnp.over10_5],
    ["corners", "over_11.5", cnp.over11_5],
    ...mp.top5.map((s) => ["exact_score", `${s.hg}-${s.ag}`, s.p] as [string, string, number]),
  ] as Array<[string, string, number]>;

  delPred.run(f.id);
  for (const [mkt, sel, p] of entries) {
    insPred.run(f.id, mkt, sel, p, conf);
    insHist.run(f.id, mkt, sel, p);
  }
}

const txn = db.transaction(() => {
  for (const f of fixtures) saveFixture(f);
});
txn();
console.log(`\nPredicciones regeneradas: ${fixtures.length} partidos`);

// ------------------------------------------------------------------ 4. verificación
console.log("\nVerificación de probabilidades 1X2:");
const checks = [
  { name: "Argentina vs Jordan", hname: "Argentina", aname: "Jordan" },
  { name: "Argentina vs Algeria", hname: "Argentina", aname: "Algeria" },
  { name: "Brazil vs Haiti", hname: "Brazil", aname: "Haiti" },
  { name: "France vs Norway", hname: "France", aname: "Norway" },
  { name: "USA vs Turkiye", hname: "USA", aname: "Turkiye" },
  { name: "Spain vs Saudi Arabia", hname: "Spain", aname: "Saudi Arabia" },
  { name: "Germany vs Ecuador", hname: "Germany", aname: "Ecuador" },
  { name: "England vs Croatia", hname: "England", aname: "Croatia" },
];

for (const c of checks) {
  const fxt = fixtures.find((f) => f.hname === c.hname && f.aname === c.aname);
  if (!fxt) continue;
  const preds = db.prepare("SELECT selection, probability FROM predictions WHERE fixture_id = ? AND market = '1X2'").all(fxt.id) as Array<{ selection: string; probability: number }>;
  const h = preds.find((p) => p.selection === "home")?.probability ?? 0;
  const d = preds.find((p) => p.selection === "draw")?.probability ?? 0;
  const a = preds.find((p) => p.selection === "away")?.probability ?? 0;
  // Lambdas actuales
  const homeAdv = HOST_NATIONS.has(fxt.hname) ? 1.08 : 1.0;
  const { hL, aL } = calcLambdas(fxt.ha, fxt.hd, fxt.aa, fxt.ad, homeAdv);
  console.log(`  ${c.name.padEnd(28)} ${(h*100).toFixed(1)}% / ${(d*100).toFixed(1)}% / ${(a*100).toFixed(1)}%  [λ ${hL.toFixed(2)} vs ${aL.toFixed(2)}]`);
}

console.log("\nListo! Reinicia el servidor Next.js para reflejar los cambios.");
db.close();
