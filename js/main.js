/* Prva stran: preverjanje CSRD in roki. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));

  /* ---------- CSRD: pragovi iz direktive (EU) 2026/470 ---------- */
  const csrd = $('#csrd-f');
  const answer = ({ eu, emp, rev }) => {
    if (eu === 'ne') return rev === 'l'
      ? ['Mogoče.', 'Obveznost velja, če ima skupina v EU tudi hčerinsko družbo ali podružnico z več kot 200 mio € prihodkov.']
      : ['Predvidoma ne.', 'Skupina s sedežem zunaj EU je zavezana le, če v EU ustvari več kot 450 mio € čistih prihodkov.'];
    if (emp === 'l' && rev === 'l') return ['Predvidoma da.', 'Presegate oba praga: 1.000 zaposlenih in 450 mio € čistih prihodkov.'];
    if (emp === 'l' || rev === 'l') return ['Predvidoma ne.', 'Presegate enega od pragov. Obveznost nastopi šele, ko sta presežena oba: 1.000 zaposlenih in 450 mio € čistih prihodkov.'];
    return ['Predvidoma ne.', 'Obveznost velja za podjetja, ki imajo povprečno več kot 1.000 zaposlenih in hkrati več kot 450 mio € čistih prihodkov.'];
  };
  csrd.addEventListener('change', () => {
    const data = Object.fromEntries(new FormData(csrd));
    $('#s-emp').hidden = $('#s-vej').hidden = data.eu === 'ne';
    $('#s-eu').hidden = data.eu !== 'ne';
    [$('#odg').textContent, $('#odg-t').textContent] = answer(data);
  });
  csrd.addEventListener('submit', e => e.preventDefault());

  /* ---------- Roki na merilu od januarja 2026 do konca 2027 ---------- */
  const now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const start = Date.UTC(2026, 0, 1), end = Date.UTC(2028, 0, 1);
  const place = t => clamp((t - start) / (end - start));
  const rail = $('#rail');
  $$('li', rail).forEach(li => {
    const time = $('time', li), at = Date.parse(time.dateTime), days = Math.round((at - today) / 864e5);
    const word = days % 100 === 1 ? 'dan' : days % 100 === 2 ? 'dneva' : 'dni';
    time.append(Object.assign(document.createElement('em'), { textContent: days < 0 ? 'že velja' : days === 0 ? 'danes' : `čez ${days} ${word}` }));
    li.classList.toggle('past', days < 0);
    li.style.setProperty('--x', place(at) * 100 + '%');
  });
  $('#danes span').textContent = 'Danes';
  $('#done').style.width = $('#danes').style.left = place(today) * 100 + '%';
})();
