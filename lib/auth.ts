import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";

const COOKIE = "session";
const DAYS_LOGGED_IN = 30;

const scramble = promisify<string, Buffer, number, Buffer>(scrypt);

// Turns a password into text that is safe to store. The random salt means two
// people with the same password get different results.
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scramble(password, salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function passwordMatches(password: string, stored: string) {
  const [salt, hash] = stored
    .split(":")
    .map((part) => Buffer.from(part, "hex"));
  return timingSafeEqual(await scramble(password, salt, 64), hash);
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// Logs someone in: the browser keeps a random token in a cookie, and the
// database keeps a scrambled copy to compare it with.
export async function logIn(userId: number) {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + DAYS_LOGGED_IN * 24 * 60 * 60 * 1000);
  const sql = getDb();
  await sql`
    INSERT INTO sessions (token_hash, user_id, expires_at)
    VALUES (${hashToken(token)}, ${userId}, ${expires.toISOString()})
  `;
  (await cookies()).set(COOKIE, token, {
    // Code running in the page cannot read the cookie, and other websites
    // cannot use it to post here.
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function logOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    const sql = getDb();
    await sql`DELETE FROM sessions WHERE token_hash = ${hashToken(token)}`;
  }
  jar.delete(COOKIE);
}

type User = { id: number; name: string; isSuperUser: boolean };

// Who is making this request? Null when nobody is logged in.
export async function getUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) {
    return null;
  }
  const sql = getDb();
  const [user] = await sql`
    SELECT users.id, users.name, users.is_super_user AS "isSuperUser"
    FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ${hashToken(token)}
      AND sessions.expires_at > NOW()
  `;
  return user ? (user as User) : null;
}
