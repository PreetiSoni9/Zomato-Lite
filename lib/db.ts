import { neon } from "@neondatabase/serverless";

// Opens the line to the database. This runs when a request arrives, not when
// the app is built, so a missing DATABASE_URL shows up on the live site.
export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  return neon(url);
}
