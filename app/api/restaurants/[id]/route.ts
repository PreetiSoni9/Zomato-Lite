import { getDb } from "@/lib/db";

// The largest number a Postgres INTEGER column can hold.
const MAX_ID = 2147483647;

function notFound() {
  return Response.json(
    { error: "That restaurant does not exist." },
    { status: 404 },
  );
}

// GET /api/restaurants/1 returns everything the restaurant page shows.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: idText } = await params;
  const id = Number(idText);
  if (!/^\d+$/.test(idText) || id > MAX_ID) {
    return notFound();
  }

  try {
    const sql = getDb();

    // All four questions are asked together, against one snapshot of the data,
    // so a review arriving midway cannot make the answers disagree.
    const [restaurants, totals, latest, older] = await sql.transaction(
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
        sql`
          SELECT id, rating, comment, created_at AS "createdAt"
          FROM reviews
          WHERE restaurant_id = ${id}
          ORDER BY created_at DESC, id DESC
          LIMIT 1
        `,
        // OFFSET 1 skips the latest review, so it is not shown twice.
        sql`
          SELECT id, rating, comment, created_at AS "createdAt"
          FROM reviews
          WHERE restaurant_id = ${id}
          ORDER BY created_at DESC, id DESC
          OFFSET 1
        `,
      ],
      { isolationLevel: "RepeatableRead", readOnly: true },
    );

    if (restaurants.length === 0) {
      return notFound();
    }

    const { name, cuisine, area } = restaurants[0];
    const { averageRating, totalReviews } = totals[0];
    return Response.json({
      name,
      cuisine,
      area,
      averageRating,
      totalReviews,
      latestReview: latest[0] ?? null,
      reviews: older,
    });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Something broke on our side. Please try again." },
      { status: 500 },
    );
  }
}
