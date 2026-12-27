# Zomato Lite

Find a restaurant, read its reviews, and log in to write your own or mark others
as helpful. Every restaurant here is made up.

Live at <https://zomato-lite-teal-three.vercel.app>.

Built with Next.js 15, TypeScript, Tailwind CSS and Neon Postgres, using raw SQL.

| Screen | Address |
| --- | --- |
| All restaurants | `/` |
| Restaurant page | `/restaurant/1` |
| Write a review | `/review/1` |
| Log in or sign up | `/login` |
| Dashboard, for super users only | `/dashboard` |

## Run it on your machine

You need Node 20 or newer.

1. Run `npm install`.
2. Create a file called `.env.local` with one line, using your Neon connection
   string: `DATABASE_URL=postgresql://...`
3. Run `npm run db:setup` to create the tables, the restaurants and the
   first three reviews. Run it again after an update: it only adds what is missing.
4. Run `npm run dev` and open <http://localhost:3000>.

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

Helpful votes work the same way. Each vote is a row in `helpful_votes`, and the
total is counted when the page loads.

## How logging in works

Passwords are never stored. The database keeps a scrambled version that cannot be
turned back, and compares it when someone logs in. The browser then holds a random
token in a cookie, which says who is asking.

There is no email, so a forgotten password cannot be reset, and nothing limits
how many times someone can guess one. A real product would need both.

## The dashboard

`/dashboard` is only for super users. The page itself holds no data. It asks
`/api/dashboard`, and the backend checks who is asking before it answers, so
knowing the address is not enough.

Nobody can become a super user from inside the app. Someone with the database
password has to run `npm run db:make-super-user -- "Their name"`.

## What each file does

| File | Layer | What it does |
| --- | --- | --- |
| `app/restaurant/[id]/page.tsx` | Frontend | Shows the rating and the reviews it is given. |
| `app/review/[restaurantId]/page.tsx` | Frontend | Collects a restaurant, a rating and a comment and sends them. |
| `app/page.tsx` | Frontend | Lists the restaurants, with search and filters. |
| `app/login/page.tsx`, `app/login/login-form.tsx` | Frontend | The log in and sign up screen. |
| `app/dashboard/page.tsx` | Frontend | Shows the dashboard numbers it is given. |
| `components/account-menu.tsx` | Frontend | Shows who is logged in, in the red bar. |
| `components/helpful-button.tsx` | Frontend | The Helpful button on each review. |
| `app/layout.tsx` | Frontend | The frame around every page: red bar, font, width and tab title. |
| `components/star.tsx` | Frontend | The star shape both screens use. |
| `components/rating-badge.tsx` | Frontend | The coloured rating tag. |
| `components/rating-bars.tsx` | Frontend | The bars that show how many reviews gave each rating. |
| `lib/photos.ts` | Frontend | Says which photos belong to which restaurant. |
| `public/photos/` | Frontend | The food photos, from [Unsplash](https://unsplash.com/license), free to use. |
| `app/globals.css` | Frontend | The colours. |
| `app/favicon.ico` | Frontend | The small icon in the browser tab. |
| `app/api/restaurants/route.ts` | Backend | Searches and filters the restaurants, with their ratings. |
| `app/api/reviews/route.ts` | Backend | Checks a new review, then saves it. |
| `app/api/restaurants/[id]/route.ts` | Backend | Works out the average, count, breakdown and latest review, and sorts the rest. |
| `app/api/reviews/[id]/helpful/route.ts` | Backend | Adds or removes a helpful vote. |
| `app/api/signup/route.ts`, `app/api/login/route.ts`, `app/api/logout/route.ts` | Backend | Create an account, log in and log out. |
| `app/api/dashboard/route.ts` | Backend | Checks for a super user, then works out the dashboard. |
| `app/api/me/route.ts` | Backend | Says who is logged in. |
| `lib/auth.ts` | Backend | Scrambles passwords and remembers who is logged in. |
| `lib/replies.ts` | Backend | The error answers every API shares. |
| `lib/db.ts` | Backend | Opens the connection to the database. |
| `db/schema.sql` | Database | The shape of the two tables. |
| `db/seed.sql` | Database | The first restaurant and its three reviews. |
| `db/more-restaurants.sql` | Database | Five more sample restaurants. |
| `db/accounts.sql` | Database | The tables for users, logins and helpful votes. |
| `db/make-super-user.mjs` | Database | Turns one account into a super user. |
| `db/setup.mjs` | Database | Runs the four files above when you type `npm run db:setup`. |
| `.gitignore` | Config | Lists what Git must never save, including `.env.local`. |
| `package.json`, `package-lock.json` | Config | The libraries the app uses, and its commands. |
| `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs` | Config | Settings for Next.js, TypeScript, Tailwind and the code checker. |

Deployment has no file of its own: Vercel recognises a Next.js app by itself.
