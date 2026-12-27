"use client";

import { useParams, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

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
    return <p role="alert">{loadError}</p>;
  }
  if (!name) {
    return <p className="text-muted">Loading…</p>;
  }

  // Kindness, not security: the backend checks all of this again.
  const canSubmit =
    rating !== null && comment.trim() !== "" && status === "editing";

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">{name}</h1>
      <p className="mt-1 text-sm text-muted">Write a review</p>

      <form onSubmit={submit} className="mt-10">
        <fieldset>
          <legend className="text-sm font-medium">Your rating</legend>
          <div className="mt-2 -ml-1.5 flex items-center">
            {[1, 2, 3, 4, 5].map((star) => (
              <label
                key={star}
                className="cursor-pointer rounded-md p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-accent"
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
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  className={`size-9 ${
                    rating !== null && star <= rating
                      ? "fill-accent stroke-accent"
                      : "fill-none stroke-muted"
                  }`}
                >
                  <path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z" />
                </svg>
              </label>
            ))}
            {rating !== null && (
              <span className="ml-3 text-sm text-muted">{rating} out of 5</span>
            )}
          </div>
        </fieldset>

        <label htmlFor="comment" className="mt-8 block text-sm font-medium">
          Your comment
        </label>
        <textarea
          id="comment"
          rows={5}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          className="mt-2 block w-full rounded-md border border-muted bg-white p-3 focus:outline-2 focus:outline-accent"
        />

        {submitError && (
          <p role="alert" className="mt-4 text-accent">
            {submitError}
          </p>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="mt-6 rounded-md bg-ink px-6 py-3 font-medium text-paper disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
        >
          {status === "sent"
            ? "Thanks!"
            : status === "sending"
              ? "Submitting…"
              : "Submit"}
        </button>
      </form>
    </>
  );
}
