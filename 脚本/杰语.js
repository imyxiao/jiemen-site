// 旧卷保留原来的画号和选录。续卷取同游图作封面，原话单独核对，不另占签号。
(() => {
  const stories = archive.heroines;
  const mirrors = window.JMMirrors || [];
  const mirrorRoutes = new Map();
  const mirrorLink = (id) => mirrorRoutes.get(id) || '';

  // 一幅原画可能同时是列传封面、小戏插图和同游图。按房间和原文件合并。
  const albums = stories.map((s, i) => {
    const rows = new Map();
    const add = (art, preview, mini, title, extra) => {
      const row = rows.get(art) || { art, title, preview, mini: mini || preview };
      Object.assign(row, extra);
      rows.set(art, row);
    };
    const cover = s.cover || s.place + '.png';
    add(cover, s.preview || '素材/' + cover, s.mini, s.title, {});
    const plates = archive.outings.filter((a) => a.room === s.room);
    archive.drama.forEach((a, i) => {
      if (a.room !== s.room) return;
      const art = a.original || plates.find((p) => p.thumb === a.image)?.art || a.image;
      if (!rows.get(art)?.play) {
        add(art, a.preview || '素材/' + a.image, a.mini, a.title, { play: i + 1, seat: a.seat });
      }
    });
    const addPlate = a => add(a.art, '素材/' + a.thumb, a.mini, a.title,
      { plate: a.id, title: a.title, seat: a.seat, label: a.label });
    plates.filter(a => !a.issue && !a.supplement).forEach(addPlate);
    // 旧画序号已用于分享链接。新画只在各册末尾追加，不按题名重排。
    const addMirror = a => add(a.art, a.preview, a.albumMini || a.mini, a.title, { mirror: a });
    for (const a of mirrors) {
      if (a.room !== s.room) continue;
      mirrorRoutes.set(a.id, '#' + riverKey(i, 0, rows.size));
      addMirror(a);
    }
    plates.filter(a => a.issue || a.supplement).forEach(addPlate);
    // 合画另入同画主播的卷，保留手记的原始去处。只挂明确标注的房间，原笺提及不算入画。
    mirrors.filter(a => a.otherRooms?.includes(s.room)).forEach(addMirror);
    const keeper = JMPortraitBook.keepers.get(s.room);
    if (keeper) add(keeper.art, '素材/' + keeper.art, s.keeperMini || keeper.preview, keeper.place + ' · ' + keeper.name, { keeper });
    archive.outings.filter(a => a.otherRooms?.includes(s.room)).forEach(addPlate);
    return [...rows.values()];
  });
  const host = (i) =>
    stories[i].name || archive.outings.find((a) => a.room === stories[i].room)?.host || stories[i].who.split(' · ')[0];
  const openers = [
    '杰哥请英子喝咖啡，回回不肯署名，回回都怕她认不出来。',
    '大鹅出门带没带护腰，烟皇得问。烟皇自己要保住什么，得等他把官讨到手再问。',
    '有人跟文文说，满屋子有个老公粉。知道是谁，不能说。二十秒后，他又开口了。',
    '阿绿负责发号施令，CS 哥负责改错字。暖妹只说手疼，这堂课就换了个讲法。',
    '1 哥本来只想跟羊羊打个招呼。等观微赶到，连五金店都快备齐了。'
  ];
  function shortcut(i) {
    const s = stories[i];
    return `<button data-river="${i}" aria-haspopup="dialog">
      <img width="240" height="160" src="${esc(jmAsset(s.mini))}" alt="" loading="lazy" decoding="async"
        srcset="${esc(jmAsset(s.mini))} 240w, ${esc(jmAsset(s.preview))} 780w" sizes="(max-width:620px) 25vw, (max-width:940px) 46vw, min(30vw, 400px)">
      <span><b>${esc(host(i))}</b><small>${albums[i].length} 幅</small></span>
      <strong>${esc(s.title)}</strong><em>${esc(s.lead || openers[i])}</em>
      <span class="jaRead">读${hanNumber(s.stages.length)}折故事 →</span></button>`;
  }
  function portraitLinks(i) {
    const all = i === undefined;
    const links = [];
    albums.forEach((pics, book) => {
      if (!all && book !== i) return;
      pics.forEach((item, n) => {
        const { mirror, keeper } = item;
        if (!mirror && !keeper) return;
        // 总览中一画只出现一次，合画用同画主播的名字，进她自己的卷。
        if (all && mirror && (mirror.otherRooms?.[0] || mirror.room) !== stories[book].room) return;
        const label = mirror ? '镜中人 · ' + mirror.head : '山中主人 · ' + keeper.name;
        const title = all ? esc(host(book)) : `<span><small>${esc(label)}</small>${esc(item.title)}</span>${icon('arrow')}`;
        links.push(`<a data-ja-link href="#${riverKey(book, 0, n)}" title="${esc(item.title)}"
          aria-label="${esc(host(book) + ' · ' + label + ' · ' + item.title)}">
          <img src="${esc(jmAsset(item.mini))}" alt="" width="120" height="80" decoding="async">${title}</a>`);
      });
    });
    return links.length ? `<div class="${all ? 'jaMirrors' : 'jaFeatured'}" aria-label="主播画像" role="group">${links.join('')}</div>` : '';
  }
  // 五栏沿用原有地址。各栏只在目录显示导航，读正文或答题时给内容留出空间。
  const sections = [
    ['love', '问情列传', '按主播读故事', '读故事', '女主播 女君列传 画册'],
    ['folios', '镜中人', '看画像读手记', '读手记',
      '观微 观微手记 新画 新图 插画 主播画像 狼王 迪姐 纸牌 咖啡 ' +
      mirrors.map(a => a.head + ' ' + a.title).join(' ') + ' ' +
      [...JMPortraitBook.keepers.values()].map(a => a.name).join(' ')],
    ['gallery', '同游图', '回看名场面', '看画', '画册 图片 相册 合影 ' + archive.outings.map(t => t.title).join(' ')],
    ['drama', '问心小戏', '猜当时的原话', '猜原话', '互动 对话 下一句 弹幕 ' + archive.drama.map(t => t.title).join(' ')],
    ['romance', '情缘番外', '替他们选结局', '选结局', '互动 故事']
  ];
  function navigation(active) {
    return '<div class="jaNav" role="navigation" aria-label="问情谱">' +
      sections.map(([key, title, note, short]) =>
        `<a href="#${key}"${key === active ? ' aria-current="page"' : ''}>
          <b>${title}</b><small>${note}</small><span>${short}</span></a>`
      ).join('') + '</div>';
  }
  window.JMAlbums = {
    sections, navigation,
    count: (i) => albums[i]?.length || 0,
    mirrorLink,
    host,
    keywords: i => albums[i].map(a =>
      a.mirror ? '镜中人 ' + a.mirror.head + ' ' + a.title : a.keeper ? '山中主人 主播画像' : a.title
    ).join(' '),
    link: (i, art) =>
      riverKey(
        i,
        0,
        Math.max(
          0,
          albums[i].findIndex((a) => a.art === art)
        )
      ),
    index: (selected) => {
      const rack = selected ? affection(selected - 1) :
        '<div class="jaStories">' + stories.map((s, i) => shortcut(i)).join('') + '</div>';
      return `<section class="jaIndex"><h2>${selected ? esc(host(selected - 1)) + '这一卷' : '主播画像'}</h2>
        <button type="button" data-stage="gallery" data-host-list>按山头找画 →</button>
        ${portraitLinks(selected ? selected - 1 : undefined)}${rack}</section>`;
    }
  };
  function caption(i, n) {
    const item = albums[i][n];
    const who = item.seat ? people[item.seat - 1]?.title : '';
    const label = item.mirror ? '镜中人 · ' + item.mirror.head : item.keeper ? '山中主人' : item.label || (who ? who + '与' : '') + host(i);
    const text = (item.mirror || item.keeper)?.caption;
    const original = esc(jmAsset('素材/' + item.art));
    const ext = item.art.split('.').pop();
    return `<div class="jaLabel"><small>${esc(label)}　·　${n + 1} / ${albums[i].length}</small><b>${esc(item.title)}</b></div>
      <div class="jaActions">
      ${item.mirror ? `<a data-ja-link href="#${esc(item.mirror.route)}">读画中事</a>` : ''}
      ${item.keeper ? `<a data-ja-link href="#peak-${item.keeper.room}">读山中小志</a>` : ''}
      ${item.plate ? '<button data-plate="' + item.plate + '">这幅画的故事</button>' : ''}
      ${item.play ? '<button data-dp="' + (item.play - 1) + '">猜这句原话</button>' : ''}
      <a href="${original}" target="_blank" rel="noopener">看原图 ↗</a>
      <a href="${original}" download="${esc(label + '_' + item.title + '.' + ext)}">保存原图 ↓</a></div>
      ${text ? `<p class="jaCaption">${esc(text)}</p>` : ''}`;
  }
  function album(i, n) {
    const pics = albums[i],
      item = pics[n];
    return `<section class="jaAlbum" data-art-current="${n}" aria-label="${esc(host(i))}的插画">
      <div class="jaMain">
        <a class="jaFull"${item.keeper ? ' data-vertical' : ''} href="${esc(jmAsset('素材/' + item.art))}" target="_blank" rel="noopener">
          <img src="${esc(jmAsset(item.preview))}" width="1536" height="1024" alt="${esc(item.title)}" fetchpriority="high">
        </a>
        ${pics.length > 1 ? '<button data-art-turn="-1" aria-label="上一幅插画">‹</button><button data-art-turn="1" aria-label="下一幅插画">›</button>' : ''}
      </div>
      <div class="jaBar"><b>${esc(host(i))}的插画 <span>共 ${pics.length} 幅</span></b><button data-art-read>读列传 ↓</button></div>
      <div class="jaPhotos" role="group" aria-label="选择插画">${pics
        .map(
          (a, j) =>
            `<button data-art-index="${j}" title="${esc(a.title)}" aria-label="第 ${j + 1} 幅，${a.mirror ? '镜中人，' : a.keeper ? '山中主人，' : ''}${esc(a.title)}" aria-pressed="${j === n}"><img src="${esc(jmAsset(a.mini))}" alt="" width="240" height="160" loading="lazy">${a.mirror || a.keeper ? `<span aria-hidden="true">${a.mirror ? '镜' : '像'}</span>` : ''}</button>`
        )
        .join('')}</div>
      <div class="jaInfo" aria-live="polite">${caption(i, n)}</div>
    </section>`;
  }
  function selectArt(box, index) {
    const root = box.closest('[data-river-open]');
    const i = +root.dataset.riverOpen,
      pics = albums[i];
    const n = (index + pics.length) % pics.length;
    if (+box.dataset.artCurrent === n) return;
    const item = pics[n];
    box.dataset.artCurrent = n;
    const full = box.querySelector('.jaFull');
    full.href = jmAsset('素材/' + item.art);
    full.toggleAttribute('data-vertical', !!item.keeper);
    const main = full.querySelector('img');
    main.alt = item.title;
    main.src = jmAsset(item.preview);
    box.querySelectorAll('[data-art-index]').forEach((b, j) => b.setAttribute('aria-pressed', String(j === n)));
    box.querySelector('.jaInfo').innerHTML = caption(i, n);
    const page = root.querySelector('[data-scene-page][aria-pressed=true]').dataset.scenePage;
    window.JMNav?.panel(riverKey(i, +page, n), true);
  }
  inner.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const box = inner.querySelector('.jaAlbum');
    if (!box || (event.target !== inner && !box.contains(event.target))) return;
    event.stopPropagation();
    event.preventDefault();
    selectArt(box, +box.dataset.artCurrent + (event.key === 'ArrowLeft' ? -1 : 1));
    if (event.target.matches('[data-art-index]'))
      box.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
  });
  let swipe;
  inner.addEventListener(
    'touchstart',
    (e) => {
      const target = e.target.closest('.jaFull');
      swipe =
        target && e.touches.length === 1 ? { target, x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    },
    { passive: true }
  );
  inner.addEventListener(
    'touchend',
    (e) => {
      const start = swipe;
      swipe = null;
      if (!start || !start.target.isConnected || e.touches.length || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - start.x,
        dy = e.changedTouches[0].clientY - start.y;
      if (Math.abs(dx) < 40 || Math.abs(dx) < 1.4 * Math.abs(dy)) return;
      if (e.cancelable) e.preventDefault();
      const box = start.target.closest('.jaAlbum');
      selectArt(box, +box.dataset.artCurrent + (dx < 0 ? 1 : -1));
    },
    { passive: false }
  );
  inner.addEventListener('touchcancel', () => {
    swipe = null;
  });
  function highlights(i) {
    const ids = new Set(fates[i].ids.map((id) => people[id].uid));
    const links = archive.artworks.flatMap((a, j) =>
      ids.has(a.uid) ? [`<button data-scroll="${j}">${esc(a.name)} ↗</button>`] : []
    );
    return links.length ? '<div class="jgRelated"><small>观微手记 · 长卷</small>' + links.join('') + '</div>' : '';
  }

  const img = (s) =>
    '<img width="1536" height="1024" loading="lazy" decoding="async" src="' +
    esc(jmAsset(s.preview || '素材/' + s.place + '.png')) +
    '" alt="' +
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
      '<span><small>问情列传　·　' +
      esc(s.who) +
      '</small><strong>' +
      esc(s.title) +
      '</strong><em>看 ' +
      albums[i].length +
      ' 幅插画 · 读' +
      hanNumber(s.stages.length) +
      '段故事' +
      icon('arrow') +
      '</em></span></button>'
    );
  };
  function relatedMirrors(rooms) {
    const list = mirrors.filter(a => rooms.has(a.room) || a.otherRooms?.some(id => rooms.has(id)));
    if (!list.length) return '';
    const links = list.map(a =>
      `<a data-ja-link href="${esc(mirrorLink(a.id))}" title="${esc(a.title)}" aria-label="镜中人，${esc(a.head + ' · ' + a.title)}">
        <img width="60" height="40" src="${esc(jmAsset(a.mini))}" alt="" loading="lazy">${esc(a.id)}</a>`
    );
    return `<div class="jaMirrors" role="group" aria-label="镜中人"><button data-ink-route="folios">镜中人</button>${links.join('')}</div>`;
  }
  window.fateLinks = (p) => {
    const rooms = new Set(stories.filter((s) => s.cast.includes(p.i)).map((s) => s.room));
    for (const a of archive.outings) if (a.seat === p.i + 1 || a.companions?.includes(p.i + 1)) rooms.add(a.room);
    const links = stories.flatMap((s, i) =>
      s.cast.includes(p.i)
        ? ['<button data-river="' + i + '">' + esc(s.place) + ' · ' + esc(host(i)) + '的画册和故事 ↗</button>']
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
      '</div>' +
      relatedMirrors(rooms)
    );
  };
  function frame(i, n) {
    const s = stories[i],
      act = s.stages[n],
      q = act.refs?.map(getRef);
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
      '</div><button class="jaBack" data-art-back>↑ 看' +
      esc(host(i)) +
      '的全部 ' +
      albums[i].length +
      ' 幅画</button><article><small>第' +
      hanNumber(n + 1) +
      '折 / 共' +
      hanNumber(s.stages.length) +
      '折　·　宗门演义</small><h3>' +
      esc(act.name) +
      '</h3><p>' +
      act.body.split(/\n+/).map(esc).join('</p><p>') +
      '</p></article><details class="jmOriginal"><summary>看当时的原话 · ' +
      (act.lines || q).length + ' 句</summary>' +
      (act.lines ? act.lines.map(line => JMRead.original(line)).join('') : q
        .map((v) => '<div class="jmEvidence"><small>' + author(v.p) + '</small>' + quote(v, true) + '</div>')
        .join('')) +
      old +
      '</details><nav aria-label="列传翻页"><button ' +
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
      '</nav>' + JMRead.more(riverKey(i,n)) + '</div>'
    );
  }
  function openTale(i, replace = false, page = 0, picture = 0) {
    const s = stories[i];
    focusId = -1;
    openPane(
      '<div class="jmScroll" data-river-open="' +
        i +
        '">' +
        album(i, picture) +
        '<div class="jmHeroine"><div><small>' +
        esc(s.place) +
        '　·　' +
        esc(s.who) +
        '</small><h2>' +
        esc(s.title) +
        '</h2><p>' +
        esc(s.rhyme) +
        '</p><small>原话收在每折末尾。故事里添的戏，算观微的。</small>' +
        (s.room === '8727436' ? '<button data-gate>放大方印 · 此路通何处？</button>' : '') +
        '</div></div>' +
        frame(i, page) +
        '<section class="jmTaleLinks">' +
        (s.coverId ? '<button class="jmAsideTale" data-read="peak-' + s.room + '">逛逛' + esc(s.place) + ' · 看还有谁来过 →</button>' :
        '<button class="jmAsideTale" data-fun="romance-' +
        (i + 1) +
        '">' +
        '<span><b>' +
        esc(s.place) +
        ' · 互动番外</b>替他回一句，另写个结局</span>' +
        icon('arrow') +
        '</button>') +
        window.JMPlay.byRoom(s.room) +
        window.JMArt.byRoom(s.room) +
        highlights(i) +
        '<small>故事里的人</small><div class="jmCompanions">' +
        s.cast.map((k) => author(people[k])).join('') +
        '</div><a class="jmRoom" href="https://www.douyu.com/' +
        esc(s.room) +
        '" target="_blank" rel="noopener noreferrer">' +
        esc(s.who.split(' · ')[0]) +
        '的斗鱼直播间 ↗</a></section></div>',
      s.place + ' · ' + s.title,
      replace,
      riverKey(i, page, picture)
    );
    if (page && !picture) alignAct(inner.querySelector('#riverAct'));
  }
  function alignAct(act) {
    // 长短折互换后，浏览器可能已把旧滚动位置截到新卷末。按新折的实际位置对齐。
    inner.scrollTop += act.getBoundingClientRect().top - inner.getBoundingClientRect().top - 6;
  }
  document.addEventListener('click', (e) => {
    // 普通点击沿用弹层的返回栈，长按复制或另开标签仍是可分享的原生链接。
    const link = e.target.closest('a[data-ja-link]');
    if (link && window.JMNav && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && !e.button) {
      e.preventDefault();
      window.JMNav.visit(link.hash.slice(1));
      return;
    }
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('artIndex' in d || 'artTurn' in d) {
      const box = b.closest('.jaAlbum');
      selectArt(box, 'artIndex' in d ? +d.artIndex : +box.dataset.artCurrent + +d.artTurn);
    }
    if ('river' in d) openTale(+d.river, 'continue' in d);
    if ('artRead' in d || 'storyStart' in d) {
      const act = inner.querySelector('#riverAct');
      alignAct(act);
      act.focus({ preventScroll: true });
    }
    if ('artBack' in d) {
      inner.scrollTop = 0;
      inner.querySelector('.jaPhotos [aria-pressed=true]').focus({ preventScroll: true });
    }
    if ('scenePage' in d) {
      const root = b.closest('[data-river-open]'),
        slot = root.querySelector('#riverAct');
      slot.outerHTML = frame(+root.dataset.riverOpen, +d.scenePage);
      const picture = +root.querySelector('.jaAlbum').dataset.artCurrent;
      window.JMNav?.panel(riverKey(+root.dataset.riverOpen, +d.scenePage, picture), true);
      const active = root.querySelector('#riverAct');
      alignAct(active);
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
  function riverKey(i, n, picture = 0) {
    return 'river' + (i + 1) + (n ? '-' + (n + 1) : '') + (picture ? '-art' + (picture + 1) : '');
  }
  window.JMRiver = openTale;
})();
