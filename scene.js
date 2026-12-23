// Смог поверх фото: отдельный лёгкий слой в четверть разрешения, курсор его разгоняет.
(function () {
  var cv = document.getElementById('smog'), gl = cv.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  var api = window.scene = { smog: 1, now: 1 };
  if (!gl) { cv.remove(); return; }
  var N = 10, FS = [
    'precision mediump float;uniform vec2 R;uniform float T,S;uniform vec3 W[' + N + '];',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}',
    'void main(){vec2 u=gl_FragCoord.xy/R;float as=R.x/R.y,t=T*.03;vec2 p=vec2(u.x*as,u.y);',
    'float k=0.;vec2 push=vec2(0);for(int i=0;i<' + N + ';i++){vec2 q=vec2((u.x-W[i].x)*as,u.y-W[i].y);float g=W[i].z*exp(-dot(q,q)*34.);k+=g;push+=q*g;}',
    'p-=push*1.4;float w=fb(p*1.5+vec2(-t,t*.3));float f=fb(vec2(p.x*2.-t*1.6,p.y*3.4)+w*1.5);',
    'float lay=1.-smoothstep(.72,1.12,u.y+.18*(f-.5));',
    'float d=clamp(lay*(.60+.80*f)*S,0.,.93);d*=exp(-k*1.5);',
    'vec3 c=mix(vec3(.50,.47,.44),vec3(.74,.70,.64),clamp(f*.9+u.y*.25,0.,1.));',
    'gl_FragColor=vec4(c*d,d);}'].join('\n');
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
  var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}')); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { cv.remove(); return; }
  gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'a'), 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['R', 'T', 'S', 'W'].forEach(function (k) { U[k] = gl.getUniformLocation(P, k); });
  var W = new Float32Array(N * 3), i = 0, lx = 9, ly = 9, still = matchMedia('(prefers-reduced-motion: reduce)').matches, run = 0;

  function size() { cv.width = Math.max(2, innerWidth / 4 | 0); cv.height = Math.max(2, innerHeight / 4 | 0); gl.viewport(0, 0, cv.width, cv.height); if (!run) draw(performance.now()); }
  function draw(t) {
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t / 1000); gl.uniform1f(U.S, api.now); gl.uniform3fv(U.W, W); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(t) {
    api.now += (api.smog - api.now) * .06;
    for (var j = 2; j < W.length; j += 3) W[j] *= .985;
    draw(t);
    if (api.smog < .01 && api.now < .01) { run = 0; return; }   // чисто, рисовать нечего
    run = requestAnimationFrame(tick);
  }
  api.wake = function () { if (still) { api.now = api.smog; draw(0); } else if (!run) run = requestAnimationFrame(tick); };
  addEventListener('pointermove', function (e) {
    var x = e.clientX / innerWidth, y = 1 - e.clientY / innerHeight, a = innerWidth / innerHeight;
    if (Math.hypot((x - lx) * a, y - ly) > .055) { i = (i + 1) % N; lx = x; ly = y; }
    W[i * 3] = x; W[i * 3 + 1] = y; W[i * 3 + 2] = Math.min(1, W[i * 3 + 2] + .22);
  }, { passive: true });
  addEventListener('resize', size); size(); api.wake();
})();
