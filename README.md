# Zomato Lite

Read and write reviews for one restaurant, Ludhiana Burrito. Two screens, two
APIs, two database tables.

Live at <https://zomato-lite-teal-three.vercel.app/restaurant/1>.

Built with Next.js 15, TypeScript, Tailwind CSS and Neon Postgres, using raw SQL.

| Screen | Address |
| --- | --- |
| Restaurant page | `/restaurant/1` |
| Write a review | `/review/1` |

## Run it on your machine

You need Node 20 or newer.

1. Run `npm install`.
2. Create a file called `.env.local` with one line, using your Neon connection
   string: `DATABASE_URL=postgresql://...`
3. Run `npm run db:setup` to create the tables and the first three reviews.
4. Run `npm run dev` and open <http://localhost:3000/restaurant/1>.

`.env.local` holds a password, so Git is told to ignore it. Anything committed to
Git stays in its history, and this repository is public.

## Put it on Vercel

Import this repository in Vercel and add `DATABASE_URL` under Environment
Variables before you deploy. Without it the build still succeeds, but both
screens say "Something broke on our side" and the APIs answer with a 500.

After that, every push to `main` updates the live site by itself.

## Store facts, compute answers

There is no `average_rating` column and no `latest_review` column. A rating is a
fact, so it is stored. An average is an answer, so
`app/api/restaurants/[id]/route.ts` works it out with `AVG(rating)` each time the
page loads. A stored average would be wrong the first time someone forgot to
update it.

## What each file does

| File | Layer | What it does |
| --- | --- | --- |
| `app/restaurant/[id]/page.tsx` | Frontend | Shows the rating and the reviews it is given. |
| `app/review/[restaurantId]/page.tsx` | Frontend | Collects a rating and a comment and sends them. |
| `app/page.tsx` | Frontend | Sends visitors of the bare address to the restaurant page. |
| `app/layout.tsx` | Frontend | The frame around every page: red bar, font, width and tab title. |
| `components/star.tsx` | Frontend | The star shape both screens use. |
| `public/photos/` | Frontend | The food photos, from [Unsplash](https://unsplash.com/license), free to use. |
| `app/globals.css` | Frontend | The colours. |
| `app/favicon.ico` | Frontend | The small icon in the browser tab. |
| `app/api/reviews/route.ts` | Backend | Checks a new review, then saves it. |
| `app/api/restaurants/[id]/route.ts` | Backend | Works out the average, count and latest review. |
| `lib/db.ts` | Backend | Opens the connection to the database. |
| `db/schema.sql` | Database | The shape of the two tables. |
| `db/seed.sql` | Database | The restaurant and its first three reviews. |
| `db/setup.mjs` | Database | Runs the two files above when you type `npm run db:setup`. |
| `.gitignore` | Config | Lists what Git must never save, including `.env.local`. |
| `package.json`, `package-lock.json` | Config | The libraries the app uses, and its commands. |
| `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs` | Config | Settings for Next.js, TypeScript, Tailwind and the code checker. |

Deployment has no file of its own: Vercel recognises a Next.js app by itself.
