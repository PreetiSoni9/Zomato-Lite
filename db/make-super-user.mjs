// Run with: npm run db:make-super-user -- "Their name"
// Lets one account open the dashboard.
import { neon } from "@neondatabase/serverless";

const name = process.argv[2];
if (!process.env.DATABASE_URL || !name) {
  console.error('Usage: npm run db:make-super-user -- "Their name"');
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const [user] = await sql`
  UPDATE users SET is_super_user = TRUE
  WHERE LOWER(name) = LOWER(${name})
  RETURNING name
`;
console.log(
  user ? `${user.name} is now a super user.` : "No account has that name.",
);
