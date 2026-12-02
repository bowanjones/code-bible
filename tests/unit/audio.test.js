// Listening (js/audio.js): the real-voice links and the read-aloud helpers that need no browser.
// Reading aloud itself is covered by tests/e2e/audio.spec.js with a stand-in speech engine.
const test = require('node:test');
const assert = require('node:assert/strict');
const { ReadAloud: R, LIBRIVOX_KJV, READ_SPEEDS } = require('../../js/audio.js');
const { BOOKS } = require('./helpers/load').loadCore();

test('every book of the Bible has a free real-voice recording to link to', () => {
  BOOKS.forEach(([book]) => {
    assert.ok(LIBRIVOX_KJV[book], `${book} has a LibriVox recording`);
    assert.match(R.librivoxUrl(book), /^https:\/\/librivox\.org\/[a-z0-9-]+\/$/, book);
  });
  assert.equal(Object.keys(LIBRIVOX_KJV).length, 66);
  assert.match(R.librivoxUrl('Not a book'), /bible-complete-king-james-version/, 'anything else: the whole Bible');
});

test('verses are read as words, without brackets or paragraph marks', () => {
  assert.equal(R.speakable('¶ And God said, Let there be [a] light:  and there was light.'), 'And God said, Let there be a light: and there was light.');
  assert.equal(R.speakable(null), '');
});

test('the speed button goes round the speeds and back to the start', () => {
  let s = 1;
  const seen = [];
  for (let i = 0; i < READ_SPEEDS.length; i++) { s = R.nextSpeed(s); seen.push(s); }
  assert.deepEqual(seen, [1.25, 1.5, 0.8, 1]);
  assert.equal(R.nextSpeed(7), 0.8, 'an odd saved speed starts the round again');
});

test('English voices come first, on-device before online', () => {
  const v = (name, lang, local, def) => ({ name, lang, localService: local, default: def });
  const sorted = R.sortVoices([v('Online US', 'en-US', false, false), v('Amélie', 'fr-FR', true, false), v('Daniel', 'en-GB', true, false), v('Samantha', 'en-US', true, true)]);
  assert.deepEqual(sorted.map(x => x.name), ['Samantha', 'Daniel', 'Online US']);
});
