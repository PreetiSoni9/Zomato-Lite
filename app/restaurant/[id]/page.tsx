"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { HelpfulButton } from "@/components/helpful-button";
import { RatingBadge, ratingColour } from "@/components/rating-badge";
import { DEFAULT_PHOTO, type Photo, photosFor } from "@/lib/photos";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  author: string | null;
  helpfulCount: number;
  markedHelpful: boolean;
  isMine: boolean;
};

type Restaurant = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  ratingBreakdown: { rating: number; count: number; share: number }[];
  latestReview: Review | null;
  reviews: Review[];
};

// This page asks the backend for the restaurant and prints what comes back.
// It does not add, divide or sort anything.
export default function RestaurantPage() {
  const { id } = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [sort, setSort] = useState("newest");
  const [error, setError] = useState("");

  const load = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const response = await fetch(`/api/restaurants/${id}?sort=${sort}`, {
          signal,
        });
        const data = await response.json();
        if (response.ok) {
          setRestaurant(data);
        } else {
          setError(data.error);
        }
      } catch {
        if (!signal?.aborted) {
          setError("Could not reach the server. Check your connection.");
        }
      }
    },
    [id, sort],
  );

  useEffect(() => {
    const request = new AbortController();
    load(request.signal);
    return () => request.abort();
  }, [load]);

  if (error) {
    return (
      <p role="alert" className="rounded-xl bg-white p-6">
        {error}
      </p>
    );
  }

  return (
    <>
      <p className="mb-4">
        <Link href="/" className="font-medium text-brand hover:underline">
          All restaurants
        </Link>
      </p>
      <Gallery photos={photosFor(id)} />
      {restaurant ? (
        <Details
          restaurant={restaurant}
          id={id}
          sort={sort}
          onSort={setSort}
          onVote={() => load()}
        />
      ) : (
        <p className="mt-4 rounded-xl bg-white p-6 text-muted">Loading…</p>
      )}
    </>
  );
}

// Four photos make a collage. Fewer sit side by side.
function Gallery({ photos }: { photos: Photo[] }) {
  if (photos.length === 4) {
    const [main, second, third, fourth] = photos;
    return (
      <div className="grid h-72 grid-cols-3 grid-rows-3 gap-2 overflow-hidden rounded-xl sm:h-96 sm:grid-cols-4 sm:grid-rows-2">
        <GalleryPhoto
          photo={main}
          className="col-span-3 row-span-2 sm:col-span-2"
        />
        <GalleryPhoto photo={second} />
        <GalleryPhoto photo={third} className="sm:row-span-2" />
        <GalleryPhoto photo={fourth} />
      </div>
    );
  }
  return (
    <div className="flex h-60 gap-2 overflow-hidden rounded-xl sm:h-96">
      {photos.map((photo) => (
        <GalleryPhoto key={photo.alt} photo={photo} className="flex-1" />
      ))}
    </div>
  );
}

function GalleryPhoto({
  photo,
  className = "",
}: {
  photo: Photo;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        priority
        sizes="(min-width: 1024px) 980px, 100vw"
        placeholder="blur"
        className="object-cover"
      />
    </div>
  );
}

function Details({
  restaurant,
  id,
  sort,
  onSort,
  onVote,
}: {
  restaurant: Restaurant;
  id: string;
  sort: string;
  onSort: (sort: string) => void;
  onVote: () => void;
}) {
  return (
    <>
      <section className="mt-4 flex flex-wrap items-center justify-between gap-6 rounded-xl bg-white p-6 sm:p-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {restaurant.name}
          </h1>
          <p className="mt-2 text-muted">
            {restaurant.cuisine}, {restaurant.area}
          </p>
        </div>

        {restaurant.averageRating !== null && (
          <div className="flex items-center gap-4">
            <RatingBadge rating={restaurant.averageRating} large />
            <p className="text-sm text-muted">
              <span className="block text-2xl font-semibold text-ink">
                {restaurant.totalReviews}
              </span>
              {restaurant.totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>
        )}
        {restaurant.totalReviews > 0 && (
          <Breakdown rows={restaurant.ratingBreakdown} />
        )}
      </section>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {restaurant.latestReview ? (
            <section className="rounded-xl border-2 border-brand bg-blush p-6 sm:p-8">
              <h2 className="mb-4 text-lg font-semibold text-brand">
                Latest review
              </h2>
              <ReviewText
                review={restaurant.latestReview}
                onVote={onVote}
                large
              />
            </section>
          ) : (
            <section className="rounded-xl bg-white p-6 sm:p-8">
              <h2 className="text-lg font-semibold">No reviews yet</h2>
              <p className="mt-2 text-muted">
                Been here? Yours would be the first.
              </p>
            </section>
          )}

          {restaurant.reviews.length > 0 && (
            <section className="rounded-xl bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">Older reviews</h2>
                <label className="flex items-center gap-2 text-sm text-muted">
                  Sort by
                  <select
                    value={sort}
                    onChange={(event) => onSort(event.target.value)}
                    className="h-10 rounded-lg border border-muted bg-white px-2 text-base text-ink focus:outline-3 focus:outline-brand"
                  >
                    <option value="newest">Newest</option>
                    <option value="highest">Highest rated</option>
                    <option value="lowest">Lowest rated</option>
                  </select>
                </label>
              </div>
              <ul className="mt-2 divide-y divide-line">
                {restaurant.reviews.map((review) => (
                  <li key={review.id} className="py-5 last:pb-0">
                    <ReviewText review={review} onVote={onVote} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="overflow-hidden rounded-xl bg-white">
          <div className="relative h-44">
            <Image
              src={DEFAULT_PHOTO.src}
              alt={DEFAULT_PHOTO.alt}
              fill
              sizes="(min-width: 1024px) 320px, 100vw"
              placeholder="blur"
              className="object-cover"
            />
          </div>
          <div className="p-6">
            <h2 className="text-lg font-semibold">Eaten here?</h2>
            <p className="mt-1 text-muted">Tell others what it was like.</p>
            <Link
              href={`/review/${id}`}
              className="mt-5 block rounded-lg bg-brand px-6 py-3 text-center font-medium text-white hover:bg-ink"
            >
              Write a review
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}

// How many reviews gave each rating. The counts, and how long each bar is, come
// from the backend.
function Breakdown({ rows }: { rows: Restaurant["ratingBreakdown"] }) {
  return (
    <ul className="w-full space-y-1.5 text-sm lg:w-72" aria-label="Ratings">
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

function ReviewText({
  review,
  onVote,
  large,
}: {
  review: Review;
  onVote: () => void;
  large?: boolean;
}) {
  const date = new Date(review.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <RatingBadge rating={review.rating} />
        {review.author && (
          <span className="font-medium break-all">{review.author}</span>
        )}
        <span className="text-muted">{date}</span>
      </p>
      <p
        className={`mt-3 whitespace-pre-line break-words ${large ? "text-xl font-medium" : ""}`}
      >
        {review.comment}
      </p>
      <HelpfulButton review={review} onVote={onVote} />
    </>
  );
}
