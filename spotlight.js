/* ONEdone home 1.6: plays the Buddy and the family-mode sequence once when each comes into view.
   The HTML is written in its end state, so without JavaScript or with reduced motion the page shows the result. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const onView = (el, fn) => {
    if (!('IntersectionObserver' in window)) return fn();
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold: 0.4 });
    io.observe(el);
  };

  // ---------- Buddy: a spoken sentence becomes three tasks ----------
  const bd = document.querySelector('.bd-stage');
  if (bd) {
    const tasks = [...bd.querySelectorAll('.bd-task')], fig = bd.querySelector('.bd-fig');
    const words = bd.querySelectorAll('.bd-bubble .w').length;
    let run = 0;
    const set = (n) => {
      bd.dataset.step = n;
      tasks.forEach((t, i) => { t.classList.toggle('in', n >= i + 2); t.classList.toggle('old', n > i + 2); });
    };
    const play = async () => {
      const me = ++run;
      set(0); await wait(400); if (me !== run) return;
      set(1); await wait(words * 75 + 1000);
      for (let n = 2; n <= 5; n++) { if (me !== run) return; set(n); if (n < 5) await wait(1000); }
    };
    if (!calm) setInterval(() => { fig.classList.add('blink'); setTimeout(() => fig.classList.remove('blink'), 150); }, 4200);
    bd.closest('.spot').querySelector('.replay').addEventListener('click', play);
    if (!calm) { set(0); onView(bd, play); }
  }

  // ---------- Family mode: task, "I'll do it", photo, OK ----------
  const fm = document.querySelector('.fm-stage');
  if (fm) {
    const sec = fm.closest('.spot');
    const $ = (s) => fm.querySelector(s);
    const btns = [...sec.querySelectorAll('.fm-steps button')];
    const P = { compose: $('.p-compose'), check: $('.p-check') };
    const C = { empty: $('.c-empty'), task: $('.c-task'), sent: $('.c-sent'), timer: $('.c-timer') };
    const field = $('.p-text'), caret = $('.caret'), chip = $('.p-chip'), send = $('.p-send'), waitP = $('.p-wait');
    const ok = $('.p-ok'), toast = $('.p-toast'), doIt = $('.c-doit'), clock = $('.c-clock'), fly = $('.fm-fly');
    const devP = $('.fm-parent .fm-dev'), devC = $('.fm-child .fm-dev');
    const TASK = field.dataset.text;
    let run = 0, tick = 0;

    const show = (group, key) => Object.entries(group).forEach(([k, el]) => el.classList.toggle('on', k === key));
    const label = (el, done) => { el.textContent = done ? el.dataset.done : el.dataset.label; };
    const timer = (on) => {
      clearInterval(tick); clock.textContent = '60:00';
      if (!on || calm) return;
      let s = 3600;
      tick = setInterval(() => { s -= 1; clock.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); if (s <= 3530) clearInterval(tick); }, 1000);
    };
    const state = (n) => {
      fm.dataset.step = n;
      btns.forEach((b, i) => { b.classList.toggle('on', i + 1 <= n); b.classList.toggle('now', i + 1 === n); if (i + 1 === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      show(P, n >= 3 ? 'check' : 'compose');
      show(C, n >= 4 ? 'timer' : n === 3 ? 'sent' : n >= 1 ? 'task' : 'empty');
      field.textContent = n >= 1 ? TASK : ''; caret.hidden = n >= 1;
      chip.classList.toggle('sel', n >= 1); label(send, n >= 1); waitP.classList.toggle('on', n === 1 || n === 2);
      label(doIt, n >= 2); doIt.classList.toggle('ghost', n >= 2);
      toast.classList.toggle('on', n >= 4);
      [send, ok, doIt].forEach((b) => b.classList.remove('press'));
      timer(n >= 4);
    };
    const place = () => {
      const a = devP.getBoundingClientRect(), b = devC.getBoundingClientRect(), r = fm.getBoundingClientRect();
      fly.style.left = ((a.left + a.right + b.left + b.right) / 4 - r.left) + 'px';
      fly.style.setProperty('--dx', ((b.left + b.right) / 2 - (a.left + a.right) / 2) / 2 + 'px');
    };
    const flyIt = (html, dir) => {
      place(); fly.innerHTML = html;
      fly.classList.remove('go-r', 'go-l'); void fly.offsetWidth; fly.classList.add(dir > 0 ? 'go-r' : 'go-l');
    };
    const press = async (b) => { b.classList.add('press'); await wait(220); b.classList.remove('press'); };

    const play = async () => {
      const me = ++run, alive = () => me === run;
      fly.classList.remove('go-r', 'go-l');
      state(0); await wait(700);
      for (let i = 1; i <= TASK.length; i++) { if (!alive()) return; field.textContent = TASK.slice(0, i); await wait(55); }
      await wait(250); if (!alive()) return; chip.classList.add('sel');
      await wait(600); if (!alive()) return; await press(send); label(send, true);
      flyIt(fly.dataset.task, 1); await wait(950); if (!alive()) return; state(1);
      await wait(1700); if (!alive()) return; await press(doIt); state(2);
      await wait(1700); if (!alive()) return; await press(doIt);
      flyIt(fly.dataset.photo, -1); await wait(950); if (!alive()) return; state(3);
      await wait(1900); if (!alive()) return; await press(ok);
      flyIt(fly.dataset.minutes, 1); await wait(950); if (!alive()) return; state(4);
    };

    btns.forEach((b, i) => b.addEventListener('click', () => { run++; fly.classList.remove('go-r', 'go-l'); state(i + 1); }));
    sec.querySelector('.replay').addEventListener('click', play);
    addEventListener('resize', place);
    if (calm) state(4); else { state(0); onView(fm, play); }
  }
})();
