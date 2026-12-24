// 五境用同一份选录。每折演义之后可展开核对原话，水友回声另列。
(() => {
  const stories = archive.heroines;

  const img = (s) =>
    '<img width="1536" height="1024" loading="lazy" src="素材/' +
    esc(s.place) +
    '.png" alt="' +
    esc(s.who) +
    ' · ' +
    esc(s.title) +
    '">';
  window.riverChapter = (i) => {
    const s = stories[i];
    return (
      '<button class="jmTaleBanner" data-river="' +
      i +
      '">' +
      img(s) +
      '<span><small>女君列传　·　' +
      esc(s.who) +
      '</small><strong>' +
      esc(s.title) +
      '</strong><em>展开图卷　' +
      icon('arrow') +
      '</em></span></button>'
    );
  };
  window.fateLinks = (p) => {
    const links = stories.flatMap((s, i) =>
      s.cast.includes(p.i)
        ? ['<button data-river="' + i + '">' + esc(s.place) + ' · ' + esc(s.who.split(' · ')[0]) + '传 ↗</button>']
        : []
    );
    return (
      '<div class="jmDest"><button data-abode="' +
      p.i +
      '">' +
      icon('mount') +
      esc(p.abode || p.mountain || '第' + hanNumber(p.i + 1) + '峰') +
      ' ↗</button>' +
      links.join('') +
      window.JMPlay.strip(p.i) +
      '</div>'
    );
  };
  function frame(i, n) {
    const s = stories[i],
      act = s.stages[n],
      q = act.refs.map(getRef);
    const old = act.context
      ? '<div class="jmEcho"><small>当时的水友接话　·　' +
        esc(act.context.time.slice(5)) +
        '</small><p>' +
        esc(act.context.text) +
        '</p></div>'
      : '';
    return (
      '<div class="jmPage" id="riverAct" tabindex="-1"><div class="jmPaginator">' +
      s.stages
        .map(
          (a, k) =>
            '<button data-scene-page="' + k + '" aria-pressed="' + (k === n) + '">' + esc(a.name) + '</button>'
        )
        .join('') +
      '</div><article><small>第' +
      hanNumber(n + 1) +
      '折　·　宗门演义</small><h3>' +
      esc(act.name) +
      '</h3><p>' +
      esc(act.body) +
      '</p></article><div class="jmOriginal"><h4>当日原笺</h4>' +
      q
        .map((v) => '<div class="jmEvidence"><small>' + author(v.p) + '</small>' + quote(v, true) + '</div>')
        .join('') +
      old +
      '</div><nav aria-label="五境翻页"><button ' +
      (!n ? 'disabled ' : '') +
      'data-scene-page="' +
      (n - 1) +
      '">← 上一折</button><small>' +
      (n + 1) +
      ' / ' +
      s.stages.length +
      '</small>' +
      (n + 1 < s.stages.length
        ? '<button data-scene-page="' + (n + 1) + '">下一折 · ' + esc(s.stages[n + 1].name) + ' →</button>'
        : '<button data-river="' +
          ((i + 1) % stories.length) +
          '" data-continue>下一卷 · ' +
          esc(stories[(i + 1) % stories.length].place) +
          ' →</button>') +
      '</nav></div>'
    );
  }
  function openTale(i, replace = false) {
    const s = stories[i];
    focusId = -1;
    openPane(
      '<div class="jmScroll" data-river-open="' +
        i +
        '"><div class="jmHeroine"><a href="素材/' +
        esc(s.place) +
        '.png" target="_blank" rel="noopener">' +
        img(s) +
        '<span>看原画 ↗</span></a><div><small>' +
        esc(s.place) +
        '　·　' +
        esc(s.who) +
        '</small><h2>' +
        esc(s.title) +
        '</h2><p>' +
        esc(s.rhyme) +
        '</p><small>取斗鱼房间封面入画。故事与对白为演义。</small>' +
        (s.room === '8727436' ? '<button data-gate>放大方印 · 此路通何处？</button>' : '') +
        '</div></div>' +
        frame(i, 0) +
        window.JMArt.byRoom(s.room) +
        '<section><small>同卷人物</small><div class="jmCompanions">' +
        s.cast.map((k) => author(people[k])).join('') +
        '</div><a class="jmRoom" href="https://www.douyu.com/' +
        esc(s.room) +
        '" target="_blank" rel="noopener noreferrer">' +
        esc(s.who.split(' · ')[0]) +
        '的斗鱼直播间 ↗</a></section></div>',
      s.place + ' · ' + s.title,
      replace
    );
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('river' in d) openTale(+d.river, 'continue' in d);
    if ('scenePage' in d) {
      const root = b.closest('[data-river-open]'),
        slot = root.querySelector('#riverAct');
      const box = inner.getBoundingClientRect();
      const delta = slot.getBoundingClientRect().top - box.top;
      slot.outerHTML = frame(+root.dataset.riverOpen, +d.scenePage);
      const active = root.querySelector('#riverAct');
      if (delta < 0) inner.scrollTop += delta - 8;
      active.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
    }
    if ('abode' in d) {
      if (pane.open) closePane();
      switchTab(3);
      const m = $('#mountainMap');
      m.querySelector('[data-peak="' + d.abode + '"]')?.click();
      m.scrollIntoView({ block: 'start' });
    }
  });
  const deepLink = /^#(?:member-([0-9]+)|river[1-5])$/;
  pane.addEventListener('close', () => {
    if (!pane.open && deepLink.test(location.hash)) {
      try {
        history.replaceState(history.state, '', tab === 7 ? '#love' : location.href.split('#')[0]);
      } catch {}
    }
  });
  function route() {
    const uid = location.hash.match(deepLink)?.[1];
    if (uid) {
      const person = people.find((p) => String(p.uid) === uid);
      if (person) profile(person.i);
    }
    if (location.hash === '#love') switchTab(7);
    if (location.hash === '#trial') switchTab(5);
    if (location.hash === '#rank') switchTab(6);
    if (/^#river[1-5]$/.test(location.hash)) {
      switchTab(7);
      openTale(+location.hash.at(-1) - 1);
    }
  }
  addEventListener('hashchange', route);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', route);
  else route();
})();
