-- People who can log in. The password itself is never stored, only a scrambled
-- version of it that cannot be turned back.
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- "Priya" and "priya" count as the same name.
CREATE UNIQUE INDEX IF NOT EXISTS users_name_key ON users (LOWER(name));

-- Who is logged in right now, and until when.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  expires_at TIMESTAMPTZ NOT NULL
);

-- Who wrote each review. Empty for reviews from before people could log in.
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users(id);

-- One row for each person who found a review helpful. The total is not stored,
-- it is counted. The primary key stops anyone from voting twice.
CREATE TABLE IF NOT EXISTS helpful_votes (
  review_id INTEGER NOT NULL REFERENCES reviews(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (review_id, user_id)
);

-- Super users can open the dashboard. Nobody can turn this on from the app
-- itself, only with: npm run db:make-super-user -- "Their name"
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_super_user BOOLEAN NOT NULL DEFAULT FALSE;
