import { loadEnvFile } from "node:process";
loadEnvFile(".env");
import { neon } from "@neondatabase/serverless";

async function testConnection() {
  try {
    const databaseUrl = process.env.DATABASE_URL;

    if (!databaseUrl) {
      throw new Error("DATABASE_URL is missing.");
    }

    const sql = neon(databaseUrl);
    const result = await sql`SELECT NOW() AS current_time`;

    console.log("Neon database connected successfully!");
    console.log("Database time:", result[0].current_time);
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exitCode = 1;
  }
}

testConnection();
