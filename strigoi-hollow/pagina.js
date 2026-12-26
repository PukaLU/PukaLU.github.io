(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement, linistit = matchMedia('(prefers-reduced-motion: reduce)');
  // limba: aceeași alegere ca pe tot site-ul
  const lb = $('.limba'), arata = () => { const ro = root.dataset.lang === 'ro'; lb.textContent = ro ? 'EN' : 'RO'; lb.setAttribute('aria-label', ro ? 'Switch to English' : 'Schimbă în română'); $('#scena').setAttribute('aria-label', ro ? 'Un băiat cu măciucă păzește focul noaptea, iar strigoii se apropie din pădure' : 'A boy with a cudgel guards a fire at night while strigoi close in from the forest'); };
  lb.addEventListener('click', () => { const l = root.dataset.lang === 'ro' ? 'en' : 'ro'; root.dataset.lang = root.lang = l; try { localStorage.setItem('pukalu-lang', l); } catch (e) { /* rămâne doar pentru pagina asta */ } arata(); }); arata();

  // scena cu focul: butonul sau o atingere oriunde pe ea aruncă un lemn
  const S = window.Scena($('#scena'), { sus: 0.4 }), lemn = $('.lemn'); lemn.addEventListener('click', () => S.lemn()); $('#scena').addEventListener('click', () => S.lemn());
  setInterval(() => lemn.classList.toggle('cheama', S.foc < 0.42), 400);

  // clipurile din joc merg doar cât se văd
  const ochi = new IntersectionObserver(L => L.forEach(({ target: v, isIntersecting: da }) => { if (!da || linistit.matches) return v.pause(); if (!v.src) v.src = `video/${v.dataset.clip}.mp4`; v.play().catch(() => {}); }), { rootMargin: '120px' }); $$('video[data-clip]').forEach(v => ochi.observe(v));

  // anotimpurile: trec singure până alegi tu
  const poze = $$('.poze img'), but = $$('.alege button'); let an = 0, ales = false, seVede = false; const pune = i => { an = i; poze.forEach((p, k) => p.classList.toggle('on', k === i)); but.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
  but.forEach((b, i) => b.addEventListener('click', () => { ales = true; pune(i); })); setInterval(() => { if (seVede && !ales && !linistit.matches) pune((an + 1) % 4); }, 3200);
  // ce cade din cer: petale, puf, frunze, fulgi
  const cv = $('#cade'), c = cv.getContext('2d'), FEL = [['#ffd3e0', 26, 34, 5], ['#fff6c8', 14, 9, 2.4], ['#e08a2e', 34, 52, 8], ['#ffffff', 110, 60, 3.2]], P = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), k: Math.random() })); let rand = 0, ultim = 0;
  const cade = t => { rand = 0; if (!seVede || linistit.matches) return; const dt = Math.min(0.05, (t - ultim) / 1000), w = cv.clientWidth, h = cv.clientHeight, [cul, n, v, m] = FEL[an]; ultim = t; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } c.clearRect(0, 0, w, h); c.fillStyle = cul; for (let i = 0; i < n; i++) { const p = P[i]; p.y += v * (0.6 + p.k) * dt / h; p.x += (Math.sin(t / 900 + p.k * 9) * 14 + 8) * dt / w; if (p.y > 0.86) p.y = -0.02; p.x %= 1; const r = m * (0.6 + p.k); c.beginPath(); if (an === 1 || an === 3) c.arc(p.x * w, p.y * h, r, 0, 7); else c.ellipse(p.x * w, p.y * h, r, r * 0.5, t / 700 + p.k * 9, 0, 7); c.fill(); } rand = requestAnimationFrame(cade); };
  new IntersectionObserver(([e]) => { seVede = e.isIntersecting; if (seVede && !rand) { ultim = performance.now(); rand = requestAnimationFrame(cade); } }).observe($('.poze'));

  // răbojul: cele 21 de crestături se aprind pe rând
  const rb = $('.raboj'); rb.innerHTML = '<i></i>'.repeat(21); const cr = [...rb.children]; new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); cr.forEach((q, i) => setTimeout(() => q.classList.add('on'), linistit.matches ? 0 : 200 + i * 130)); }, { threshold: 0.6 }).observe(rb);
})();
