import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { answer, problem, readId } from "@/lib/replies";

// GET /api/restaurants/1 returns everything the restaurant page shows.
// ?sort= puts the older reviews in order: newest, highest or lowest.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = readId((await params).id);
  const sort = new URL(request.url).searchParams.get("sort") ?? "newest";

  return answer(async () => {
    const sql = getDb();
    const user = await getUser();
    const userId = user?.id ?? null;

    // Every review, with its author and its helpful votes counted.
    const reviews = sql`
      SELECT
        reviews.id,
        reviews.rating,
        reviews.comment,
        reviews.created_at AS "createdAt",
        users.name         AS "author",
        (SELECT COUNT(*)::int FROM helpful_votes
          WHERE review_id = reviews.id) AS "helpfulCount",
        EXISTS (SELECT 1 FROM helpful_votes
          WHERE review_id = reviews.id
            AND user_id = ${userId}::int) AS "markedHelpful",
        COALESCE(reviews.user_id = ${userId}::int, FALSE) AS "isMine"
      FROM reviews
      LEFT JOIN users ON users.id = reviews.user_id
      WHERE reviews.restaurant_id = ${id}
    `;

    // The questions are asked together, against one snapshot of the data, so a
    // review arriving midway cannot make the answers disagree.
    const [restaurants, totals, breakdown, latest, older] =
      await sql.transaction(
        [
          sql`
            SELECT name, cuisine, area
            FROM restaurants
            WHERE id = ${id}
          `,
          // With no reviews, AVG gives null: "no rating yet", which is not 0.
          sql`
            SELECT
              ROUND(AVG(rating), 1)::float8 AS "averageRating",
              COUNT(*)::int                 AS "totalReviews"
            FROM reviews
            WHERE restaurant_id = ${id}
          `,
          // How many reviews gave each rating, from 5 down to 1. The share is
          // out of 100, and sets how long each bar is.
          sql`
            SELECT
              stars.rating,
              COUNT(reviews.id)::int AS "count",
              COALESCE(
                ROUND(100.0 * COUNT(reviews.id)
                  / NULLIF(SUM(COUNT(reviews.id)) OVER (), 0)),
                0
              )::int AS "share"
            FROM GENERATE_SERIES(1, 5) AS stars (rating)
            LEFT JOIN reviews
              ON reviews.rating = stars.rating AND reviews.restaurant_id = ${id}
            GROUP BY stars.rating
            ORDER BY stars.rating DESC
          `,
          sql`
            ${reviews}
            ORDER BY reviews.created_at DESC, reviews.id DESC
            LIMIT 1
          `,
          // The latest review is left out, so it is not shown twice.
          sql`
            ${reviews}
              AND reviews.id <> (
                SELECT id FROM reviews
                WHERE restaurant_id = ${id}
                ORDER BY created_at DESC, id DESC
                LIMIT 1
              )
            ORDER BY
              CASE WHEN ${sort}::text = 'highest' THEN reviews.rating END DESC,
              CASE WHEN ${sort}::text = 'lowest' THEN reviews.rating END ASC,
              reviews.created_at DESC,
              reviews.id DESC
          `,
        ],
        { isolationLevel: "RepeatableRead", readOnly: true },
      );

    if (restaurants.length === 0) {
      return problem(404, "That restaurant does not exist.");
    }

    const { name, cuisine, area } = restaurants[0];
    const { averageRating, totalReviews } = totals[0];
    return Response.json({
      name,
      cuisine,
      area,
      averageRating,
      totalReviews,
      ratingBreakdown: breakdown,
      latestReview: latest[0] ?? null,
      reviews: older,
    });
  });
}
