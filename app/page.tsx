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

// The home page: every restaurant, in the order the backend sends them.
export default function Home() {
  const [restaurants, setRestaurants] = useState<Restaurant[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/restaurants");
        const data = await response.json();
        if (response.ok) {
          setRestaurants(data.restaurants);
        } else {
          setError(data.error);
        }
      } catch {
        setError("Could not reach the server. Check your connection.");
      }
    }
    load();
  }, []);

  return (
    <>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">
        Choose a restaurant
      </h1>
      <p className="mt-2 text-muted">Read its reviews, or write your own.</p>

      {error ? (
        <p role="alert" className="mt-6 rounded-xl bg-white p-6">
          {error}
        </p>
      ) : !restaurants ? (
        <p className="mt-6 rounded-xl bg-white p-6 text-muted">Loading…</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((restaurant) => (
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
