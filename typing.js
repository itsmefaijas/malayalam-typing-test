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
      'വണ്ടി ഓടിക്കുമ്പോൾ ഫോൺ ഉപയോഗിക്കരുത്. സുരക്ഷ ആദ്യം.'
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
      'يرجى إرسال الفاتورة بالبريد الإلكتروني قبل نهاية الأسبوع.'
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
  return { TEXTS: TEXTS, graphemes: graphemes, marks: marks, score: score, dir: dir, pick: pick, best: best };
});
