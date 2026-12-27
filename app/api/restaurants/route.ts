import { getDb } from "@/lib/db";

// Ask the database on every visit, so the ratings are always fresh.
export const dynamic = "force-dynamic";

// GET /api/restaurants returns every restaurant, for the list and the picker.
export async function GET() {
  try {
    const sql = getDb();
    // LEFT JOIN keeps restaurants that have no reviews yet.
    const restaurants = await sql`
      SELECT
        restaurants.id,
        restaurants.name,
        restaurants.cuisine,
        restaurants.area,
        ROUND(AVG(reviews.rating), 1)::float8 AS "averageRating",
        COUNT(reviews.id)::int                AS "totalReviews"
      FROM restaurants
      LEFT JOIN reviews ON reviews.restaurant_id = restaurants.id
      GROUP BY restaurants.id
      ORDER BY restaurants.id
    `;
    return Response.json({ restaurants });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Something broke on our side. Please try again." },
      { status: 500 },
    );
  }
}
