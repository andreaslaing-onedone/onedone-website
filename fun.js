// Small details that make the site nicer to use. Everything here is optional:
// the pages work the same without this file.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');

  // 1. "+5 m" floats up from the green button when a task gets checked off
  const count = document.getElementById('count');
  const ok = document.querySelector('.key.ok');
  if (count && ok) {
    const read = () => count.textContent.split('/').map(Number);
    let last = read()[0] || 0;
    new MutationObserver(() => {
      const [n, total] = read();
      if (n > last && !calm.matches) {
        const el = document.createElement('span');
        el.className = 'plus';
        el.setAttribute('aria-hidden', 'true');
        el.textContent = n === total ? 'Day done' : '+5 m';
        ok.parentElement.appendChild(el);
        el.addEventListener('animationend', () => el.remove());
      }
      last = n;
    }).observe(count, { childList: true, characterData: true, subtree: true });
  }

  // 2. Arrow keys and Enter press the three buttons while the demo is on screen
  const keys = document.querySelector('.keys');
  if (keys && 'IntersectionObserver' in window) {
    let visible = false;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.6 }).observe(keys);
    const map = { ArrowLeft: 'back', ArrowRight: 'next', Enter: 'done' };
    document.addEventListener('keydown', (e) => {
      const act = map[e.key];
      const el = document.activeElement;
      const busy = el && el !== document.body && el.matches('input, select, textarea, button, a, summary, video');
      if (!act || !visible || busy || e.metaKey || e.ctrlKey || e.altKey) return;
      const key = keys.querySelector('[data-act="' + act + '"]');
      e.preventDefault();
      key.classList.add('pressed');
      setTimeout(() => key.classList.remove('pressed'), 130);
      key.click();
    });
    const tip = document.querySelector('.demo .caption, .wrist .caption');
    if (tip && hover.matches) tip.insertAdjacentHTML('beforeend', ' <span class="kbd-tip">Try your arrow keys and Enter.</span>');
  }

  // 3. The red progress line draws itself the first time you scroll to it.
  // The line is clipped until then, so we watch the caption right under it.
  const track = document.querySelector('.track');
  const mark = track && (track.nextElementSibling || track.previousElementSibling);
  if (mark && 'IntersectionObserver' in window && !calm.matches) {
    track.classList.add('draw');
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      track.classList.add('in');
      io.disconnect();
    });
    io.observe(mark);
  }

  // 4. The watch in the hero leans toward the pointer
  const hero = document.querySelector('.hero');
  const shot = hero && hero.querySelector('.hero-shot img');
  if (shot && hover.matches && !calm.matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      shot.style.transform = 'perspective(900px) rotateY(' + (x * 7).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)';
    });
    hero.addEventListener('pointerleave', () => (shot.style.transform = ''));
  }

  // 5. The menu marks the section you are reading
  const links = [...document.querySelectorAll('.nav a[href^="#"]:not(.btn)')];
  if (links.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('here', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach((a) => {
      const s = document.querySelector(a.getAttribute('href'));
      if (s) io.observe(s);
    });
  }
})();
