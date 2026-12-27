/* Caucasus Enduro Tours : la page suit une ligne de crête. Aucune librairie. Sans ce fichier, ou en « animations réduites », tout reste lisible. */
(function () {
  var R = document.documentElement, IMG = document.currentScript.dataset.img, PETIT = innerWidth < 700;
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; }, pas = function (a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, vers = function (k, dt) { return 1 - Math.exp(-dt * k); };
  var hasard = function (a, b) { return a + Math.random() * (b - a); };

  /* un circuit visé par l'adresse s'ouvre */
  function ouvre() { var d = location.hash && document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } }
  addEventListener('hashchange', ouvre); ouvre();

  /* bouton rond : seulement quand aucun bouton de contact n'est à l'écran */
  var fab = $('.fab');
  if (fab && 'IntersectionObserver' in window) {
    var vus = new Set(), rond = function () { fab.classList.toggle('vu', !vus.size && scrollY > innerHeight * .9); };
    var oeil = new IntersectionObserver(function (l) { l.forEach(function (e) { e.isIntersecting ? vus.add(e.target) : vus.delete(e.target); }); rond(); }, { threshold: .2 });
    $$('.btn[href*="wa.me"],.contact').forEach(function (b) { oeil.observe(b); }); addEventListener('scroll', rond, { passive: true });
  }
  /* sans animations, les quatre étapes sont des fiches avec photo */
  if (!R.classList.contains('pret')) { $$('.etapes noscript').forEach(function (n) { n.outerHTML = n.textContent; }); return; }

  /* boucle d'image : arrêtée hors écran et onglet caché */
  function tic(el, fn) {
    var vu = false, en = false, av = 0;
    function b(n) { if (!vu || document.hidden) { en = false; return; } var dt = lim((n - av) / 1000, 0, .05); av = n; fn(n / 1000, dt); requestAnimationFrame(b); }
    function go() { if (!en) { en = true; av = performance.now(); requestAnimationFrame(b); } }
    new IntersectionObserver(function (l) { vu = l[l.length - 1].isIntersecting; if (vu) go(); }, { rootMargin: '80px 0px' }).observe(el);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) go(); });
  }
  var tx = 0, ty = 0, mx = 0, my = 0, bouge = -99;
  addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; bouge = performance.now() / 1000; }, { passive: true });
  function camera(t, dt) { var libre = t - bouge > 2.5, k = vers(3, dt); mx += ((libre ? Math.sin(t * .42) * .7 : tx) - mx) * k; my += ((libre ? Math.cos(t * .31) * .4 : ty) - my) * k; }

  /* ---------- photo vivante : relief, nuages qui avancent, leurs ombres qui courent sur les pentes, vent dans l'herbe ---------- */
  var BRUIT;
  function bruit() {
    if (BRUIT) return BRUIT; var N = 256, o = new Float32Array(N * N), i, j, k, s = 7, al = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
    [[4, 1], [8, .55], [16, .3], [32, .16], [64, .08]].forEach(function (q) {
      var n = q[0], g = []; for (i = 0; i < n * n; i++) g.push(al());
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var x = i / N * n, y = j / N * n, a = x | 0, b = y | 0, u = x - a, v = y - b, c = (a + 1) % n, d = (b + 1) % n; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); o[j * N + i] += q[1] * ((g[b * n + a] * (1 - u) + g[b * n + c] * u) * (1 - v) + (g[d * n + a] * (1 - u) + g[d * n + c] * u) * v); }
    });
    var m = 0, e = 0; for (k = 0; k < N * N; k++) m += o[k]; m /= N * N; for (k = 0; k < N * N; k++) e += (o[k] - m) * (o[k] - m); e = Math.sqrt(e / N / N);
    BRUIT = new Uint8Array(N * N); for (k = 0; k < N * N; k++) BRUIT[k] = lim(128 + (o[k] - m) / e * 44, 0, 255); return BRUIT;
  }
  var VS = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;u.y=1.-u.y;gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision highp float;varying vec2 u;uniform sampler2D a,b,n;uniform vec2 s,o,c;uniform float z,v,t,y,k;' +
    'float br(vec2 p){return texture2D(n,p).r;}' +
    'void main(){vec2 T=o+((u-.5)*z+.5)*s+vec2(0.,y),m=o+vec2(.56,.40)*s,w=T;float d=texture2D(b,T).r;' +
    'for(int i=0;i<5;i++){w=m+(T-m)*(1.-v*(.06+.6*d))-c*(d-.30)*s;d=mix(d,texture2D(b,w).r,.6);}' +
    'w=clamp(w,vec2(.002),vec2(.998));vec4 D=texture2D(b,w);' +
    
    'vec3 q=texture2D(a,w-vec2(.007*D.g*sin(t*.11),0.)).rgb;' +
    'float l=D.b,e=1./(d+.15);vec2 g=vec2((w.x-.5)*e*.20,e*.17);' +
    'float h=smoothstep(.47,.62,br(g+t*vec2(-.013,.004))*.7+br(g*2.3+t*vec2(-.021,.003))*.3)*l*k;' +
    'q*=mix(vec3(1.05,1.045,1.03),vec3(.56,.60,.66),h);' +
    'gl_FragColor=vec4(q,1.);}';
  function vallee(h) {
    var im = $('img', h), E = { x: 0, y: 0, v: 0, z: 1, haut: 0, k: +(h.dataset.ombre || .85), dessine: function () {} };
    function go() {
      var cv = document.createElement('canvas'), g = cv.getContext('webgl', { antialias: false, alpha: false }), dm = new Image(); if (!g) return;
      var inf = g.getExtension('WEBGL_debug_renderer_info');
      if (/swift|llvmpipe|software|basic render/i.test(g.getParameter(inf ? 37446 : 7937))) {   /* pas de carte graphique : la photo reste nette, la caméra descend par le cadrage */
        var P0 = getComputedStyle(im).objectPosition.split(' ').map(parseFloat), av = '';
        E.dessine = function () { var w = h.clientWidth, H = h.clientHeight, k = Math.max(w / im.naturalWidth, H / im.naturalHeight), r = 1 - H / (im.naturalHeight * k), n = P0[0] + '% ' + (r > .01 ? lim(P0[1] + E.haut / r * 100, 0, 100) : P0[1]).toFixed(1) + '%|scale(' + (1 / Math.min(1, E.z)).toFixed(3) + ')'; if (n !== av) { av = n; n = n.split('|'); im.style.objectPosition = n[0]; im.style.transform = n[1]; } };
        E.pret = true; return;
      }
      dm.onload = function () {
        var P = g.createProgram(), sh = function (t, s) { var x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); g.attachShader(P, x); };
        sh(35633, VS); sh(35632, FS); g.linkProgram(P); if (!g.getProgramParameter(P, 35714)) return; g.useProgram(P);
        g.bindBuffer(34962, g.createBuffer()); g.bufferData(34962, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 35044); var l = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, 5126, false, 0, 0);
        var vu = 0, U = {}; 'a b n s o c z v t y k'.split(' ').forEach(function (n) { U[n] = g.getUniformLocation(P, n); });
        [im, dm, null].forEach(function (i, n) {
          g.activeTexture(33984 + n); g.bindTexture(3553, g.createTexture()); var r = i ? 33071 : 10497; g.texParameteri(3553, 10242, r); g.texParameteri(3553, 10243, r); g.texParameteri(3553, 10241, 9729); g.texParameteri(3553, 10240, 9729);
          if (i) g.texImage2D(3553, 0, 6407, 6407, 5121, i); else g.texImage2D(3553, 0, 6409, 256, 256, 0, 6409, 5121, bruit()); g.uniform1i(U['abn'[n]], n);
        });
        cv.setAttribute('aria-hidden', 'true'); im.after(cv);
        function taille() {
          var w = h.clientWidth, H = h.clientHeight, d = Math.min(devicePixelRatio || 1, PETIT ? 1.75 : 2, Math.sqrt((PETIT ? 1.6e6 : 5e6) / Math.max(1, w * H))); if (!w || !H) return; cv.width = Math.round(w * d); cv.height = Math.round(H * d); g.viewport(0, 0, cv.width, cv.height);
          var k = Math.max(w / im.naturalWidth, H / im.naturalHeight), sx = w / (im.naturalWidth * k), sy = H / (im.naturalHeight * k), p = getComputedStyle(im).objectPosition.split(' ').map(function (v) { return parseFloat(v) / 100; }); g.uniform2f(U.s, sx, sy); g.uniform2f(U.o, (1 - sx) * p[0], (1 - sy) * p[1]);
        }
        new ResizeObserver(taille).observe(h); taille();
        E.dessine = function (t, calme) { if (t - vu < (calme ? .030 : 0)) return; vu = t; g.uniform2f(U.c, E.x, E.y); g.uniform1f(U.v, E.v); g.uniform1f(U.z, E.z); g.uniform1f(U.t, t % 1000 + 20); g.uniform1f(U.y, E.haut); g.uniform1f(U.k, E.k); g.drawArrays(5, 0, 4); };
        E.pret = true; cv.style.opacity = 1;
      };
      dm.src = im.dataset.depth;
    }
    im.complete && im.naturalWidth ? go() : im.addEventListener('load', go); return E;
  }
  /* pages intérieures : la photo du haut vit seule, on s'y pose */
  $$('.vallee:not(.haut .vallee)').forEach(function (h) {
    var V = vallee(h), t0 = 0, rl = +(h.dataset.relief || 1); tic(h, function (t, dt) { if (!V.pret) return; if (!t0) t0 = t; camera(t, dt); var e = 1 - Math.pow(1 - lim((t - t0) / 2.2, 0, 1), 3); V.x = mx * .035 * rl; V.y = (.30 * (1 - e) + my * .02) * rl; V.haut = -.05 * (1 - e); V.v = (.06 + .05 * Math.sin(t * .16) - .14 * (1 - e)) * rl; V.z = rl ? .97 + .03 * (1 - e) : .93 + .07 * (1 - e); V.dessine(t); });
  });

  /* ---------- poussière et terre : de vraies volutes et de vraies mottes, rangées en planches ---------- */
  function planche(n, c, l) { var i = new Image(), P = { i: i, w: 0, h: 0 }; i.onload = function () { P.w = i.naturalWidth / c; P.h = i.naturalHeight / l; }; i.decoding = 'async'; i.src = IMG + n + (PETIT ? '-s' : '') + '.webp?v=1'; return P; }
  /* une case de la planche, tenue par le point (ax, ay), tournée de r */
  function pose(x, P, c, l, X, Y, L, h, r, a, ax, ay) { if (!P.w || a < .004) return; var C = Math.cos(r) * x.D, S = Math.sin(r) * x.D; x.globalAlpha = a > 1 ? 1 : a; x.setTransform(C, S, -S, C, x.D * X, x.D * Y); x.drawImage(P.i, c * P.w, l * P.h, P.w, P.h, -ax * L, -ay * h, L, h); }
  var DEPART = [[1, .90], [.97, .99], [1, .97], [.99, .97], [1, .93], [.94, .95], [.98, .91], [.96, .91]];   /* d'où part chaque jet de terre, dans sa case */
  function Poudre(max, F) { this.l = []; this.max = max; this.F = F; this.net = true; }
  Poudre.prototype.jette = function (p) { if (this.l.length >= this.max) { if (p.k > 2) return; this.l.shift(); }   /* plein : on renonce au grain, jamais à la poussière */
    p.t = 0; this.l.push(p); };
  /* k 1 : volute, elle s'étale, se déchire et part au vent · k 2 : jet de terre · k 3 : motte, elle retombe dans l'herbe · k 4 : grain ; (dx, dy) : le sol a bougé d'autant */
  Poudre.prototype.trace = function (x, dt, W, H, dx, dy, G) {
    if (!this.l.length && this.net) return; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height); this.net = !this.l.length; var F = this.F;
    this.l = this.l.filter(function (p) { return (p.t += dt) < p.d; });
    this.l.forEach(function (p) {
      var q = p.t / p.d, f, n, s; p.x += dx; p.y += dy;
      if (p.k === 1) {
        f = Math.exp(-dt * p.f); p.vx = p.vx * f - G * .012 * dt; p.vy = p.vy * f - G * .006 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        s = p.s + (p.S - p.s) * (1 - Math.pow(1 - q, 2.1)); n = p.o * Math.min(1, q * 9) * Math.pow(1 - q, 1.25); f = q * 4.999; pose(x, F.v, p.c, f | 0, p.x, p.y, s, s, p.r + p.w * p.t, n * (1 - f % 1), .5, .5); pose(x, F.v, p.c, (f | 0) + 1, p.x, p.y, s, s, p.r + p.w * p.t, n * (f % 1), .5, .5);
      } else if (p.k === 2) { s = p.S * (.22 + .92 * (1 - Math.pow(1 - q, 1.7))); f = DEPART[p.c]; pose(x, F.g, p.c % 4, p.c >> 2, p.x, p.y + G * .10 * p.t * p.t, s, s * .75, p.r - .22 * q, p.o * Math.min(1, q * 9) * Math.pow(1 - q, .9), f[0], f[1]); }
      else {
        p.vy += G * dt; p.vx *= Math.exp(-dt * .5); p.x += p.vx * dt; p.y += p.vy * dt; if (p.vy > 0 && p.y > p.sol) { p.t = p.d; return; }
        if (p.k === 3) { p.r += p.w * dt; n = Math.min(1, (1 - q) * 5); pose(x, F.m, p.c % 8, p.c >> 3, p.x - p.vx * .011, p.y - p.vy * .011, p.s, p.s, p.r - p.w * .011, n * .42, .5, .5); pose(x, F.m, p.c % 8, p.c >> 3, p.x, p.y, p.s, p.s, p.r, n, .5, .5); }
        else { x.setTransform(x.D, 0, 0, x.D, 0, 0); x.globalAlpha = (1 - q) * p.o; x.strokeStyle = p.c; x.lineWidth = p.s; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .0055 - .8, p.y - p.vy * .0055 - .5); x.stroke(); }
      }
    }); x.globalAlpha = 1;
  };
  function toile(c, w, h, d) { c.width = Math.round(w * d); c.height = Math.round(h * d); var x = c.getContext('2d'); x.D = d; x.setTransform(d, 0, 0, d, 0, 0); return x; }

  var raid = $('.raid');
  if (raid) (function () {
    var entete = $('.top'), ecran = $('.ecran', raid), haut = $('.haut', raid), route = $('.route', raid), pil = $('.pilote', raid), herbe = $('.herbe', raid), avant = $('.herbe.av', raid), ombre = $('.ombre-moto', raid), touffes = $('.touffes', raid), titre = $('.titre', raid), btn = $('.btn', titre), gaz = $('.gaz', raid), c1 = $('.pou', raid), c0 = $('.pou-f', raid), c2 = $('.voile', raid), c3 = $('.monde', raid);
    var V = vallee($('.vallee', haut)), W, H, N, x0, x1, x2, pl, pt, pw, ph, por;
    function taille() {
      W = ecran.clientWidth; H = ecran.clientHeight; N = (raid.offsetHeight - H) / H; por = W / H < 1; var fin = Math.min(devicePixelRatio || 1, 2, Math.sqrt((PETIT ? 1.1e6 : 3e6) / (W * H))); x1 = toile(c1, W, H, fin); x0 = toile(c0, W, H, Math.min(fin, 1)); x2 = toile(c2, W, H, Math.min(1, PETIT ? 1 : 1100 / W)); 
      pl = pil.offsetLeft; pt = pil.offsetTop; pw = pil.offsetWidth; ph = pil.offsetHeight; voie.taille();
      /* les touffes devant les pneus : même mouvement que l'herbe du sol, autour du même point */
      touffes.style.transformOrigin = (herbe.offsetLeft + herbe.offsetWidth * .6 - touffes.offsetLeft).toFixed(1) + 'px ' + (herbe.offsetTop + herbe.offsetHeight - touffes.offsetTop).toFixed(1) + 'px';
    }
    /* photos du voyage : chargées dès qu'on descend, ou quand la page est au repos */
    var demande = false;
    function charge() { if (!demande) { demande = true; if (!DE) chargeNuage(); voie.charge(); } }
    addEventListener('scroll', charge, { passive: true, once: true }); addEventListener('load', function () { setTimeout(charge, 1800); });

    /* ---------- à toucher : tenir le pilote, c'est ouvrir les gaz ---------- */
    var tenu = 0, g = 0, chaud = 0, tv = 0;
    function ouvreGaz(e) { tenu = 1; gaz.classList.add('on'); if (e.pointerId !== undefined && e.type === 'pointerdown' && e.pointerType === 'mouse') e.preventDefault(); } function lache() { tenu = 0; gaz.classList.remove('on'); }
    [gaz, pil].forEach(function (b) { b.addEventListener('pointerdown', ouvreGaz); b.addEventListener('contextmenu', function (e) { e.preventDefault(); }); }); ['pointerup', 'pointercancel', 'blur'].forEach(function (n) { addEventListener(n, lache); });
    gaz.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { ouvreGaz(e); e.preventDefault(); } }); gaz.addEventListener('keyup', lache);

    /* ---------- l'ouverture ---------- */
    var t0 = 0, p = 0, pAvant = 0, solA = 0, mxA = 0, FE = { v: planche('poussiere', 8, 6), g: planche('gerbes', 4, 2), m: planche('mottes', 8, 3) }, po = new Poudre(PETIT ? 130 : 230, FE), pf = new Poudre(PETIT ? 26 : 40, FE), cpt = {};
    function part_(n, v, dt) { var k = cpt[n] = (cpt[n] || 0) + v * dt * (PETIT ? .8 : 1), e = k | 0; cpt[n] = k - e; return e; }   /* combien en partent cette fois, à v par seconde */
    /* e : la largeur de la moto à l'écran, tout s'y rapporte */
    function volute(P, X, Y, e, vx, vy, s, S, d, o) { P.jette({ k: 1, c: Math.random() * 8 | 0, x: X, y: Y, vx: vx * e, vy: vy * e * (por ? 2.1 : 1), f: 2.3, s: s * e * (por ? 1.2 : 1), S: S * e * (por ? 1.3 : 1), d: d, o: Math.min(.9, o * (por ? 1.2 : 1)), r: hasard(-.35, .35), w: hasard(-.28, .28) }); }
    function terre(X, Y, e, dt, v) {   /* la roue arrache le sol : jets, mottes, grains */
      var i; for (i = part_('g', v * 15, dt); i--;) po.jette({ k: 2, c: Math.random() * 8 | 0, x: X + hasard(-.03, .02) * e, y: Y + hasard(-.02, .03) * e, S: hasard(.42, .80) * e * (por ? 1.55 : 1), d: hasard(.34, .58), o: hasard(.70, 1), r: hasard(-.16, .20) });
      for (i = part_('m', v * 26, dt); i--;) { var b = Math.random(); po.jette({ k: 3, c: Math.random() * 24 | 0, x: X + hasard(-.04, .02) * e, y: Y - hasard(0, .03) * e, vx: -hasard(.30, 1.55) * e, vy: -hasard(.45, 1.55) * e * (por ? 1.3 : 1), w: hasard(-14, 14), r: hasard(0, 6), s: (.007 + .023 * b * b * b) * e + 1.5, d: 1.6, sol: Y + hasard(-.02, .10) * e }); }
      for (i = part_('n', v * 90, dt); i--;) po.jette({ k: 4, c: Math.random() < .6 ? '#3a2c1d' : '#8b765a', x: X + hasard(-.04, .02) * e, y: Y - hasard(0, .03) * e, vx: -hasard(.30, 1.9) * e, vy: -hasard(.15, 1.5) * e, s: hasard(.7, 1.7), o: hasard(.5, .95), d: hasard(.35, .9), sol: Y + hasard(-.02, .10) * e });
    }
    function ouverture(t, dt, c0) {
      var a = t0 ? t - t0 : 0, e = 1 - Math.pow(1 - lim(a / 2.5, 0, 1), 3), sc = Math.min(1, W / 900 + .35);
      /* la caméra : le ciel, les sommets, puis l'herbe qui monte */
      V.x = mx * (por ? .030 : .040); V.y = .95 * (1 - e) + my * .02 - .10 * pas(0, .32, p); V.haut = -.20 * (1 - e) - .02; V.v = -.22 * (1 - e) + .05 * e + .26 * pas(0, .36, p); V.z = .97 + .13 * (1 - e); V.dessine(t, a > 3 && Math.abs(c0 - p) < .0005 && t - bouge > 1);
      var sol = (1 - e) * H * .34;   /* le sol monte à l'arrivée : l'herbe, la moto et son ombre montent avec lui */
      herbe.style.transform = 'translate3d(' + (-mx * W * .022 - pas(.02, .36, p) * W * .06).toFixed(1) + 'px,' + (sol - my * 5 + pas(.02, .36, p) * H * .06).toFixed(1) + 'px,0) scale(' + (1 + .10 * pas(0, .36, p)).toFixed(3) + ')'; touffes.style.transform = herbe.style.transform;
      avant.style.transform = 'translate3d(' + (-mx * W * .036 - pas(.02, .36, p) * W * .12).toFixed(1) + 'px,' + ((1 - e) * H * .30 - my * 8 + pas(.02, .36, p) * H * .10 - g * H * .012).toFixed(1) + 'px,0) scale(-1.22,1.22)';
      /* le pilote arrive par la crête, freine, pose le pied */
      var u = lim((a - .30) / 1.70, 0, 1), k = 1 - Math.pow(1 - u, 2.5), s = .40 + .60 * Math.pow(k, 1.35), T = a - .30 - .92, cale = T > 0 ? Math.exp(-3.6 * T) : 0, part = pas(.005, .27, p); part *= part;
      g += (tenu - g) * vers(tenu ? 7 : 5, dt); var dv = Math.min(.5, t - (tv || t)); tv = t; chaud = lim(chaud + (tenu ? dv * 1.1 : -dv * .6), 0, 1); btn.classList.toggle('chaud', chaud > .45);
      var X = -(1 - k) * (pl + pw * .95) + part * W * .80 + g * W * .006 - mx * W * .022, Y = sol - my * 5 + (1 - s) * .12 * ph + (1 - k) * H * .02 + g * (H * .003 - pw * .0115) + part * H * .05 + (1 - k) * Math.abs(Math.sin(a * 10)) * -H * .020 + (u >= 1 ? Math.sin(t * 88) * (.35 + g * 1.5) + Math.sin(t * 1.7) * .9 : 0);
      var rot = -3 * (1 - k) + 7.5 * cale * Math.sin(T * 7.5) - 2.2 * g + Math.sin(t * 71) * .22 * g - 5 * Math.sin(part * 3.14), sq = 1 - .055 * cale * Math.sin(T * 11 + .4) - .012 * g;
      s *= 1 + .30 * part; pil.style.transform = 'translate3d(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + s.toFixed(4) + ',' + (s * sq).toFixed(4) + ')'; pil.style.opacity = u > .01 || !t0 && a > 3 ? 1 : 0; ombre.style.opacity = pil.style.opacity * (.35 + .65 * k); ombre.style.transform = 'translate3d(' + X.toFixed(1) + 'px,' + (sol + (1 - Math.min(1, s)) * .12 * ph + part * H * .05 - my * 5).toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
      /* la poussière : la roue arrière roule, freine, ou arrache la terre */
      var rx = pl + X + pw * (.45 + (.151 - .45) * s), ry = pt + Y + ph * (.88 - .012 * s), E = pw * s, dp = Math.abs(p - pAvant) / Math.max(dt, .001), arrache = Math.max(g, Math.min(1, dp * 2) * part), n; pAvant = p; RO.x = rx / W; RO.y = ry / H;
      if (t0 && u > .01 && u < .93) { var ro = 1 - k * .45; for (n = part_('r', 24 * ro, dt); n--;) volute(Math.random() < .4 ? pf : po, rx + hasard(-.05, .02) * E, ry - hasard(-.02, .05) * E, E, -hasard(.02, .40), -hasard(.04, .34), hasard(.10, .18), hasard(.42, .80), hasard(.8, 1.7), hasard(.34, .62)); terre(rx, ry, E, dt, ro * .32); }
      if (T > 0 && T < .55) { for (n = part_('f', 46 * (1 - T), dt); n--;) { var av = Math.random() < .4; volute(Math.random() < .4 ? pf : po, pl + X + pw * (av ? .836 : .151) + hasard(-.08, .10) * E, (av ? pt + Y + ph * .97 : ry) + hasard(-.03, .03) * E, E, hasard(.05, .75), -hasard(.04, .36), hasard(.12, .22), hasard(.46, .88), hasard(.8, 1.7), hasard(.30, .55)); } }
      if (arrache > .04) { for (n = part_('a', 30 * arrache, dt); n--;) volute(Math.random() < .38 ? pf : po, rx + hasard(-.08, .03) * E, ry - hasard(-.02, .05) * E, E, -hasard(.15, 1.25), -hasard(.08, .72), hasard(.09, .17), hasard(.40, .86), hasard(.9, 2.0), hasard(.36, .68)); for (n = part_('b', 16 * arrache, dt); n--;) volute(po, rx + hasard(-.10, .02) * E, ry - hasard(-.02, .04) * E, E, -hasard(.05, .45), -hasard(.02, .26), hasard(.08, .14), hasard(.24, .42), hasard(.4, .8), hasard(.5, .8)); terre(rx, ry, E, dt, arrache); }
      var dx = -(mx - mxA) * W * .022, dy = sol - solA; mxA = mx; solA = sol; pf.trace(x0, dt, W, H, dx, dy, H * 2.1); po.trace(x1, dt, W, H, dx, dy, H * 2.1);
      titre.style.opacity = 1 - pas(.05, .18, p); titre.style.transform = 'translate3d(0,' + (-p * H * .45).toFixed(1) + 'px,0)'; titre.style.visibility = p > .185 ? 'hidden' : ''; gaz.style.opacity = pas(1.9, 2.5, a) * (1 - pas(.01, .09, p)); gaz.style.visibility = p > .10 ? 'hidden' : '';
    }

    /* ---------- le nuage de terre : on passe de la prairie au désert ---------- */
    var i, GR = [], B = [], RO = { x: .46, y: .92 }, NU = null, DE = null; for (i = 0; i < 54; i++) GR.push({ x: hasard(.1, 1.1), y: hasard(.15, 1.15), v: hasard(.7, 2.2), s: hasard(0, 1), b: hasard(0, .5), c: Math.random() * 24 | 0, r: hasard(0, 6) });
    for (i = 0; i < 30; i++) B.push({ x: (i % 6 + hasard(.1, .9)) / 6, y: ((i / 6 | 0) + hasard(.1, .9)) / 5, b: hasard(0, .30), s: hasard(.62, 1.1), l: Math.random(), c: Math.random() * 6 | 0, r: hasard(-.4, .4), w: hasard(-.5, .5) });
    B.sort(function (a, b) { return b.y - a.y; });
    function chargeNuage() { DE = planche('desert', 3, 2); NU = planche('nuage', 1, 1); }
    /* des volutes grandissent depuis la roue : elles découpent la photo d'un vrai nuage de sable, puis la photo remplit l'écran */
    function rideau(q) {
      if (!x2.vide) { x2.setTransform(1, 0, 0, 1, 0, 0); x2.clearRect(0, 0, c2.width, c2.height); x2.vide = true; } if (q <= 0 || q >= 1) return; if (!DE) chargeNuage(); x2.vide = false;
      var M = Math.max(W, H), f = pas(.34, .48, q) * (1 - pas(.57, .69, q)), L = Math.max(W * 1.45, H * 2.6), h = L * .5583;
      function mode(m) { x2.globalCompositeOperation = m; }
      function photo(a) { if (NU.w) pose(x2, NU, 0, 0, -W * .02 - (L - W * 1.04) * pas(0, 1, q), H * .5, L, h, 0, a, 0, .5); else { x2.setTransform(1, 0, 0, 1, 0, 0); x2.globalAlpha = a; x2.fillStyle = '#9c6440'; x2.fillRect(0, 0, c2.width, c2.height); } }
      /* au départ, couchées au sol derrière la roue ; à la fin, partout */
      function volutes(a) { B.forEach(function (n) { var k = pas(n.b * .6, n.b * .6 + .40, q), o = pas(n.b * .6, n.b * .6 + .13, q) * (1 - pas(.55 + n.b * .38, .71 + n.b * .55, q)), s = n.s * M * (.055 + 1.315 * k + .3 * q), X = RO.x - .01 - .17 * n.l, Y = Math.min(.97, RO.y + .02) - .03 * n.l; pose(x2, DE, n.c % 3, n.c / 3 | 0, W * (X + (n.x * 1.2 - .1 - X) * k - .30 * pas(.5, 1, q) * n.s), H * (Y + (n.y * 1.15 - .10 - Y) * k), s, s, n.r + n.w * q, o * a, .5, .5); }); }
      if (f < 1) {
        volutes(1); mode('source-in'); photo(1); mode('source-atop');
        var pr = .72 * (1 - pas(.04, .24, q)); if (pr > 0) { x2.setTransform(1, 0, 0, 1, 0, 0); x2.globalAlpha = pr; x2.fillStyle = '#a99178'; x2.fillRect(0, 0, c2.width, c2.height); }   /* née de la prairie : la couleur de la poussière de la roue, puis celle du désert */
        volutes(.42); mode('source-over');
      }
      if (f > 0) photo(f);
      GR.forEach(function (n) { var u = (q - n.b) / .5; if (u <= 0 || u >= 1) return; var z = (2.5 + 11 * n.s * n.s * n.s) * (por ? .7 : 1) * (.7 + n.v * .4); pose(x2, FE.m, n.c % 8, n.c >> 3, W * (n.x - u * n.v * .7), H * (n.y - u * n.v * .55 + u * u * .7), z, z, n.r + u * 7, .85 * Math.min(1, u * 6, (1 - u) * 6), .5, .5); });
      mode('source-atop'); photo(.40); mode('source-over'); x2.globalAlpha = 1;   /* les cailloux prennent la teinte du nuage */
    }
    var PLANS = [{ f: [.60, .34], x: .62, y: .62 }, { f: [.40, .46], x: .52, y: .6 }, { f: [.58, .40], x: .5, y: 1 }, { f: [.60, .40], x: .5, y: .7 }];
    var SEUIL = [.276, .88, 1.26, 1.64, 2];
    var voie = (function () {
      var boite = $('.plans', route), g = null, U = {}, ok = [], ims = [], w = 0, h = 0, dernier = 0, change = true, P;
      var FV = 'precision highp float;varying vec2 u;uniform sampler2D a,b,i,j,n;uniform vec4 s,o;uniform vec4 f;uniform vec2 c;uniform float q,v,y,z,k,t;' +
        'vec3 ph(sampler2D I,sampler2D D,vec2 S,vec2 O,vec2 m,float Z,float V,out float d){vec2 T=O+((u-.5)*Z+.5)*S,w=T;d=texture2D(D,T).r;' +
        'for(int e=0;e<4;e++){w=m+(T-m)*(1.-V*(.10+.80*d))-c*(d-.35)*S;d=mix(d,texture2D(D,w).r,.6);}return texture2D(I,clamp(w,vec2(.002),vec2(.998))).rgb;}' +
        'void main(){float d,e;vec3 A=ph(a,i,s.xy,o.xy,f.xy,z,v,d);if(q<=0.){gl_FragColor=vec4(A,1.);return;}' +
        'float D=d;for(int l=1;l<NB;l++){float r=float(l)/float(NB);A+=ph(a,i,s.xy,o.xy,f.xy,z*(1.+.10*r*q),v*(1.-.34*r*q),e);}A/=float(NB);' +
        'vec3 B=ph(b,j,s.zw,o.zw,f.zw,y,k,e);' +
        'vec2 m=(f.xy-o.xy)/s.xy;float L=length((u-m)*vec2(1.,.8)),N=texture2D(n,u*vec2(.9,.6)+t*.02).r*.7+texture2D(n,u*2.6-t*.03).r*.3;' +
        'float M=smoothstep(0.,.26,q*1.72-.20-D*.62-L*.42+(N-.5)*.62);' +
        'vec3 G=mix(A,B,M);float l=M*(1.-M)*4.*(1.-abs(2.*q-1.)*.6);G=mix(G,vec3(1.,.90,.74),l*.42);' +
        'gl_FragColor=vec4(G,1.);}';
      function cadre(x) { var i = ims[x], p = PLANS[x], k = Math.max(w / i.naturalWidth, h / i.naturalHeight), sx = w / (i.naturalWidth * k), sy = h / (i.naturalHeight * k); return [sx, sy, (1 - sx) * (PETIT ? .5 : p.x), (1 - sy) * (PETIT ? .5 : p.y)]; }
      function tex(n, i, bruitee) {
        var T = g.createTexture(); g.activeTexture(33984 + n); g.bindTexture(3553, T); var r = bruitee ? 10497 : 33071; g.texParameteri(3553, 10242, r); g.texParameteri(3553, 10243, r); g.texParameteri(3553, 10241, 9729); g.texParameteri(3553, 10240, 9729);
        if (bruitee) g.texImage2D(3553, 0, 6409, 256, 256, 0, 6409, 5121, bruit()); else g.texImage2D(3553, 0, 6407, 6407, 5121, i); return T;
      }
      function prepare() {
        g = c3.getContext('webgl', { antialias: false, alpha: false }); if (!g) return; var inf = g.getExtension('WEBGL_debug_renderer_info');
        if (/swift|llvmpipe|software|basic render/i.test(g.getParameter(inf ? 37446 : 7937))) { g = null; return; }
        P = g.createProgram(); [[35633, VS], [35632, FV.replace(/NB/g, PETIT ? '6' : '11')]].forEach(function (s) { var x = g.createShader(s[0]); g.shaderSource(x, s[1]); g.compileShader(x); g.attachShader(P, x); }); g.linkProgram(P); if (!g.getProgramParameter(P, 35714)) { g = null; return; } g.useProgram(P);
        g.bindBuffer(34962, g.createBuffer()); g.bufferData(34962, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 35044); var l = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, 5126, false, 0, 0);
        'a b i j n s o f c q v y z k t'.split(' ').forEach(function (n) { U[n] = g.getUniformLocation(P, n); }); 'abijn'.split('').forEach(function (n, k) { g.uniform1i(U[n], k); }); tex(4, null, true);
      }
      function lit(i) { return i.decode ? i.decode().catch(function () {}) : new Promise(function (r) { i.onload = r; }); }
      function charge() {
        var s = PETIT ? '-s' : ''; prepare();
        PLANS.reduce(function (suite, pl, k) {   /* l'une après l'autre : la première est prête la première */
          return suite.then(function () {
            var i = ims[k] = new Image(), d = new Image(); i.alt = ''; i.src = IMG + 'voyage' + (k + 1) + s + '.webp?v=3'; i.style.objectPosition = PETIT ? '50% 50%' : pl.x * 100 + '% ' + pl.y * 100 + '%'; i.style.transformOrigin = pl.f[0] * 100 + '% ' + pl.f[1] * 100 + '%'; boite.appendChild(i);
            if (g) d.src = IMG + 'voyage' + (k + 1) + s + '_d.webp?v=3';
            return Promise.all([lit(i), g ? lit(d) : 0]).then(function () { if (g && i.naturalWidth && d.naturalWidth) { pl.t = tex(5, i); pl.d = tex(5, d); } ok[k] = !!i.naturalWidth; change = true; });
          });
        }, Promise.resolve());
      }
      function taille() {
        w = boite.clientWidth; h = boite.clientHeight; if (!w || !h) return; var d = Math.min(devicePixelRatio || 1, PETIT ? 2 : 2, Math.sqrt((PETIT ? 1.6e6 : 5e6) / (w * h))); c3.width = Math.round(w * d); c3.height = Math.round(h * d); if (g) g.viewport(0, 0, c3.width, c3.height); change = true;
      }
      /* x : 0 à 3, entier = une photo au repos ; av(k) : avancée douce dans la photo k */
      function dessine(x, av, t) {
        var A = Math.min(3, x | 0), q = x - A; if (!ok[A] || q > 0 && !ok[A + 1]) { while (A > 0 && !ok[A]) A--; q = 0; if (!ok[A]) return; }
        var a = PLANS[A], b = PLANS[Math.min(3, A + 1)], gl = g && a.t && (!q || b.t); c3.style.opacity = gl ? 1 : 0;
        if (!gl) { ims.forEach(function (i, k) { var o = k === A ? 1 : k === A + 1 ? pas(.30, .74, q) : 0; i.style.opacity = o; i.style.zIndex = k; if (o) i.style.transform = 'scale(' + (k === A ? 1.03 + .04 * av(k) + .75 * q * q : 1 + .03 * pas(.3, 1, q) + .04 * av(k)).toFixed(4) + ')'; }); return; }
        if (!q && !change && t - dernier < .030) return; dernier = t; change = false;
        var ca = cadre(A), cb = cadre(Math.min(3, A + 1)), e = q * q * (1.6 - .6 * q), r = 1 - Math.pow(1 - q, 2.4), foc = function (p, c) { return PETIT ? [c[2] + .5 * c[0], c[3] + .42 * c[1]] : p.f; }, fa = foc(a, ca), fb = foc(b, cb);
        [[0, a.t], [1, b.t || a.t], [2, a.d], [3, b.d || a.d]].forEach(function (n) { g.activeTexture(33984 + n[0]); g.bindTexture(3553, n[1]); });
        g.uniform4f(U.s, ca[0], ca[1], cb[0], cb[1]); g.uniform4f(U.o, ca[2], ca[3], cb[2], cb[3]); g.uniform4f(U.f, fa[0], fa[1], fb[0], fb[1]);
        g.uniform2f(U.c, mx * (PETIT ? .012 : .016), my * .010); g.uniform1f(U.q, q); g.uniform1f(U.t, t % 500);
        g.uniform1f(U.z, .955 - .30 * e); g.uniform1f(U.v, .055 * av(A) + .80 * e); g.uniform1f(U.y, 1 - .045 * r); g.uniform1f(U.k, .055 * av(A + 1) * r); g.drawArrays(5, 0, 4);
      }
      return { charge: charge, taille: taille, dessine: dessine };
    })();
    var et = $$('.etapes>li', raid), intro = $('.intro', raid), vx = 0, vt = 0, neuf = true;
    et.forEach(function (l, k) { $('a', l).addEventListener('focus', function (e) { if (e.target.matches(':focus-visible') && l.style.opacity < .5) diapo.va(k + 1); }); });
    function avance(k) { return pas(SEUIL[k], SEUIL[k + 1], p * 2 / N); }
    function voyage(t, dt) {
      var P2 = p * 2 / N, but = diapo.circuit() >= 0 ? diapo.circuit() : P2 < SEUIL[1] ? 0 : P2 < SEUIL[2] ? 1 : P2 < SEUIL[3] ? 2 : 3, r = but - vx, d = lim(t - vt, 0, .4) / 1.05 * (Math.abs(r) > 1.01 ? 2.4 : 1); vt = t;
      if (neuf) { vx = but; neuf = false; } else vx = Math.abs(r) <= d ? but : vx + (r > 0 ? d : -d);
      voie.dessine(vx, avance, t);
      et.forEach(function (l, k) { var e = Math.abs(vx - k), o = (1 - pas(.04, .30, e)) * (k ? 1 : pas(.31, .42, p)); l.style.opacity = o.toFixed(3); l.style.visibility = o < .01 ? 'hidden' : ''; $('a', l).style.pointerEvents = o > .6 ? '' : 'none'; l.style.transform = 'translate3d(0,' + ((k - vx) * (por ? 60 : 110)).toFixed(1) + 'px,0)'; });
      var io = 1 - (por ? pas(.66, .82, P2) : pas(.72, .86, P2)); intro.style.opacity = io.toFixed(3); intro.style.transform = 'translate3d(0,' + ((1 - pas(.28, .43, p)) * H * .05 - pas(.68, .90, p) * H * .07).toFixed(1) + 'px,0)'; intro.style.visibility = io < .01 ? 'hidden' : '';
    }

    /* ---------- les diapos : un glissé = une étape. Elle s'arrête net, il faut lever le doigt pour passer à la suivante ----------
       0 la moto · 1 à 4 les circuits · 5 la suite de la page, en défilement normal.
       De 0 à 4 l'écran est collé : la position réelle de la page ne se voit pas. L'étape commande l'image, la page est reposée sur son arrêt. */
    var diapo = (function () {
      var ARRET = [0, .62, 1.07, 1.45, 1.85], n = 0, suit = true, c = 0, verrou = 0, nous = 0, geste = 0, compte = 0, doigts = 0, main = -9, sens = 1, yAv = 0, minuteur = 0, file = 0, coule = false, to = null, pris = -9, tc = 0, w = { t: -9, s: 0 };
      function sec() { return performance.now() / 1000; }
      function quand(e) { var m = sec(), t = e.timeStamp / 1000; return t > 0 && t <= m && m - t < 5 ? t : m; }   /* l'heure du geste, pas celle où un appareil lent le traite */
      function fond() { return raid.offsetTop + raid.offsetHeight - H; }   /* plus bas, l'écran se décolle */
      function arret(i) { return i > 4 ? fond() + H : raid.offsetTop + ARRET[i] * N / 2 * H; }
      function dehors() { return innerHeight < H - 2 || !!window.visualViewport && visualViewport.scale > 1.05; }   /* écran trop bas ou page agrandie à deux doigts : défilement normal */
      function proche(y) { var b = 0, i; if (y > arret(5) - 2) return 5; for (i = 1; i < 5; i++) if (Math.abs(y - arret(i)) < Math.abs(y - arret(b))) b = i; return b; }
      function place(y) { scrollTo({ top: y, behavior: 'instant' }); nous = scrollY; }
      function arrete() { file++; coule = false; }
      function glisse(y1, fin) {
        var y0 = scrollY, t1 = performance.now(), id = ++file; coule = true;
        requestAnimationFrame(function f(m) { if (id !== file) return; var q = lim((m - t1) / 800, 0, 1); place(y0 + (y1 - y0) * (1 - Math.pow(1 - q, 3))); if (q < 1) requestAnimationFrame(f); else { coule = false; if (fin) fin(); } });
      }
      function toucher() { ecran.style.touchAction = n && n < 5 && !suit && !dehors() ? 'pan-x pinch-zoom' : ''; }
      function etat(i) { n = i; suit = false; toucher(); }
      function va(i) {
        var y = scrollY, f = fond(); charge(); arrete(); verrou = sec() + (i > 4 || y > f + 1 ? .8 : !n || !i ? 1.15 : .6); etat(i);
        if (i > 4) { if (y < f) place(f); glisse(arret(5)); } else if (y > f + 1) glisse(f, function () { place(arret(n)); }); else place(arret(i));
      }
      /* un pas, un seul par geste */
      function un(s, t) {
        if (geste === compte || t < verrou) return; compte = geste; var y = scrollY, f = fond(); if (suit) n = proche(y);
        var i = y > f + 1 && y < f + H - 2 ? (s > 0 ? 5 : 4) : n + s; if (i >= 0 && i < 6) va(i);
      }

      /* le doigt : l'étape part dès 18 px, le reste du geste ne compte plus */
      function pose1(e) { var el = e.target.nodeType === 3 ? e.target.parentNode : e.target; to = e.touches.length > 1 || dehors() || el.closest('.gaz') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY, t: quand(e), a: 0 }; charge(); }
      function bouge1(e) {
        if (!to) return; if (e.touches.length > 1) { to = null; return; }
        var d = e.touches[0], dx = d.clientX - to.x, dy = to.y - d.clientY;
        if (!to.a && (dx || dy)) to.a = Math.abs(dx) > Math.abs(dy) * 1.2 || dy < 0 && scrollY < 2 ? -1 : 1;   /* de côté, ou vers le bas tout en haut (recharger la page) : au navigateur */
        if (to.a < 0) return; if (!e.cancelable) { to.a = -1; return; } e.preventDefault();
        if (Math.abs(dy) > 18) { pris = sec(); un(dy > 0 ? 1 : -1, quand(e)); }
      }
      function leve1(e) { if (to && to.a > 0 && e.changedTouches.length) { var dy = to.y - e.changedTouches[0].clientY; if (Math.abs(dy) > 12) { pris = sec(); if (quand(e) - to.t < .25) un(dy > 0 ? 1 : -1, quand(e)); } } to = null; }
      function branche(el) { if (!el) return; el.addEventListener('touchstart', pose1, { passive: true }); el.addEventListener('touchmove', bouge1, { passive: false }); el.addEventListener('touchend', leve1); el.addEventListener('touchcancel', function () { to = null; }); }
      branche(raid); branche($('.top')); addEventListener('load', function () { branche($('.ctafixe')); });
      addEventListener('touchstart', function (e) { geste++; doigts = e.touches.length; main = sec(); if (coule && !raid.contains(e.target)) arrete(); }, { passive: true });
      ['touchend', 'touchcancel'].forEach(function (k) { addEventListener(k, function (e) { doigts = e.touches.length; main = sec(); clearTimeout(minuteur); minuteur = setTimeout(repos, 140); }, { passive: true }); });
      /* un glissé parti d'un bouton ne l'ouvre pas ; un toucher sur un lien n'est pas un glissé */
      addEventListener('click', function (e) { main = -9; if (sec() - pris < .4) { e.preventDefault(); e.stopPropagation(); } }, true);

      /* la molette et le pavé tactile : l'élan qui continue tout seul ne compte pas ; un nouveau geste = une pause, un autre sens, ou l'élan qui repart nettement */
      addEventListener('wheel', function (e) {
        var a = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1), s = e.deltaY > 0 ? 1 : -1, t = quand(e), cote = Math.abs(e.deltaX) > Math.abs(e.deltaY); main = sec(); if (e.ctrlKey || dehors()) return;
        var ec = t - w.t, neuf = ec > .16 || !cote && s !== w.s && a > 5, dt = lim(ec, .008, .16), v = a / (neuf ? .016 : dt), y = scrollY, so = arret(5);   /* v : vitesse en px/s, juste même quand un appareil lent regroupe les événements */
        if (!neuf && t > verrou) { w.elan = w.bas < w.pic * .35 && v > w.bas * 2.5 + 500 && v > 1100 ? w.elan + dt : 0; neuf = w.elan > .024 || (e.deltaMode === 1 || Math.abs(e.wheelDeltaY) === 120 && a > 50) && t - w.pas > 1.2; }
        if (neuf) { geste++; w = { s: s, som: 0, pic: 0, moy: 0, bas: 0, elan: 0, pas: t, nous: Math.abs(y - so) <= 2 ? s < 0 : y < so && !(y < 2 && s < 0) }; }
        w.t = t; if (w.nous && e.cancelable) e.preventDefault(); if (cote) return;
        if (v >= w.pic) w.pic = w.moy = w.bas = v; else { w.moy += (v - w.moy) * vers(18, dt); w.bas = Math.min(w.bas, w.moy); }
        w.som += a; if (w.nous && w.som > 12) { if (t < verrou) compte = geste; else un(s, t); }
      }, { passive: false });

      addEventListener('keydown', function (e) {
        var q = e.key, s = q === 'ArrowDown' || q === 'PageDown' || q === ' ' && !e.shiftKey ? 1 : q === 'ArrowUp' || q === 'PageUp' || q === ' ' ? -1 : 0, y = scrollY, so = arret(5);
        if (!s || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || dehors() || e.target.closest && e.target.closest('input,textarea,select' + (q === ' ' ? ',a,button,summary' : '')) || y > so + 2 || y > so - 2 && s > 0 || y < 2 && s < 0) return;
        e.preventDefault(); if (e.repeat && sec() < verrou + .3) return; geste++; un(s, quand(e));
      });

      /* la page a défilé sans passer par nous */
      addEventListener('scroll', function () {
        var y = scrollY, t = sec(), f = fond(), av = nous; if (Math.abs(y - nous) < 2) { yAv = y; return; }
        nous = -9;   /* à partir d'ici, ce n'est plus nous : un saut direct du bas jusqu'en haut ne doit pas passer pour le nôtre */
        sens = y > yAv ? 1 : y < yAv ? -1 : sens; yAv = y; clearTimeout(minuteur); minuteur = setTimeout(repos, 140);
        if (!dehors() && (doigts || t - main < .3)) {   /* le doigt ou la molette, avec leur élan */
          main = t;
          if (y >= f) { if (n < 5 || suit) etat(5); }
          else if (n > 4 && !suit) { compte = geste; va(4); }   /* on remonte de la page : l'élan s'arrête au dernier circuit */
          else if (y > 0 || n) { un((av < 0 ? sens > 0 : y > av) ? 1 : -1, t); if (suit) etat(proche(y)); if (n < 5) place(arret(n)); }
        } else { arrete(); suit = true; toucher(); }   /* barre de défilement, touche Début, lien, lecteur d'écran : l'image suit la page */
      }, { passive: true });
      /* plus rien ne bouge : la page se pose sur l'arrêt le plus proche */
      function repos() {
        if (doigts) { minuteur = setTimeout(repos, 140); return; } if (coule || dehors() || raid.dataset.libre) return; var y = scrollY, f = fond(), so = f + H, i;
        if (y > so - 2) { etat(5); c = N; }
        else if (y > f + 1) va(sens < 0 ? so - y > H * .03 ? 4 : 5 : y - f > H * .03 ? 5 : 4);
        else if (suit) { i = proche(y); if (Math.abs(y - arret(i)) > 2) va(i); else etat(i); }
        else if (Math.abs(y - arret(n)) > 2) place(arret(n));
      }
      addEventListener('load', function () { setTimeout(function () { if (scrollY > 2) repos(); }, 300); }); if (window.visualViewport) visualViewport.addEventListener('resize', toucher);
      return {
        va: va, recale: function () { if (dehors()) suit = true; toucher(); if (suit && scrollY > 2) { clearTimeout(minuteur); minuteur = setTimeout(repos, 140); } if (!suit && !coule && (n < 5 || scrollY < arret(5) - 2)) place(arret(n)); },
        circuit: function () { return suit ? -1 : lim(n - 1, 0, 3); },
        /* où en est l'image : le nuage prend son temps, le reste va vite */
        avance: function (t) { var dt = lim(t - tc, 0, .2); tc = t; if (suit) return c = lim(-raid.getBoundingClientRect().top / H, 0, N); var r = (n < 5 ? ARRET[n] * N / 2 : N) - c; c += (r < 0 ? -1 : 1) * Math.min(Math.abs(r), Math.min(c > .015 && c < (r < 0 ? .41 : .50) ? .42 : 1.1, Math.abs(r) * 8 + .03) * dt); return c; }
      };
    })();

    taille(); new ResizeObserver(function () { taille(); diapo.recale(); }).observe(ecran); if (document.fonts && document.fonts.ready) document.fonts.ready.then(taille);
    tic(raid, function (t, dt) {
      camera(t, dt); var c = diapo.avance(t); p += (c - p) * (Math.abs(c - p) > .9 ? 1 : vers(13, dt));
      var A = p < .276, Q = (p - .02) / .47; if (A) ouverture(t, dt, c); if (!A) voyage(t, dt); rideau(Q);
      haut.style.visibility = A ? '' : 'hidden'; route.classList.toggle('vue', !A);
      var ec = diapo.circuit() < 0 ? 0 : scrollY - raid.offsetTop - p * H; entete.style.transform = Math.abs(ec) < .5 ? '' : 'translate3d(0,' + ec.toFixed(1) + 'px,0)';   /* le menu du haut part et revient avec l'image */
    });
    /* l'horloge part quand les images du premier écran sont prêtes, 2,5 s au plus tard */
    var part0 = function () { if (!t0) t0 = performance.now() / 1000; };
    Promise.all([$('.vallee img', haut), pil, herbe].map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(part0); setTimeout(part0, 2500);
  })();

  /* ---------- circuits : la ligne de crête en frise, la photo du haut suit ---------- */
  var fr = $('.frise');
  if (fr) (function () {
    var pts = $$('.fr-p', fr), mo = $('.fr-m', fr), nom = $('.fr-n', fr), hero = $('.hero'), ap = $('.aper', hero), ici = -1, px = 0, but = 0, tour = 0, rx = 0, svg = $('.fr-l', fr), W, H, X = [], Y = [];
    function y(x) { var q = lim(x / W, 0, .9999) * (YF.length - 1), a = q | 0; return (YF[a] + (YF[a + 1] - YF[a]) * (q - a)) * H; }
    var YF = JSON.parse(fr.dataset.y);
    function taille() { W = svg.clientWidth; H = svg.clientHeight; pts.forEach(function (e, i) { X[i] = +e.dataset.x * W; e.style.left = X[i] + 'px'; e.style.top = y(X[i]) + 'px'; }); if (ici >= 0) but = X[ici]; }
    function va(i, fort) {
      if (i === ici) return; ici = i; but = X[i]; pts.forEach(function (e, k) { e.classList.toggle('on', k === i); }); var e = pts[i]; nom.innerHTML = e.dataset.h; nom.classList.remove('neuf'); void nom.offsetWidth; nom.classList.add('neuf');
      if (!fort) return; var n = new Image(); n.src = e.dataset.img; n.alt = ''; n.className = 'aper'; (n.decode ? n.decode() : Promise.resolve()).then(function () { if (ici !== i) return; $$('.aper', hero).forEach(function (a) { setTimeout(function () { a.remove(); }, 900); }); $('.vallee', hero).after(n); requestAnimationFrame(function () { requestAnimationFrame(function () { n.classList.add('la'); }); }); }).catch(function () {});
    }
    pts.forEach(function (e, i) { e.addEventListener('pointerenter', function (v) { if (v.pointerType === 'mouse') va(i, 1); }); e.addEventListener('focus', function () { va(i, 1); }); e.addEventListener('click', function (v) { if (ici !== i || !e.classList.contains('vu')) { if (matchMedia('(hover:none)').matches && !e.classList.contains('vu')) { v.preventDefault(); va(i, 1); } } pts.forEach(function (o) { o.classList.toggle('vu', o === e); }); }); });
    taille(); new ResizeObserver(taille).observe(svg); va(0); px = W < 700 ? X[0] : -80; var t1 = 0;
    tic(fr, function (t, dt) { if (!t1) t1 = t; var v = (but - px) * vers(4.2, dt); px += v; rx += v / 16; var a = y(px - 14), b = y(px + 14), s = v < -.15 ? -1 : v > .02 ? 1 : +mo.dataset.s || 1; mo.dataset.s = s; mo.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + ((a + b) / 2).toFixed(1) + 'px,0) rotate(' + Math.atan2(b - a, 28).toFixed(3) + 'rad) scaleX(' + s + ')'; });
  })();

  /* ---------- Touchétie : on tire la moto le long des six jours ---------- */
  var CARTE = {"j":[[[560,828],[569,822],[577,813],[583,806],[578,796],[572,787],[571,778],[583,778],[594,777],[601,770],[605,760],[605,750],[598,741],[597,731],[600,721],[602,710],[608,701],[609,692],[598,688],[588,686],[578,681],[583,672],[590,663],[591,652],[591,641],[592,631],[584,623],[582,614],[587,604],[592,595],[602,591],[613,587],[610,579],[600,573],[591,566],[594,557],[597,547],[600,536],[607,527],[607,517],[596,513],[587,507],[581,498],[571,493],[575,483],[582,474],[589,466],[586,457],[575,456],[566,450],[558,443],[554,434],[560,425],[568,417],[575,409],[575,398],[576,387],[583,382],[593,388],[602,395],[612,398],[619,390],[628,384],[635,375],[642,367],[650,361],[660,364],[670,361],[681,361],[687,354],[686,343],[685,332],[689,324],[699,329],[709,333],[720,331],[730,335],[738,331],[737,319],[736,308],[739,298],[749,303],[760,304],[770,300]],[[770,300],[759,301],[747,301],[737,304],[731,314],[721,318],[710,314],[699,314],[688,314],[676,316],[665,319],[655,324],[644,322],[632,322],[622,317],[611,314],[603,321],[594,328],[583,326],[571,325],[560,325],[549,322],[538,323],[531,332],[520,334],[509,337],[498,337],[486,334],[476,338],[465,341],[454,345],[445,352],[434,354],[424,348],[413,349],[405,357],[395,362],[405,357],[413,349],[424,348],[434,354],[445,352],[454,345],[465,341],[476,338],[486,334],[498,337],[509,337],[520,334],[531,332],[538,323],[549,322],[560,325],[571,325],[583,326],[594,328],[603,321],[611,314],[622,317],[632,322],[644,322],[655,324],[665,319],[676,316],[688,314],[699,314],[710,314],[721,318],[731,314],[737,304],[747,301],[759,301],[770,300]],[[770,300],[768,289],[769,278],[764,269],[753,265],[749,255],[744,244],[737,236],[733,225],[726,217],[715,219],[704,217],[696,209],[686,204],[676,198],[671,188],[660,188],[649,191],[638,189],[627,187],[617,183],[610,174],[600,172],[589,172],[577,170],[566,170],[555,171],[548,162],[541,154],[530,154],[519,156],[507,155],[496,156],[486,150],[476,146],[465,143],[454,141],[443,141],[433,146],[422,144],[416,135],[406,130],[395,129],[383,128],[372,128],[383,128],[395,129],[406,130],[416,135],[422,144],[433,146],[443,141],[454,141],[465,143],[476,146],[486,150],[496,156],[507,155],[519,156],[530,154],[541,154],[548,162],[555,171],[566,170],[577,170],[589,172],[600,172],[610,174],[617,183],[627,187],[638,189],[649,191],[660,188],[671,188],[676,198],[686,204],[696,209],[704,217],[715,219],[726,217],[733,225],[737,236],[744,244],[749,255],[753,265],[764,269],[769,278],[768,289],[770,300]],[[770,300],[760,304],[749,304],[747,313],[749,324],[744,333],[734,338],[726,344],[715,341],[705,336],[698,342],[699,353],[698,364],[690,371],[685,381],[675,381],[665,376],[656,379],[652,390],[644,396],[636,404],[631,414],[623,418],[614,412],[605,406],[594,404],[589,413],[582,422],[578,432],[572,440],[570,450],[572,460],[577,470],[586,475],[597,475],[608,477],[608,487],[603,497],[601,508],[608,517],[610,528],[619,534],[623,543],[624,553],[619,563],[615,573],[607,580],[604,590],[611,599],[618,607],[620,617],[611,622],[601,628],[593,634],[585,640],[583,651],[574,655],[563,655],[554,651],[546,643],[537,640],[532,650],[528,660],[519,666],[508,665],[498,669],[489,663],[482,654],[473,648],[466,655],[461,664],[451,668],[440,668],[431,674],[421,670],[414,661],[405,663],[400,672],[391,678],[383,685],[377,695],[368,691],[361,682],[354,673],[345,678],[336,684],[326,688],[319,697],[310,695],[300,690],[290,686],[279,684],[269,684],[262,693],[255,701],[247,698],[243,688],[237,679],[226,677],[217,670],[208,675],[200,683],[192,690],[186,681],[180,671],[170,668]],[[170,668],[177,677],[181,688],[191,693],[202,695],[212,702],[221,708],[232,712],[238,722],[242,733],[250,740],[261,741],[272,746],[282,751],[293,753],[304,755],[311,764],[316,774],[326,780],[337,782],[348,785],[359,788],[371,786],[381,790],[389,797],[400,802],[410,808],[421,812],[432,816],[443,815],[454,811],[464,814],[473,821],[485,823],[496,826],[507,830],[518,831],[528,826],[538,821],[549,825],[560,828]],[[560,828],[549,831],[540,836],[533,845],[524,852],[518,861],[511,870],[500,869],[490,865],[481,871],[472,879],[462,882],[453,888],[446,898],[436,901],[425,898],[415,895],[404,896],[393,900],[382,902],[372,906],[365,914],[358,924],[348,924],[338,918],[330,924],[336,925],[345,920],[354,927],[364,932],[375,933],[386,937],[396,942],[407,941],[416,934],[426,931],[437,934],[448,934],[459,933],[469,937],[479,933],[482,923],[486,912],[496,907],[504,900],[513,893],[524,891],[534,887],[537,876],[537,865],[539,855],[547,846],[553,837],[560,828]]]}, ca = $('.carte');
  if (ca) (function () {
    var plan = $('.plan', ca), mo = $('.c-moto', ca), dit = $('.c-dit', ca), cur = $('.c-cur', ca), tr = $$('.c-t', ca), li = $$('.jours>li'), prof = $('.prof'), pm = prof && $('.p-moto', prof), P = [], s = 0, but = 0, vit = 0, tire = false, touche = false, jour = -1, demo = 0, ALT = JSON.parse(ca.dataset.alt);
    CARTE.j.forEach(function (q, j) { q.forEach(function (c, i) { P.push([c[0], c[1], j + i / (q.length - 1)]); }); });
    var cum = [0]; for (var i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.max(.01, Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))); var LT = cum[cum.length - 1];
    function idx(s) { var a = 0, b = P.length - 1; while (b - a > 1) { var m = (a + b) >> 1; P[m][2] <= s ? a = m : b = m; } return a; }
    function pos(s) { s = lim(s, 0, 6); var a = idx(s), A = P[a], B = P[a + 1] || A, f = B[2] > A[2] ? (s - A[2]) / (B[2] - A[2]) : 0; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, B[0] - A[0], B[1] - A[1]]; }
    function dessine() {
      var c = pos(s), k = plan.clientWidth / 1000; mo.style.transform = 'translate3d(' + (c[0] * k).toFixed(1) + 'px,' + (c[1] * k).toFixed(1) + 'px,0)'; if (Math.abs(c[2]) > .8) mo.style.setProperty('--s', c[2] < 0 ? -1 : 1);
      tr.forEach(function (e, j) { var o = lim(s - j, 0, 1); e.style.strokeDashoffset = (1 - o).toFixed(4); e.style.opacity = o <= 0 ? 0 : j === Math.min(5, Math.ceil(s) - 1) ? 1 : .55; }); cur.value = s; cur.style.setProperty('--v', (s / 6 * 100).toFixed(2) + '%');
      if (prof) { var q = lim(s / 3, 0, 1); prof.style.setProperty('--q', (q * 100).toFixed(2) + '%'); var z = q * 6, a = Math.min(5, z | 0); pm.style.left = 'clamp(31px,' + q * 100 + '%,calc(100% - 31px))'; pm.style.bottom = (ALT[a] + (ALT[a + 1] - ALT[a]) * (z - a)) + '%'; }
      var j = s < .02 ? 0 : Math.min(5, Math.ceil(s - .001) - 1); if (j !== jour) { jour = j; li.forEach(function (l, i) { l.classList.toggle('ici', i === j); l.classList.toggle('fait', i < j); }); dit.innerHTML = '<b>' + $('b', li[j]).textContent + '</b> ' + $('span', li[j]).firstChild.textContent; dit.classList.remove('neuf'); void dit.offsetWidth; dit.classList.add('neuf'); } ca.classList.toggle('fini', s > 5.9);
    }
    function vise(e) {   /* point du trajet le plus proche du doigt, sans sauter d'un jour à l'autre */
      var r = plan.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 1000, y = (e.clientY - r.top) / r.height * 1000, c0 = cum[idx(but)], best = 1e9, bi = -1;
      for (var i = 0; i < P.length; i++) { var dl = cum[i] - c0; if (dl < -190 || dl > 230) continue; var d = Math.hypot(P[i][0] - x, P[i][1] - y) + (dl < 0 ? -dl * .10 : dl * .015); if (d < best) { best = d; bi = i; } } if (bi >= 0) but = P[bi][2];
    }
    plan.addEventListener('pointerdown', function (e) {
      touche = true; demo = 2; var r = plan.getBoundingClientRect(), c = pos(s), d = Math.hypot((e.clientX - r.left) - c[0] * r.width / 1000, (e.clientY - r.top) - c[1] * r.width / 1000);
      if (e.target.closest('.c-moto') || d < 46) { tire = true; plan.setPointerCapture(e.pointerId); ca.classList.add('tire'); e.preventDefault(); }
      else { var x = (e.clientX - r.left) / r.width * 1000, y = (e.clientY - r.top) / r.width * 1000, b = 60, bi = -1; P.forEach(function (q, i) { var v = Math.hypot(q[0] - x, q[1] - y) + Math.abs(q[2] - s) * .5; if (v < b) { b = v; bi = i; } }); if (bi >= 0) but = P[bi][2]; }
    });
    plan.addEventListener('pointermove', function (e) { if (tire) vise(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { plan.addEventListener(n, function () { tire = false; ca.classList.remove('tire'); }); });
    mo.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
    cur.addEventListener('input', function () { touche = true; demo = 2; but = s = +cur.value; dessine(); }); li.forEach(function (l, j) { l.addEventListener('click', function () { touche = true; demo = 2; but = j + 1; }); });
    dessine(); new ResizeObserver(dessine).observe(plan);
    tic(ca, function (t, dt) { if (!demo) { var r = plan.getBoundingClientRect(); if (r.top < innerHeight * .62 && r.bottom > innerHeight * .3) demo = 1; } if (demo === 1) { but = Math.min(1, but + dt * .42); if (but >= 1) { demo = 2; ca.classList.add('invite'); } } if (Math.abs(but - s) < .0004) return; s += lim((but - s) * vers(tire ? 16 : 5, dt), -dt * 2.6, dt * 2.6); if (Math.abs(but - s) < .0004) s = but; dessine(); });
  })();

  /* ---------- le soir : la nuit tombe sur leur moto garée, le phare s'allume et éclaire le bouton ---------- */
  var ph = $('.phare'), fin = $('.contact');
  if (ph) {
    var so = $('.soir', fin), sc = $('.scn', fin), prevu = false;
    new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { ph.classList.add('allume'); fin.classList.add('nuit'); o.disconnect(); } }, { threshold: .5 }).observe(so);
    addEventListener('scroll', function () { if (prevu) return; prevu = true; requestAnimationFrame(function () { prevu = false; var r = so.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) sc.style.transform = 'translate3d(0,' + ((lim((innerHeight - r.top) / (innerHeight + r.height), 0, 1) - .5) * 4).toFixed(2) + '%,0)'; }); }, { passive: true });
  }

  /* ---------- arrivées : seulement ce qui est encore sous l'écran ---------- */
  var arr = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('la'); arr.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  $$('main .sec h2,main .dark h2,.rentband h2,.head p,.big li,.serv img,.duo>img,.rentband>img,.bleed img,.mosaic img,.facts p,.three>div,.who,.dep').forEach(function (e) {
    if (e.closest('.raid') || e.getBoundingClientRect().top < innerHeight) return; var f = [].indexOf.call(e.parentElement.children, e); if (/^(LI|P)$/.test(e.tagName)) e.style.setProperty('--d', Math.min(f, 6) * .06 + 's'); e.classList.add('av'); arr.observe(e);
  });
})();
