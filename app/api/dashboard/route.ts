import { getUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { answer, problem } from "@/lib/replies";

// GET /api/dashboard returns the numbers behind the app, to super users only.
export async function GET() {
  return answer(async () => {
    const user = await getUser();
    if (!user) {
      return problem(401, "Log in to see the dashboard.");
    }
    if (!user.isSuperUser) {
      return problem(403, "Only a super user can see the dashboard.");
    }

    const sql = getDb();
    const [totals, days, ratings, restaurants, reviews, accounts] =
      await sql.transaction(
        [
          sql`
            SELECT
              (SELECT COUNT(*)::int FROM reviews)       AS "reviews",
              (SELECT ROUND(AVG(rating), 1)::float8 FROM reviews)
                                                        AS "averageRating",
              (SELECT COUNT(*)::int FROM restaurants)   AS "restaurants",
              (SELECT COUNT(*)::int FROM users)         AS "accounts",
              (SELECT COUNT(*)::int FROM helpful_votes) AS "helpfulVotes"
          `,
          // Reviews on each of the last 14 days, in Indian time. The share is
          // out of 100, against the busiest day, and sets each bar's height.
          sql`
            WITH days AS (
              SELECT
                day::date AS day,
                (SELECT COUNT(*)::int FROM reviews
                  WHERE (created_at AT TIME ZONE 'Asia/Kolkata')::date = day::date
                ) AS count
              FROM GENERATE_SERIES(
                (NOW() AT TIME ZONE 'Asia/Kolkata')::date - 13,
                (NOW() AT TIME ZONE 'Asia/Kolkata')::date,
                INTERVAL '1 day'
              ) AS day
            )
            SELECT
              TO_CHAR(day, 'FMDD Mon') AS "label",
              count,
              COALESCE(ROUND(100.0 * count / NULLIF(MAX(count) OVER (), 0)), 0)::int
                AS "share"
            FROM days
            ORDER BY day
          `,
          // How many reviews gave each rating, and their share of all reviews.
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
            LEFT JOIN reviews ON reviews.rating = stars.rating
            GROUP BY stars.rating
            ORDER BY stars.rating DESC
          `,
          // Most reviewed first.
          sql`
            SELECT
              restaurants.id,
              restaurants.name,
              COUNT(reviews.id)::int                AS "reviews",
              ROUND(AVG(reviews.rating), 1)::float8 AS "averageRating"
            FROM restaurants
            LEFT JOIN reviews ON reviews.restaurant_id = restaurants.id
            GROUP BY restaurants.id
            ORDER BY COUNT(reviews.id) DESC, restaurants.name
          `,
          sql`
            SELECT
              reviews.id,
              reviews.rating,
              reviews.comment,
              reviews.created_at AS "createdAt",
              users.name         AS "author",
              restaurants.id     AS "restaurantId",
              restaurants.name   AS "restaurant"
            FROM reviews
            JOIN restaurants ON restaurants.id = reviews.restaurant_id
            LEFT JOIN users ON users.id = reviews.user_id
            ORDER BY reviews.created_at DESC, reviews.id DESC
            LIMIT 5
          `,
          // The newest 20 accounts.
          sql`
            SELECT
              users.id,
              users.name,
              users.created_at    AS "createdAt",
              users.is_super_user AS "isSuperUser",
              (SELECT COUNT(*)::int FROM reviews
                WHERE user_id = users.id) AS "reviews",
              (SELECT COUNT(*)::int FROM helpful_votes
                WHERE user_id = users.id) AS "votes"
            FROM users
            ORDER BY users.created_at DESC
            LIMIT 20
          `,
        ],
        { isolationLevel: "RepeatableRead", readOnly: true },
      );

    return Response.json({
      totals: totals[0],
      days,
      ratings,
      restaurants,
      latestReviews: reviews,
      accounts,
    });
  });
}
