"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Star } from "@/components/star";
import burrito from "@/public/photos/burrito.jpg";
import paneer from "@/public/photos/paneer.jpg";
import rolls from "@/public/photos/rolls.jpg";
import samosa from "@/public/photos/samosa.jpg";
import wrap from "@/public/photos/wrap.jpg";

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
    return (
      <p role="alert" className="rounded-xl bg-white p-6">
        {error}
      </p>
    );
  }

  return (
    <>
      <Photos />
      {restaurant ? (
        <Details restaurant={restaurant} id={id} />
      ) : (
        <p className="mt-4 rounded-xl bg-white p-6 text-muted">Loading…</p>
      )}
    </>
  );
}

function Photos() {
  return (
    <div className="grid h-72 grid-cols-3 grid-rows-3 gap-2 overflow-hidden rounded-xl sm:h-96 sm:grid-cols-4 sm:grid-rows-2">
      <Photo
        src={rolls}
        alt="Five stuffed rolls with green and orange chutneys"
        className="col-span-3 row-span-2 sm:col-span-2"
        sizes="(min-width: 640px) 500px, 100vw"
      />
      <Photo src={wrap} alt="A wrap cut in half, topped with coriander" />
      <Photo
        src={samosa}
        alt="Samosas with a green chilli"
        className="sm:row-span-2"
      />
      <Photo src={paneer} alt="A creamy orange curry with rice" />
    </div>
  );
}

function Photo({
  src,
  alt,
  className = "",
  sizes = "(min-width: 640px) 250px, 33vw",
}: {
  src: typeof rolls;
  alt: string;
  className?: string;
  sizes?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        priority
        sizes={sizes}
        placeholder="blur"
        className="object-cover"
      />
    </div>
  );
}

function Details({ restaurant, id }: { restaurant: Restaurant; id: string }) {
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
            <p className="flex items-center gap-2 rounded-xl bg-good px-5 py-2 text-white">
              <span className="text-6xl font-bold tracking-tight sm:text-7xl">
                {restaurant.averageRating}
              </span>
              <Star className="size-9 fill-white" />
              <span className="sr-only">stars out of 5</span>
            </p>
            <p className="text-sm text-muted">
              <span className="block text-2xl font-semibold text-ink">
                {restaurant.totalReviews}
              </span>
              {restaurant.totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>
        )}
      </section>

      <div className="mt-4 grid items-start gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {restaurant.latestReview ? (
            <section className="rounded-xl border-2 border-brand bg-blush p-6 sm:p-8">
              <h2 className="mb-4 text-lg font-semibold text-brand">
                Latest review
              </h2>
              <ReviewText review={restaurant.latestReview} large />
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
              <h2 className="text-lg font-semibold">Older reviews</h2>
              <ul className="mt-2 divide-y divide-line">
                {restaurant.reviews.map((review) => (
                  <li key={review.id} className="py-5 last:pb-0">
                    <ReviewText review={review} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="overflow-hidden rounded-xl bg-white">
          <div className="relative h-44">
            <Image
              src={burrito}
              alt="A toasted burrito cut open to show the rice filling"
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

// The colour behind each rating: green for good, amber for okay, red for poor.
const RATING_COLOUR: Record<number, string> = {
  5: "bg-good",
  4: "bg-good",
  3: "bg-okay",
  2: "bg-brand",
  1: "bg-brand",
};

function ReviewText({ review, large }: { review: Review; large?: boolean }) {
  const date = new Date(review.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <>
      <p className="flex items-center gap-3 text-sm">
        <span
          className={`flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold text-white ${RATING_COLOUR[review.rating]}`}
        >
          {review.rating}
          <Star className="size-3.5 fill-white" />
          <span className="sr-only">out of 5</span>
        </span>
        <span className="text-muted">{date}</span>
      </p>
      <p
        className={`mt-3 whitespace-pre-line break-words ${large ? "text-xl font-medium" : ""}`}
      >
        {review.comment}
      </p>
    </>
  );
}
