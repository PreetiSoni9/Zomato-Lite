import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { answer, problem, readId } from "@/lib/replies";

type Context = { params: Promise<{ id: string }> };

// POST /api/reviews/1/helpful marks a review as helpful.
export async function POST(_request: Request, { params }: Context) {
  const id = readId((await params).id);

  return answer(async () => {
    const user = await getUser();
    if (!user) {
      return problem(401, "Log in to mark a review as helpful.");
    }
    const sql = getDb();
    const [review] =
      await sql`SELECT user_id AS "userId" FROM reviews WHERE id = ${id}`;
    if (!review) {
      return problem(404, "That review does not exist.");
    }
    if (review.userId === user.id) {
      return problem(400, "You cannot mark your own review as helpful.");
    }
    // Voting twice changes nothing.
    await sql`
      INSERT INTO helpful_votes (review_id, user_id)
      VALUES (${id}, ${user.id})
      ON CONFLICT DO NOTHING
    `;
    return Response.json({ success: true });
  });
}

// DELETE /api/reviews/1/helpful takes that vote back.
export async function DELETE(_request: Request, { params }: Context) {
  const id = readId((await params).id);

  return answer(async () => {
    const user = await getUser();
    if (!user) {
      return problem(401, "Log in to change your vote.");
    }
    const sql = getDb();
    await sql`
      DELETE FROM helpful_votes WHERE review_id = ${id} AND user_id = ${user.id}
    `;
    return Response.json({ success: true });
  });
}
