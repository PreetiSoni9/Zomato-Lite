import { logOut } from "@/lib/auth";
import { answer } from "@/lib/replies";

// POST /api/logout ends the visit.
export async function POST() {
  return answer(async () => {
    await logOut();
    return Response.json({ success: true });
  });
}
