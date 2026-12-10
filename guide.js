// "What can the app do?": English / German switch, and films that play only while they are in view.
(() => {
  const data = JSON.parse(document.getElementById('guide-data').textContent);
  const items = [...document.querySelectorAll('.g-item')];
  const byId = Object.fromEntries(data.features.map((f) => [f.id, f]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  let lang = 'en';

  const store = { get() { try { return localStorage.getItem('guideLang'); } catch (e) { return null; } },
                  set(v) { try { localStorage.setItem('guideLang', v); } catch (e) {} } };

  function play(v) {
    const p = v.play();
    if (p && p.catch) p.catch(() => v.parentElement.classList.add('is-paused'));
  }

  function setLang(l, save) {
    if (!data.ui[l]) l = 'en';
    lang = l;
    const ui = data.ui[l];
    document.documentElement.lang = l;
    // Links back to the home page go to the German home page when German is on.
    document.querySelectorAll('a[href]').forEach((el) => { const h = el.getAttribute('href').match(/^(?:index\.html|de\/)(#.*)?$/); if (h) el.setAttribute('href', (l === 'de' ? 'de/' : 'index.html') + (h[1] || '')); });
    const legal = { footPrivacy: ['privacy.html', 'de/datenschutz.html'], footLegal: ['legal.html', 'de/impressum.html'] };
    Object.keys(legal).forEach((k) => document.querySelectorAll('[data-t="' + k + '"]').forEach((el) => el.setAttribute('href', legal[k][l === 'de' ? 1 : 0])));
    document.title = ui.doc;
    document.querySelectorAll('[data-t]').forEach((el) => { if (ui[el.dataset.t] != null) el.textContent = ui[el.dataset.t]; });
    document.querySelectorAll('[data-t-html]').forEach((el) => { el.innerHTML = ui[el.dataset.tHtml]; });
    document.querySelectorAll('[data-t-label]').forEach((el) => el.setAttribute('aria-label', ui[el.dataset.tLabel]));
    document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    document.querySelectorAll('.g-jump b[data-f]').forEach((b) => { b.textContent = byId[b.dataset.f][l].title; });
    items.forEach((it) => {
      const f = byId[it.dataset.id][l];
      it.querySelector('.g-h').textContent = f.title;
      it.querySelector('.g-line').textContent = f.line;
      const ol = it.querySelector('.g-steps');
      ol.replaceChildren(...f.steps.map((s) => Object.assign(document.createElement('li'), { textContent: s })));
      const v = it.querySelector('video');
      if (v && f.film) {
        const base = 'assets/guide/' + f.film.replace(/\.mp4$/, '');
        if (!v.getAttribute('src').endsWith(f.film)) {
          v.poster = base + '.jpg';
          v.src = base + '.mp4';
          if (visible.has(v) && !calm.matches && !v.dataset.held) play(v);
        }
        v.setAttribute('aria-label', ui.film + ' ' + f.title);
      }
    });
    if (save) {
      store.set(l);
      const u = new URL(location.href);
      u.searchParams.set('lang', l);
      history.replaceState(null, '', u);
    }
  }

  document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang, true)));

  const videos = [...document.querySelectorAll('.g-film video')];
  videos.forEach((v) => {
    const box = v.parentElement;
    box.tabIndex = 0;
    box.setAttribute('role', 'button');
    v.addEventListener('play', () => box.classList.remove('is-paused'));
    v.addEventListener('pause', () => box.classList.add('is-paused'));
    const toggle = () => {
      if (v.paused) { delete v.dataset.held; play(v); } else { v.dataset.held = '1'; v.pause(); }
    };
    box.addEventListener('click', toggle);
    box.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); } });
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((list) => list.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting) {
        visible.add(v);
        if (!calm.matches && !v.dataset.held) play(v);
      } else {
        visible.delete(v);
        delete v.dataset.held;
        if (!v.paused) v.pause();
      }
    }), { threshold: 0.5 });
    videos.forEach((v) => io.observe(v));
  }

  const asked = new URLSearchParams(location.search).get('lang');
  const start = asked || store.get() || 'en';
  if (start !== 'en') setLang(start, false);
})();
