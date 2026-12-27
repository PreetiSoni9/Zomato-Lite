"use client";

import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { Star } from "@/components/star";
import burrito from "@/public/photos/burrito.jpg";

// This page collects a rating and a comment and hands them to the backend.
export default function ReviewPage() {
  const { restaurantId } = useParams<{ restaurantId: string }>();
  const router = useRouter();

  const [name, setName] = useState("");
  const [loadError, setLoadError] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"editing" | "sending" | "sent">(
    "editing",
  );
  const [submitError, setSubmitError] = useState("");

  // Ask the backend which restaurant this is, to show its name.
  useEffect(() => {
    async function load() {
      try {
        const response = await fetch(`/api/restaurants/${restaurantId}`);
        const data = await response.json();
        if (response.ok) {
          setName(data.name);
        } else {
          setLoadError(data.error);
        }
      } catch {
        setLoadError("Could not reach the server. Check your connection.");
      }
    }
    load();
  }, [restaurantId]);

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
  if (!name) {
    return <p className="rounded-xl bg-white p-6 text-muted">Loading…</p>;
  }

  // Kindness, not security: the backend checks all of this again.
  const canSubmit =
    rating !== null && comment.trim() !== "" && status === "editing";

  return (
    <div className="grid overflow-hidden rounded-xl bg-white md:grid-cols-2">
      <div className="relative h-52 md:h-auto">
        <Image
          src={burrito}
          alt="A toasted burrito cut open to show the rice filling"
          fill
          priority
          sizes="(min-width: 768px) 500px, 100vw"
          placeholder="blur"
          className="object-cover"
        />
      </div>

      <div className="p-6 sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight">{name}</h1>
        <p className="mt-2 text-muted">Write a review</p>

        <form onSubmit={submit} className="mt-8">
          <fieldset className="rounded-xl bg-blush p-5">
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
