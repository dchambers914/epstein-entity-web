(() => {
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const now = new Date().toLocaleDateString('en-US', {year: 'numeric', month: 'long', day: 'numeric'});
  const set = (k, v) => $('.fill[data-f="' + k + '"]').forEach(e => { e.textContent = v || e.dataset.d; e.classList.toggle('on', !!v); });
  set('date', now);
  $('#you input,#you textarea').forEach(i => i.addEventListener('input', () => set(i.name, i.value.trim())));
  // Plain text with the numbers and bullets the page draws, so a letter still reads right in a web form.
  const plain = (el, pad = '') => {
    let out = '';
    for (const n of el.children) {
      const t = n.tagName;
      if (t === 'OL' || t === 'UL') {
        [...n.children].forEach((li, i) => {
          const c = li.cloneNode(true), sub = [...c.querySelectorAll(':scope > ol, :scope > ul')]; sub.forEach(x => x.remove());
          out += pad + (t === 'OL' ? i + 1 + '. ' : '- ') + c.innerText.trim().replace(/\n+/g, '\n' + pad) + '\n';
          $(':scope > ol, :scope > ul', li).forEach(x => { const w = document.createElement('div'); w.append(x.cloneNode(true)); out += plain(w, pad + '   ').replace(/\n+$/, '\n'); });
        });
        out += '\n';
      } else if (t === 'DIV') out += [...n.querySelectorAll('tr')].map(r => [...r.cells].map(c => c.innerText.trim()).join(' | ')).join('\n') + '\n\n';
      else out += pad + lines(n) + '\n\n';
    }
    return out;
  };
  const lines = n => { const c = n.cloneNode(true); c.querySelectorAll('br').forEach(b => b.replaceWith('\u0001')); c.querySelectorAll('.fill').forEach(f => f.replaceWith(f.textContent.replace(/\n/g, '\u0001'))); return c.textContent.replace(/\s*\n\s*/g, ' ').replace(/\u0001\s*/g, '\n').trim(); };
  $('.copy').forEach(b => b.addEventListener('click', async () => {
    const el = document.getElementById(b.dataset.for), say = b.nextElementSibling, text = plain(el).trim() + '\n';
    const c = el.cloneNode(true); c.querySelectorAll('.fill').forEach(x => x.replaceWith(...x.textContent.split('\n').flatMap((s, i) => i ? [document.createElement('br'), s] : [s])));
    let ok = true;
    try {
      await navigator.clipboard.write([new ClipboardItem({'text/plain': new Blob([text], {type: 'text/plain'}), 'text/html': new Blob([c.innerHTML], {type: 'text/html'})})]);
    } catch { try { await navigator.clipboard.writeText(text); } catch { ok = false; } }
    if (!ok) { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    const left = $('.fill:not(.on)', el).length;
    say.textContent = !ok ? 'Your browser blocked the copy. The letter is selected, so press Ctrl+C or Command+C.' : left ? 'Copied. Fill in the brackets before you send it.' : 'Copied.';
  }));
  const open = () => { const d = location.hash && document.querySelector('details' + location.hash.replace(/[^#\w-]/g, '')); if (d) { d.open = true; d.scrollIntoView(); } };
  addEventListener('hashchange', open); open();
})();
