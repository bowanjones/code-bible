// Supabase Edge Function entry point. All the logic is in handler.mjs (tested in Node).
// Deploy:  npx supabase functions deploy bible --no-verify-jwt
// (readers don't need an account to read). Secrets and steps: docs/ONLINE_BIBLES.md
import { handle } from './handler.mjs';

const get = (name: string) => Deno.env.get(name) ?? '';

Deno.serve((req: Request) =>
  handle(req, {
    env: {
      ESV_API_KEY: get('ESV_API_KEY'),
      API_BIBLE_KEY: get('API_BIBLE_KEY'),
      YOUVERSION_APP_KEY: get('YOUVERSION_APP_KEY'),
      BIBLE_VERSIONS: get('BIBLE_VERSIONS'),
      ALLOWED_ORIGINS: get('ALLOWED_ORIGINS'),
    },
    fetch,
    log: (msg: string) => console.log(msg),   // never a key
  })
);
