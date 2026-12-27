import { hashPassword, logIn } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { answer, problem } from "@/lib/replies";

// POST /api/signup creates an account and logs the person in.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const password = body?.password;

  if (name.length < 2 || name.length > 30) {
    return problem(400, "Name must be 2 to 30 characters.");
  }
  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 200
  ) {
    return problem(400, "Password must be at least 8 characters.");
  }

  return answer(async () => {
    const sql = getDb();
    const [user] = await sql`
      INSERT INTO users (name, password_hash)
      VALUES (${name}, ${await hashPassword(password)})
      ON CONFLICT DO NOTHING
      RETURNING id
    `;
    if (!user) {
      return problem(400, "That name is taken. Try another one.");
    }
    await logIn(user.id);
    return Response.json({ success: true }, { status: 201 });
  });
}
