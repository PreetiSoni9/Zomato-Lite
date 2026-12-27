"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const FIELD =
  "mt-2 block w-full rounded-xl border border-muted px-4 py-3 focus:outline-3 focus:outline-brand";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const response = await fetch(isNew ? "/api/signup" : "/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });
      const data = await response.json();
      if (response.ok) {
        router.push(next);
        return;
      }
      setError(data.error);
    } catch {
      setError("Could not reach the server. Check your connection.");
    }
    setSending(false);
  }

  return (
    <div className="mx-auto max-w-md rounded-xl bg-white p-6 sm:p-10">
      <h1 className="text-3xl font-semibold tracking-tight">
        {isNew ? "Create an account" : "Log in"}
      </h1>
      <p className="mt-2 text-muted">
        {isNew
          ? "Your name appears on the reviews you write."
          : "Log in to write reviews and mark others as helpful."}
      </p>

      <form onSubmit={submit} className="mt-8">
        <label htmlFor="name" className="block font-medium">
          Name
        </label>
        <input
          id="name"
          autoComplete="username"
          required
          maxLength={30}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={FIELD}
        />

        <label htmlFor="password" className="mt-5 block font-medium">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete={isNew ? "new-password" : "current-password"}
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-describedby={isNew ? "password-help" : undefined}
          className={FIELD}
        />
        {isNew && (
          <p id="password-help" className="mt-2 text-sm text-muted">
            At least 8 characters. It can&apos;t be reset, so keep it safe.
          </p>
        )}

        {error && (
          <p role="alert" className="mt-4 font-medium text-brand">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={sending}
          className="mt-6 w-full cursor-pointer rounded-lg bg-brand px-6 py-3 font-medium text-white hover:bg-ink disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
        >
          {isNew ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-muted">
        {isNew ? "Already have an account?" : "New here?"}{" "}
        <button
          type="button"
          onClick={() => {
            setIsNew(!isNew);
            setError("");
          }}
          className="cursor-pointer font-medium text-brand hover:underline"
        >
          {isNew ? "Log in" : "Create an account"}
        </button>
      </p>
    </div>
  );
}
