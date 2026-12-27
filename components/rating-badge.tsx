import { Star } from "@/components/star";

// Green for good, amber for okay, red for poor.
export function ratingColour(rating: number) {
  return rating >= 4 ? "bg-good" : rating >= 3 ? "bg-okay" : "bg-brand";
}

// A rating on a coloured tag.
export function RatingBadge({
  rating,
  large,
}: {
  rating: number;
  large?: boolean;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center text-white ${ratingColour(rating)} ${
        large
          ? "gap-2 rounded-xl px-5 py-2 text-6xl font-bold tracking-tight sm:text-7xl"
          : "gap-1 rounded-md px-2 py-0.5 text-sm font-semibold"
      }`}
    >
      {rating}
      <Star className={`fill-white ${large ? "size-9" : "size-3.5"}`} />
      <span className="sr-only">out of 5</span>
    </span>
  );
}
