import { logIn, passwordMatches } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { answer, problem } from "@/lib/replies";

// POST /api/login checks a name and password, and logs the person in.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.name !== "string" || typeof body?.password !== "string") {
    return problem(400, "Enter your name and password.");
  }
  const { name, password } = body;

  return answer(async () => {
    const sql = getDb();
    const [user] = await sql`
      SELECT id, password_hash FROM users WHERE LOWER(name) = LOWER(${name.trim()})
    `;
    if (!user || !(await passwordMatches(password, user.password_hash))) {
      return problem(401, "Name or password is wrong.");
    }
    await logIn(user.id);
    return Response.json({ success: true });
  });
}
