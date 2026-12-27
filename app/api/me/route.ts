import { getUser } from "@/lib/auth";
import { answer } from "@/lib/replies";

// GET /api/me says who is logged in, or null.
export async function GET() {
  return answer(async () => Response.json({ user: await getUser() }));
}
