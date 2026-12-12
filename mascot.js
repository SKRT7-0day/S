/* SKRT7 mascot: a small 3D character drawn with plain WebGL (no libraries, no downloads).
   It follows the pointer with its eyes, blinks, jumps when clicked, turns when dragged,
   waves hello and falls asleep when nobody is around.
   Add it to any page with:  <script src="mascot.js" defer></script>
   From other scripts:  window.skrtMascot && skrtMascot.say('Hello!', 'happy')   */
(function () {
  'use strict';
  if (window.skrtMascot) return;
  var OFF = 'skrt_mascot_off';
  function stored() { try { return localStorage.getItem(OFF) === '1'; } catch (e) { return false; } }
  function store(v) { try { if (v) localStorage.setItem(OFF, '1'); else localStorage.removeItem(OFF); } catch (e) {} }
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  // ---------- tiny matrix helpers (column-major) ----------
  var M = {
    id: function () { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
    mul: function (a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    T: function (x, y, z) { var m = M.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
    S: function (x, y, z) { var m = M.id(); m[0] = x; m[5] = y; m[10] = z; return m; },
    Rx: function (a) { var m = M.id(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; },
    Ry: function (a) { var m = M.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; },
    Rz: function (a) { var m = M.id(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; },
    persp: function (f, asp, n, fa) { var t = 1 / Math.tan(f / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (fa + n) / (n - fa); m[11] = -1; m[14] = 2 * fa * n / (n - fa); return m; },
    look: function (e, c, u) {
      var zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], zl = Math.hypot(zx, zy, zz); zx /= zl; zy /= zl; zz /= zl;
      var xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx, xl = Math.hypot(xx, xy, xz); xx /= xl; xy /= xl; xz /= xl;
      var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
    },
    // inverse transpose of the upper 3x3 (for lighting with squashed shapes)
    nrm: function (m) {
      var a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
      var A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C || 1; det = 1 / det;
      return new Float32Array([A * det, B * det, C * det, (c * h - b * i) * det, (a * i - c * g) * det, (b * g - a * h) * det, (b * f - c * e) * det, (c * d - a * f) * det, (a * e - b * d) * det]);
    }
  };
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  var rgb = function (h) { return [parseInt(h.substr(1, 2), 16) / 255, parseInt(h.substr(3, 2), 16) / 255, parseInt(h.substr(5, 2), 16) / 255]; };

  // ---------- page widget ----------
  var css = '.skm{position:fixed;right:10px;bottom:6px;z-index:800;width:190px;height:236px;-webkit-tap-highlight-color:transparent;font-family:"Google Sans Flex","Readex Pro",system-ui,sans-serif}' +
    '.skm canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab;outline:none}.skm canvas:active{cursor:grabbing}.skm canvas:focus-visible{outline:3px solid #0B57D0;outline-offset:-3px;border-radius:24px}' +
    '.skm .b{position:absolute;right:30px;bottom:200px;max-width:210px;padding:10px 16px;border-radius:20px 20px 6px 20px;background:#fff;color:#1B1B1F;font-weight:700;font-size:.9rem;line-height:1.3;box-shadow:0 8px 28px rgba(0,0,0,.18);opacity:0;transform:translateY(8px) scale(.9);transform-origin:90% 100%;transition:opacity .25s,transform .35s cubic-bezier(.34,1.56,.64,1);pointer-events:none}.skm .b.on{opacity:1;transform:none}' +
    '.skm .x{position:absolute;top:4px;right:4px;width:30px;height:30px;border:0;border-radius:50%;background:rgba(20,22,32,.55);color:#fff;font-size:18px;line-height:1;cursor:pointer;opacity:0;transition:opacity .2s}.skm:hover .x,.skm .x:focus-visible{opacity:1}@media (pointer:coarse){.skm .x{opacity:.75}}' +
    '.skm .x:focus-visible,.skm-open:focus-visible{outline:3px solid #0B57D0;outline-offset:2px}' +
    '.skm-open{position:fixed;right:12px;bottom:12px;z-index:800;width:48px;height:48px;border:0;border-radius:50%;background:#0B57D0;color:#fff;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25);display:grid;place-items:center;transition:border-radius .35s cubic-bezier(.34,1.56,.64,1),transform .25s}.skm-open:hover{border-radius:16px}.skm-open:active{transform:scale(.92)}.skm-open svg{width:26px;height:26px;fill:currentColor}' +
    '@media (max-width:559px){.skm{width:132px;height:164px;right:4px;bottom:2px}.skm .b{right:14px;bottom:138px;max-width:170px;font-size:.82rem}}' +
    '@media (prefers-color-scheme:dark){.skm .b{background:#2B2D33;color:#EDEDF0}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var host = null, opener = null, started = false, api = {};
  var FLOWER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a3.2 3.2 0 0 1 3 2.1 3.2 3.2 0 0 1 4.1 4.1 3.2 3.2 0 0 1 0 5.8 3.2 3.2 0 0 1-4.1 4.1 3.2 3.2 0 0 1-6 0A3.2 3.2 0 0 1 4.9 14a3.2 3.2 0 0 1 0-5.8 3.2 3.2 0 0 1 4.1-4.1A3.2 3.2 0 0 1 12 2m0 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6"/></svg>';

  function showOpener() {
    if (opener) return;
    opener = document.createElement('button'); opener.className = 'skm-open'; opener.type = 'button'; opener.setAttribute('aria-label', 'Show the mascot'); opener.innerHTML = FLOWER;
    opener.onclick = function () { store(false); opener.remove(); opener = null; start(); };
    document.body.appendChild(opener);
  }

  function start() {
    if (started) return; started = true;
    host = document.createElement('div'); host.className = 'skm';
    var cv = document.createElement('canvas'); cv.tabIndex = 0; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Friendly mascot. Press Enter to say hi.');
    var bub = document.createElement('div'); bub.className = 'b'; bub.setAttribute('role', 'status'); bub.setAttribute('aria-live', 'polite');
    var x = document.createElement('button'); x.className = 'x'; x.type = 'button'; x.setAttribute('aria-label', 'Hide the mascot'); x.textContent = '×';
    host.append(cv, bub, x); document.body.appendChild(host);
    var gl = null; try { gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }) || cv.getContext('experimental-webgl'); } catch (e) {}
    if (!gl) { host.remove(); started = false; return; }
    var ok = run(gl, cv, bub);
    if (!ok) { host.remove(); started = false; return; }
    x.onclick = function () { store(true); api.stop && api.stop(); host.remove(); host = null; started = false; showOpener(); };
  }

  // ---------- WebGL ----------
  function run(gl, cv, bub) {
    var VS = 'attribute vec3 a;uniform mat4 m,vp;uniform mat3 nm;varying vec3 n,w;void main(){vec4 p=m*vec4(a,1.);w=p.xyz;n=nm*a;gl_Position=vp*p;}';
    var FS = 'precision mediump float;varying vec3 n,w;uniform vec3 c,e;uniform float al,sp,fl;void main(){vec3 N=normalize(n),L=normalize(vec3(-.5,.9,.8));float d=smoothstep(.1,.9,dot(N,L)*.5+.5);vec3 col=c*(.62+.5*d);vec3 V=normalize(e-w);col+=pow(1.-max(dot(N,V),0.),3.)*.16*vec3(.8,.9,1.);vec3 H=normalize(L+V);col+=pow(max(dot(N,H),0.),40.)*.4*sp;col=mix(col,c,fl);gl_FragColor=vec4(col*al,al);}';
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) return null; return o; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return false;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    var U = {}; ['m', 'vp', 'nm', 'c', 'e', 'al', 'sp', 'fl'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    // unit sphere
    var LA = 28, LO = 36, pos = [], idx = [];
    for (var i = 0; i <= LA; i++) { var th = i * Math.PI / LA; for (var j = 0; j <= LO; j++) { var ph = j * 2 * Math.PI / LO; pos.push(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)); } }
    for (i = 0; i < LA; i++) for (j = 0; j < LO; j++) { var a = i * (LO + 1) + j, b = a + LO + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    var vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);
    var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    var al = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var EYE = [0, 1.9, 7.4], proj, view, vp, W = 0, H = 0;
    function resize() {
      var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (w !== W || h !== H) { W = cv.width = w; H = cv.height = h; gl.viewport(0, 0, w, h); }
      proj = M.persp(0.5, W / H, 1, 30); view = M.look(EYE, [0, 1.15, 0], [0, 1, 0]); vp = M.mul(proj, view);
    }
    function part(model, col, o) {
      o = o || {}; gl.uniformMatrix4fv(U.m, false, model); gl.uniformMatrix3fv(U.nm, false, M.nrm(model));
      gl.uniform3fv(U.c, col); gl.uniform1f(U.al, o.a == null ? 1 : o.a); gl.uniform1f(U.sp, o.s == null ? .25 : o.s); gl.uniform1f(U.fl, o.f || 0);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    }
    var C = { body: rgb('#4A8BF5'), feet: rgb('#2F5FC4'), white: rgb('#FFFFFF'), dark: rgb('#1B2340'), cheek: rgb('#FF8FA3'), mouth: rgb('#7A1F3D'), flower: rgb('#FF9EC4'), fc: rgb('#FFD54A'), shadow: [0, 0, 0] };

    // ---------- state ----------
    var t = 0, last = performance.now(), look = { x: 0, y: 0 }, tgt = { x: 0, y: 0 }, yaw = 0, drag = 0, dragging = false;
    var y = 0, yv = 0, sq = 0, sqv = 0, blinkT = 1.5, blink = 0, happy = 0, wave = 0, idle = 0, asleep = false, speakT = 0, running = true, visible = true;
    var px = 0, py = 0, downX = 0, downY = 0, moved = false;
    var LINES = ['Hehe, that tickles!', 'Hi there!', 'Boop!', 'Check out Discover!', 'Make your own page!', 'I like your style.', 'Psst, try dragging me.', 'You are awesome.'];
    var lineN = 0;
    function say(msg, mood, ms) {
      bub.textContent = msg; bub.classList.add('on'); clearTimeout(speakT); speakT = setTimeout(function () { bub.classList.remove('on'); }, ms || 2800);
      if (mood === 'happy') happy = 1.3; if (mood === 'wave') { wave = 1.8; happy = .8; }
    }
    function poke() { if (asleep) wake(); if (!reduce) { yv = 6.8; sqv += 5; } happy = 1.3; say(LINES[lineN++ % LINES.length]); }
    function wake() { asleep = false; idle = 0; }
    function who() { try { var p = JSON.parse(localStorage.getItem('skrt_profile') || '{}'); return /^[A-Za-z0-9_]{3,20}$/.test(p.u || '') ? p.u : ''; } catch (e) { return ''; } }

    function frame(now) {
      if (!running) return;
      requestAnimationFrame(frame);
      if (!visible || document.hidden) { last = now; return; }
      var dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; idle += dt;
      resize();
      // look at the pointer
      var r = cv.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .45;
      tgt.x = clamp((px - cx) / 380, -1, 1); tgt.y = clamp(-(py - cy) / 380, -1, 1);
      if (asleep) { tgt.x = 0; tgt.y = -.5; }
      look.x += (tgt.x - look.x) * Math.min(1, dt * 7); look.y += (tgt.y - look.y) * Math.min(1, dt * 7);
      if (!dragging) drag += (0 - drag) * Math.min(1, dt * 4);
      yaw = look.x * .38 + drag;
      if (idle > 28 && !asleep) { asleep = true; say('zzz...', null, 3000); }
      // jump + squash spring
      yv -= 22 * dt; y += yv * dt; if (y <= 0) { if (yv < -2) sqv += -yv * .35; y = 0; yv = 0; }
      sqv += (-140 * sq - 9 * sqv) * dt; sq += sqv * dt;
      // blink / mood timers
      blinkT -= dt; if (blinkT <= 0) { blink = .0001; blinkT = 2 + Math.random() * 3.5; }
      var bl = 0; if (blink > 0) { blink += dt / .17; bl = blink < .5 ? blink * 2 : 2 - blink * 2; if (blink >= 1) blink = 0; }
      var eyeClose = asleep ? 1 : Math.max(bl, happy > 0 ? .72 : 0);
      if (happy > 0) happy -= dt; if (wave > 0) wave -= dt;
      var breathe = reduce ? 0 : Math.sin(t * (asleep ? 1.2 : 2.2)) * .018;
      var s = 1 + sq + breathe, sx = 1 / Math.sqrt(Math.max(.4, s));
      var yb = 1.06 + y;

      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(U.vp, false, vp); gl.uniform3fv(U.e, EYE);
      // ground shadow
      var sh = 1 / (1 + y * .6); gl.depthMask(false);
      part(M.mul(M.T(0, .02, 0), M.S(1.05 * sh, .02, .95 * sh)), C.shadow, { a: .2 * sh, s: 0, f: 1 }); gl.depthMask(true);
      // feet
      var step = reduce || asleep ? 0 : Math.sin(t * 2.2) * .02;
      [-1, 1].forEach(function (k) { part(M.mul(M.T(k * .42, .16 + Math.max(0, y * .15), .38 + step * k), M.S(.3, .17, .36)), C.feet, { s: .3 }); });
      // body group
      var G = M.mul(M.mul(M.T(0, yb, 0), M.Ry(yaw)), M.mul(M.Rx(-look.y * .1 + (asleep ? .18 : 0)), M.S(sx, s, sx)));
      var P = function (tx, ty, tz, rx, ry, rz) { return M.mul(G, M.mul(M.T(tx, ty, tz), M.S(rx, ry, rz))); };
      part(M.mul(G, M.S(1.0, 1.0, 1.0)), C.body, { s: .5 });
      // arms
      var ang = reduce ? 0 : Math.sin(t * 2.2) * .05;
      part(M.mul(G, M.mul(M.T(-.98, -.02, .1), M.mul(M.Rz(.35 + ang), M.mul(M.T(0, -.3, 0), M.S(.15, .34, .15))))), C.body, { s: .4 });
      var ra = wave > 0 ? 2.45 + Math.sin(t * 13) * .35 : -.35 - ang;
      part(M.mul(G, M.mul(M.T(.98, -.02, .1), M.mul(M.Rz(ra), M.mul(M.T(0, -.3, 0), M.S(.15, .34, .15))))), C.body, { s: .4 });
      // face
      var ex = .34, ey = .24, ez = .86, eh = (1 - eyeClose * .93);
      [-1, 1].forEach(function (k) {
        part(P(k * ex, ey, ez, .185, .25 * eh + .012, .1), C.white, { s: .9 });
        if (eyeClose < .85) {
          var ox = look.x * .08, oy = look.y * .09;
          part(P(k * ex + ox, ey + oy, ez + .055, .1, .13 * eh + .005, .06), C.dark, { s: .6 });
          part(P(k * ex + ox + .035, ey + oy + .05 * eh, ez + .105, .035, .04 * eh + .002, .02), C.white, { s: 1 });
        }
        part(P(k * .6, -.02, .79, .14, .085, .05), C.cheek, { s: .1 });
      });
      var open = happy > 0 ? .13 + Math.sin(t * 20) * .01 : asleep ? .04 : .06;
      part(P(0, -.1 - (happy > 0 ? .02 : 0), .955, happy > 0 ? .15 : .1, open, .05), C.mouth, { s: .5 });
      // flower on the head
      var fw = reduce ? 0 : Math.sin(t * 2.6) * .08, fb = M.mul(G, M.mul(M.T(.1, .98, .12), M.mul(M.Rz(-.25 + fw), M.Rx(-.35))));
      for (var q = 0; q < 6; q++) { var an = q * Math.PI / 3; part(M.mul(fb, M.mul(M.T(Math.cos(an) * .21, Math.sin(an) * .21, 0), M.S(.14, .14, .08))), C.flower, { s: .5 }); }
      part(M.mul(fb, M.mul(M.T(0, 0, .03), M.S(.12, .12, .1))), C.fc, { s: .6 });
    }
    var io = null; try { io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }); io.observe(cv); } catch (e) {}

    // ---------- input ----------
    function onMove(e) { px = e.clientX; py = e.clientY; if (asleep) wake(); idle = 0; }
    window.addEventListener('pointermove', onMove, { passive: true });
    cv.addEventListener('pointerdown', function (e) { downX = e.clientX; downY = e.clientY; moved = false; dragging = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (asleep) wake(); idle = 0; });
    cv.addEventListener('pointermove', function (e) { if (!dragging) return; var dx = e.clientX - downX; if (Math.abs(dx) > 6 || Math.abs(e.clientY - downY) > 6) moved = true; if (moved) drag = clamp(dx / 90, -2.6, 2.6); });
    function up() { if (!dragging) return; dragging = false; if (!moved) poke(); else if (Math.abs(drag) > 1.2) say('Whee!', 'happy'); }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function () { dragging = false; });
    cv.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } });
    document.addEventListener('visibilitychange', function () { last = performance.now(); });
    px = innerWidth / 2; py = innerHeight / 2;

    api.say = say; api.poke = poke;
    api.stop = function () { running = false; window.removeEventListener('pointermove', onMove); if (io) io.disconnect(); };
    resize(); requestAnimationFrame(frame);
    // greeting
    setTimeout(function () { var n = who(); say(n ? 'Hey ' + n + '!' : 'Welcome to SKRT7!', 'wave', 3600); }, 1100);
    return true;
  }

  window.skrtMascot = {
    say: function (m, mood, ms) { if (api.say) api.say(String(m).slice(0, 80), mood, ms); },
    poke: function () { api.poke && api.poke(); },
    show: function () { store(false); if (opener) { opener.remove(); opener = null; } start(); },
    hide: function () { if (host) host.querySelector('.x').click(); }
  };
  function boot() { if (stored()) showOpener(); else start(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
