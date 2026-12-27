// Run with: npm run db:setup
// Creates the two tables and adds the starting rows, then prints them.
// Safe to run again: it only adds what is missing.
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Add it to .env.local first.");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);

// The database accepts one statement at a time, so split each file on ";".
function statementsIn(fileName) {
  return readFileSync(new URL(fileName, import.meta.url), "utf8")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
}

const [{ found }] = await sql`
  SELECT COUNT(*)::int AS found
  FROM information_schema.tables
  WHERE table_schema = 'public' AND table_name IN ('restaurants', 'reviews')
`;

if (found > 0) {
  console.log("The tables already exist, so they were left alone.");
} else {
  const statements = [
    ...statementsIn("schema.sql"),
    ...statementsIn("seed.sql"),
  ];
  // One transaction: either every statement works, or none of them happen.
  await sql.transaction(statements.map((statement) => sql.query(statement)));
  console.log("Created the tables and added the starting rows.");
}

// Both files only add what is missing.
await sql.transaction(
  [
    ...statementsIn("more-restaurants.sql"),
    ...statementsIn("accounts.sql"),
  ].map((statement) => sql.query(statement)),
);

console.log("\nrestaurants");
console.table(await sql`SELECT * FROM restaurants ORDER BY id`);
console.log("\nreviews");
console.table(await sql`SELECT * FROM reviews ORDER BY id`);
