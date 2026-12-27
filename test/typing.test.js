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

test('weak letters and drill', () => {
  assert.deepEqual(T.weakLetters(['ക്ക', 'ണ്ട', 'ക്ക', ' ', 'ര']), [['ക്ക', 2], ['ണ്ട', 1], ['ര', 1]]);
  let i = 0; const r = () => (i++ % 7) / 7;
  const d = T.drill(['ക്ക'], 'ml', 5, r); const ws = d.split(' '); assert.equal(ws.length, 5); assert.ok(ws.every(w => w.includes('ക്ക')), d);
  assert.ok(T.drill(['zzz'], 'en', 3, () => 0).length > 10);
  assert.ok(T.TEXTS.num.length >= 5);
});

test('streak, consistency, strict mode, share', () => {
  const day = 86400000, now = new Date(2027, 0, 10, 15).getTime();
  assert.deepEqual(T.streak([{ at: now - 2 * day }, { at: now - day }, { at: now }], now), { days: 3, today: true });
  assert.deepEqual(T.streak([{ at: now - 2 * day }, { at: now - day }], now), { days: 2, today: false });
  assert.equal(T.streak([{ at: now - 3 * day }], now).days, 0);
  assert.equal(T.consistency([40, 40, 40]), 100); assert.ok(T.consistency([20, 60, 20, 60]) < 60);
  assert.equal(T.strictTrim('hello', 'hexlo'), 'hex'); assert.equal(T.strictTrim('hello', 'hel'), 'hel');
  assert.equal(T.strictTrim('കടൽ', 'കടർ'), 'കടർ');
  assert.equal(T.shareText({ wpm: 31, accuracy: 96.5 }, 'ml'), 'I typed 31 WPM in Malayalam at 96.5% accuracy on the Malayalam Typing Test.');
});
