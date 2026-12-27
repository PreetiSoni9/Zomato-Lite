import { getDb } from "@/lib/db";
import { answer } from "@/lib/replies";

// GET /api/restaurants returns every restaurant, for the list and the picker.
// It can be narrowed, for example ?search=taco&area=Sector 8&minRating=4
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const search = (query.get("search") ?? "").trim();
  const cuisine = query.get("cuisine") ?? "";
  const area = query.get("area") ?? "";
  // Anything that is not a number is treated as "any rating".
  const minRating = Number(query.get("minRating")) || 0;

  return answer(async () => {
    const sql = getDb();
    // LEFT JOIN keeps restaurants that have no reviews yet. An empty filter
    // lets everything through.
    const [restaurants, cuisines, areas] = await sql.transaction([
      sql`
        SELECT
          restaurants.id,
          restaurants.name,
          restaurants.cuisine,
          restaurants.area,
          ROUND(AVG(reviews.rating), 1)::float8 AS "averageRating",
          COUNT(reviews.id)::int                AS "totalReviews"
        FROM restaurants
        LEFT JOIN reviews ON reviews.restaurant_id = restaurants.id
        WHERE STRPOS(LOWER(restaurants.name), LOWER(${search}::text)) > 0
          AND ${cuisine}::text IN ('', restaurants.cuisine)
          AND ${area}::text IN ('', restaurants.area)
        GROUP BY restaurants.id
        HAVING ${minRating}::float8 = 0
          OR ROUND(AVG(reviews.rating), 1) >= ${minRating}::float8
        ORDER BY restaurants.id
      `,
      sql`SELECT DISTINCT cuisine FROM restaurants ORDER BY cuisine`,
      // Shorter names first, so that Sector 8 comes before Sector 17.
      sql`SELECT area FROM restaurants GROUP BY area ORDER BY LENGTH(area), area`,
    ]);
    return Response.json({
      restaurants,
      cuisines: cuisines.map((row) => row.cuisine),
      areas: areas.map((row) => row.area),
    });
  });
}
