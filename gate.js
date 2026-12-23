// Экран пароля. Закрывает от случайных посетителей, сами файлы не шифрует.
(function () {
  var KEY = 'h2system-gate', SHA = 'ef797c8118f02dfb649607dd5d3f8c7623048c9c063d532cc95c5ed7a898a64f', ALT = 160487565;
  try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}

  var css = document.createElement('style');
  css.textContent =
    '#hGate{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:20px;background:radial-gradient(circle at 50% 30%,#0d2f57,#060d18 62%);font:300 16px/1.5 Geologica,system-ui,sans-serif;color:#b9c6d4;transition:opacity .35s}' +
    '#hGate.off{opacity:0;pointer-events:none}' +
    '#hGate form{width:100%;max-width:400px;display:grid;gap:14px}' +
    '#hGate img{width:230px;height:auto;margin-bottom:18px}' +
    '#hGate h1{margin:0;font-size:29px;line-height:1.1;font-weight:500;letter-spacing:-.03em;color:#f3f7fb}' +
    '#hGate p{margin:0}' +
    '#hGate input{font:inherit;font-size:18px;padding:14px 16px;border:0;border-bottom:2px solid #3db4ee;background:rgba(120,165,210,.16);color:#fff;outline:0;border-radius:0}' +
    '#hGate input::placeholder{color:#a9bacb}' +
    '#hGate input:focus{border-color:#ff9a45}' +
    '#hGate button{font:inherit;font-weight:500;padding:15px;border:0;background:#ff9a45;color:#14100a;cursor:pointer;clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%)}' +
    '#hGate button:hover{background:#ffb473}' +
    '#hGate .ge{min-height:24px;color:#ffb473}' +
    'html.locked,html.locked body{overflow:hidden}html.locked body{visibility:hidden}';

  var gate = document.createElement('div');
  gate.id = 'hGate';
  gate.innerHTML =
    '<form autocomplete="off">' +
    '<img src="media/logo-dark.svg" alt="H2system" width="600" height="324">' +
    '<h1>Презентация для партнёров</h1>' +
    '<input type="password" placeholder="Пароль" aria-label="Пароль">' +
    '<button type="submit">Открыть</button>' +
    '<p class="ge" role="alert"></p>' +
    '</form>';

  var root = document.documentElement;
  root.classList.add('locked');
  root.appendChild(css);
  root.appendChild(gate);
  var form = gate.querySelector('form'), input = gate.querySelector('input'), err = gate.querySelector('.ge');
  setTimeout(function () { input.focus(); }, 50);

  // пока экран открыт, клавиши и мышь не должны управлять туром под ним
  function block(e) { if (!gate.classList.contains('off') && !gate.contains(e.target)) { e.stopImmediatePropagation(); } }
  ['keydown', 'keyup'].forEach(function (t) { window.addEventListener(t, block, true); });
  ['keydown', 'keyup', 'pointerdown', 'wheel', 'touchstart', 'contextmenu'].forEach(function (t) {
    gate.addEventListener(t, function (e) { e.stopPropagation(); });
  });

  function djb2(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; }
  function check(v) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('') === SHA;
      });
    }
    return Promise.resolve(djb2(v) === ALT);
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    check(input.value).then(function (ok) {
      if (ok) {
        gate.classList.add('off'); root.classList.remove('locked');
        try { sessionStorage.setItem(KEY, '1'); } catch (x) {}
        setTimeout(function () { gate.remove(); css.remove(); }, 400);
        return;
      }
      err.textContent = 'Неверный пароль';
      input.select();
    });
  });
})();
