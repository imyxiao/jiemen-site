// 四处新游共用读写和入口。访客的作答仅存于当前浏览器，分享时只带公开卷名或结局编号。
(() => {
  const local = new Map();
  const slot = (name) => 'jiemen.play.' + name;
  function load(name, fallback) {
    try {
      const raw = local.get(name) ?? localStorage.getItem(slot(name));
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  function save(name, value) {
    try {
      const raw = JSON.stringify(value);
      local.set(name, raw);
      localStorage.setItem(slot(name), raw);
      local.delete(name);
      return true;
    } catch {
      return false;
    }
  }
  async function copy(text, button) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const tmp = document.createElement('textarea');
      tmp.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      tmp.value = text;
      (button?.closest('dialog') || document.body).append(tmp);
      tmp.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {}
      tmp.remove();
      button?.focus({ preventScroll: true });
      if (!ok) {
        window.prompt('长按或选中下方文字复制', text);
        return false;
      }
    }
    toast('已复制');
    return true;
  }

  const entries = [
    [
      'court',
      '杰门刑堂',
      '看完弹幕，你来断案',
      '<path d="M8 36h32l-3 5H11zM14 36v-5h20v5m-13-5v-7m6 7v-7M12 8h9l1 4-6 12-6-12zM27 8h9l2 4-6 12-6-12zM8 25l8-2 8 2q-8 10-16 0Zm16 0 8-2 8 2q-8 10-16 0ZM24 5v20m-15-13 15-4 15 4"/>'
    ],
    [
      'translate',
      '杰语翻译器',
      '一句想你，四种说法',
      '<path d="M9 11h15M10 11a4 4 0 0 0-4 4v22a4 4 0 0 0 4 4h24V26M6 37a4 4 0 0 1 4-4h18m-14-14h7m-7 5h5M40 5l3 3-14 16-5-4zM24 20q-5 3-4 7 5 0 9-3"/>'
    ],
    [
      'mirror',
      '照心鉴',
      '测测你是杰门中的谁',
      '<path d="m24 4 13 6 5 13-5 13-13 6-13-6-5-13 5-13zM18 39l-5 5m17-5 5 5M24 14q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Z"/><circle cx="24" cy="23" r="13"/>'
    ],
    [
      'romance',
      '情缘番外',
      '五段故事，你选结局',
      '<path d="M4 34Q24 4 44 34M5 39q19-27 38 0M10 27v-5m28 5v-5M19 27l-3 10m13-10 3 10M11 42h26M17 38h10M36 15A10 10 0 0 1 23 4a9 9 0 0 0 13 11Z"/>'
    ]
  ];
  const portal = document.createElement('section');
  portal.id = 'jmQuests';
  portal.setAttribute('aria-label', '杰门奇遇');
  portal.innerHTML = entries
    .map(
      ([id, title, line, art]) =>
        '<button data-fun="' +
        id +
        '"><svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">' +
        art +
        '</svg><span><b>' +
        title +
        '</b><small>' +
        line +
        '</small></span>' +
        icon('arrow') +
        '</button>'
    )
    .join('');
  $('#jqPortal').after(portal);
  portal.insertAdjacentHTML(
    'afterend',
    '<button id="jmSayTranslate" data-fun="translate"><b>杰语翻译器</b>  换作杰哥，这话怎么说？ ' +
      icon('arrow') +
      '</button>'
  );
  function open(key) {
    const name = key.split('-')[0];
    const place = {
      court: window.JMCourt,
      translate: window.JMTranslate,
      mirror: window.JMMirror,
      romance: window.JMRomance
    }[name];
    if (!place || !/^(court|translate|mirror|romance)(?:-[1-9]\d{0,11}){0,2}$/.test(key)) return;
    const oldFocus = focusId;
    focusId = -1;
    const before = currentPane;
    place.open(key);
    if (before === currentPane) focusId = oldFocus;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-fun]');
    if (b) open(b.dataset.fun);
  });
  window.JMFun = { load, save, copy, open };
})();
