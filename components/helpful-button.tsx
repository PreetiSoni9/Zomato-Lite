"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  review: {
    id: number;
    helpfulCount: number;
    markedHelpful: boolean;
    isMine: boolean;
  };
  onVote: () => void;
};

// Marks a review as helpful, or takes that back.
export function HelpfulButton({ review, onVote }: Props) {
  const path = usePathname();
  const router = useRouter();
  const [error, setError] = useState("");

  async function vote() {
    setError("");
    try {
      const response = await fetch(`/api/reviews/${review.id}/helpful`, {
        method: review.markedHelpful ? "DELETE" : "POST",
      });
      if (response.status === 401) {
        router.push(`/login?next=${path}`);
        return;
      }
      const data = await response.json();
      if (response.ok) {
        // Load the page's data again, so the new count comes from the backend.
        onVote();
      } else {
        setError(data.error);
      }
    } catch {
      setError("Could not reach the server. Check your connection.");
    }
  }

  // Nobody can vote for their own review, so they only see the count.
  if (review.isMine) {
    return (
      <p className="mt-3 text-sm text-muted">
        Your review. Helpful votes: {review.helpfulCount}
      </p>
    );
  }
  return (
    <>
      <button
        type="button"
        onClick={vote}
        aria-pressed={review.markedHelpful}
        className={`mt-4 flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium ${
          review.markedHelpful
            ? "border-brand bg-brand text-white"
            : "border-muted bg-white hover:border-brand hover:text-brand"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          strokeWidth="1.75"
          strokeLinejoin="round"
          className="size-4 fill-none stroke-current"
        >
          <path d="M7 11v9H3.5v-9zM7 11l4-8c1.6 0 2.7 1.2 2.7 2.7V9.5h5.1c1.3 0 2.2 1.2 1.9 2.4l-1.6 6.5c-.2.9-1 1.6-2 1.6H7" />
        </svg>
        Helpful ({review.helpfulCount})
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-brand">
          {error}
        </p>
      )}
    </>
  );
}
