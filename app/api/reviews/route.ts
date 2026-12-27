import { getDb } from "@/lib/db";

// The largest number a Postgres INTEGER column can hold.
const MAX_ID = 2147483647;

function reject(reason: string) {
  return Response.json({ error: reason }, { status: 400 });
}

// POST /api/reviews saves one review.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null) {
    return reject("Send a review as JSON.");
  }
  const { restaurantId, rating, comment } = body;

  // Check 1: the rating is a whole number from 1 to 5.
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return reject("Rating must be a whole number from 1 to 5.");
  }

  // Check 2: the comment has something in it besides spaces.
  if (typeof comment !== "string" || comment.trim() === "") {
    return reject("Comment cannot be empty.");
  }

  // Check 3: the restaurant exists. Only the database knows this.
  if (
    !Number.isInteger(restaurantId) ||
    restaurantId < 1 ||
    restaurantId > MAX_ID
  ) {
    return reject("That restaurant does not exist.");
  }

  try {
    const sql = getDb();
    const restaurants = await sql`
      SELECT id FROM restaurants WHERE id = ${restaurantId}
    `;
    if (restaurants.length === 0) {
      return reject("That restaurant does not exist.");
    }

    // Store the fact. No average is updated here, or anywhere else.
    const [review] = await sql`
      INSERT INTO reviews (restaurant_id, rating, comment)
      VALUES (${restaurantId}, ${rating}, ${comment.trim()})
      RETURNING id
    `;
    return Response.json(
      { success: true, reviewId: review.id },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Something broke on our side. Please try again." },
      { status: 500 },
    );
  }
}
