import "dotenv/config";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { schema } from "./schemas/index.js";
import { AppError } from "../utils/errors/AppError.js";
import { ERROR_CODES } from "../utils/errors/errorCodes.js";
import { config } from "../config/env.js";

if (!config.database.url) {
  throw new AppError(ERROR_CODES.DATABASE_URL_MISSING);
}

const isSeeding = process.env.DB_SEEDING === "true";
const isMigrating = process.env.DB_MIGRATING === "true";

const pool = mysql.createPool({
  uri: config.database.url,
  ssl:
    config.environment === "production"
      ? { rejectUnauthorized: true }
      : undefined,
  waitForConnections: true,
  connectionLimit: isSeeding || isMigrating ? 1 : 10,
  idleTimeout: 30000,
  connectTimeout: 5000,
});

// `mode: "default"` is required by Drizzle for MySQL when a schema is passed.
export const db = drizzle(pool, { schema, mode: "default" });

export { pool };

process.on("SIGINT", async () => {
  console.log("SIGINT received. Closing MySQL pool...");
  await pool.end();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("SIGTERM received. Closing MySQL pool...");
  await pool.end();
  process.exit(0);
});
