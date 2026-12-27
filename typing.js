/* Typing test scoring (grapheme-aware, works for Malayalam and Arabic). Browser: window.Typing. Node: require('./typing.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Typing = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var TEXTS = {
    ml: [
      'ഇന്ന് രാവിലെ നല്ല മഴ ഉണ്ടായിരുന്നു. ഞാൻ ചായ കുടിച്ച് പത്രം വായിച്ചു.',
      'കേരളത്തിലെ കായലുകളും മലകളും കാണാൻ ധാരാളം ആളുകൾ വരുന്നു.',
      'നമ്മുടെ കടയിൽ പുതിയ സാധനങ്ങൾ എത്തിയിട്ടുണ്ട്. എല്ലാവർക്കും സ്വാഗതം.',
      'കുട്ടികൾ സ്കൂളിൽ നിന്ന് വന്ന് കളിക്കാൻ പോയി.',
      'ദിവസവും കുറച്ച് സമയം വായനയ്ക്ക് മാറ്റിവയ്ക്കുന്നത് നല്ല ശീലമാണ്.',
      'വണ്ടി ഓടിക്കുമ്പോൾ ഫോൺ ഉപയോഗിക്കരുത്. സുരക്ഷ ആദ്യം.',
      'പഴയ കഥകൾ കേൾക്കാൻ മുത്തശ്ശിയുടെ അടുത്ത് ഇരിക്കുന്നത് ഒരു സുഖമാണ്.',
      'വെള്ളം ധാരാളം കുടിക്കുക, ആരോഗ്യം നന്നായി സൂക്ഷിക്കുക.',
      'ഓണത്തിന് എല്ലാവരും ഒരുമിച്ച് സദ്യ കഴിക്കുന്നു.'
    ],
    en: [
      'Check the tyre pressure once a month and before every long drive.',
      'Our workshop opens at eight in the morning and closes at six in the evening.',
      'Small habits, repeated every day, build the biggest results over time.',
      'Please send the invoice by email and keep a copy for your records.',
      'The quick test shows how fast and how accurately you can type today.',
      'Fresh dates and a cup of coffee make a good start to the morning.'
    ],
    ar: [
      'صباح الخير، كيف حالك اليوم؟ الجو جميل في مسقط.',
      'نفتح الورشة من الساعة الثامنة صباحا حتى السادسة مساء.',
      'القراءة كل يوم تساعدك على تعلم كلمات جديدة.',
      'شكرا لزيارتكم، نتمنى أن نراكم مرة أخرى قريبا.',
      'يرجى إرسال الفاتورة بالبريد الإلكتروني قبل نهاية الأسبوع.',
      'تعلم شيئا جديدا كل يوم ولو كان صغيرا.',
      'الطريق إلى صحار جميل في الصباح الباكر.'
    ],
    num: [
      'Invoice #2047: 3 items at OMR 12.500 each = OMR 37.500 (5% VAT extra).',
      'Call +968 9123 4567 between 8:00 and 17:30, Sunday to Thursday.',
      'Order 15 boxes @ 2.25 each; total 33.75 plus 10% delivery = 37.13.',
      'Room 4B, Floor 12, Building 7/3, Way 2210, P.O. Box 311, PC 322.',
      'Password hint: use 12+ characters & mix A-Z, a-z, 0-9 and !@#$%.',
      'Score: 98/100 on 27-12-2026 at 21:45; next test on 03-01-2027.'
    ]
  };
  function graphemes(s) { s = String(s || ''); if (typeof Intl !== 'undefined' && Intl.Segmenter) return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s), function (x) { return x.segment; }); return Array.from(s); }
  /** per-grapheme marks: 'ok' | 'bad' | 'todo' for the target, comparing typed text */
  function marks(target, typed) {
    var t = graphemes(target), y = graphemes(typed);
    return t.map(function (g, i) { return i >= y.length ? 'todo' : y[i] === g ? 'ok' : 'bad'; });
  }
  /** score after ms milliseconds. keystrokesWrong counts mistakes made then fixed. */
  function score(target, typed, ms, fixedErrors) {
    var t = graphemes(target), y = graphemes(typed), ok = 0, bad = 0;
    for (var i = 0; i < y.length; i++) { if (i < t.length && y[i] === t[i]) ok++; else bad++; }
    var min = Math.max(ms, 1) / 60000, tw = String(target).split(/\s+/), yw = String(typed).trim() ? String(typed).trim().split(/\s+/) : [];
    var words = 0; for (var j = 0; j < yw.length; j++) if (yw[j] === tw[j] && (j < yw.length - 1 || String(typed).length >= String(target).length || /\s$/.test(typed))) words++;
    var total = y.length + (fixedErrors || 0);
    return { cpm: Math.round(ok / min), wpm: Math.round(ok / 5 / min), words: words, realWpm: Math.round(words / min), accuracy: total ? Math.round(ok / total * 1000) / 10 : 100, errors: bad, done: y.length >= t.length && bad === 0 };
  }
  function dir(lang) { return lang === 'ar' ? 'rtl' : 'ltr'; }
  function pick(lang, n, rand) { var list = TEXTS[lang] || TEXTS.en, r = rand || Math.random, out = [], pool = list.slice(); while (out.length < (n || 2) && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); return out.join(' '); }
  function best(history, lang) { return (history || []).filter(function (h) { return !lang || h.lang === lang; }).reduce(function (m, h) { return Math.max(m, h.wpm); }, 0); }
  var NAMES = { ml: 'Malayalam', en: 'English', ar: 'Arabic', num: 'numbers and symbols' };
  /** The letters you missed most: [[letter, times], ...]. Spaces are left out. */
  function weakLetters(missed, n) {
    var c = {}; (missed || []).forEach(function (g) { if (g && /\S/.test(g)) c[g] = (c[g] || 0) + 1; });
    return Object.keys(c).map(function (k) { return [k, c[k]]; }).sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); }).slice(0, n || 6);
  }
  /** A practice text made of real words from the practice texts that contain the given letters. */
  function drill(letters, lang, count, rand) {
    var words = [], seen = {}, r = rand || Math.random;
    (TEXTS[lang] || TEXTS.en).join(' ').split(/\s+/).forEach(function (w) { w = w.replace(/[.,،؟?!]+$/, ''); if (!w || seen[w]) return; if ((letters || []).some(function (l) { return graphemes(w).indexOf(l) >= 0 || w.indexOf(l) >= 0; })) { seen[w] = 1; words.push(w); } });
    if (!words.length) return pick(lang, 1, r);
    var out = []; for (var i = 0; i < (count || 12); i++) out.push(words[Math.floor(r() * words.length)]);
    return out.join(' ');
  }
  function dayKey(t) { var d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  /** Days in a row with at least one test, counting back from today (or yesterday, so the streak is not lost before you practise today). */
  function streak(history, now) {
    var days = {}; (history || []).forEach(function (h) { days[dayKey(h.at)] = 1; });
    var t = now || Date.now(), n = 0, d = new Date(t); d.setHours(12, 0, 0, 0);
    if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    return { days: n, today: !!days[dayKey(t)] };
  }
  /** How steady your speed was: 100 means the same speed all the way through. samples: speeds measured during the test. */
  function consistency(samples) {
    var s = (samples || []).filter(function (x) { return x > 0; }); if (s.length < 2) return 100;
    var m = s.reduce(function (a, b) { return a + b; }, 0) / s.length, v = s.reduce(function (a, b) { return a + (b - m) * (b - m); }, 0) / s.length;
    return Math.max(0, Math.round(100 - Math.sqrt(v) / m * 100));
  }
  /** Strict mode: nothing can be typed past the first mistake until it is fixed. */
  function strictTrim(target, typed) {
    var t = graphemes(target), y = graphemes(typed);
    for (var i = 0; i < y.length; i++) if (y[i] !== t[i]) return y.slice(0, i + 1).join('');
    return typed;
  }
  /** One line to share a result. */
  function shareText(r, lang) { return 'I typed ' + r.wpm + ' WPM in ' + (NAMES[lang] || lang) + ' at ' + r.accuracy + '% accuracy on the Malayalam Typing Test.'; }
  return { NAMES: NAMES, weakLetters: weakLetters, drill: drill, streak: streak, consistency: consistency, strictTrim: strictTrim, shareText: shareText, TEXTS: TEXTS, graphemes: graphemes, marks: marks, score: score, dir: dir, pick: pick, best: best };
});
