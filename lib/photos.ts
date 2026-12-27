import type { StaticImageData } from "next/image";
import beanWrap from "@/public/photos/bean-wrap.jpg";
import burrito from "@/public/photos/burrito.jpg";
import curry from "@/public/photos/curry.jpg";
import kebab from "@/public/photos/kebab.jpg";
import paneer from "@/public/photos/paneer.jpg";
import rolls from "@/public/photos/rolls.jpg";
import samosaWide from "@/public/photos/samosa-wide.jpg";
import samosa from "@/public/photos/samosa.jpg";
import tacoPlate from "@/public/photos/taco-plate.jpg";
import tacos from "@/public/photos/tacos.jpg";
import wrap from "@/public/photos/wrap.jpg";

export type Photo = { src: StaticImageData; alt: string };

// The photos for each restaurant, by restaurant id. The first is the main one.
const PHOTOS: Record<string, Photo[]> = {
  1: [
    { src: rolls, alt: "Five stuffed rolls with green and orange chutneys" },
    { src: wrap, alt: "A wrap cut in half, topped with coriander" },
    { src: samosa, alt: "Samosas with a green chilli" },
    { src: paneer, alt: "A creamy orange curry with rice" },
  ],
  2: [{ src: samosaWide, alt: "Samosas with a green chilli" }],
  3: [
    { src: paneer, alt: "A creamy orange curry with rice" },
    { src: curry, alt: "Two pans of curry with coriander and cream" },
  ],
  4: [{ src: kebab, alt: "Skewers of meat smoking over a grill" }],
  5: [
    { src: tacos, alt: "A row of tacos with chickpeas and avocado" },
    { src: tacoPlate, alt: "Three tacos on a plate with lime" },
  ],
  6: [{ src: beanWrap, alt: "Black bean wraps on a wooden board" }],
};

// Used for any restaurant that has no photos of its own.
export const DEFAULT_PHOTO: Photo = {
  src: burrito,
  alt: "A toasted burrito cut open to show the rice filling",
};

export function photosFor(restaurantId: number | string): Photo[] {
  return PHOTOS[restaurantId] ?? [DEFAULT_PHOTO];
}
