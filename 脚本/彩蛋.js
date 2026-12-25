// 九枚暗印。只把解锁进度记在本机，隐身术与正字术均可当场还原。
(() => {
  'use strict';
  const root = document.getElementById('inner'),
    panel = document.getElementById('panel');
  const shelf = document.getElementById('content'),
    results = document.getElementById('results');
  if (!root || !shelf || window.JMEgg) return;
  const storage = 'jiemen.eggs.v1';
  const seals = [
    ['woof', '989610', '汪', '袖里藏声', '头像', '连点杰哥头像三下，听听是谁叫了三声。', 3],
    ['cloak', '989610', '隐', '隐身有影', '隐身', '帮杰哥在名册里隐身，再去啸月台找找他。', 1],
    ['rich', '51542735', '财', '闽海分金', '算盘', '苏少袖中有一座银库，连拨三回算盘。', 3],
    ['call', '16536', '唤', '五剑唤尊', '佩剑', '连点佩剑五下，帮上海张震岳喊一声师父。', 5],
    ['seal', '5941343', '印', '一印护身', '房管印', '借烟皇的房管印一用，看看印文。', 1],
    ['vow', '142202974', '愧', '问剑问心', '相思剑', '点一下温华的剑，听听他在文文那儿说过什么。', 1],
    ['letter', '1264107', '正', '一尺正音', '戒尺', '点一下CS哥的戒尺，找找藏在人群里的小写 j。', 1],
    ['sweep', '21679303', '扫', '神兵出库', '鎏金净尘帚', '点一下塞克斯的金扫帚，看看十五枚灵石换来了什么。', 1],
    ['ink', '1873302', '墨', '墨隐观微', '墨笔', '点一下观微真人的墨笔。记得下满山往事，记得下执笔人么？', 1]
  ]
    .map(([id, uid, seal, title, prop, hint, steps]) => ({
      id,
      uid,
      seal,
      title,
      prop,
      hint,
      steps,
      p: people.find((p) => p.uid === uid)
    }))
    .filter((x) => x.p);
  const byId = (id) => seals.find((x) => x.id === id);
  const known = () => {
    try {
      const value = JSON.parse(localStorage.getItem(storage) || '[]');
      return new Set(Array.isArray(value) ? value.filter(byId) : []);
    } catch {
      return new Set();
    }
  };
  let found = known(),
    privateMode = false,
    cloak = false,
    letter = false;
  let veil = null,
    audio,
    answerTimer;
  const motionAllowed = () =>
    !document.documentElement.classList.contains('still') &&
    !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const el = (tag, cls, text) => {
    const dom = document.createElement(tag);
    dom.className = cls;
    if (text != null) dom.textContent = text;
    return dom;
  };
  const clicker = (title, cls, run) => {
    const b = el('button', cls, title);
    b.type = 'button';
    b.addEventListener('click', run);
    return b;
  };
  const book = el('dialog', 'jmEggBook');
  let clueSpot, enteringClue = false;
  const fromBook = () => {
    const trail = history.state?.jm?.trail;
    return trail?.[trail.length - 1] === 'eggs';
  };
  function returnLabel() {
    return '← 返回机缘簿 · 已得 ' + found.size + ' / ' + seals.length + ' 印';
  }
  function syncReturn() {
    const button = root.querySelector('.jmEggReturn');
    if (button) button.textContent = returnLabel();
  }
  function revisit() {
    if (fromBook() && window.JMNav) {
      window.JMNav.returnPane('eggs');
    } else window.JMStage.open('eggs');
  }
  book.id = 'jmEggBook';
  book.setAttribute('aria-labelledby', 'jmEggTitle');
  book.innerHTML =
    '<div class="jmEggHead"><h2 id="jmEggTitle">机缘簿</h2><button type="button" aria-label="关闭机缘簿">×</button></div>' +
    '<section class="jmEggBody"><div class="jmEggLead"><div><small>暗印线索簿</small><strong></strong></div>' +
    '<div class="jmEggTrack" aria-hidden="true"></div></div><p>点线索去读小传，照提示点头像或法器。遇上要连点的，手可别停。</p>' +
    '<div class="jmEggList"></div><div class="jmEggToggles"></div><small class="jmEggSave"></small></section>';
  document.body.append(book);
  function drawBook() {
    const count = found.size;
    book.querySelector('strong').textContent =
      count === seals.length ? '九印齐全 · 拾遗有功' : '已得 ' + count + ' / ' + seals.length + ' 印';
    book.querySelector('.jmEggTrack').innerHTML = seals
      .map((item) => '<i' + (found.has(item.id) ? ' class="lit"' : '') + '></i>')
      .join('');
    const list = book.querySelector('.jmEggList');
    list.replaceChildren();
    for (const item of seals) {
      const unlocked = found.has(item.id);
      const b = clicker('', 'jmEggClue' + (unlocked ? ' solved' : ''), () => {
        clueSpot = { id: item.id, top: book.querySelector('.jmEggBody').scrollTop };
        enteringClue = true;
        book.close();
        profile(item.p.i);
        requestAnimationFrame(() => {
          enteringClue = false;
          const target = root.querySelector('[data-egg="' + item.id + '"]');
          if (target) {
            target.focus({ preventScroll: true });
            target.classList.add('jmEggRing');
          }
        });
      });
      b.dataset.clue = item.id;
      const desc = el('span', 'jmEggText');
      desc.append(
        el('b', '', item.title),
        el('span', '', item.hint),
        el('small', '', item.p.title + ' · 访 ' + item.prop + '\u00a0↗')
      );
      b.append(el('span', 'jmEggStamp', unlocked ? item.seal : '？'), desc);
      b.setAttribute('aria-label', (unlocked ? '已得印，' : '未得印，') + item.title + '。' + item.hint + '访' + item.prop);
      list.append(b);
    }
    const switches = book.querySelector('.jmEggToggles');
    switches.replaceChildren();
    if (cloak)
      switches.append(
        clicker('召回杰哥', '', () => {
          setCloak(false);
          drawBook();
        })
      );
    if (letter)
      switches.append(
        clicker('恢复原字', '', () => {
          setLetter(false);
          drawBook();
        })
      );
    book.querySelector('.jmEggSave').textContent = privateMode
      ? '浏览器未开放本地存储，本页仍可集印。'
      : '收集进度只存在这个浏览器里。刷新页面就能解除法术。';
  }
  function open() {
    drawBook();
    if (!book.open) book.showModal();
    const body = book.querySelector('.jmEggBody');
    body.scrollTop = clueSpot?.top || 0;
    if (clueSpot) {
      const clue = book.querySelector('[data-clue="' + clueSpot.id + '"]');
      clue.focus({ preventScroll: true });
      clue.scrollIntoView({ block: 'nearest' });
      clueSpot = null;
    }
  }
  book.querySelector('.jmEggHead button').onclick = () => book.close();
  book.addEventListener('click', (e) => {
    if (e.target === book) book.close();
  });
  book.addEventListener('keydown', (e) => e.stopPropagation());
  book.addEventListener('close', () => document.dispatchEvent(new CustomEvent('jm:end', { detail: 'eggs' })));
  window.addEventListener('storage', (e) => {
    if (e.key === storage) {
      found = known();
      syncReturn();
      if (book.open) drawBook();
    }
  });

  // 保留原始文本节点的值。正字术只动展示，复制、搜索、证据数据始终使用原话。
  const originals = new WeakMap();
  let hasUsedRuler = false;
  function spell(container) {
    if (!letter && !hasUsedRuler) return;
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement?.closest('script,style,textarea,select,input,pre,code,#jmEggBook,.jmEggFX')) continue;
      const text = node.nodeValue;
      if (letter && text.includes('jered')) {
        originals.set(node, text);
        node.nodeValue = text.replaceAll('jered', 'Jered');
      } else if (!letter && originals.has(node)) {
        const before = originals.get(node);
        if (before.replaceAll('jered', 'Jered') === text) node.nodeValue = before;
        originals.delete(node);
      }
    }
  }
  const trail = el('div', 'jmEggTrail');
  results.before(trail);
  function goMoon() {
    if (panel.open) closePane();
    const target = document.querySelector('nav [data-tab="7"]');
    if (target) target.click();
    if (!shelf.querySelector('.jmTaleBanner[data-river="0"]')) shelf.querySelector('[data-fate="1"]')?.click();
    requestAnimationFrame(() => {
      const card = shelf.querySelector('.jmTaleBanner[data-river="0"]');
      if (card) {
        card.scrollIntoView({ block: 'center' });
        card.focus({ preventScroll: true });
      }
    });
  }
  function badge(box) {
    if (!box || box.querySelector('.jmEggShade')) return;
    const mark = el('span', 'jmEggShade');
    mark.innerHTML = '<i aria-hidden="true"></i><b>红巾还在</b>';
    box.append(mark);
  }
  function stateBar() {
    trail.replaceChildren();
    if (cloak)
      trail.append(
        el('span', '', '杰哥隐身中'),
        clicker('去啸月台', '', goMoon),
        clicker('召回杰哥', '', () => setCloak(false))
      );
    if (letter) trail.append(clicker('正字术 · 还原', '', () => setLetter(false)));
  }
  function mirror() {
    const record = shelf.querySelector('.card[data-person="' + byId('cloak')?.p.i + '"]');
    // 名册搜索和分类筛选仍显示真实匹配者。
    if (record)
      record.classList.toggle('jmEggLost', cloak && !document.getElementById('query').value.trim() && !filter);
    if (cloak) {
      badge(shelf.querySelector('.jmTaleBanner[data-river="0"] > span'));
      badge(root.querySelector('[data-river-open="0"] .jmHeroine > div'));
    } else {
      for (const x of document.querySelectorAll('.jmEggShade')) x.remove();
    }
    for (const b of root.querySelectorAll('[data-egg="cloak"], [data-egg="letter"]')) {
      const item = byId(b.dataset.egg);
      const undo = item.id === 'cloak' ? cloak && '现身' : letter && '还原';
      b.textContent = undo || item.prop;
      b.title = undo ? (item.id === 'cloak' ? '现身 · 召回杰哥' : '还原 · 恢复原字') : item.hint;
      b.setAttribute('aria-label', b.title);
    }
    const leader = root.querySelector('.jmCast[data-uid="989610"]');
    if (leader) {
      const btn = leader.parentElement.querySelector('.jmEggSeek');
      if (!cloak) btn?.remove();
      else if (!btn) leader.after(clicker('红巾未藏好，往啸月台寻人　↗', 'jmEggSeek', goMoon));
    }
  }
  function setCloak(value) {
    cloak = value;
    stateBar();
    mirror();
  }
  function setLetter(value) {
    letter = value;
    hasUsedRuler = true;
    stateBar();
    mirror();
    spell(document.body);
    if (value) observeWords.observe(document.body, { childList: true, subtree: true });
    else observeWords.disconnect();
  }
  function chime() {
    if (
      window.JMEntrance?.muted ||
      document.querySelector('dialog.jmCinema[open]') ||
      document.getElementById('sound')?.getAttribute('aria-pressed') === 'true' ||
      [...document.querySelectorAll('audio,video')].some((e) => !e.paused && !e.muted)
    )
      return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state !== 'running') audio.resume().catch(() => {});
      for (let i = 0; i < 3; i++) {
        const o = audio.createOscillator(),
          g = audio.createGain(),
          f = audio.createBiquadFilter();
        const t = audio.currentTime + 0.34 * i,
          base = [262, 310, 358][i];
        f.type = 'bandpass';
        f.frequency.value = 960;
        f.Q.value = 0.82;
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(base, t);
        o.frequency.exponentialRampToValueAtTime(base * 1.5, t + 0.052);
        o.frequency.exponentialRampToValueAtTime(base * 0.55, t + 0.19);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.21, t + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.235);
        o.connect(f).connect(g).connect(audio.destination);
        o.start(t);
        o.stop(t + 0.25);
      }
    } catch {}
  }
  function removeFx() {
    clearTimeout(answerTimer);
    veil?.remove();
    veil = null;
  }
  function fx(egg, fresh) {
    removeFx();
    const words = {
      woof: '汪！　汪！　汪！',
      rich: '金阙开仓，见者有份',
      call: '五声阿杰，师父应一声呀',
      seal: '此印仅供防封',
      vow: '“倘若我问心有愧呢”',
      letter: letter ? '首字当大写，原笺仍在' : '戒尺归匣，原字归位',
      sweep: '职位不变，扫地范围翻倍！',
      ink: '观微隐入墨中',
      cloak: cloak ? '杰哥隐身了，且往啸月台寻他' : '一角红巾归山门'
    };
    const fx = (veil = el('div', 'jmEggFX'));
    fx.dataset.fx = egg.id;
    fx.setAttribute('role', 'status');
    if ('showPopover' in fx) fx.setAttribute('popover', 'manual');
    (panel.open ? panel : document.body).append(fx);
    if (fx.showPopover)
      try {
        fx.showPopover();
      } catch {
        fx.removeAttribute('popover');
      }
    const cloud = el('div', 'jmEggCloud');
    cloud.setAttribute('aria-hidden', 'true');
    fx.append(cloud);
    const quantity = { woof: 3, rich: 68, call: 5, sweep: 44, ink: 14, seal: 1, vow: 2, letter: 5, cloak: 5 }[
      egg.id
    ];
    const emblems = { woof: '汪', call: '阿杰', letter: letter ? 'J' : 'j', vow: '❞', seal: '防封', cloak: '✦' };
    if (motionAllowed()) {
      for (let i = 0; i < quantity; i++) {
        const piece = el('i', '', emblems[egg.id] || '');
        const x =
          egg.id === 'call'
            ? 10 + i * 20
            : egg.id === 'woof'
              ? 27 + i * 23
              : egg.id === 'vow'
                ? 23 + i * 54
                : Math.random() * 100;
        piece.style.setProperty('--ex', x + '%');
        piece.style.setProperty('--ey', Math.random() * 94 + '%');
        piece.style.setProperty(
          '--et',
          (egg.id === 'woof'
            ? 0.34 * i
            : egg.id === 'call'
              ? 0.125 * i
              : egg.id === 'sweep'
                ? 0.009 * x
                : Math.random() * 0.52) + 's'
        );
        piece.style.setProperty('--er', (Math.random() - 0.5) * 75 + 'deg');
        piece.style.setProperty('--es', 0.55 + Math.random() * 0.7);
        cloud.append(piece);
      }
      if (egg.id === 'sweep') cloud.append(window.JMEntrance.goldenProp());
    }
    const toast = el('div', 'jmEggToast');
    toast.append(
      el(
        'span',
        '',
        (fresh ? '新得一印' : '再访旧印') + ' · ' + egg.title + '　' + found.size + '/' + seals.length
      ),
      el('strong', '', words[egg.id])
    );
    fx.append(toast);
    answerTimer = setTimeout(removeFx, 2400);
  }
  function trigger(item) {
    window.JMEntrance?.skip();
    const fresh = !found.has(item.id);
    if (fresh) {
      found = new Set([...known(), ...found, item.id]);
      try {
        localStorage.setItem(storage, JSON.stringify([...found]));
      } catch {
        privateMode = true;
      }
      document.dispatchEvent(new CustomEvent('jm:egg', { detail: { id: item.id, count: found.size } }));
    }
    syncReturn();
    if (item.id === 'woof') chime();
    if (item.id === 'cloak') setCloak(!cloak);
    if (item.id === 'letter') setLetter(!letter);
    if (item.id === 'ink') {
      const view = root.querySelector('.jmCast');
      if (view) {
        view.classList.add('jmEggInk');
        let inscription = view.querySelector('.jmEggSecret');
        if (!inscription) {
          inscription = el('div', 'jmEggSecret', '观微隐入墨中');
          view.querySelector('.jmCastView').append(inscription);
        }
      }
    }
    fx(item, fresh);
  }
  function attach() {
    const stage = root.querySelector('.jmCast');
    if (!stage || stage.dataset.secret) return;
    const items = seals.filter((s) => s.uid === stage.dataset.uid);
    // 浏览器前进或刷新小传后，仍能沿原来的来路回到线索。
    if ((enteringClue || fromBook()) && !root.querySelector('.jmEggReturn')) {
      if (items.length && !clueSpot) clueSpot = { id: items[0].id, top: 0 };
      stage.after(clicker(returnLabel(), 'jmEggReturn', revisit));
    }
    if (!items.length) return;
    stage.dataset.secret = 'bound';
    const title = stage.querySelector('.jmCastTitle');
    const prop = stage.querySelector('.jmCastArt');
    const identity = stage.parentNode.querySelector('.identity .portrait');
    const engraving = stage.querySelector('.jmCastPortrait,.jmCastScribe');
    title.classList.add('jmEggProps');
    title.replaceChildren();
    for (const item of items) {
      let accumulated = 0,
        delay = 0;
      const b = clicker(item.prop, 'jmEggAction', () => {
        b.classList.remove('jmEggRing');
        clearTimeout(delay);
        accumulated++;
        if (accumulated < item.steps) {
          b.textContent = accumulated + ' / ' + item.steps;
          delay = setTimeout(() => {
            accumulated = 0;
            b.textContent = item.prop;
          }, 1700);
        } else {
          accumulated = 0;
          b.textContent = item.prop;
          trigger(item);
        }
      });
      b.dataset.egg = item.id;
      b.title = item.hint;
      b.setAttribute('aria-label', item.hint);
      title.append(b);
      if (item.id !== 'cloak') {
        for (const x of [prop, engraving, identity].filter(Boolean)) {
          x.classList.add('jmEggHot');
          x.title = item.hint;
          x.addEventListener('click', () => b.click());
        }
      }
    }
  }
  const refresh = () => {
    attach();
    mirror();
    spell(root);
    spell(shelf);
  };
  const watch = new MutationObserver(refresh);
  watch.observe(root, { childList: true });
  watch.observe(shelf, { childList: true });
  const observeWords = new MutationObserver((changes) => {
    if (!letter) return;
    for (const change of changes)
      for (const node of change.addedNodes) {
        if (node.nodeType === 1) spell(node);
        else if (node.nodeType === 3 && node.parentElement) spell(node.parentElement);
      }
  });
  panel.addEventListener('close', removeFx);
  document.addEventListener('jm:cast', (e) => {
    if (e.detail.phase === 'start') {
      root.querySelector('.jmEggInk')?.classList.remove('jmEggInk');
      removeFx();
    }
    attach();
  });
  window.JMEgg = {
    open,
    get count() {
      return found.size;
    }
  };
  refresh();
})();
