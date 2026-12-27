"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type Review = {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
};

type Restaurant = {
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
  latestReview: Review | null;
  reviews: Review[];
};

// This page asks the backend for the restaurant and prints what comes back.
// It does not add, divide or sort anything.
export default function RestaurantPage() {
  const { id } = useParams<{ id: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`/api/restaurants/${id}`);
        const data = await response.json();
        if (response.ok) {
          setRestaurant(data);
        } else {
          setError(data.error);
        }
      } catch {
        setError("Could not reach the server. Check your connection.");
      }
    }
    load();
  }, [id]);

  if (error) {
    return <p role="alert">{error}</p>;
  }
  if (!restaurant) {
    return <p className="text-muted">Loading…</p>;
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">
        {restaurant.name}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {restaurant.cuisine}, {restaurant.area}
      </p>

      {restaurant.latestReview ? (
        <>
          <p className="mt-10 flex items-baseline gap-3">
            <span className="text-8xl font-semibold tracking-tighter">
              {restaurant.averageRating}
            </span>
            <span className="text-sm text-muted">
              stars, {restaurant.totalReviews}{" "}
              {restaurant.totalReviews === 1 ? "review" : "reviews"}
            </span>
          </p>

          <section className="mt-12 rounded-md border border-line bg-white p-6">
            <h2 className="mb-3 text-sm font-medium text-accent">
              Latest review
            </h2>
            <ReviewText review={restaurant.latestReview} large />
          </section>

          {restaurant.reviews.length > 0 && (
            <section className="mt-12">
              <h2 className="text-sm font-medium text-muted">Older reviews</h2>
              <ul className="mt-2 divide-y divide-line">
                {restaurant.reviews.map((review) => (
                  <li key={review.id} className="py-5">
                    <ReviewText review={review} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      ) : (
        <p className="mt-10 text-lg">
          No reviews yet. Been here? Yours would be the first.
        </p>
      )}

      <p className="mt-10">
        <Link
          href={`/review/${id}`}
          className="font-medium text-accent underline underline-offset-4"
        >
          Write a review
        </Link>
      </p>
    </>
  );
}

function ReviewText({ review, large }: { review: Review; large?: boolean }) {
  const date = new Date(review.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <>
      <p className={`whitespace-pre-line break-words ${large ? "text-xl" : ""}`}>
        {review.comment}
      </p>
      <p className="mt-2 text-sm text-muted">
        {review.rating} out of 5, {date}
      </p>
    </>
  );
}
