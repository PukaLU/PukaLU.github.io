// Scena vie: focul, eroul și strigoii care se apropie când focul scade. window.Scena(canvas, { joc }) pornește una; .lemn() aruncă un lemn în foc.
// Lumea e cea din grafica de prezentare: x -484…1564, pământul la 905, eroul la 418, focul la 650. Imaginile: joc-nou/promovare/site/straturi.js.
(function () {
  const aici = document.currentScript.src.replace(/[^/]*$/, ''), incet = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const poza = n => new Promise((da, nu) => { const i = new Image(); i.onload = () => da(i); i.onerror = nu; i.src = aici + 'img/' + n + '.webp'; });
  const lumina = (cul, m = 128) => { const k = document.createElement('canvas'); k.width = k.height = m; const c = k.getContext('2d'), g = c.createRadialGradient(m / 2, m / 2, 0, m / 2, m / 2, m / 2); g.addColorStop(0, `rgba(${cul},1)`); g.addColorStop(0.35, `rgba(${cul},.42)`); g.addColorStop(1, `rgba(${cul},0)`); c.fillStyle = g; c.fillRect(0, 0, m, m); return k; };
  // o copie întunecată a unei planșe, pentru cei din spate
  const umbrit = (i, cul) => { const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const c = k.getContext('2d'); c.drawImage(i, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = cul; c.fillRect(0, 0, k.width, k.height); return k; };
  let bucati;
  const incarca = () => (bucati ??= Promise.all(['fundal', 'foc', 'vatra', 'strigoi1', 'strigoi2', 'erou', 'frunze'].map(poza)).then(([fundal, foc, vatra, s1, s2, erou, frunze]) => ({ fundal, foc, vatra, s1, s2, erou, frunze, u1: umbrit(s1, 'rgba(12,42,78,.86)'), u2: umbrit(s2, 'rgba(12,42,78,.86)'), cald: lumina('255,130,45'), rosu: lumina('255,52,20'), abur: lumina('120,205,220') })));

  window.Scena = function (cv, { joc = true, sus = 0.36 } = {}) {
    const c = cv.getContext('2d'), pl = matchMedia('(pointer: coarse)').matches; let B, W = 0, H = 0, vazut = false, cadru = 0, ultim = 0, T = 0;
    const S = { f: 0.8, aprins: 0, tinta: null }, lemne = [], jar = [];
    // d: din ce parte vine; la = unde se oprește când focul e aproape stins; z = mărimea; fund = e în spate, în umbră
    const cete = [{ d: 1, k: 's1', la: 130, z: 1, f: 0 }, { d: -1, k: 's2', la: 985, z: 1.03, f: 4 }, { d: 1, k: 'u2', la: 30, z: 0.72, f: 2, fund: 1 }, { d: -1, k: 'u1', la: 1110, z: 0.74, f: 7, fund: 1 }].map(s => ({ ...s, x: null, r: 0 }));
    const marime = () => { const r = cv.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, pl ? 1.5 : 1.75); W = r.width; H = r.height; cv.width = Math.round(W * q); cv.height = Math.round(H * q); c.setTransform(q, 0, 0, q, 0, 0); if (B) deseneaza(0); };

    function deseneaza(dt) {
      if (!W || !H) return; T += dt; const jos = Math.max(joc ? 118 : 64, H * 0.15), gy = H - jos, bg = Math.max(W / 2048, gy / 905, H / 1000), fs = Math.min(W / 1000, (H * (1 - sus) - jos) / 640), cx = W / 2, X = x => cx + (x - 575) * fs, Y = y => gy + (y - 905) * fs;
      // focul scade încet; după aruncare crește repede
      if (joc && dt) S.f = Math.max(0.2, S.f - dt * 0.034); S.aprins = Math.max(0, S.aprins - dt * 1.6); const f = clamp(S.f, 0, 1), pal = 0.94 + 0.04 * Math.sin(T * 11) + 0.03 * Math.sin(T * 17 + 1);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#0a1a33'; c.fillRect(0, 0, W, H); const bw = 2048 * bg, bx = cx - 1090 * bg + Math.sin(T * 0.12) * 5; c.drawImage(B.fundal, clamp(bx, W - bw, 0), gy - 905 * bg, bw, 1000 * bg); { const y = gy + 6 * bg; c.drawImage(B.fundal, 0, 911, 2048, 89, clamp(bx, W - bw, 0), y, bw, H - y); }
      c.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { const w = 900 * bg, x = ((i * 0.27 * W + T * (7 + i * 3)) % (W + w)) - w; c.globalAlpha = 0.09 + 0.04 * Math.sin(T * 0.4 + i); c.drawImage(B.abur, x, gy - (330 - i * 45) * bg, w, 260 * bg); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      const personaj = (img, i, [x0, y0, w, h], ox, x, y, z, d, dy = 0) => { const pw = Math.round(w * 0.56), ph = Math.round(h * 0.56); c.save(); c.translate(X(x), Y(y) + dy); c.scale(d * z * fs, z * fs); c.drawImage(img, (i % 5) * pw, Math.floor(i / 5) * ph, pw, ph, x0 - ox, y0 - 927, w, h); c.restore(); };
      const du = v => { const u = v % 18; return Math.floor(u < 9 ? u : 18 - u); }, marg = W / 2 / fs;
      const strigoi = s => { const afara = 575 - s.d * (marg + 60), t = clamp((0.95 - f) / 0.72, 0, 1), tel = afara + (s.la - afara) * Math.min(1, 0.28 + 0.72 * t); if (s.x === null) s.x = tel; const v = clamp((tel - s.x) * 1.4, S.aprins > 0 ? -420 : -70, S.aprins > 0 ? 420 : 70); s.x += v * dt; const merge = Math.min(1, Math.abs(v) / 40), dy = -Math.abs(Math.sin(T * 5 + s.f)) * 7 * merge * fs;
        personaj(B[s.k], du(T * 7 + s.f), [-330, 250, 560, 720], -130, s.x, 927, s.z, s.d, dy);
        // ochii ard deasupra oricărui întuneric
        c.globalCompositeOperation = 'lighter'; const cl = Math.sin(T * 0.9 + s.f * 2) > 0.985 ? 0.1 : 1; for (const [ex, ey] of [[99, -553], [130, -551]]) { const q = (s.fund ? 58 : 66) * s.z * fs * (1 + 0.1 * Math.sin(T * 6 + s.f)), px = X(s.x) + s.d * ex * s.z * fs, py = Y(927) + ey * s.z * fs + dy; c.globalAlpha = 0.9 * cl; c.drawImage(B.rosu, px - q / 2, py - q / 2, q, q); c.globalAlpha = cl; c.fillStyle = '#ffd9b0'; c.beginPath(); c.arc(px, py, 3.2 * s.z * fs, 0, 7); c.fill(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; };
      for (const s of cete) if (s.fund) strigoi(s);
      const noapte = () => { c.fillStyle = `rgba(3,8,28,${(1 - f) * 0.42})`; c.fillRect(0, 0, W, H); }; noapte();
      for (const s of cete) if (!s.fund) strigoi(s);
      const cald = (r, a, y = 760) => { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * pal; c.drawImage(B.cald, X(650) - r * fs, Y(y) - r * fs, r * 2 * fs, r * 2 * fs); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }; cald(720 * (0.6 + 0.5 * f), 0.16 + 0.3 * f + 0.25 * S.aprins);
      c.drawImage(B.vatra, X(380), Y(720), 540 * fs, 290 * fs);
      personaj(B.erou, du(T * 6), [160, 190, 500, 790], 418, 418, 939 - 12, 1, 1);
      // focul: 24 de cadre pe fond negru, adunate la imagine
      const z = 0.42 + 0.72 * f + 0.22 * S.aprins, i = Math.floor(T * 12) % 24; c.globalCompositeOperation = 'screen'; c.save(); c.translate(X(650), Y(909)); c.scale(fs * (0.7 + 0.3 * z), fs * z); c.drawImage(B.foc, (i % 6) * 320, Math.floor(i / 6) * 340, 320, 340, -320, -609, 640, 680); c.restore(); c.globalCompositeOperation = 'source-over';
      for (let q = lemne.length; q--;) { const l = lemne[q]; l.t += dt / 0.62; if (l.t >= 1) { lemne.splice(q, 1); S.f = Math.min(1, S.f + 0.36); S.aprins = 1; for (let n = 0; n < 34; n++) jar.push(scanteie(1)); continue; } const x = l.x + (650 - l.x) * l.t, y = 560 + 330 * l.t - 560 * l.t * (1 - l.t); c.save(); c.translate(X(x), Y(y)); c.rotate(l.t * 7 * l.s); c.scale(fs, fs); c.fillStyle = '#150c14'; c.beginPath(); c.roundRect(-64, -21, 128, 42, 20); c.fill(); c.fillStyle = '#7a5236'; c.beginPath(); c.roundRect(-58, -15, 116, 30, 14); c.fill(); c.fillStyle = '#e8b477'; c.beginPath(); c.ellipse(48, 0, 9, 14, 0, 0, 7); c.fill(); c.restore(); }
      // scânteile
      if (dt && jar.length < 90 && Math.random() < dt * (10 + 26 * f)) jar.push(scanteie(0)); c.globalCompositeOperation = 'lighter'; for (let q = jar.length; q--;) { const s = jar[q]; s.t += dt / s.v; if (s.t >= 1) { jar.splice(q, 1); continue; } s.x += (s.vx + Math.sin(T * 3 + s.k) * 40) * dt; s.y += s.vy * dt; const m = s.r * fs * 7; c.globalAlpha = (1 - s.t) * 0.95; c.drawImage(B.cald, X(s.x) - m / 2, Y(s.y) - m / 2, m, m); c.fillStyle = '#ffe2a8'; c.fillRect(X(s.x) - s.r * fs / 2, Y(s.y) - s.r * fs / 2, s.r * fs, s.r * fs); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      // crengile și ferigile din față, legănate de vânt
      const fz = Math.max(0.42, Math.min(1, W / 1500)) * H / 1040; for (const d of [1, -1]) { c.save(); c.translate(d > 0 ? 0 : W, 0); c.scale(d, 1); c.rotate(0.012 * Math.sin(T * 0.7 + d)); c.drawImage(B.frunze, -12, 0, 640 * fz, H); c.restore(); }
    }
    const scanteie = tare => ({ x: 650 + (Math.random() - 0.5) * 150, y: 860 - Math.random() * 120, vx: (Math.random() - 0.5) * (tare ? 420 : 70), vy: -(120 + Math.random() * (tare ? 520 : 200)), r: 3 + Math.random() * 6, v: 1 + Math.random() * 1.8, t: 0, k: Math.random() * 9 });
    const bucla = t => { cadru = 0; if (!vazut || document.hidden || incet.matches) return; const dt = Math.min(0.05, (t - ultim) / 1000 || 0); ultim = t; deseneaza(dt); cadru = requestAnimationFrame(bucla); }, porneste = () => { if (!cadru && B) { ultim = performance.now(); cadru = requestAnimationFrame(bucla); } };
    new ResizeObserver(marime).observe(cv); new IntersectionObserver(([e]) => { vazut = e.isIntersecting; if (vazut) porneste(); }).observe(cv); document.addEventListener('visibilitychange', porneste); incet.addEventListener('change', porneste);
    incarca().then(b => { B = b; marime(); cv.classList.add('gata'); porneste(); }, () => {});
    return { lemn(x) { if (lemne.length > 3) return; if (incet.matches) { S.f = Math.min(1, S.f + 0.36); cete.forEach(s => { s.x = null; }); if (B) deseneaza(0); return; } lemne.push({ x: x ?? 480, t: 0, s: Math.random() < 0.5 ? -1 : 1 }); }, get foc() { return S.f; }, set foc(v) { S.f = v; }, S };
  };
})();
