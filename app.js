(function () {
  'use strict';
  var T = window.Typing, $ = function (id) { return document.getElementById(id); }, HK = 'typing-history', PK = 'typing-prefs';
  var text = '', t0 = 0, timer = null, ended = false, fixed = 0, prevLen = 0, prevBad = 0;
  try { var p = JSON.parse(localStorage.getItem(PK)); if (p) { $('lang').value = p.lang || 'ml'; $('time').value = p.time || '60'; } } catch (e) {}
  function hist() { try { return JSON.parse(localStorage.getItem(HK)) || []; } catch (e) { return []; } }
  function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60; }
  function draw() {
    var m = T.marks(text, $('typed').value), g = T.graphemes(text), box = $('target'), cur = m.indexOf('todo'); box.textContent = '';
    g.forEach(function (ch, i) { var s = document.createElement('span'); s.textContent = ch; s.className = m[i] === 'todo' ? '' : m[i]; if (i === cur) s.className += ' cur'; box.appendChild(s); });
  }
  function stats(r) {
    var box = $('stats'); box.textContent = '';
    [['WPM', r ? r.wpm : 0], ['Words / min', r ? r.realWpm : 0], ['Accuracy', (r ? r.accuracy : 100) + '%'], ['Mistakes', r ? r.errors + fixed : 0]].forEach(function (x) { var d = document.createElement('div'), b = document.createElement('b'); b.textContent = x[1]; d.appendChild(b); d.appendChild(document.createTextNode(x[0])); box.appendChild(d); });
  }
  function bars() {
    var h = hist().filter(function (x) { return x.lang === $('lang').value; }).slice(-20), box = $('bars'), max = Math.max(10, h.reduce(function (m, x) { return Math.max(m, x.wpm); }, 0)); box.textContent = '';
    h.forEach(function (x) { var s = document.createElement('span'); s.style.height = (x.wpm / max * 100) + '%'; s.title = x.wpm + ' WPM, ' + x.accuracy + '% · ' + new Date(x.at).toLocaleDateString(); box.appendChild(s); });
    $('best').textContent = h.length ? 'Best in this language: ' + T.best(hist(), $('lang').value) + ' WPM over ' + h.length + ' test(s).' : 'No tests yet in this language.';
  }
  function reset(newText) {
    clearInterval(timer); timer = null; t0 = 0; ended = false; fixed = 0; prevLen = 0; prevBad = 0;
    if (newText) text = T.pick($('lang').value, +$('time').value === 0 ? 1 : 3);
    var d = T.dir($('lang').value); $('target').dir = d; $('typed').dir = d; $('target').lang = $('lang').value; $('typed').lang = $('lang').value;
    $('typed').value = ''; $('typed').disabled = false; $('clock').textContent = +$('time').value ? fmt(+$('time').value) : '0:00'; $('msg').textContent = '';
    draw(); stats(null); bars();
    try { localStorage.setItem(PK, JSON.stringify({ lang: $('lang').value, time: $('time').value })); } catch (e) {}
  }
  function elapsed() { return t0 ? Date.now() - t0 : 0; }
  function finish() {
    if (ended) return; ended = true; clearInterval(timer); $('typed').disabled = true;
    var r = T.score(text, $('typed').value, elapsed(), fixed); stats(r);
    if (T.graphemes($('typed').value).length) { var h = hist(); h.push({ lang: $('lang').value, wpm: r.wpm, accuracy: r.accuracy, at: Date.now() }); try { localStorage.setItem(HK, JSON.stringify(h.slice(-200))); } catch (e) {} }
    $('msg').textContent = 'Done: ' + r.wpm + ' WPM at ' + r.accuracy + '% accuracy. Press New text to go again.'; bars();
  }
  function tick() {
    var lim = +$('time').value, e = elapsed() / 1000;
    $('clock').textContent = lim ? fmt(lim - e) : fmt(e);
    stats(T.score(text, $('typed').value, elapsed(), fixed));
    if (lim && e >= lim) finish();
  }
  $('typed').addEventListener('input', function () {
    if (ended) return;
    if (!t0 && $('typed').value) { t0 = Date.now(); timer = setInterval(tick, 250); }
    var v = $('typed').value, len = T.graphemes(v).length, bad = T.marks(text, v).filter(function (m) { return m === 'bad'; }).length;
    if (len < prevLen && prevBad > bad) fixed += prevBad - bad;
    prevLen = len; prevBad = bad; draw();
    var t = T.graphemes(text); if (len >= t.length && bad === 0) finish(); else if (len >= t.length && +$('time').value === 0) finish();
  });
  $('typed').addEventListener('paste', function (e) { e.preventDefault(); });
  $('new').onclick = function () { reset(true); $('typed').focus(); };
  $('lang').onchange = function () { reset(true); }; $('time').onchange = function () { reset(true); };
  $('clear').onclick = function () { localStorage.removeItem(HK); bars(); };
  reset(true);
})();
