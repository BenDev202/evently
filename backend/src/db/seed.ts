import { pool } from "./index.js";

/**
 * Seed FICTIONAL data only (never real attendee information):
 * admin, organizer, check-in staff, attendee, categories, sample events.
 */
async function main() {
  console.log("TODO: seed fictional EventHub data");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
