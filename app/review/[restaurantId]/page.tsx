"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Star } from "@/components/star";
import { photosFor } from "@/lib/photos";

type Restaurant = { id: number; name: string; area: string };

// This page collects a restaurant, a rating and a comment and hands them to the backend.
export default function ReviewPage() {
  const params = useParams<{ restaurantId: string }>();
  const router = useRouter();

  const [user, setUser] = useState<{ name: string } | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[] | null>(null);
  // The address decides which restaurant is picked first.
  const [restaurantId, setRestaurantId] = useState(params.restaurantId);
  const [loadError, setLoadError] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"editing" | "sending" | "sent">(
    "editing",
  );
  const [submitError, setSubmitError] = useState("");

  // Ask the backend who is logged in, and which restaurants there are.
  useEffect(() => {
    async function load() {
      try {
        const responses = await Promise.all([
          fetch("/api/me"),
          fetch("/api/restaurants"),
        ]);
        const [me, list] = await Promise.all(
          responses.map((response) => response.json()),
        );
        if (me.error || list.error) {
          setLoadError(me.error || list.error);
        } else {
          setUser(me.user);
          setRestaurants(list.restaurants);
        }
      } catch {
        setLoadError("Could not reach the server. Check your connection.");
      }
    }
    load();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setStatus("sending");
    setSubmitError("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: Number(restaurantId),
          rating,
          comment,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        setStatus("sent");
        router.push(`/restaurant/${restaurantId}`);
        return;
      }
      // Show the backend's own words, not a message made up here.
      setSubmitError(data.error);
    } catch {
      setSubmitError("Could not reach the server. Check your connection.");
    }
    setStatus("editing");
  }

  if (loadError) {
    return (
      <p role="alert" className="rounded-xl bg-white p-6">
        {loadError}
      </p>
    );
  }
  if (!restaurants) {
    return <p className="rounded-xl bg-white p-6 text-muted">Loading…</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-xl bg-white p-6 sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight">
          Write a review
        </h1>
        <p className="mt-2 text-muted">
          Log in first, so your review shows your name.
        </p>
        <Link
          href={`/login?next=/review/${restaurantId}`}
          className="mt-6 block rounded-lg bg-brand px-6 py-3 text-center font-medium text-white hover:bg-ink"
        >
          Log in or create an account
        </Link>
      </div>
    );
  }

  // Kindness, not security: the backend checks all of this again.
  const picked = restaurants.find(({ id }) => String(id) === restaurantId);
  const canSubmit =
    picked !== undefined &&
    rating !== null &&
    comment.trim() !== "" &&
    status === "editing";
  const [photo] = photosFor(restaurantId);

  return (
    <div className="grid overflow-hidden rounded-xl bg-white md:grid-cols-2">
      <div className="relative h-52 md:h-auto">
        <Image
          key={photo.alt}
          src={photo.src}
          alt={photo.alt}
          fill
          priority
          sizes="(min-width: 768px) 500px, 100vw"
          placeholder="blur"
          className="object-cover"
        />
      </div>

      <div className="p-6 sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight">
          Write a review
        </h1>
        <p className="mt-2 break-words text-muted">Posting as {user.name}</p>

        <form onSubmit={submit} className="mt-6">
          <label htmlFor="restaurant" className="block font-medium">
            Restaurant
          </label>
          <select
            id="restaurant"
            value={picked ? restaurantId : ""}
            onChange={(event) => setRestaurantId(event.target.value)}
            className="mt-2 block h-12 w-full rounded-xl border border-muted bg-white px-3 font-medium focus:outline-3 focus:outline-brand"
          >
            {!picked && (
              <option value="" disabled>
                Choose a restaurant
              </option>
            )}
            {restaurants.map(({ id, name, area }) => (
              <option key={id} value={id}>
                {name}, {area}
              </option>
            ))}
          </select>

          <fieldset className="mt-6 rounded-xl bg-blush p-5">
            <legend className="sr-only">Your rating</legend>
            <p aria-hidden="true" className="font-medium">
              Your rating
            </p>
            <div className="mt-2 -ml-1 flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <label
                  key={star}
                  className="cursor-pointer rounded-md p-1 has-focus-visible:outline-3 has-focus-visible:outline-ink"
                >
                  <input
                    type="radio"
                    name="rating"
                    value={star}
                    checked={rating === star}
                    onChange={() => setRating(star)}
                    aria-label={`${star} out of 5`}
                    className="sr-only"
                  />
                  <Star
                    className={`size-9 ${
                      rating !== null && star <= rating
                        ? "fill-brand stroke-brand"
                        : "fill-white stroke-muted"
                    }`}
                  />
                </label>
              ))}
            </div>
            <p className="mt-1 text-sm text-muted">
              {rating === null ? "Tap a star" : `${rating} out of 5`}
            </p>
          </fieldset>

          <label htmlFor="comment" className="mt-6 block font-medium">
            Your comment
          </label>
          <textarea
            id="comment"
            rows={5}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            className="mt-2 block w-full rounded-xl border border-muted p-4 focus:outline-3 focus:outline-brand"
          />

          {submitError && (
            <p role="alert" className="mt-4 font-medium text-brand">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="mt-6 w-full rounded-lg bg-brand px-6 py-3 font-medium text-white hover:bg-ink disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
          >
            {status === "sent"
              ? "Thanks!"
              : status === "sending"
                ? "Submitting…"
                : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}
