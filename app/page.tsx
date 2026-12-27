"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { RatingBadge } from "@/components/rating-badge";
import { photosFor } from "@/lib/photos";

type Restaurant = {
  id: number;
  name: string;
  cuisine: string;
  area: string;
  averageRating: number | null;
  totalReviews: number;
};

type Answer = {
  restaurants: Restaurant[];
  cuisines: string[];
  areas: string[];
};

const NO_FILTERS = { search: "", cuisine: "", area: "", minRating: "" };

const FIELD =
  "mt-1 block h-11 w-full rounded-lg border border-muted bg-white px-3 text-base font-normal focus:outline-3 focus:outline-brand";

// The home page: every restaurant, or the ones that match the filters. The
// backend does the searching. This page only sends what was typed or picked.
export default function Home() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const request = new AbortController();
    async function load() {
      try {
        const response = await fetch(
          `/api/restaurants?${new URLSearchParams(filters)}`,
          { signal: request.signal },
        );
        const data = await response.json();
        if (response.ok) {
          setAnswer(data);
          setError("");
        } else {
          setError(data.error);
        }
      } catch {
        if (!request.signal.aborted) {
          setError("Could not reach the server. Check your connection.");
        }
      }
    }
    // Wait for a short pause in typing before asking.
    const timer = setTimeout(load, filters.search ? 250 : 0);
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [filters]);

  function change(name: keyof typeof NO_FILTERS, value: string) {
    setFilters({ ...filters, [name]: value });
  }

  const isFiltered = Object.values(filters).some((value) => value !== "");

  return (
    <>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Choose a restaurant
      </h1>
      <p className="mt-2 text-muted">Read its reviews, or write your own.</p>

      <div
        role="search"
        className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-white p-5 text-sm font-medium lg:grid-cols-5"
      >
        <label className="col-span-2">
          Name
          <input
            type="search"
            value={filters.search}
            onChange={(event) => change("search", event.target.value)}
            placeholder="Search by name"
            className={FIELD}
          />
        </label>
        <label>
          Cuisine
          <select
            value={filters.cuisine}
            onChange={(event) => change("cuisine", event.target.value)}
            className={FIELD}
          >
            <option value="">Any</option>
            {answer?.cuisines.map((cuisine) => (
              <option key={cuisine}>{cuisine}</option>
            ))}
          </select>
        </label>
        <label>
          Area
          <select
            value={filters.area}
            onChange={(event) => change("area", event.target.value)}
            className={FIELD}
          >
            <option value="">Any</option>
            {answer?.areas.map((area) => (
              <option key={area}>{area}</option>
            ))}
          </select>
        </label>
        <label className="col-span-2 lg:col-span-1">
          Rating
          <select
            value={filters.minRating}
            onChange={(event) => change("minRating", event.target.value)}
            className={FIELD}
          >
            <option value="">Any</option>
            <option value="4">4 and above</option>
            <option value="3">3 and above</option>
            <option value="2">2 and above</option>
          </select>
        </label>
        <button
          type="button"
          onClick={() => setFilters(NO_FILTERS)}
          disabled={!isFiltered}
          className="col-span-full cursor-pointer justify-self-start text-brand underline underline-offset-4 hover:text-ink disabled:cursor-default disabled:text-muted disabled:no-underline"
        >
          Clear filters
        </button>
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-xl bg-white p-6">
          {error}
        </p>
      ) : !answer ? (
        <p className="mt-4 rounded-xl bg-white p-6 text-muted">Loading…</p>
      ) : answer.restaurants.length === 0 ? (
        <p className="mt-4 rounded-xl bg-white p-6">No restaurants match.</p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {answer.restaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </ul>
      )}
    </>
  );
}

function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  const [photo] = photosFor(restaurant.id);

  return (
    <li className="flex flex-col overflow-hidden rounded-xl bg-white">
      <Link href={`/restaurant/${restaurant.id}`} className="group grow">
        <div className="relative h-44 overflow-hidden">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 1024px) 330px, (min-width: 640px) 50vw, 100vw"
            placeholder="blur"
            className="object-cover"
          />
        </div>
        <div className="px-5 pt-5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-lg font-semibold group-hover:text-brand">
              {restaurant.name}
            </h2>
            {restaurant.averageRating !== null && (
              <RatingBadge rating={restaurant.averageRating} />
            )}
          </div>
          <p className="mt-1 text-sm text-muted">
            {restaurant.cuisine}, {restaurant.area}
          </p>
          <p className="mt-1 text-sm text-muted">
            {restaurant.totalReviews === 0
              ? "No reviews yet"
              : restaurant.totalReviews === 1
                ? "1 review"
                : `${restaurant.totalReviews} reviews`}
          </p>
        </div>
      </Link>
      <Link
        href={`/review/${restaurant.id}`}
        aria-label={`Write a review of ${restaurant.name}`}
        className="m-5 rounded-lg border border-brand px-4 py-2 text-center font-medium text-brand hover:bg-brand hover:text-white"
      >
        Write a review
      </Link>
    </li>
  );
}
