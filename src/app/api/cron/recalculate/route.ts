import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { seedTeams } from "@/lib/db/seed";
import { predictMatch, savePrediction } from "@/lib/model";

export const dynamic = "force-dynamic";

// Recalculo diario: vuelve a correr el modelo para cada partido programado
// y guarda las predicciones con timestamp. Disparado por Vercel Cron
// (ver vercel.json) o manualmente via pnpm cron:run.
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const db = getDb();
  seedTeams();

  const fixtures = db.prepare(
    "SELECT id FROM fixtures WHERE status = 'scheduled'"
  ).all() as Array<{ id: number }>;

  let processed = 0;
  for (const fixture of fixtures) {
    const prediction = predictMatch(fixture.id);
    if (prediction) {
      savePrediction(prediction);
      processed++;
    }
  }

  return NextResponse.json({ ok: true, processed, total: fixtures.length });
}
