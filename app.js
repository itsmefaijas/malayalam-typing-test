(function () {
  'use strict';
  var T = window.Typing, $ = function (id) { return document.getElementById(id); }, HK = 'typing-history', PK = 'typing-prefs';
  var text = '', t0 = 0, timer = null, ended = false, fixed = 0, prevLen = 0, prevBad = 0, missed = [], missedAt = {}, prevMarks = [], samples = [], ticks = 0, lastResult = null;
  try { var p = JSON.parse(localStorage.getItem(PK)); if (p) { $('lang').value = p.lang || 'ml'; $('time').value = p.time || '60'; } } catch (e) {}
  function hist() { try { return JSON.parse(localStorage.getItem(HK)) || []; } catch (e) { return []; } }
  function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60; }
  function draw() {
    var m = T.marks(text, $('typed').value), g = T.graphemes(text), box = $('target'), cur = m.indexOf('todo'); box.textContent = '';
    g.forEach(function (ch, i) { var s = document.createElement('span'); s.textContent = ch; s.className = m[i] === 'todo' ? '' : m[i]; if (i === cur) s.className += ' cur'; box.appendChild(s); });
  }
  function stats(r) {
    var box = $('stats'); box.textContent = '';
    [['WPM', r ? r.wpm : 0], ['Words / min', r ? r.realWpm : 0], ['Accuracy', (r ? r.accuracy : 100) + '%'], ['Mistakes', r ? r.errors + fixed : 0], ['Steadiness', (r ? T.consistency(samples) : 100) + '%']].forEach(function (x) { var d = document.createElement('div'), b = document.createElement('b'); b.textContent = x[1]; d.appendChild(b); d.appendChild(document.createTextNode(x[0])); box.appendChild(d); });
  }
  function bars() {
    var h = hist().filter(function (x) { return x.lang === $('lang').value; }).slice(-20), box = $('bars'), max = Math.max(10, h.reduce(function (m, x) { return Math.max(m, x.wpm); }, 0)); box.textContent = '';
    h.forEach(function (x) { var s = document.createElement('span'); s.style.height = (x.wpm / max * 100) + '%'; s.title = x.wpm + ' WPM, ' + x.accuracy + '% · ' + new Date(x.at).toLocaleDateString(); box.appendChild(s); });
    $('best').textContent = h.length ? 'Best in this language: ' + T.best(hist(), $('lang').value) + ' WPM over ' + h.length + ' test(s).' : 'No tests yet in this language.';
    var st = T.streak(hist()); $('streak').textContent = st.days ? '🔥 ' + st.days + ' day' + (st.days > 1 ? 's' : '') + ' in a row' + (st.today ? '. Practised today.' : '. Do one test today to keep it going.') : 'Practise a little every day to build a streak.';
  }
  function reset(newText, given) {
    clearInterval(timer); timer = null; t0 = 0; ended = false; fixed = 0; prevLen = 0; prevBad = 0; missed = []; missedAt = {}; prevMarks = []; samples = []; ticks = 0;
    $('weakBox').hidden = true; $('shareRow').hidden = true;
    if (given) text = given; else if (newText) text = T.pick($('lang').value, +$('time').value === 0 ? 1 : 3);
    var d = T.dir($('lang').value); $('target').dir = d; $('typed').dir = d; $('target').lang = $('lang').value; $('typed').lang = $('lang').value;
    $('typed').value = ''; $('typed').disabled = false; $('clock').textContent = +$('time').value ? fmt(+$('time').value) : '0:00'; $('msg').textContent = '';
    draw(); stats(null); bars();
    try { localStorage.setItem(PK, JSON.stringify({ lang: $('lang').value, time: $('time').value })); } catch (e) {}
  }
  function elapsed() { return t0 ? Date.now() - t0 : 0; }
  function finish() {
    if (ended) return; ended = true; clearInterval(timer); $('typed').disabled = true;
    var r = T.score(text, $('typed').value, elapsed(), fixed), before = T.best(hist(), $('lang').value); stats(r); lastResult = r;
    if (T.graphemes($('typed').value).length) { var h = hist(); h.push({ lang: $('lang').value, wpm: r.wpm, accuracy: r.accuracy, at: Date.now() }); try { localStorage.setItem(HK, JSON.stringify(h.slice(-200))); } catch (e) {} }
    $('msg').textContent = 'Done: ' + r.wpm + ' WPM at ' + r.accuracy + '% accuracy.' + (before && r.wpm > before ? ' 🎉 New best, up from ' + before + ' WPM!' : '') + ' Press New text to go again.'; bars();
    var wk = T.weakLetters(missed, 6), box = $('weak'); box.textContent = ''; $('weakBox').hidden = !wk.length;
    wk.forEach(function (x) { var sp = document.createElement('span'); sp.textContent = x[0]; sp.title = 'Missed ' + x[1] + ' time' + (x[1] > 1 ? 's' : ''); var sm = document.createElement('small'); sm.textContent = ' ×' + x[1]; sp.appendChild(sm); box.appendChild(sp); });
    $('shareRow').hidden = !T.graphemes($('typed').value).length; $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(T.shareText(r, $('lang').value) + ' ' + location.href.split('?')[0]);
  }
  function tick() {
    var lim = +$('time').value, e = elapsed() / 1000;
    $('clock').textContent = lim ? fmt(lim - e) : fmt(e);
    var cur = T.score(text, $('typed').value, elapsed(), fixed); if (++ticks % 4 === 0 && e > 3) samples.push(cur.wpm);
    stats(cur);
    if (lim && e >= lim) finish();
  }
  $('typed').addEventListener('input', function () {
    if (ended) return;
    if (!t0 && $('typed').value) { t0 = Date.now(); timer = setInterval(tick, 250); }
    if ($('strict').checked) { var tr = T.strictTrim(text, $('typed').value); if (tr !== $('typed').value) $('typed').value = tr; }
    var v = $('typed').value, len = T.graphemes(v).length, mk = T.marks(text, v), bad = mk.filter(function (m) { return m === 'bad'; }).length;
    // a letter counts as missed only once you have moved past it, so half-typed conjuncts (ക് on the way to ക്ക) are not counted
    var tg0 = T.graphemes(text);
    if (len < prevLen) for (var q0 = len; q0 < prevLen; q0++) if (prevMarks[q0] === 'bad' && tg0[q0] && !missedAt[q0]) { missedAt[q0] = 1; missed.push(tg0[q0]); }
    prevMarks = mk;
    if (len > prevLen) { var tg = tg0; for (var q = Math.max(0, prevLen - 1); q < len - 1; q++) if (mk[q] === 'bad' && tg[q] && !missedAt[q]) { missedAt[q] = 1; missed.push(tg[q]); } }
    if (len < prevLen && prevBad > bad) fixed += prevBad - bad;
    prevLen = len; prevBad = bad; draw();
    var t = T.graphemes(text); if (len >= t.length && bad === 0) finish(); else if (len >= t.length && +$('time').value === 0) finish();
  });
  $('typed').addEventListener('paste', function (e) { e.preventDefault(); });
  $('new').onclick = function () { reset(true); $('typed').focus(); };
  $('useCustom').onclick = function () { var c = $('custom').value.replace(/\s+/g, ' ').trim(); if (!c) return; reset(false, c); $('typed').focus(); };
  $('drill').onclick = function () { var wk = T.weakLetters(missed, 6).map(function (x) { return x[0]; }); reset(false, T.drill(wk, $('lang').value, 12)); $('typed').focus(); };
  $('share').onclick = function () { if (!lastResult) return; navigator.clipboard.writeText(T.shareText(lastResult, $('lang').value)).then(function () { $('share').textContent = 'Copied'; setTimeout(function () { $('share').textContent = 'Copy my result'; }, 1200); }); };
  $('strict').onchange = function () { reset(false, text); };
  $('lang').onchange = function () { reset(true); }; $('time').onchange = function () { reset(true); };
  $('clear').onclick = function () { localStorage.removeItem(HK); bars(); };
  reset(true);
})();
