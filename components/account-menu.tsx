"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type User = { name: string; isSuperUser: boolean };

// The right side of the red bar: who is logged in, or a link to log in.
export function AccountMenu() {
  const path = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [checked, setChecked] = useState(false);

  // Ask again on every page, so it is right straight after logging in.
  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/me");
        const data = await response.json();
        setUser(response.ok ? data.user : null);
      } catch {
        setUser(null);
      }
      setChecked(true);
    }
    load();
  }, [path]);

  async function logOut() {
    await fetch("/api/logout", { method: "POST" });
    window.location.reload();
  }

  if (!checked || path === "/login") {
    return null;
  }
  if (!user) {
    return (
      <Link
        href={`/login?next=${path}`}
        className="shrink-0 font-medium hover:underline"
      >
        Log in
      </Link>
    );
  }
  return (
    <div className="flex min-w-0 items-center gap-4">
      {user.isSuperUser && (
        <Link
          href="/dashboard"
          className="shrink-0 font-medium hover:underline"
        >
          Dashboard
        </Link>
      )}
      <span className="hidden truncate sm:block">{user.name}</span>
      <button
        type="button"
        onClick={logOut}
        className="shrink-0 cursor-pointer font-medium hover:underline"
      >
        Log out
      </button>
    </div>
  );
}
