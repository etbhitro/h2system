(function () {
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }, id = function (x) { return document.getElementById(x); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, sc = window.scene || {};
  var S = $('main > section'), bgs = $('.sky img'), menu = $('.menu a'), head = document.querySelector('.top'), drive = id('drive');

  /* Фон, меню и прогресс машины */
  var bg = 'city', prog = 0, shown = -1;
  function onScroll() {
    var mid = scrollY + innerHeight * .55, i = 0;
    S.forEach(function (s, k) { if (s.offsetTop <= mid) i = k; });
    var s = S[i], b = s.dataset.bg || '';
    if (b !== bg) { bg = b; bgs.forEach(function (m) { m.classList.toggle('on', m.dataset.k === b); }); }
    if (sc.smog !== +s.dataset.smog) { sc.smog = +s.dataset.smog; if (sc.wake) sc.wake(); }
    head.classList.toggle('solid', scrollY > innerHeight * .6);
    var cur = ''; menu.forEach(function (a) { var t = id(a.hash.slice(1)); if (t.offsetTop <= mid) cur = a.hash; });
    menu.forEach(function (a) { a.hash === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    prog = Math.max(0, Math.min(1, (scrollY - drive.offsetTop) / Math.max(1, drive.offsetHeight - innerHeight)));
    if (scrollY + innerHeight * 2 > drive.offsetTop) load();
    if (!going) { going = true; requestAnimationFrame(car); }
  }

  /* Машина: кадры на холсте, прокрутка крутит время */
  var N = 60, F = [], c = id('car').getContext('2d'), at = 0, going = false, A = document.querySelector('.drive .a'), B = document.querySelector('.drive .b');
  function load() {
    if (F.length) return;
    // сначала каждый восьмой кадр, потом остальные; не больше шести загрузок сразу
    var O = [], q = 0; for (var st = 8; st >= 1; st /= 2) for (var k = 0; k < N; k += st) if (O.indexOf(k) < 0) O.push(k);
    for (var j = 0; j < N; j++) F.push(null);
    function next() {
      if (q >= O.length) return; var k = O[q++], m = new Image(), t = 0;
      m.onload = function () { (m.decode ? m.decode().catch(function () {}) : Promise.resolve()).then(function () { F[k] = m; shown = -1; if (!going) { going = true; requestAnimationFrame(car); } next(); }); };
      m.onerror = function () { if (t++ < 2) setTimeout(function () { m.src = src + '?' + t; }, 400); else next(); };
      var src = 'media/drive/' + (k < 10 ? '0' : '') + k + '.webp'; m.src = src;
    }
    for (var i = 0; i < 6; i++) next();
  }
  function ready(k) { while (k > 0 && !F[k]) k--; return F[k]; }
  function car() {
    at += (prog - at) * (still ? 1 : .16); if (Math.abs(prog - at) < .0008) at = prog;
    if (at !== shown && F.length) {
      var p = at * (N - 1), k = Math.floor(p), f = p - k, a = ready(k), b = ready(Math.min(N - 1, k + 1));
      if (a && a.naturalWidth) { c.globalAlpha = 1; c.drawImage(a, 0, 0, 1092, 928); if (f > .02 && b && b.naturalWidth) { c.globalAlpha = f; c.drawImage(b, 0, 0, 1092, 928); } shown = at; }
    }
    A.style.opacity = Math.max(0, Math.min(1, (.42 - at) / .12)); B.style.opacity = Math.max(0, Math.min(1, (at - .5) / .12));
    if (at !== prog) requestAnimationFrame(car); else going = false;
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);

  /* Стрелки листают как презентацию, на машине есть две остановки */
  function stops() {
    var L = []; S.forEach(function (s) { L.push(s.offsetTop); if (s === drive && !still) L.push(s.offsetTop + s.offsetHeight - innerHeight); });
    return L.map(function (y) { return Math.min(y, document.documentElement.scrollHeight - innerHeight); });
  }
  var fly = 0, goal = null;
  function go(y) {
    cancelAnimationFrame(fly); if (still) { scrollTo(0, y); return; }
    var from = scrollY, t0 = performance.now(), d = 850; goal = y;
    (function f(t) { var q = Math.max(0, Math.min(1, (t - t0) / d)), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; scrollTo(0, from + (y - from) * e); if (q < 1) fly = requestAnimationFrame(f); else goal = null; })(t0);
  }
  ['wheel', 'touchstart', 'pointerdown'].forEach(function (e) { addEventListener(e, function () { cancelAnimationFrame(fly); goal = null; }, { passive: true }); });
  addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.type === 'range' || e.key === ' ' && /BUTTON|A/.test(e.target.tagName)) return;
    var d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!d) return;
    if (e.key === ' ' && e.shiftKey) d = -1;
    var L = stops(), y = goal === null ? scrollY : goal, t = d > 0 ? L.filter(function (v) { return v > y + 4; })[0] : L.filter(function (v) { return v < y - 4; }).pop();
    e.preventDefault(); if (t !== undefined) go(t);
  });
  $('a[href^="#"]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); go(id(a.hash.slice(1)).offsetTop); history.replaceState(null, '', a.hash); }; });

  var fs = id('show');
  if (!document.documentElement.requestFullscreen) fs.remove();
  else {
    fs.onclick = function () { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); };
    document.addEventListener('fullscreenchange', function () { fs.textContent = document.fullscreenElement ? 'Свернуть' : 'Во весь экран'; });
  }
  var io = new IntersectionObserver(function (E) { E.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: .1 });
  $('.rise').forEach(function (x) { io.observe(x); });
  function see(el, f) { new IntersectionObserver(function (E) { f(E[E.length - 1].isIntersecting); }, { threshold: .25 }).observe(el); }
  function play(v) { var p = v.play(); if (p) p.catch(function () {}); }

  /* Этапы работы */
  var Q = $('.steps button'), say = document.querySelector('.say'), k = 0, timer, manual = false, wire = document.querySelector('.wire');
  function step(i) { k = i; Q.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i); b.classList.toggle('past', j < i); }); say.textContent = Q[i].dataset.t; }
  Q.forEach(function (b, i) { b.onclick = function () { manual = true; clearInterval(timer); step(i); }; }); step(0);
  see(id('how'), function (v) {
    clearInterval(timer); if (still) return; v ? play(wire) : wire.pause();
    if (v && !manual) { say.setAttribute('aria-live', 'off'); timer = setInterval(function () { step((k + 1) % Q.length); }, 5200); }
  });

  /* Панель. Газ: 0,2 л в минуту на 1 л двигателя, вода: 0,5 л на 5000 км, замена через 10 000 км (руководство) */
  var ru = function (n, d) { return n.toLocaleString('ru-RU', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }, C = $('.chips button'), I = ['v', 'l', 'k', 'p', 's'];
  function calc() {
    var g = {}; I.forEach(function (x) { var e = id(x); g[x] = +e.value; e.style.setProperty('--f', (e.value - e.min) / (e.max - e.min) * 100 + '%'); });
    id('o-v').textContent = ru(g.v, 1) + ' л'; id('o-l').textContent = ru(g.l) + ' л'; id('o-k').textContent = ru(g.k) + ' км'; id('o-p').textContent = ru(g.p, 1) + ' сом'; id('o-s').textContent = ru(g.s) + '%';
    var h = g.v * 12, m = h <= 90 ? 90 : h <= 120 ? 120 : 240, lit = g.k / 100 * g.l;
    id('model').textContent = 'ВГА-' + m; id('gas').textContent = 'Нужно ' + ru(h) + ' л газа в час, модель даёт до ' + m; id('arc').style.strokeDasharray = Math.min(100, h / m * 100) + ' 100';
    id('som').textContent = ru(lit * g.p * g.s / 100) + ' сом'; id('lit').textContent = ru(lit * g.s / 100) + ' л из ' + ru(lit) + ' л, при снижении на ' + g.s + '%';
    id('water').textContent = ru(g.k / 10000, 2) + ' л'; var mo = 10000 / g.k; id('change').textContent = mo < 1 ? ru(Math.round(mo * 30)) + ' дн.' : ru(mo, 1) + ' мес.';
  }
  I.forEach(function (x) { id(x).oninput = function () { if (x !== 's') C.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); calc(); }; });
  C.forEach(function (b) { b.onclick = function () { ['v', 'l', 'k', 'p'].forEach(function (x) { id(x).value = b.dataset[x]; }); C.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); calc(); }; });
  C[0].onclick();

  /* Воздух сейчас */
  fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude=42.87&longitude=74.59&hourly=pm2_5&past_days=1&forecast_days=1&timezone=Asia%2FBishkek&current=pm2_5').then(function (r) { return r.json(); }).then(function (d) {
    var T = d.hourly.time, e = T.indexOf(d.current.time.slice(0, 13) + ':00'), P = d.hourly.pm2_5.slice(e - 23, e + 1), H = T.slice(e - 23, e + 1);
    if (e < 23 || P.some(function (x) { return x == null; })) throw 0;
    var top = Math.max.apply(0, P.concat(30)) * 1.08, box = id('bars');
    P.forEach(function (v, i) { var b = document.createElement('i'); b.style.setProperty('--h', v / top * 100 + '%'); b.dataset.t = H[i].slice(11) + ', ' + ru(v) + ' мкг/м³'; box.appendChild(b); });
    var u = document.createElement('u'); u.style.bottom = 15 / top * 100 + '%'; box.appendChild(u);
    id('now').innerHTML = 'Сейчас <b>' + ru(d.current.pm2_5) + '</b> мкг/м³, пунктир: суточная норма ВОЗ, 15';
    id('from').textContent = H[0].slice(11) + ' вчера'; id('to').textContent = H[23].slice(11) + ' сегодня';
    box.setAttribute('role', 'img'); box.setAttribute('aria-label', 'PM2.5 за 24 часа: от ' + ru(Math.min.apply(0, P)) + ' до ' + ru(Math.max.apply(0, P)) + ' мкг/м³');
  }).catch(function () { id('now').textContent = ''; id('bars').innerHTML = '<p>Данные сейчас недоступны. Вечером 8 декабря было 192 мкг/м³.</p>'; });

  /* Техника: видео без рамок, края уходят в размытый фон из этого же кадра */
  var V = $('.stage video'), L = $('.list button'), amb = document.querySelector('.amb').getContext('2d'), on = 0, n = -1, vis = false, last = 0;
  function show(i, by) {
    if (i === n) return; n = i; var b = L[i], v = V[on ^= 1], o = V[on ^ 1];
    L.forEach(function (x, j) { x.setAttribute('aria-pressed', j === i); });
    v.classList.toggle('w', !!b.dataset.w); v.poster = 'media/' + b.dataset.f + '.jpg'; v.src = 'media/' + b.dataset.f + '.mp4'; v.controls = still && by;
    v.onended = function () { show((n + 1) % L.length); };
    var sw = function () { if (V[on] !== v) return; v.classList.add('on'); o.classList.remove('on'); setTimeout(function () { if (V[on] === v) o.pause(); }, 800); };
    v.readyState > 1 ? sw() : v.addEventListener('loadeddata', sw, { once: true });
    v.load(); if (vis && !still) play(v);
  }
  L.forEach(function (b, i) { b.onclick = function () { show(i, true); }; });
  function ambient(t) {
    if (!vis) return; var v = V[on];
    if (t - last > 90 && v.readyState > 1) { last = t; amb.globalAlpha = .22; amb.drawImage(v, 0, 0, 24, 24); }
    requestAnimationFrame(ambient);
  }
  see(id('fleet'), function (x) { if (x === vis) return; vis = x; if (x) { if (n < 0) show(0); else if (!still) play(V[on]); requestAnimationFrame(ambient); } else V.forEach(function (v) { v.pause(); }); });

  onScroll();
})();
