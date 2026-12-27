import { ratingColour } from "@/components/rating-badge";

export type RatingRow = { rating: number; count: number; share: number };

// How many reviews gave each rating. The counts, and how long each bar is, come
// from the backend.
export function RatingBars({ rows }: { rows: RatingRow[] }) {
  return (
    <ul className="space-y-1.5 text-sm" aria-label="Ratings">
      {rows.map(({ rating, count, share }) => (
        <li key={rating} className="flex items-center gap-3">
          <span className="w-10 shrink-0">{rating} star</span>
          <span className="h-2.5 grow overflow-hidden rounded-full bg-line">
            <span
              className={`block h-full rounded-full ${ratingColour(rating)}`}
              style={{ width: `${share}%` }}
            />
          </span>
          <span className="w-6 shrink-0 text-right text-muted">{count}</span>
        </li>
      ))}
    </ul>
  );
}
