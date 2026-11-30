# Study help: looking things up, and the AI "Ask a question" box

**Look it up works already, with no setup.** In any Scripture screen, tap **Study help** (or select
verses and tap **Look up**) to open links to Google, Bible Hub, Blue Letter Bible, Bible Gateway,
Wikipedia and video searches for exactly that passage, plus a box to search the web for anything.
Nothing is sent anywhere except to the site the reader chooses to open.

**Ask a question is switched off until you set it up.** This page is how. Read "Cost and safety" first.

## How it works

```
reader's browser  ->  Supabase "ask" function  ->  Claude (Anthropic API)
   (signed in)        (holds the secret key,
                       counts questions per day)
```

- The AI key lives only on Supabase, as a secret. It is never in the website or this repo (a test
  fails the build if a key, or a call to the AI service, appears in browser code).
- Only **signed-in** readers can ask. Each gets **15 questions a day** (you can change it).
- Questions are limited to 500 characters, the selected passage to 2,000, and answers to about 700 tokens.
- One setting turns it all off instantly.

## Cost and safety (please read)

- The Anthropic API is **pay per use** and is a separate account from a Claude chat subscription.
  Each answer is small, but it is not free. Look up the current prices at anthropic.com, and in the
  Anthropic Console **set a monthly spend limit** before you create a key.
- The most the AI could cost you in a day is roughly:
  `(number of readers) x (daily limit) x (cost of one answer)`. With a small group that is tiny; if the
  site becomes popular, lower `ASK_DAILY_LIMIT` or turn it off. The default model is the smallest and
  cheapest (`claude-haiku-5-5`); change it with `ASK_MODEL` if you want better answers.
- **Kill switch:** set the secret `ASK_DISABLED` to `1` and every question is refused. Or set
  `CLOUD_ASK_ENABLED = false` in `js/cloud.js` to hide the box.
- **Privacy:** a question and the selected verses go from the reader's browser to your Supabase
  function and on to Anthropic. This app does not save them. The function logs only short error notes,
  never questions, answers or keys. Anthropic handles data under its own policy. The Study help window
  tells readers this before they ask, and that AI can be wrong.
- The helper is told to be even-handed between Christian traditions, to say when it is unsure, and not
  to invent verses or facts. It can still make mistakes, which is why every answer says to check Scripture.

## Setup, in order

I could not test these steps against a real Supabase or Anthropic account (the tests use fakes), so the
first live run may need a small adjustment. Command names can change, so check Supabase's CLI docs if one fails.

1. **Anthropic.** In the Anthropic Console: add billing, set a **monthly spend limit**, and create an API
   key. Copy it once. Never paste it into a chat, a file in this repo, or a commit.
2. **Database.** Run `supabase/schema.sql` again in the Supabase SQL Editor. It is safe to re-run, and it
   adds the small table and function that count each reader's daily questions.
3. **Supabase CLI.** In the project folder:
   ```
   npx supabase login
   npx supabase link --project-ref ewyndmpvqqhfnpwkucqf
   ```
4. **Secrets.** Set them on Supabase (use your real values; do not save this command in a file):
   ```
   npx supabase secrets set ANTHROPIC_API_KEY=your-key SB_PUBLISHABLE_KEY=sb_publishable_... ALLOWED_ORIGINS=https://bowanjones.github.io,http://localhost:8000,http://127.0.0.1:8000 ASK_DAILY_LIMIT=15
   ```
   `ALLOWED_ORIGINS` must list your site's address exactly, with no path and no trailing slash. Without it,
   browsers are blocked. `SB_PUBLISHABLE_KEY` is the same public key that is in `js/cloud.js`.
   Optional: `ASK_MODEL=claude-sonnet-5-5` for stronger answers (costs more).
5. **Deploy the function.**
   ```
   npx supabase functions deploy ask --no-verify-jwt
   ```
   (`--no-verify-jwt` is correct: the function checks the reader's login itself, which works with the
   newer Supabase keys.)
6. **Turn it on.** In `js/cloud.js` change `const CLOUD_ASK_ENABLED = false;` to `true`. Commit and push;
   the deploy publishes it.
7. **Try it.** On the site, sign in (Settings, Account), open a chapter, tap **Study help**, and ask.

## If something goes wrong

| What the reader sees | Likely cause |
|---|---|
| "Question answering isn't set up yet." | The API key secret or the SQL from step 2 is missing |
| "Please sign in again..." | The login expired: sign out and in |
| "Couldn't reach the study helper." | The function isn't deployed, or `ALLOWED_ORIGINS` doesn't list the site's address (check the browser console for a CORS error) |
| "You have used today's 15 questions." | The daily limit; resets at midnight UTC |
| "The study helper is unavailable right now." | Anthropic returned an error: check your balance and spend limit in the Anthropic Console |

## What the tests cover

`tests/unit/ask-function.test.js` runs the function's rules with fake services: sign-in required, daily
limit, size limits, the key never sent back or logged, timeouts, and kind error messages.
`tests/e2e/studyhelp.spec.js` plays the whole window in a browser against a fake function. A project check
fails the build if an AI key, or a direct call to the AI service, ever appears in the website's code.
