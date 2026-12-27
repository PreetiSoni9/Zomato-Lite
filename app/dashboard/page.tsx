"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RatingBadge } from "@/components/rating-badge";
import { RatingBars, type RatingRow } from "@/components/rating-bars";

type Dashboard = {
  totals: {
    reviews: number;
    averageRating: number | null;
    restaurants: number;
    accounts: number;
    helpfulVotes: number;
  };
  days: { label: string; count: number; share: number }[];
  ratings: RatingRow[];
  restaurants: {
    id: number;
    name: string;
    reviews: number;
    averageRating: number | null;
  }[];
  latestReviews: {
    id: number;
    rating: number;
    comment: string;
    createdAt: string;
    author: string | null;
    restaurantId: number;
    restaurant: string;
  }[];
  accounts: {
    id: number;
    name: string;
    createdAt: string;
    isSuperUser: boolean;
    reviews: number;
    votes: number;
  }[];
};

// For super users. This page holds no data of its own: the backend decides
// whether to send any, and works out every number.
export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/dashboard");
        const answer = await response.json();
        if (response.ok) {
          setData(answer);
        } else {
          setError(answer.error);
          setNeedsLogin(response.status === 401);
        }
      } catch {
        setError("Could not reach the server. Check your connection.");
      }
    }
    load();
  }, []);

  if (error) {
    return (
      <div className="rounded-xl bg-white p-6">
        <p role="alert">{error}</p>
        {needsLogin && (
          <Link
            href="/login?next=/dashboard"
            className="mt-2 inline-block font-medium text-brand hover:underline"
          >
            Log in
          </Link>
        )}
      </div>
    );
  }
  if (!data) {
    return <p className="rounded-xl bg-white p-6 text-muted">Loading…</p>;
  }

  const { totals } = data;
  return (
    <>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Dashboard</h1>

      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <Total label="Reviews" value={totals.reviews} />
        <Total label="Average rating" value={totals.averageRating ?? "None"} />
        <Total label="Restaurants" value={totals.restaurants} />
        <Total label="Accounts" value={totals.accounts} />
        <Total label="Helpful votes" value={totals.helpfulVotes} />
      </dl>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Block title="Reviews in the last 14 days" className="lg:col-span-2">
          <ol className="flex h-44 items-end gap-1 sm:gap-2">
            {data.days.map(({ label, count, share }) => (
              <li
                key={label}
                title={`${label}: ${count}`}
                className="flex h-full min-w-0 flex-1 flex-col justify-end text-center text-xs"
              >
                <span className="sr-only">
                  {label}: {count}
                </span>
                <span aria-hidden="true" className="mb-1 font-medium">
                  {count || ""}
                </span>
                {/* The room left for bars, after the number above each one. */}
                <span
                  className="mx-auto block w-full max-w-6 rounded-t bg-brand"
                  style={{ height: `calc((100% - 1.25rem) * ${share} / 100)` }}
                />
              </li>
            ))}
          </ol>
          <p
            aria-hidden="true"
            className="flex justify-between border-t border-line pt-2 text-xs text-muted"
          >
            <span>{data.days.at(0)?.label}</span>
            <span>{data.days.at(-1)?.label}</span>
          </p>
        </Block>

        <Block title="All ratings">
          <RatingBars rows={data.ratings} />
        </Block>

        <Block title="Latest reviews" className="lg:col-span-2">
          {data.latestReviews.length === 0 && (
            <p className="text-muted">No reviews yet.</p>
          )}
          <ul className="-my-4 divide-y divide-line">
            {data.latestReviews.map((review) => (
              <li key={review.id} className="py-4">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <RatingBadge rating={review.rating} />
                  <Link
                    href={`/restaurant/${review.restaurantId}`}
                    className="font-medium hover:text-brand hover:underline"
                  >
                    {review.restaurant}
                  </Link>
                  <span className="text-muted">
                    {formatDate(review.createdAt)}
                  </span>
                </p>
                <p className="mt-2 break-words whitespace-pre-line">
                  {review.comment}
                </p>
                <p className="mt-1 text-sm break-all text-muted">
                  {review.author ?? "No account"}
                </p>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Restaurants">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr>
                <th className="pb-2 font-normal">Name</th>
                <th className="pb-2 text-right font-normal">Reviews</th>
                <th className="pb-2 text-right font-normal">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line border-t border-line">
              {data.restaurants.map((restaurant) => (
                <tr key={restaurant.id}>
                  <td className="py-2.5">
                    <Link
                      href={`/restaurant/${restaurant.id}`}
                      className="font-medium hover:text-brand hover:underline"
                    >
                      {restaurant.name}
                    </Link>
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {restaurant.reviews}
                  </td>
                  <td className="py-2.5 pl-4 text-right">
                    {restaurant.averageRating === null ? (
                      <span className="text-muted">None</span>
                    ) : (
                      <RatingBadge rating={restaurant.averageRating} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Block>

        <Block title="Newest accounts" className="lg:col-span-3">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr>
                <th className="pb-2 font-normal">Name</th>
                <th className="hidden pb-2 font-normal sm:table-cell">
                  Joined
                </th>
                <th className="pb-2 pl-4 text-right font-normal">Reviews</th>
                <th className="pb-2 pl-4 text-right font-normal">
                  Votes given
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line border-t border-line">
              {data.accounts.map((account) => (
                <tr key={account.id}>
                  <td className="py-2.5">
                    <span className="font-medium break-all">
                      {account.name}
                    </span>
                    {account.isSuperUser && (
                      <span className="block text-brand">Super user</span>
                    )}
                  </td>
                  <td className="hidden py-2.5 text-muted sm:table-cell">
                    {formatDate(account.createdAt)}
                  </td>
                  <td className="py-2.5 pl-4 text-right tabular-nums">
                    {account.reviews}
                  </td>
                  <td className="py-2.5 pl-4 text-right tabular-nums">
                    {account.votes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Block>
      </div>
    </>
  );
}

function Total({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl bg-white p-5 last:col-span-2 sm:last:col-span-1">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold">{value}</dd>
    </div>
  );
}

function Block({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`min-w-0 rounded-xl bg-white p-6 ${className}`}>
      <h2 className="mb-5 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
