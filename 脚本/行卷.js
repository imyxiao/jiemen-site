// 目录、内页、展画共用一条浏览记录。同一卷内翻页只换地址，退回时保留来处的筛选与滚动。
(() => {
  const chapters = ['home', 'records', 'sayings', 'map', 'library', 'trial', 'rank', 'love', 'arts'];
  const chapterIndex = key => window.JMTian?.matches(key) ? 6 : chapters.indexOf(key);
  const chapterKey = n => n === 6 && window.JMTian ? JMTian.key() : chapters[n];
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
  const url = (key) => 'https://jered.men/' + (build ? '?v=' + build : '') + '#' + key;
  let here,
    restoring = false,
    rendered,
    returning;
  // history.go 是异步的。回退途中若已打开另一页，保留新的选择。
  function returned() {
    if (!returning) return false;
    const { source, target, direct } = returning;
    if (direct && hash() === direct) {
      // 个别浏览器先派发直达的 hashchange，稍后才完成旧的 history.go。
      // 若浏览器已经取消了回退，仍须打开直达页。
      const pending = returning;
      setTimeout(() => {
        if (returning !== pending || hash() !== direct) return;
        returning = null;
        restore();
      }, 160);
      return true;
    }
    returning = null;
    if (hash() !== target) return false;
    // 先收到直达地址的 popstate，随后才到旧卷的回退。让 restore 按新地址开卷。
    if (direct && here === source) {
      try {
        history.pushState(null, '', '#' + direct);
      } catch {}
      return false;
    }
    if (source === here) return false;
    const trail = source.trail.slice(0, source.trail.lastIndexOf(target) + 1);
    mark(here.key, here.layer, here.layer === 'chapter' ? [] : trail, false);
    return true;
  }
  function mark(key, layer, trail, replace) {
    here = { key, layer, base: tab, trail, section: chapterKey(tab) };
    const next = location.href.split('#')[0] + '#' + key;
    try {
      const state = { jm: here };
      if (replace && key === 'directory' && history.state?.jm?.key === key) {
        state.directory = history.state.directory;
      }
      history[replace ? 'replaceState' : 'pushState'](state, '', next);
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
    if (layer === 'chapter') {
      const sameList = here.layer === 'chapter' && tab === 6 && here.base === tab &&
        key.split('-')[0] === here.key.split('-')[0];
      if (sameList && key.startsWith('gazette')) {
        const before = JMNews.parse(here.key);
        const next = JMNews.parse(key);
        const swap = before?.page === 'me' && next?.page === 'me' && before.d.no === next.d.no;
        return mark(key, layer, [], swap);
      }
      return mark(key, layer, [], sameList);
    }
    if ((key === 'films' || (key === 'gallery' && here.layer === 'painting')) && here.trail.at(-1) === key)
      return retreat(key, layer);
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
      else if (here.layer !== 'panel' && here.trail.includes('directory')) retreat('directory', 'panel');
      else retreat(chapterKey(tab), 'chapter');
    }
  }
  window.JMNav = {
    go,
    visit(key) {
      const index = chapterIndex(key);
      if (index >= 0) {
        if (pane.open) closePane();
        const within = tab === 6 && index === 6;
        switchTab(index, !within, key);
        if (within) {
          const gate = $('#tjGate');
          const top = gate.getBoundingClientRect().top;
          if (top < ($('.mastHead').offsetHeight || $('header').offsetHeight)) {
            gate.scrollIntoView({ block: 'start', behavior: 'instant' });
          }
        }
      } else if (JMStage.matches(key)) JMStage.open(key, true);
      else read(key);
    },
    panel,
    closed,
    seal() {
      try {
        history.pushState({ jm: here, seal: true }, '', location.href);
      } catch {}
    },
    tab: (n) => go(chapterKey(n), 'chapter'),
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
  // 同游图有独立弹层并截断冒泡。换栏先收起旧目录，返回仍交给原有的行卷记录。
  document.addEventListener('click', e => {
    const link = e.target.closest('.jaNav a');
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    const key = link.hash.slice(1);
    if (key === here.key) return;
    if (pane.open) closePane();
    if ($('#jmGallery').open) JMStage.clear();
    // 从目录跳入画目时，收卷应回目录；明确点列传则直接回问情谱。
    if (key === 'love' && tab === 7 && !here.trail.includes('directory')) return;
    JMNav.visit(key);
  }, true);
  function read(key) {
    const [name, value, page] = key.split('-');
    const i = Number(value) - 1;
    const p = people.find((person) => String(person.uid) === value);
    if (/^(court|translate|mirror|romance)(-|$)/.test(key)) return JMFun.open(key);
    if (/^(parallel|portraits|portrait-[0-9]+|folios|folio-[0-9]+)$/.test(key)) return JMPortraitBook.open(key);
    if (key === 'threads' || /^thread-[a-z]+$/.test(key)) return JMRead.open(key);
    if (key === 'directory') return JMGuide.open();
    if (key === 'quotes') return JMQuotes.open();
    if (/^quote-[a-z\d-]+$/i.test(key)) return JMQuotes.open(key.slice(6));
    if (key === 'photo') return photograph();
    if (key === 'lessons') return studyList();
    if (key === 'drama') return JMPlay.list();
    const river = /^river([1-9]\d*)(?:-([1-9]\d*))?(?:-art([1-9]\d*))?$/.exec(key);
    if (river) {
      const r = +river[1] - 1, n = +(river[2] || 1) - 1, picture = +(river[3] || 1) - 1;
      if (archive.heroines[r]?.stages[n] && picture < JMAlbums.count(r)) JMRiver(r, false, n, picture);
      return;
    }
    if (page !== undefined || !/^\d+$/.test(value)) return;
    switch (name) {
      case 'peak':
        if (window.JMPeaks?.has(value)) JMPeaks.open(value);
        break;
      case 'ming':
        if (p && window.JMTian?.has(p.i)) JMMing.open(p.i);
        break;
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
    if (/^(parallel|river|letter|drama|romance|folio|gallery$|painting-)/.test(key)) return 7;
    if (/^(court|mirror)/.test(key)) return 5;
    if (/^translate/.test(key)) return 2;
    if (/^(record|night)/.test(key)) return 1;
    if (/^(book|lesson)/.test(key)) return 4;
    if (/^omen/.test(key)) return 3;
    if (/^(ming|peak)-/.test(key)) return 6;
    if (/^(scroll|mv-)/.test(key)) return 8;
    return 0;
  }
  function restore() {
    const key = hash();
    const prior = history.state?.jm;
    const saved = prior?.key === key && chapters[prior.base] ? prior : null;
    const n = chapterIndex(key);
    const base = n >= 0 ? n : (saved?.base ?? background(key));
    const gallery =
      key === 'gallery' || (/^painting-\d+$/.test(key) && archive.outings.some((a) => a.id === +key.slice(9)));
    restoring = true;
    rendered = null;
    try {
      if (!gallery || !$('#jmGallery').open) JMStage.clear();
      if ($('#jmReader')?.open && !key.startsWith('scroll-')) $('#jmReader').close();
      const section = n === 6 ? key : (saved?.section || (key.startsWith('ming-') ? 'ledger' : key.startsWith('peak-') ? 'peaks' : 'rank'));
      if (tab !== base || (base === 6 && chapterKey(6) !== section)) switchTab(base, false, section);
      if (gallery && ($('#jmGallery').open || (pane.open && saved?.trail.includes(currentPane?.route)))) {
        JMArt.open(+key.slice(9) || 0);
      } else if (pane.open && currentPane?.route === key) {
        panel(key, true);
      } else if (pane.open && frames[frames.length - 1]?.route === key) {
        backPane();
      } else {
        if (pane.open) closePane();
        if (n >= 0) rendered = { key, layer: 'chapter' };
        else if (JMStage.matches(key)) JMStage.open(key);
        else read(key);
      }
      const target = rendered || { key: chapterKey(base), layer: 'chapter' };
      // 已在正确历史项时沿用它，避免极速翻卷触发 WebKit 的 History 写入上限。
      if (saved?.key === target.key && saved.layer === target.layer && saved.base === tab) here = saved;
      else mark(target.key, target.layer, saved?.trail || [], true);
    } finally {
      restoring = false;
    }
  }
  // 方印位于女君传或画卷之上，返回时只合上方印，保留原卷和阅读位置。
  const gate = $('#jmGate');
  gate.addEventListener('close', () => {
    if (!gate.open && history.state?.seal) history.back();
  });
  addEventListener('popstate', (event) => {
    if (returning && !event.state?.jm && hash() !== returning.target && hash() !== returning.source.key) {
      returning.direct = hash();
    }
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
