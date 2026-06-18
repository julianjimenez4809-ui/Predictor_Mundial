import { getDb } from "../src/lib/db";
import { seedTeams } from "../src/lib/db/seed";
import { predictMatch, savePrediction } from "../src/lib/model";

async function runCron() {
  console.log("Starting cron job...");
  const db = getDb();

  seedTeams();

  const fixtures = db.prepare("SELECT id FROM fixtures WHERE status = 'scheduled'").all() as Array<{ id: number }>;

  console.log(`Processing ${fixtures.length} fixtures...`);

  let processed = 0;
  for (const fixture of fixtures) {
    try {
      const prediction = predictMatch(fixture.id);
      if (prediction) {
        savePrediction(prediction);
        processed++;
        console.log(`Processed fixture ${fixture.id}: ${prediction.homeTeam} vs ${prediction.awayTeam}`);
      }
    } catch (error) {
      console.error(`Error processing fixture ${fixture.id}:`, error);
    }
  }

  console.log(`Cron job completed. Processed ${processed} fixtures.`);
}

runCron().catch(console.error);
