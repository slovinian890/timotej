(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Glava, meni, gumb na vrh */
  const header = $('#header'), nav = $('#nav'), burger = $('#burger'), top = $('#top');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Zapri meni' : 'Odpri meni');
    document.body.style.overflow = open ? 'hidden' : '';
    onScroll();
  };
  const onScroll = () => {
    header.classList.toggle('is-solid', scrollY > 40 || nav.classList.contains('open'));
    top.classList.toggle('on', scrollY > 900);
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', e => { if (e.target.closest('a')) { setMenu(false); e.target.blur(); } });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); }
  });
  matchMedia('(min-width: 1025px)').addEventListener('change', e => e.matches && setMenu(false));
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  $('#leto').textContent = new Date().getFullYear();

  /* Prikaz ob pomiku */
  const reveal = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach(el => reveal.observe(el));

  /* Menjava besedila */
  const words = $$('.rotator__in > span');
  if (!still) {
    let i = 0;
    setInterval(() => {
      words[i].classList.remove('on');
      i = (i + 1) % words.length;
      words[i].classList.add('on');
    }, 3200);
  }

  /* Zavihki storitev */
  const tabs = $$('[role=tab]');
  const pick = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick(tabs[(i + 1) % tabs.length], true); }
    });
  });
  pick(tabs[0]);
  $$('[data-tab]').forEach(a => a.addEventListener('click', () => pick($('#t-' + a.dataset.tab))));

  /* Aktivni korak */
  const links = $$('#toc a');
  const stepObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('on', l.hash === '#' + e.target.id));
  }), { rootMargin: '-35% 0px -55% 0px' });
  links[0].classList.add('on');
  $$('.step').forEach(s => stepObs.observe(s));

  /* Drsnik primerov */
  const slider = $('#slider'), prev = $('#prev'), next = $('#next');
  const move = dir => slider.scrollBy({ left: dir * (slider.firstElementChild.offsetWidth + 24), behavior: still ? 'auto' : 'smooth' });
  const edges = () => {
    prev.disabled = slider.scrollLeft < 8;
    next.disabled = slider.scrollLeft + slider.clientWidth > slider.scrollWidth - 8;
  };
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  slider.addEventListener('scroll', edges, { passive: true });
  addEventListener('resize', edges);
  edges();

  /* CSRD preverjalnik: pragovi iz direktive (EU) 2026/470 */
  const csrd = $('#csrd'), out = $('#csrd-out');
  const verdict = (cls, title, text) => {
    out.className = 'result ' + cls;
    out.innerHTML = `<h3>${title}</h3><p>${text}</p>`;
  };
  csrd.addEventListener('submit', e => e.preventDefault());
  csrd.addEventListener('change', () => {
    const { eu, emp, rev } = Object.fromEntries(new FormData(csrd));
    const abroad = eu === 'ne';
    $('#f-emp').hidden = abroad;
    $('#l-rev').textContent = abroad ? 'Letni čisti prihodki, ustvarjeni v EU' : 'Letni čisti prihodki od prodaje';
    if (!eu || !rev || (!abroad && !emp)) {
      out.className = 'result';
      out.innerHTML = '<p>Odgovorite še na preostala vprašanja.</p>';
      return;
    }
    if (abroad) {
      return rev === 'l'
        ? verdict('yes', 'Mogoče da', 'Za skupine zunaj EU je poleg prihodkov v EU pomembno še, ali ima hčerinska družba ali podružnica v EU več kot 200 mio € prihodkov.')
        : verdict('no', 'Predvidoma ne', 'Skupina zunaj EU je zavezana le, če v EU ustvari več kot 450 mio € prihodkov.');
    }
    if (emp === 'l' && rev === 'l') return verdict('yes', 'Predvidoma da', 'Presegate oba praga: več kot 1.000 zaposlenih in več kot 450 mio € prihodkov. Preverite še morebitne izjeme za hčerinske družbe.');
    const near = emp === 'l' || rev === 'l' ? 'Presegate enega od pragov, obveznost pa nastopi šele, ko presežete oba.' : 'Obveznost velja za podjetja z več kot 1.000 zaposlenimi in več kot 450 mio € prihodkov.';
    verdict('no', 'Predvidoma ne', near + ' Če podatke zahtevajo kupci ali banke, je primerno prostovoljno poročilo.');
  });

  /* Kopiranje telefonske številke */
  const copyBtn = $('#kopiraj'), copyText = $('span', copyBtn), copyIcon = $('use', copyBtn);
  const copy = async text => {
    if (navigator.clipboard && window.isSecureContext) {
      try { return await navigator.clipboard.writeText(text), true; } catch { /* poskusimo še po starem */ }
    }
    const area = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    copyBtn.focus({ preventScroll: true });
    return ok;
  };
  let copyTimer;
  copyBtn.addEventListener('click', async () => {
    const ok = await copy($('#stevilka').textContent);
    copyText.textContent = ok ? 'Številka kopirana' : 'Kopiranje ni uspelo';
    copyIcon.setAttribute('href', ok ? '#check' : '#copy');
    $('#kopirano').textContent = ok ? 'Telefonska številka je kopirana.' : 'Kopiranje ni uspelo. Številko označite in kopirajte ročno.';
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyText.textContent = 'Kopiraj številko';
      copyIcon.setAttribute('href', '#copy');
      $('#kopirano').textContent = '';
    }, 2500);
  });

  /* Mreža v uvodu: zelene točke so razporejene organsko, modre v rastru, po povezavah tečejo podatki */
  const cv = $('#net'), ctx = cv.getContext('2d');
  const G = '108,195,168', B = '91,184,224';
  let W, H, nodes, edgesList, pulses, raf = 0, seen = true;
  const mouse = { x: -999, y: -999 };
  const build = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    nodes = [];
    const gap = Math.max(84, Math.min(118, W / 14)), split = W * .7;
    for (let y = gap * .4; y < H + gap; y += gap)
      for (let x = split; x < W + gap; x += gap)
        nodes.push({ bx: x, by: y, c: B, r: 3.2 + Math.random() * 2, a: 3, p: Math.random() * 6.3 });
    const want = Math.round(split * H / 15000);
    for (let t = 0, n = 0; n < want && t < 3000; t++) {
      const x = Math.random() * (split - gap * .5), y = Math.random() * H;
      if (nodes.some(o => o.c === G && Math.hypot(o.bx - x, o.by - y) < gap * .72)) continue;
      nodes.push({ bx: x, by: y, c: G, r: 2.4 + Math.random() * 4.2, a: 13, p: Math.random() * 6.3 }); n++;
    }
    edgesList = [];
    nodes.forEach((a, i) => nodes.forEach((b, j) => {
      if (j <= i) return;
      const dist = Math.hypot(a.bx - b.bx, a.by - b.by);
      const max = a.c === B && b.c === B ? gap * 1.05 : a.c !== b.c ? gap * 1.6 : gap * 1.35;
      if (dist < max) edgesList.push([a, b]);
    }));
    pulses = Array.from({ length: Math.min(26, edgesList.length) }, () => ({ e: edgesList[Math.random() * edgesList.length | 0], t: Math.random(), s: .003 + Math.random() * .005 }));
  };
  /* Za besedilom in menijem je mreža bleda, proti desni polna */
  const fade = (x, y) => (W < 1025 ? .6 : Math.max(.13, Math.min(1, (x / W - .4) / .22))) * Math.max(.12, Math.min(1, (y - 60) / 90));
  const draw = time => {
    const t = time / 1000;
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      n.x = n.bx + Math.sin(t * .4 + n.p) * n.a;
      n.y = n.by + Math.cos(t * .33 + n.p * 1.7) * n.a;
      n.h = Math.max(0, 1 - Math.hypot(n.x - mouse.x, n.y - mouse.y) / 190);
    }
    for (const [a, b] of edgesList) {
      const k = fade((a.x + b.x) / 2, (a.y + b.y) / 2) * (.26 + .5 * Math.max(a.h, b.h));
      const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      g.addColorStop(0, `rgba(${a.c},${k})`); g.addColorStop(1, `rgba(${b.c},${k})`);
      ctx.strokeStyle = g; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (const n of nodes) {
      const k = fade(n.x, n.y);
      ctx.fillStyle = `rgba(${n.c},${k * .16})`;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r * (3 + n.h * 2), 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(${n.c},${k * .95})`;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r + n.h * 2, 0, 7); ctx.fill();
    }
    for (const p of pulses) {
      p.t += p.s;
      if (p.t > 1) { p.t = 0; p.e = edgesList[Math.random() * edgesList.length | 0]; }
      const [a, b] = p.e, x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t;
      ctx.fillStyle = `rgba(255,255,255,${fade(x, y) * .9})`;
      ctx.beginPath(); ctx.arc(x, y, 1.9, 0, 7); ctx.fill();
    }
  };
  const loop = time => { draw(time); raf = requestAnimationFrame(loop); };
  const toggle = () => {
    cancelAnimationFrame(raf); raf = 0;
    if (!still && seen && !document.hidden) raf = requestAnimationFrame(loop);
  };
  build(); draw(0); toggle();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; toggle(); }).observe(cv);
  document.addEventListener('visibilitychange', toggle);
  let last = W, wait;
  addEventListener('resize', () => {
    clearTimeout(wait);
    wait = setTimeout(() => {
      if (cv.clientWidth === last && Math.abs(cv.clientHeight - H) < 120) return;
      last = cv.clientWidth; build(); draw(0);
    }, 150);
  });
  $('#vrh').addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  $('#vrh').addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
})();
