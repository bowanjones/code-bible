# Security

Code Bible is a small hobby project, but we take reports seriously.

## Reporting a problem

If you find a security problem (for example a way to read someone else's notes, or a key
that should not be public), please **do not open a public issue**. Instead, use GitHub's
private reporting: the **Security** tab of this repository, then **Report a vulnerability**.

We will reply as soon as we can and credit you if you like.

## What is public on purpose

- The Supabase project URL and **publishable** key in `js/cloud.js`. These are meant to be
  in the browser; every table is protected by row-level security (`supabase/schema.sql`),
  so the key alone cannot read anyone's data.
- The King James Version text in `versions/KJV/`, which is in the public domain.

Secret keys (the Supabase secret / `service_role` key, AI service keys) are never committed.
The AI key lives only in Supabase's secret store, used by `supabase/functions/ask/`. The unit
tests fail if a secret-looking key appears anywhere in the repository.
