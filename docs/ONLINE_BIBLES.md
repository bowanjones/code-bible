# Online Bible versions (ESV, NLT, NIV, NASB, AMP)

KJV, BSB and WEB are public domain: their text ships with the site and works offline. The versions here
are copyrighted. Their publishers let a free, ad-free app **show** them, but not keep a copy, so each
chapter is fetched when someone opens it.

```
reader opens John 3  ->  Supabase "bible" function  ->  the publisher's server
                         (holds the private keys)
```

**They say "Coming soon" until you finish the steps below.** Only versions with a key are offered.

## Which service gives which version

| Versions | Service | Free limit | Read-aloud |
|---|---|---|---|
| ESV | api.esv.org (Crossway) | 5,000 a day, 1,000 an hour, 60 a minute, for all readers together | Off: their terms don't mention it |
| NLT | api.bible (American Bible Society), Starter plan | **5,000 chapters a month** for all readers together, up to 3 licensed versions | Allowed |
| NIV, NASB, AMP | platform.youversion.com | Not published | Off: no permission found |

The NLT's own service (api.nlt.to) shuts down on January 1, 2027, so it isn't used.

## The publishers' rules, and how the app follows them

Checked December 12, 2026. They can change, so read them when you sign up.

- **No ads, subscriptions, in-app purchases or other income.** If you ever add any, switch these versions off first.
- **No copies.** The app keeps at most 500 verses, or half a book, in memory. Nothing is saved for offline use.
  With no connection, or when a limit is used up, readers see their offline version with a note saying so.
- **Copyright notices** show under every chapter and in Settings > Copyright notices, with the links they ask for.
- **No AI.** The text is never sent to the "Ask a question" helper, only the reference.
- **API.Bible needs usage reports** from websites: each NLT chapter opened is reported with a random device number.
- **YouVersion doesn't allow services that "replicate or compete with" its Bible App, and it decides what counts.**
  Code Bible is a Bible reading app, so ask platform-support@youversion.com before relying on the NIV.
- **ESV and API.Bible ask you to agree with their statement of faith** when you sign up.
- Search, quizzes, saved-verse lists and previews use the offline version, because they read many chapters at once.

## Setup

1. **Get the keys** you want. You can start with one and add others later.
   - ESV: make an account at https://api.esv.org and create an API application.
   - NLT: sign up at https://api.bible, choose the non-commercial Starter plan, and add the New Living Translation.
   - NIV, NASB, AMP: register the app at https://platform.youversion.com and accept each version's license.
2. **Link the project** (once), in the project folder:
   ```
   npx supabase login
   npx supabase link --project-ref ewyndmpvqqhfnpwkucqf
   ```
3. **Save the keys.** In the Supabase dashboard: Edge Functions > Secrets. Add the ones you have:
   `ESV_API_KEY`, `API_BIBLE_KEY`, `YOUVERSION_APP_KEY`, and `ALLOWED_ORIGINS` with the value
   `https://bowanjones.github.io`. Never put a key in this repo or in a chat.
   If YouVersion approves only some versions, add `BIBLE_VERSIONS` with your full list, e.g. `ESV,NLT,NIV`.
4. **Deploy the function:**
   ```
   npx supabase functions deploy bible --no-verify-jwt
   ```
   (`--no-verify-jwt` is right here: people can read without an account.)
5. **Turn it on:** in `js/cloud.js` set `CLOUD_BIBLES_ENABLED = true`, commit and push.

The tests use stand-ins shaped like each publisher's documentation, not the real services, so check a
chapter of each version the first time. If one fails, see Edge Functions > bible > Logs in Supabase.

To switch a version off, delete its key or leave it out of `BIBLE_VERSIONS`.
