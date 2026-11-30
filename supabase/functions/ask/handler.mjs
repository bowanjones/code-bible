// The "ask" function: answers a reader's Bible-study question with Claude.
//
// It runs on Supabase (Edge Functions), NOT in the browser, because the Anthropic API key must
// never be in a website. All the rules live here as plain functions, with everything outside
// injected (deps), so they can be unit-tested in Node (tests/unit/ask-function.test.js):
//
//   - the reader must be signed in (their login token is checked with Supabase)
//   - each reader gets a limited number of questions per day (ASK_DAILY_LIMIT, default 15)
//   - questions, passages and answers have size limits, so one request can't be expensive
//   - ASK_DISABLED=1 switches the whole thing off instantly
//   - only your own website addresses (ALLOWED_ORIGINS) may call it from a browser
//   - the API key and the readers' questions are never logged or sent back
//
// Setup, secrets and costs: docs/AI_SETUP.md

export const LIMITS = Object.freeze({ question: 500, passage: 2000, reference: 80, version: 12, requestBody: 8000, answer: 6000, maxTokens: 700 });
export const DEFAULT_MODEL = 'claude-haiku-5-5';
export const DEFAULT_DAILY_LIMIT = 15;
export const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';

export const SYSTEM_PROMPT = [
  'You are a Bible study helper inside a reading app. Help the reader understand Scripture in its context.',
  'Be accurate, warm and concise: usually under 250 words, using short paragraphs or a few bullet points.',
  'Quote Scripture sparingly and always give the reference. Never invent verses, quotations, historical facts or word meanings; say plainly when you are unsure.',
  'Separate what the text says from how it is interpreted. Where Christians hold different views, describe them fairly and do not push one denomination.',
  'When the passage is provided, use it. If the question is not about the Bible or studying it, gently steer back.',
  'You are not a counselor, doctor or lawyer. If someone seems to be in distress or danger, encourage them to talk to a trusted person or local emergency or crisis services.'
].join(' ');

const stripControl = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');

export function parseOrigins(list) {
  return String(list || '').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
}

// Browsers only get CORS permission if their website is on the list. No list means no browser access.
export function corsHeaders(origin, allowedList) {
  const base = { Vary: 'Origin' };
  const allowed = parseOrigins(allowedList);
  if (origin && allowed.includes(String(origin).replace(/\/$/, ''))) {
    return {
      ...base,
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Max-Age': '86400'
    };
  }
  return base;
}

// Returns { ok: true, value } or { ok: false, error } (the error is safe to show to the reader).
export function validateAsk(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { ok: false, error: 'Send a question to ask.' };
  const field = (v, max) => (typeof v === 'string' ? stripControl(v).trim().slice(0, max) : '');
  const rawQuestion = typeof body.question === 'string' ? stripControl(body.question).trim() : '';
  if (rawQuestion.length < 3) return { ok: false, error: 'Type a question first.' };
  if (rawQuestion.length > LIMITS.question) return { ok: false, error: `Please keep your question under ${LIMITS.question} characters.` };
  return {
    ok: true,
    value: {
      question: rawQuestion,
      reference: field(body.reference, LIMITS.reference),
      passage: field(body.passage, LIMITS.passage),
      version: field(body.version, LIMITS.version)
    }
  };
}

export function buildUserMessage(v) {
  const parts = [];
  if (v.reference) {
    parts.push(v.passage
      ? `The reader is studying ${v.reference}${v.version ? ` (${v.version})` : ''}. Selected text:\n"""\n${v.passage}\n"""`
      : `The reader is studying ${v.reference}${v.version ? ` (${v.version})` : ''}.`);
  }
  parts.push(`Question: ${v.question}`);
  return parts.join('\n\n');
}

const json = (status, body, headers) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });

// deps: { env, fetch, getUser(token) -> {id}|null, bumpUsage(token, limit) -> number (-1 = over the limit), timeoutMs?, log? }
export async function handle(req, deps) {
  const env = deps.env || {};
  const cors = corsHeaders(req.headers.get('origin'), env.ALLOWED_ORIGINS);
  const log = deps.log || (() => {});

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return json(405, { error: 'Use POST.' }, cors);
  if (env.ASK_DISABLED === '1') return json(503, { error: 'Question answering is switched off right now.' }, cors);

  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!token) return json(401, { error: 'Please sign in to ask questions.' }, cors);
  let user = null;
  try { user = await deps.getUser(token); } catch (e) { log('auth check failed'); }
  if (!user || !user.id) return json(401, { error: 'Please sign in again to ask questions.' }, cors);

  let raw;
  try { raw = await req.text(); } catch (e) { return json(400, { error: 'Could not read the request.' }, cors); }
  if (raw.length > LIMITS.requestBody) return json(413, { error: 'That request is too large.' }, cors);
  let body;
  try { body = JSON.parse(raw); } catch (e) { return json(400, { error: 'Send a question to ask.' }, cors); }
  const checked = validateAsk(body);
  if (!checked.ok) return json(400, { error: checked.error }, cors);

  if (!env.ANTHROPIC_API_KEY) { log('ANTHROPIC_API_KEY is not set'); return json(503, { error: 'Question answering isn\u2019t set up yet.' }, cors); }

  const limit = Math.max(1, Math.min(500, parseInt(env.ASK_DAILY_LIMIT, 10) || DEFAULT_DAILY_LIMIT));
  let used;
  try { used = await deps.bumpUsage(token, limit); } catch (e) { log('usage check failed'); return json(503, { error: 'Question answering isn\u2019t set up yet.' }, cors); }
  if (!Number.isFinite(used)) return json(503, { error: 'Question answering isn\u2019t set up yet.' }, cors);
  if (used < 0) return json(429, { error: `You have used today\u2019s ${limit} questions. Try again tomorrow.` }, cors);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), deps.timeoutMs || 25000);
  try {
    const res = await deps.fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: env.ASK_MODEL || DEFAULT_MODEL,
        max_tokens: LIMITS.maxTokens,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: buildUserMessage(checked.value) }]
      }),
      signal: controller.signal
    });
    if (!res.ok) { log(`Anthropic answered HTTP ${res.status}`); return json(502, { error: 'The study helper is unavailable right now. Please try again in a moment.' }, cors); }
    const data = await res.json();
    const answer = (Array.isArray(data.content) ? data.content : []).filter(b => b && b.type === 'text').map(b => b.text).join('\n').trim().slice(0, LIMITS.answer);
    if (!answer) { log('empty answer'); return json(502, { error: 'The study helper didn\u2019t have an answer. Please try rephrasing.' }, cors); }
    return json(200, { answer, remaining: Math.max(0, limit - used) }, cors);
  } catch (e) {
    log(e && e.name === 'AbortError' ? 'timed out' : 'request failed');
    return json(e && e.name === 'AbortError' ? 504 : 502, { error: 'The study helper is taking too long. Please try again.' }, cors);
  } finally {
    clearTimeout(timer);
  }
}

// The two Supabase calls the handler needs. They use the READER'S OWN login token, so no powerful
// (service role) key is ever needed. fetchFn / url / publishableKey are injected for tests.
export function supabaseDeps(fetchFn, url, publishableKey) {
  const base = String(url || '').replace(/\/$/, '');
  return {
    async getUser(token) {
      const r = await fetchFn(`${base}/auth/v1/user`, { headers: { apikey: publishableKey, Authorization: `Bearer ${token}` } });
      if (!r.ok) return null;
      const u = await r.json();
      return u && u.id ? { id: u.id } : null;
    },
    async bumpUsage(token, limit) {
      const r = await fetchFn(`${base}/rest/v1/rpc/bump_ai_usage`, {
        method: 'POST',
        headers: { apikey: publishableKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_limit: limit })
      });
      if (!r.ok) throw new Error(`usage check failed (${r.status})`);
      return Number(await r.json());
    }
  };
}
