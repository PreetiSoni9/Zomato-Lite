import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { answer, problem, readId } from "@/lib/replies";

// POST /api/reviews saves one review.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null) {
    return problem(400, "Send a review as JSON.");
  }
  const { restaurantId, rating, comment } = body;

  // Check 1: the rating is a whole number from 1 to 5.
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return problem(400, "Rating must be a whole number from 1 to 5.");
  }

  // Check 2: the comment has something in it besides spaces.
  if (typeof comment !== "string" || comment.trim() === "") {
    return problem(400, "Comment cannot be empty.");
  }

  return answer(async () => {
    const sql = getDb();

    // Check 3: the restaurant exists. Only the database knows this.
    const id = Number.isInteger(restaurantId)
      ? readId(String(restaurantId))
      : null;
    const restaurants = await sql`SELECT id FROM restaurants WHERE id = ${id}`;
    if (restaurants.length === 0) {
      return problem(400, "That restaurant does not exist.");
    }

    // Check 4: the person is logged in, so the review has an author.
    const user = await getUser();
    if (!user) {
      return problem(401, "Log in to write a review.");
    }

    // Store the fact. No average is updated here, or anywhere else.
    const [review] = await sql`
      INSERT INTO reviews (restaurant_id, user_id, rating, comment)
      VALUES (${id}, ${user.id}, ${rating}, ${comment.trim()})
      RETURNING id
    `;
    return Response.json(
      { success: true, reviewId: review.id },
      { status: 201 },
    );
  });
}
