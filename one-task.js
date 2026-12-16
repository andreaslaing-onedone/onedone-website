/* The small "one thing" tool. Lives only in the page: nothing is stored, nothing is sent. */
(() => {
  const box = document.querySelector('.o-tool');
  if (!box) return;
  const T = JSON.parse(box.dataset.text), $ = (s) => box.querySelector(s);
  const write = $('.o-write'), area = $('textarea'), one = $('.o-one'), say = $('.o-say');
  const now = $('.o-now'), task = $('.o-task'), keys = $('.o-keys'), wait = $('.o-wait'), edit = $('.o-edit');
  const later = $('.o-later'), editText = edit.textContent;
  let list = [], finished = 0;

  function show() {
    const left = list.length, end = left === 0;
    write.hidden = true; one.hidden = false;
    now.hidden = keys.hidden = end;
    task.textContent = end ? T.endTitle : list[0];
    const n = end ? finished : left - 1;
    wait.textContent = end ? (n === 1 ? T.end1 : T.endN.replace('{n}', n))
      : n === 0 ? T.wait0 : n === 1 ? T.wait1 : T.waitN.replace('{n}', n);
    later.hidden = left < 2;
    edit.textContent = end ? T.again : editText;
    say.textContent = '';
    one.focus({ preventScroll: true });
  }
  write.addEventListener('submit', (e) => {
    e.preventDefault();
    list = area.value.split('\n').map((x) => x.trim()).filter(Boolean);
    if (!list.length) { say.textContent = T.empty; area.focus(); return; }
    finished = 0;
    show();
  });
  $('.o-done').addEventListener('click', () => { list.shift(); finished++; show(); });
  later.addEventListener('click', () => { list.push(list.shift()); show(); });
  edit.addEventListener('click', () => {
    area.value = list.join('\n');
    one.hidden = true; write.hidden = false;
    area.focus();
  });
})();
