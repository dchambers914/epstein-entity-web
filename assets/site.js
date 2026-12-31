(() => {
  const q = document.getElementById('q'), box = document.getElementById('res');
  // On small screens the chapter list starts closed, so the text comes first.
  const side = document.querySelector('.side details');
  if (side && matchMedia('(max-width:860px)').matches) side.open = false;
  if (!q || !box) return;
  const up = q.dataset.up;
  let idx = null, loading = null, on = -1, timer;
  const esc = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const load = () => loading ||= fetch(up + 'assets/search.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => {
    idx = d.map(s => ({...s, lt: s.t.toLowerCase(), lx: s.x.toLowerCase()}));
  });
  const mark = (s, words) => esc(s).replace(new RegExp('(' + words.map(w => esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi'), '<mark>$1</mark>');
  const show = html => { box.innerHTML = html; box.hidden = false; on = -1; };
  async function run() {
    const text = q.value.trim().toLowerCase();
    if (text.length < 2) { box.hidden = true; return; }
    if (!idx) show('<p>Loading the search…</p>');
    try { await load(); } catch { loading = null; show('<p>The search didn’t load. Reload the page and try again.</p>'); return; }
    if (q.value.trim().toLowerCase() !== text) return;
    const words = [...new Set(text.split(/\s+/))];
    const hits = [];
    for (const s of idx) {
      if (!words.every(w => s.lt.includes(w) || s.lx.includes(w))) continue;
      let score = 0;
      for (const w of words) score += (s.lt.includes(w) ? 20 : 0) + Math.min(s.lx.split(w).length - 1, 8);
      const whole = s.lx.indexOf(text);
      if (s.u && s.lt.includes(text)) score += 80; if (s.lt.includes(text)) score += 40; else if (whole >= 0) score += 15;
      hits.push([score, s, whole]);
    }
    hits.sort((a, b) => b[0] - a[0]);
    if (!hits.length) { show('<p>No section mentions that. Try fewer words, or search the map for a name.</p>'); return; }
    show(hits.slice(0, 12).map(([, s, whole]) => {
      const at = Math.max(0, (whole >= 0 ? whole : Math.max(0, s.lx.indexOf(words.find(w => s.lx.includes(w)) || ''))) - 60);
      const cut = s.x.slice(at, at + 180), end = at + 180 < s.x.length;
      const snip = (at ? '…' + cut.replace(/^\S*\s/, '') : cut).replace(end ? /\s\S*$/ : /$^/, '') + (end ? '…' : '');
      return `<a href="${up}${s.u || 'findings/' + (s.p === 'index' ? '' : s.p + '.html') + '#' + s.a}"><b>${mark(s.t, words)}</b><small>${esc(s.c)}</small><span>${mark(snip, words)}</span></a>`;
    }).join('') + (hits.length > 12 ? `<p>${hits.length - 12} more sections match. Add a word to narrow it down.</p>` : ''));
  }
  q.addEventListener('focus', () => load().catch(() => { loading = null; }));
  q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 140); });
  q.addEventListener('keydown', e => {
    const a = [...box.querySelectorAll('a')];
    if (e.key === 'Escape') { box.hidden = true; return; }
    if (box.hidden || !a.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      a[on]?.classList.remove('on');
      on = (on + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length;
      a[on].classList.add('on'); a[on].scrollIntoView({block: 'nearest'});
    } else if (e.key === 'Enter') { e.preventDefault(); (a[on] || a[0]).click(); }
  });
  box.addEventListener('click', e => { if (e.target.closest('a')) box.hidden = true; });
  document.addEventListener('click', e => { if (!e.target.closest('.find')) box.hidden = true; });
})();
