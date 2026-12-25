const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../typing.js');
test('marks per grapheme', () => {
  assert.deepEqual(T.marks('abc', 'ax'), ['ok', 'bad', 'todo']);
  const m = T.marks('കട', 'ക'); assert.deepEqual(m, ['ok', 'todo']);
});
test('score', () => {
  const s = T.score('hello world', 'hello world', 6000);
  assert.equal(s.cpm, 110); assert.equal(s.wpm, 22); assert.equal(s.words, 2); assert.equal(s.realWpm, 20); assert.equal(s.accuracy, 100); assert.ok(s.done);
  const e = T.score('hello world', 'helo', 60000, 1); assert.equal(e.errors, 1); assert.equal(e.accuracy, 60); assert.ok(!e.done);
  assert.equal(T.score('hello world', 'hello ', 60000).words, 1);
  assert.equal(T.score('hello world', 'hello wor', 60000).words, 1);
});
test('texts and picking', () => {
  ['ml', 'en', 'ar'].forEach(l => assert.ok(T.TEXTS[l].length >= 5));
  let i = 0; const r = () => [0, 0][i++] || 0;
  assert.equal(T.pick('en', 2, r), T.TEXTS.en[0] + ' ' + T.TEXTS.en[1]);
  assert.equal(T.dir('ar'), 'rtl');
  assert.equal(T.best([{ lang: 'ml', wpm: 20 }, { lang: 'en', wpm: 50 }], 'ml'), 20);
});
