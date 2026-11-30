// Supabase Edge Function entry point. All the logic is in handler.mjs (tested in Node).
// Deploy:  npx supabase functions deploy ask --no-verify-jwt
// (the function checks the reader's login itself). Secrets and steps: docs/AI_SETUP.md
import { handle, supabaseDeps } from './handler.mjs';

const get = (name: string) => Deno.env.get(name) ?? '';

Deno.serve((req: Request) =>
  handle(req, {
    env: {
      ANTHROPIC_API_KEY: get('ANTHROPIC_API_KEY'),
      ASK_MODEL: get('ASK_MODEL'),
      ASK_DAILY_LIMIT: get('ASK_DAILY_LIMIT'),
      ASK_DISABLED: get('ASK_DISABLED'),
      ALLOWED_ORIGINS: get('ALLOWED_ORIGINS'),
    },
    fetch,
    ...supabaseDeps(fetch, get('SUPABASE_URL'), get('SB_PUBLISHABLE_KEY')),
    log: (msg: string) => console.log(msg),   // never the key, the question or the answer
  })
);
