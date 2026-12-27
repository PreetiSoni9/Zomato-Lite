import { LoginForm } from "./login-form";

// The log in and sign up screen. ?next= says which page to return to.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  // Only pages of this app are allowed, never another website.
  const isOurPage = typeof next === "string" && /^\/[\w/]*$/.test(next);
  const safe = isOurPage && !next.startsWith("//");
  return <LoginForm next={safe ? next : "/"} />;
}
