/* Skupno za vse strani: meni, nežen prikaz ob drsenju, kopiranje številke. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);

  const menu = $('#menu'), nav = $('#nav');
  if (menu) {
    const setMenu = open => {
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', open);
      menu.textContent = open ? 'Zapri' : 'Meni';
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
  }

  /* ko se pokaže en blok, se pokažejo tudi vsi nad njim, zato hitro drsenje ne pusti praznin */
  const blocks = [...document.querySelectorAll('[data-up], .footer')];
  const seen = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    blocks.splice(0, blocks.indexOf(e.target) + 1).forEach(el => { el.classList.add('in'); seen.unobserve(el); });
  }), { rootMargin: '0px 0px -6% 0px' });
  blocks.forEach(el => seen.observe(el));

  const year = $('#leto');
  if (year) year.textContent = new Date().getFullYear();

  const btn = $('#kopiraj'), status = $('#kopirano');
  if (!btn) return;
  const phone = $('#stevilka').textContent;
  const copy = async text => {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch { /* poskusimo še po starem */ }
    }
    const area = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    btn.focus({ preventScroll: true });
    return ok;
  };
  let timer;
  btn.addEventListener('click', async () => {
    const ok = await copy(phone);
    btn.textContent = ok ? 'Številka je kopirana' : 'Kopiranje ni uspelo';
    status.textContent = ok ? 'Telefonska številka je kopirana.' : `Kopiranje ni uspelo. Številka je ${phone}.`;
    clearTimeout(timer);
    timer = setTimeout(() => { btn.textContent = 'Kopiraj številko'; status.textContent = ''; }, 2500);
  });
})();
