// 目录、内页、展画共用一条浏览记录。同一卷内翻页只换地址，退回时保留来处的筛选与滚动。
(() => {
  const chapters = ['home', 'records', 'sayings', 'map', 'library', 'trial', 'rank', 'love', 'arts'];
  const hash = () => location.hash.slice(1) || 'home';
  const share = $('#jmSharePanel');
  const feedback = new WeakMap();
  function resetShare(button) {
    const previous = feedback.get(button);
    if (!previous) return;
    clearTimeout(previous.timer);
    button.textContent = previous.old;
    delete button.dataset.copied;
    feedback.delete(button);
  }
  const build = $('meta[name="jm-build"]').content;
  const url = (key) => 'https://imyxiao.github.io/jiemen-site/' + (build ? '?v=' + build : '') + '#' + key;
  let here,
    restoring = false,
    rendered,
    returning;
  // history.go 是异步的。回退途中若已打开另一页，保留新的选择。
  function returned() {
    if (!returning) return false;
    const { source, target } = returning;
    returning = null;
    if (hash() !== target || source === here) return false;
    const trail = source.trail.slice(0, source.trail.lastIndexOf(target) + 1);
    mark(here.key, here.layer, here.layer === 'chapter' ? [] : trail, false);
    return true;
  }
  function mark(key, layer, trail, replace) {
    here = { key, layer, base: tab, trail };
    const next = location.href.split('#')[0] + '#' + key;
    try {
      history[replace ? 'replaceState' : 'pushState']({ jm: here }, '', next);
    } catch {
      // 某些本地文件浏览器禁用 History API，阅读和复制仍可使用。
    }
  }
  function go(key, layer, replace = false) {
    if (restoring) {
      rendered = { key, layer };
      return;
    }
    if (returning) {
      if (returning.target === key) return;
      here = { key, layer, base: tab, trail: [] };
      return;
    }
    if (key === here.key) return;
    if (layer === 'chapter') return mark(key, layer, [], false);
    if ((key === 'gallery' || key === 'films') && here.trail.at(-1) === key) return retreat(key, layer);
    if (layer !== 'panel' && layer === here.layer && here.key !== 'films') replace = true;
    const trail = replace && here.layer === layer ? here.trail : [...here.trail, here.key];
    mark(key, layer, trail, replace && here.layer === layer);
  }
  function panel(key, replace) {
    resetShare(share);
    if (currentPane) currentPane.route = key;
    share.hidden = !key;
    if (key) go(key, 'panel', replace);
  }
  function retreat(key, layer) {
    if (restoring || here.key !== hash() || here.key === key) return;
    const idx = here.trail.lastIndexOf(key);
    if (idx >= 0 && !returning) {
      returning = { source: here, target: key };
      history.go(idx - here.trail.length);
    } else mark(key, layer, [], true);
  }
  function closed(...layers) {
    if (!restoring && layers.includes(here.layer)) {
      if (pane.open && currentPane?.route) retreat(currentPane.route, 'panel');
      else retreat(chapters[tab], 'chapter');
    }
  }
  window.JMNav = {
    go,
    panel,
    closed,
    seal() {
      try {
        history.pushState({ jm: here, seal: true }, '', location.href);
      } catch {}
    },
    tab: (n) => go(chapters[n], 'chapter'),
    returnPane(key) {
      resetShare(share);
      share.hidden = !key;
      if (key) {
        if (restoring) rendered = { key, layer: 'panel' };
        else retreat(key, 'panel');
      }
    }
  };
  pane.addEventListener('close', () => {
    if (!pane.open) closed('panel');
  });
  function read(key) {
    const [name, value, page] = key.split('-');
    const i = Number(value) - 1;
    const p = people.find((person) => String(person.uid) === value);
    if (/^(court|translate|mirror|romance)(-|$)/.test(key)) return JMFun.open(key);
    if (key === 'quotes') return JMQuotes.open();
    if (/^quote-[a-z\d-]+$/i.test(key)) return JMQuotes.open(key.slice(6));
    if (key === 'photo') return photograph();
    if (key === 'lessons') return studyList();
    if (key === 'drama') return JMPlay.list();
    if (/^river[1-9]\d*(?:-[1-9]\d*)?$/.test(key)) {
      const r = +name.slice(5) - 1,
        n = value ? i : 0;
      if (archive.heroines[r]?.stages[n]) JMRiver(r, false, n);
      return;
    }
    if (page !== undefined || !/^\d+$/.test(value)) return;
    switch (name) {
      case 'member':
        if (p) profile(p.i);
        break;
      case 'lesson':
        if (p) learn(p.i);
        break;
      case 'letter':
        if (p && archive.letters[p.i]) letterBook(p.i);
        break;
      case 'night':
        if (archive.night[i]) nightStory(i);
        break;
      case 'record':
        if (stories[i]) openRecord(i);
        break;
      case 'book':
        if (books[i]) bookView(i);
        break;
      case 'lot':
        if (pool.includes(qs[+value])) draw(qs[+value]);
        break;
      case 'omen':
        JMOmen(i);
        break;
      case 'drama':
        if (archive.drama[i]) JMPlay.show(i);
        break;
      case 'scroll':
        if (archive.artworks[i]) readScroll(i);
        break;
    }
  }
  function background(key) {
    if (/^(river|letter|drama|romance)/.test(key)) return 7;
    if (/^(court|mirror)/.test(key)) return 5;
    if (/^translate/.test(key)) return 2;
    if (/^(record|night)/.test(key)) return 1;
    if (/^(book|lesson)/.test(key)) return 4;
    if (/^omen/.test(key)) return 3;
    if (/^(scroll|mv-)/.test(key)) return 8;
    return 0;
  }
  function restore() {
    const key = hash();
    const prior = history.state?.jm;
    const saved = prior?.key === key && chapters[prior.base] ? prior : null;
    const n = chapters.indexOf(key);
    const base = n >= 0 ? n : (saved?.base ?? background(key));
    const gallery =
      key === 'gallery' || (/^painting-\d+$/.test(key) && archive.outings.some((a) => a.id === +key.slice(9)));
    restoring = true;
    rendered = null;
    try {
      if (!gallery || !$('#jmGallery').open) JMStage.clear();
      if ($('#jmReader')?.open && !key.startsWith('scroll-')) $('#jmReader').close();
      if (tab !== base) switchTab(base, false);
      if (gallery && ($('#jmGallery').open || (pane.open && saved?.trail.includes(currentPane?.route)))) {
        JMArt.open(+key.slice(9) || 0);
      } else if (pane.open && currentPane?.route === key) {
        panel(key, true);
      } else if (pane.open && frames.at(-1)?.route === key) {
        backPane();
      } else {
        if (pane.open) closePane();
        if (n >= 0) rendered = { key, layer: 'chapter' };
        else if (JMStage.matches(key)) JMStage.open(key);
        else read(key);
      }
      const target = rendered || { key: chapters[base], layer: 'chapter' };
      mark(target.key, target.layer, saved?.trail || [], true);
    } finally {
      restoring = false;
    }
  }
  // 方印位于女君传或画卷之上，返回时只合上方印，保留原卷和阅读位置。
  const gate = $('#jmGate');
  gate.addEventListener('close', () => {
    if (!gate.open && history.state?.seal) history.back();
  });
  addEventListener('popstate', () => {
    if (history.state?.seal) gate.showModal();
    else if (gate.open) gate.close();
  });
  addEventListener('hashchange', (e) => {
    if (e.newURL !== location.href || returned()) return;
    restore();
  });
  if (location.hash) restore();
  else {
    here = { key: 'home', layer: 'chapter', base: 0, trail: [] };
    try {
      history.replaceState({ jm: here }, '', location.href);
    } catch {}
  }
  async function copy(link, button) {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const input = document.createElement('textarea');
      input.value = link;
      input.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
      (button.closest('dialog') || document.body).append(input);
      input.select();
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {}
      input.remove();
      button.focus({ preventScroll: true });
      if (!copied) return window.prompt('复制此链接分享', link);
    }
    if (!button.isConnected || button.dataset.copied || link !== url(button.dataset.shareRoute || here.key))
      return;
    const old = button.textContent;
    button.dataset.copied = '1';
    button.textContent = '已复制';
    feedback.set(button, { old, timer: setTimeout(() => resetShare(button), 1600) });
  }
  document.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('[data-share-route]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      copy(url(b.dataset.shareRoute || here.key), b);
    },
    true
  );
})();
