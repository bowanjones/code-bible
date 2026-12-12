// The "bible" function: fetches ONE chapter of a copyrighted translation when a reader opens it.
//
//   GET ?list=1                 -> { versions: ["ESV", "NLT"] }   the ones whose key is set
//   GET ?v=ESV&b=43&c=3         -> { version, reference, copyright, verses: [{ verse, text }], fums? }
//
// It runs on Supabase, NOT in the browser, because the publishers' keys must stay private.
// Nothing is stored here: the publishers allow showing the text, not keeping a copy of it.
// Everything outside (keys, network) is injected, so it is unit-tested in Node
// (tests/unit/bible-function.test.js). Setup, limits and the publishers' rules: docs/ONLINE_BIBLES.md

export const USFM = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
export const NAMES = 'Genesis,Exodus,Leviticus,Numbers,Deuteronomy,Joshua,Judges,Ruth,1 Samuel,2 Samuel,1 Kings,2 Kings,1 Chronicles,2 Chronicles,Ezra,Nehemiah,Esther,Job,Psalms,Proverbs,Ecclesiastes,Song of Solomon,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel,Hosea,Joel,Amos,Obadiah,Jonah,Micah,Nahum,Habakkuk,Zephaniah,Haggai,Zechariah,Malachi,Matthew,Mark,Luke,John,Acts,Romans,1 Corinthians,2 Corinthians,Galatians,Ephesians,Philippians,Colossians,1 Thessalonians,2 Thessalonians,1 Timothy,2 Timothy,Titus,Philemon,Hebrews,James,1 Peter,2 Peter,1 John,2 John,3 John,Jude,Revelation'.split(',');
export const CHAPTERS = [50, 40, 27, 36, 34, 24, 21, 4, 31, 24, 22, 25, 29, 36, 10, 13, 10, 42, 150, 31, 12, 8, 66, 52, 5, 48, 12, 14, 3, 9, 1, 4, 7, 3, 3, 3, 2, 14, 4, 28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 13, 5, 5, 3, 5, 1, 1, 1, 22];

// Where each version comes from. `key` is the secret that switches it on.
export const VERSIONS = {
  ESV:  { source: 'esv', key: 'ESV_API_KEY' },
  NLT:  { source: 'apibible', key: 'API_BIBLE_KEY', find: 'NLT' },
  NIV:  { source: 'youversion', key: 'YOUVERSION_APP_KEY', id: 111, is: /NIV/i },
  NASB: { source: 'youversion', key: 'YOUVERSION_APP_KEY', id: 2692, is: /NASB/i },
  AMP:  { source: 'youversion', key: 'YOUVERSION_APP_KEY', id: 1588, is: /AMP/i }
};

// The versions with a key set. BIBLE_VERSIONS (e.g. "ESV,NLT") narrows it to the ones you were approved for.
export function enabled(env) {
  const only = String(env.BIBLE_VERSIONS || '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
  return Object.keys(VERSIONS).filter(v => env[VERSIONS[v].key] && (!only.length || only.includes(v)));
}

export function corsHeaders(origin, allowedList) {
  const allowed = String(allowedList || '').split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);
  return origin && allowed.includes(origin) ? { Vary: 'Origin', 'Access-Control-Allow-Origin': origin } : { Vary: 'Origin' };
}

const tidy = s => s.replace(/\s+/g, ' ').trim();

// "[1] In the beginning... [2] The earth..." -> verses. Anything before the first number is a heading.
export function parseNumbered(text) {
  const parts = String(text || '').split(/\[(\d{1,3})(?:[-–]\d{1,3})?\]/), out = [];
  for (let i = 1; i < parts.length; i += 2) if (tidy(parts[i + 1])) out.push({ verse: Number(parts[i]), text: tidy(parts[i + 1]) });
  return out;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–' };
const decode = s => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
  if (e[0] !== '#') return ENTITIES[e.toLowerCase()] || m;
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
  return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
});

// YouVersion's markup: <span class="yv-v" v="1"></span><span class="yv-vlbl">1</span>In the beginning...
export function parseYouVersion(html) {
  const parts = String(html || '').split(/<span\b(?=[^>]*\bclass="(?:[^"]*\s)?yv-v(?:\s[^"]*)?")[^>]*\bv="(\d{1,3})[^"]*"[^>]*>/), found = new Map();
  for (let i = 1; i < parts.length; i += 2) {
    const text = decode(parts[i + 1]
      .replace(/<span\b[^>]*\bclass="[^"]*\byv-vlbl\b[^"]*"[^>]*>[^<]*<\/span>/g, '')
      .replace(/<\/?(?:div|p|br|table|tr|td|th|section)\b[^>]*>/g, ' ')
      .replace(/<[^>]*>/g, ''));
    const n = Number(parts[i]);
    found.set(n, tidy(`${found.get(n) || ''} ${text}`));
  }
  return [...found].filter(([, text]) => text).map(([verse, text]) => ({ verse, text }));
}

class SourceError extends Error { constructor(status) { super(`the publisher answered HTTP ${status}`); this.status = status; } }

async function getJson(deps, url, headers) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), deps.timeoutMs || 12000);
  try {
    const r = await deps.fetch(url, { headers, signal: controller.signal });
    if (!r.ok) throw new SourceError(r.status);
    return { data: await r.json(), headers: r.headers };
  } finally { clearTimeout(timer); }
}

const bibleIds = new Map();        // API.Bible's id for a version, looked up once

const SOURCES = {
  async esv(spec, book, chapter, deps, key) {
    const q = CHAPTERS[book - 1] === 1 ? NAMES[book - 1] : `${NAMES[book - 1]} ${chapter}`;      // "Jude 1" would mean verse 1
    const off = ['passage-references', 'footnotes', 'headings', 'short-copyright', 'copyright'].map(k => `&include-${k}=false`).join('');
    const { data } = await getJson(deps, `https://api.esv.org/v3/passage/text/?q=${encodeURIComponent(q)}&include-verse-numbers=true&include-first-verse-numbers=true${off}&indent-poetry=false`, { Authorization: `Token ${key}` });
    return { verses: parseNumbered((data.passages || [])[0]), copyright: 'ESV® Bible, © 2001 by Crossway', cache: 'no-store' };
  },

  async apibible(spec, book, chapter, deps, key) {
    const base = 'https://rest.api.bible/v1/bibles', headers = { 'api-key': key };
    if (!bibleIds.has(spec.find)) {
      const { data } = await getJson(deps, `${base}?language=eng&abbreviation=${spec.find}`, headers);
      const b = (data.data || []).find(x => [x.abbreviation, x.abbreviationLocal].includes(spec.find));
      if (!b) throw new SourceError('200, without this version: add it to your API.Bible app');
      bibleIds.set(spec.find, b.id);
    }
    const { data } = await getJson(deps, `${base}/${bibleIds.get(spec.find)}/chapters/${USFM[book - 1]}.${chapter}?content-type=text&include-notes=false&include-titles=false&include-chapter-numbers=false&include-verse-numbers=true`, headers);
    return { verses: parseNumbered(data.data && data.data.content), copyright: tidy((data.data && data.data.copyright) || ''), fums: data.meta && data.meta.fumsToken, cache: 'private, max-age=86400' };
  },

  async youversion(spec, book, chapter, deps, key) {
    const base = `https://api.youversion.com/v1/bibles/${spec.id}`, headers = { 'X-YVP-App-Key': key };
    const [about, passage] = await Promise.all([
      getJson(deps, base, headers),
      getJson(deps, `${base}/passages/${USFM[book - 1]}.${chapter}?format=html&include_headings=false&include_notes=false`, headers)
    ]);
    const b = about.data;
    if (!spec.is.test(`${b.abbreviation} ${b.localized_abbreviation}`)) throw new SourceError('200, with a different version than expected');
    const cache = passage.headers.get('cache-control') || 'no-store';                            // theirs decides how long it may be reused
    return { verses: parseYouVersion(passage.data.content), copyright: tidy(decode(String(b.copyright || b.promotional_content || '').replace(/<[^>]*>/g, ' '))), cache };
  }
};

// A light per-visitor limit, so one script can't use up the month's allowance for everyone.
const PER_MINUTE = 40;
const seen = new Map();
export function tooMany(who, now) {
  if (seen.size > 5000) seen.clear();
  const recent = (seen.get(who) || []).filter(t => now - t < 60000);
  recent.push(now);
  seen.set(who, recent);
  return recent.length > PER_MINUTE;
}

const json = (status, body, headers) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });

// deps: { env, fetch, timeoutMs?, log? }
export async function handle(req, deps) {
  const env = deps.env || {}, log = deps.log || (() => {});
  const cors = corsHeaders(req.headers.get('origin'), env.ALLOWED_ORIGINS);
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'GET') return json(405, { error: 'Use GET.' }, cors);
  if (!cors['Access-Control-Allow-Origin']) return json(403, { error: 'This only works from the Code Bible site.' }, cors);

  const q = new URL(req.url).searchParams, on = enabled(env);
  if (q.has('list')) return json(200, { versions: on }, { ...cors, 'Cache-Control': 'public, max-age=300' });

  const version = String(q.get('v') || '').toUpperCase(), book = Number(q.get('b')), chapter = Number(q.get('c'));
  if (!on.includes(version)) return json(404, { error: 'That version isn’t available.' }, cors);
  if (!Number.isInteger(book) || !Number.isInteger(chapter) || !CHAPTERS[book - 1] || chapter < 1 || chapter > CHAPTERS[book - 1]) return json(400, { error: 'No such chapter.' }, cors);
  const who = (req.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  if (tooMany(who, (deps.now || Date.now)())) return json(429, { error: 'busy' }, cors);

  const spec = VERSIONS[version];
  try {
    const r = await SOURCES[spec.source](spec, book, chapter, deps, env[spec.key]);
    if (!r.verses.length || !r.copyright) { log(`${version} ${USFM[book - 1]}.${chapter}: no verses or no copyright notice in the reply`); return json(502, { error: 'unexpected' }, cors); }
    const body = { version, reference: `${NAMES[book - 1]} ${chapter} (${version})`, copyright: r.copyright, verses: r.verses };
    if (r.fums) body.fums = r.fums;
    return json(200, body, { ...cors, 'Cache-Control': r.cache });
  } catch (e) {
    log(`${version}: ${e.name === 'AbortError' ? 'timed out' : e.message}`);
    return json(e.status === 429 ? 429 : 502, { error: e.status === 429 ? 'busy' : 'unavailable' }, cors);
  }
}
