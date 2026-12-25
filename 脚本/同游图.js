// 同游图的画面是演义，时间轴只取编录时逐句核过的原笺。
(() => {
  const plates = archive.outings || [];
  const findPlate = (id) => plates.find((a) => a.id === Number(id));
  const peopleAt = (a) => people[a.seat - 1];
  const nick = (a) => a.guest || a.signature || peopleAt(a)?.title || '';
  const includesSeat = (a, seat) => a.seat === seat || a.companions?.includes(seat);
  const includesRoom = (a, room) => a.room === room || a.otherRooms?.includes(room);
  const hostWord = (a) =>
    [
      a.host,
      a.current,
      a.alias,
      a.place,
      a.room,
      {
        12899567: '狼王 英子 zyz英梓',
        9088841: '大鹅 叫我好姑娘吧 大鹅uvuv',
        11518380: '文文 251 鼠鼠 易惜文O',
        8727436: '歪嘴 一姐 暖妹QWQ 暖子 二维码',
        12512098: '羊羊ou 美羊羊 听澜峰',
        9046690: '宝姐',
        9314167: '牛姐'
      }[a.room]
    ].join(' ');
  const stamp = (a) => String(a.id).padStart(2, '0');
  const roomCount = (rows) => new Set(rows.map((a) => a.room)).size;
  const phrase = (a) => a.host + ' · ' + a.place;
  const miniatures = new Map(archive.drama.filter((a) => a.mini).map((a) => [a.image, a.mini]));
  const photo = (a, mode = 'card') =>
    '<img src="' +
    esc(jmAsset((mode === 'fan' && miniatures.get(a.thumb)) || '素材/' + a.thumb)) +
    '" alt="' +
    esc((a.label || nick(a) + '与' + a.host) + ' · ' + a.title) +
    '" width="1536" height="1024" ' +
    (mode === 'detail' ? 'fetchpriority="high"' : 'loading="lazy"') +
    ' decoding="async">';
  const quoteList = (a) => a.quotes.map((x) => x['发言']).join(' ');
  const archiveText = (a) =>
    norm(
      [
        peopleAt(a).words,
        a.label,
        ...((a.events || []).map(x => [x.guest, x['房间'], x['发言'] || x['礼物']].join(' '))),
        ...((a.companions || []).map(k => people[k - 1].words)),
        hostWord(a),
        a.title,
        a.rhyme,
        a.story.join(' '),
        quoteList(a),
        ...a.related.map((c) => c.title + ' ' + quoteList(c))
      ].join(' ')
    ).replaceAll(' ', '');
  const texts = new Map(plates.map((a) => [a, archiveText(a)]));
  const hosts = [...new Map(plates.map((a) => [a.room, a])).values()];
  const detailUrl = (id) => 'painting-' + id;
  const dialog = document.createElement('dialog');
  dialog.id = 'jmGallery';
  dialog.setAttribute('aria-label', '同游图');
  document.body.append(dialog);
  let origin = null,
    viewId = 0,
    state;
  const sel = (q) => dialog.querySelector(q);
  const ownerButton = (a, short = false) =>
    '<button data-plate="' +
    a.id +
    '" class="jgMini">' +
    (short ? '' : photo(a)) +
    '<span><small>' +
    esc(a.place) +
    ' · ' +
    esc(a.host) +
    '</small><b>' +
    esc(a.title) +
    ' →</b></span></button>';
  const promo = () =>
    '<button class="jgPromo" data-stage="gallery"><span><small>同游图　·　' +
    roomCount(plates) +
    ' 境</small><b>循山找画，听画中人说话</b></span><span class="jgFan">' +
    [1, 13, 5].map((i) => photo(findPlate(i), 'fan')).join('') +
    '</span><span><em>看画</em> →</span></button>';
  function strip(i, short = false) {
    const items = plates.filter((a) => includesSeat(a, i + 1));
    if ([20, 21].includes(i)) items.sort((a, b) => a.quotes[0]['时间'].localeCompare(b.quotes[0]['时间']));
    if (short && items.length > 1)
      return (
        '<details class="jgMapList"><summary>此峰同游 · ' +
        hanNumber(items.length) +
        '幅</summary><section class="jgStrip jgPlace">' +
        items.map((a) => ownerButton(a, true)).join('') +
        '</section></details>'
      );
    return items.length
      ? '<section class="jgStrip' +
          (short ? ' jgPlace' : '') +
          '">' +
          (short ? '' : '<h3>同游图　·　' + hanNumber(items.length) + '幅</h3>') +
          items.map((a) => ownerButton(a, short)).join('') +
          '</section>'
      : '';
  }
  function byRoom(room) {
    const items = plates.filter((a) => includesRoom(a, room));
    return items.length
      ? '<div class="jgRelated"><small>此境同游</small>' +
          items
            .map((a) => '<button data-plate="' + a.id + '">' + esc(nick(a)) + ' · ' + esc(a.title) + ' ↗</button>')
            .join('') +
          '</div>'
      : '';
  }
  const head = (isList) =>
    '<div class="jgBar">' +
    (isList ? '<strong>同游图</strong>' : '<button data-jg="list">‹ 画目</button>') +
    '<span>' +
    (isList
      ? roomCount(plates) + ' 境　·　' + plates.length + ' 幅'
      : esc(findPlate(viewId).place) + '　／　卷 ' + stamp(findPlate(viewId))) +
    '</span><button class="jmLink" data-share-route>分享</button><button data-jg="exit" aria-label="关闭同游图">收卷　×</button></div>';
  function timeline(rows) {
    return (
      '<ol class="jgTime">' +
      rows
        .map(
          (x) =>
            '<li><div><b>' +
            esc(nick(x)) +
            '</b><time>' +
            esc(x['时间'].slice(5)) +
            '</time><small>' +
            esc(x['房间']) +
            '</small></div>' +
            (x['礼物'] ? '<strong class="jgGift">礼物记录　·　' + esc(x['礼物']) + '</strong>'
              : '<blockquote>' + esc(x['发言']) + '</blockquote>') + '</li>'
        )
        .join('') +
      '</ol>'
    );
  }
  function result() {
    const words = jmTerms(state.q);
    return plates.filter(
      (a) =>
        (!state.host || includesRoom(a, state.host)) &&
        (!state.seat || includesSeat(a, +state.seat)) &&
        jmMatches(texts.get(a), words)
    );
  }
  function renderRows() {
    const rows = result();
    const covers =
      state.mode === 'places'
        ? [
            ...new Map(
              rows
                .slice()
                .reverse()
                .map((a) => [a.room, a])
            ).values()
          ].sort((a, b) => a.id - b.id)
        : rows;
    sel('.jgCount').textContent = roomCount(rows) + ' 境 · ' + rows.length + ' 幅';
    const river = archive.heroines.findIndex(h => h.room === state.host);
    const album = sel('.jgAlbum');
    album.hidden = river < 0;
    if (river >= 0) {
      album.href = '#river' + (river + 1);
      album.textContent = '看' + hosts.find(h => h.room === state.host).host + '的全部 ' + JMAlbums.count(river) + ' 幅插画和故事 →';
    }
    sel('.jgGrid').innerHTML =
      covers
        .map((a) => {
          const isHost = state.mode === 'places',
            n = rows.filter((r) => includesRoom(r, a.room)).length;
          return (
            '<button class="jgCard" ' +
            (isHost ? 'data-jg-room="' + a.room + '"' : 'data-plate="' + a.id + '"') +
            '>' +
            photo(a) +
            '<span><small>' +
            (isHost ? esc(a.alias) + '　·　同游图 ' + n + ' 幅' : stamp(a) + '　' + esc(a.label || nick(a) + ' × ' + a.host)) +
            '</small><b>' +
            esc(isHost ? phrase(a) : a.title) +
            '</b><i>↗</i></span></button>'
          );
        })
        .join('') || '<div class="jgEmpty">没找到这幅画。<button data-jg="reset">清除筛选</button></div>';
  }
  function list(keep = false) {
    const last = viewId;
    viewId = 0;
    address('gallery');
    dialog.innerHTML =
      head(true) +
      '<div class="jgBody" tabindex="-1">' + JMAlbums.navigation('gallery') +
      '<div class="jgIntro"><h2>一纸同游</h2><p>选一处山水，或寻一位门人。点开画，便能读故事、看原话。</p></div><div class="jgFind"><div>' +
      ['按插画', '按山头']
        .map(
          (k, i) =>
            '<button data-jg-mode="' +
            (i ? 'places' : 'plates') +
            '" aria-pressed="' +
            (state.mode === (i ? 'places' : 'plates')) +
            '">' +
            k +
            '</button>'
        )
        .join('') +
      '</div><label><span>⌕</span><input type="search" placeholder="搜人名、山头、原话或梗" aria-label="搜同游图" autocomplete="off"></label><select aria-label="选择门人" data-jg-seat><option value="">各峰门人</option>' +
      people.map((p) => '<option value="' + (p.i + 1) + '">' + esc(p.title) + '</option>').join('') +
      '</select><select aria-label="选择山头" data-jg-host><option value="">全部山头</option>' +
      hosts.map((a) => '<option value="' + a.room + '">' + esc(a.host + '·' + a.place) + '</option>').join('') +
      '</select></div><div class="jgTip"><span class="jgCount" aria-live="polite"></span><button data-jg="reset">清除筛选</button></div><a class="jgAlbum" hidden></a><div class="jgGrid"></div><p class="jgNote">画中情节是演义。原笺照录，房名也留作当时的模样。</p></div>';
    const input = sel('input');
    input.value = state.q;
    sel('[data-jg-seat]').value = state.seat;
    sel('[data-jg-host]').value = state.host;
    input.oninput = () => {
      state.q = input.value;
      renderRows();
    };
    sel('[data-jg-seat]').onchange = (e) => {
      state.seat = e.target.value;
      renderRows();
    };
    sel('[data-jg-host]').onchange = (e) => {
      state.host = e.target.value;
      renderRows();
    };
    renderRows();
    const stage = sel('.jgBody');
    stage.scrollTop = keep ? state.y : 0;
    const focus = sel('[data-plate="' + last + '"]') || stage;
    focus.focus({ preventScroll: true });
    if (
      focus !== stage &&
      keep &&
      (focus.getBoundingClientRect().top < stage.getBoundingClientRect().top ||
        focus.getBoundingClientRect().bottom > stage.getBoundingClientRect().bottom)
    )
      focus.scrollIntoView({ block: 'nearest' });
  }
  const refs = (rows) =>
    '<div class="jgProof"><h3>' + (new Set(rows.map(q => q['时间'].slice(0, 10))).size > 1 ? '往日原笺' : '当日原笺') + ' <small>共 ' + rows.length + ' 句</small></h3>' + timeline(rows) + '</div>';
  function connections(a) {
    const route = (key, label) => '<button data-destination="' + esc(key) + '">' + esc(label) + ' →</button>';
    const links = [];
    const thread = JMRead.threads.find(t => t.scenes.some(s => s.slice(3).includes('painting-' + a.id)));
    if (thread) links.push(route(thread.key, '串读 · ' + thread.title));
    const sequence = [44, 42, 43];
    if (sequence.includes(a.id)) {
      for (const [index, id] of sequence.entries()) {
        const label = ['前传', '上篇', '下篇'][index] + ' · ' + findPlate(id).title;
        links.push(a.id === id ? '<span aria-current="page">' + esc(label) + '</span>' :
          '<button data-plate="' + id + '">' + esc(label) + '</button>');
      }
    }
    if (a.id === 35) links.push(route('record-14','罡哥这杯扣谁的'));
    if (a.id === 1) links.push('<button data-plate="33">起头 · 牛姐的两张单</button>');
    if ([1, 33].includes(a.id)) links.push('<button data-plate="39">续篇 · 一杯咖啡，两本账 →</button>');
    if (a.id === 39) links.push(route('record-25', '前一天 · 谁送的不重要'), route('river8', '去牛姐的小卖部听下一单'), route('parallel', '山外对读 · 查猪与杰哥'));
    if ([40, 41, 45].includes(a.id)) {
      for (const next of [40, 45, 41]) if (next !== a.id)
        links.push('<button data-plate="' + next + '">再看帅宝 · ' + esc(findPlate(next).title) + '</button>');
    }
    const play = archive.drama.findIndex(t => t.plate === a.id);
    if (play !== -1) links.push(route('drama-' + (play + 1), '猜下一句'));
    const peopleLinks = [];
    for (const seat of [a.seat, ...(a.companions || [])]) {
      const p = people[seat - 1];
      peopleLinks.push(route('member-' + p.uid, p.title + '小传'));
    }
    for (const key of [a.room, ...(a.otherRooms || [])]) {
      if (window.JMPeaks?.has(key)) links.push(route('peak-' + key, JMTian.room(key) + '小志'));
    }
    return '<div class="jgMore jgDest">' + links.join('') + '</div>' +
      '<details class="jrAlso"><summary>读画中人小传</summary><div class="jgMore">' + peopleLinks.join('') + '</div></details>';
  }
  function show(id) {
    const a = findPlate(id);
    if (!a) return;
    if (!viewId && sel('.jgBody')) state.y = sel('.jgBody').scrollTop;
    viewId = a.id;
    address(detailUrl(viewId));
    const rows = result(),
      idx = rows.indexOf(a);
    const nav =
      rows.length > 1 && idx >= 0
        ? '<button data-jg="prev">← 上幅</button><small>' +
          (idx + 1) +
          ' / ' +
          rows.length +
          '</small><button data-jg="next">下幅 →</button>'
        : '<button data-jg="reset">看全卷 →</button>';
    const file = esc(jmAsset('素材/' + a.art));
    // 合画可从两卷进入，优先回到当前筛选或下层正在看的画册。
    const book = document.querySelector('#panel[open] [data-river-open]')?.dataset.riverOpen;
    const room = state.host || archive.heroines[book]?.room;
    const river = archive.heroines.findIndex(h => h.room === (includesRoom(a, room) ? room : a.room));
    dialog.innerHTML =
      head(false) +
      '<div class="jgBody" tabindex="-1"><div class="jgDetail"><div class="jgLeft"><a class="jgImage" href="' +
      file +
      '" target="_blank" rel="noopener">' +
      photo(a, 'detail') +
      '</a><div class="jgSave"><a href="' +
      file +
      '" target="_blank" rel="noopener">看原画 ↗</a><a href="' +
      file +
      '" download="' +
      esc((a.label || nick(a) + '与' + a.host) + '_' + a.title) +
      '.' + esc(a.art.split('.').pop()) + '">存原图 ↓</a>' +
      (a.room === '8727436' && !a.issue ? '<button data-gate>放大方印</button>' : '') +
      (a.quotes.length ? '<button data-jg="jump">看原话 ↓</button>' : '') +
      '</div><nav class="jgTurn" aria-label="翻画">' +
      nav +
      '</nav>' +
      (river < 0 ? '' : '<a class="jgAlbum" href="#' + JMAlbums.link(river, a.art) + '">打开' +
        esc(JMAlbums.host(river)) + '的画册 · 共 ' + JMAlbums.count(river) + ' 幅 →</a>') +
      '</div><article><small>宗门演义　·　' +
      esc(a.label || nick(a) + ' × ' + a.host) +
      '</small><h2>' +
      esc(a.title) +
      '</h2><h4>' +
      esc(a.rhyme) +
      '</h4>' +
      a.story.flatMap((s) => s.split(/\n+/)).map((s) => '<p>' + esc(s) + '</p>').join('') +
      '<div class="jgHost"><b>' +
      esc(a.place) +
      ' · ' +
      esc(a.alias) +
      '</b><a href="https://www.douyu.com/' +
      a.room +
      '" target="_blank" rel="noopener noreferrer">' +
      esc(a.current || a.host) +
      ' ↗</a></div><p class="jgNote">画面和故事为演义。' +
      (a.events ? '两地原话按豆看时间排录，礼物另据 Adahn 记时。先后有据，隔山是否听见，只有当事人知道。'
        : a.quotes.length ? '下列为门人原话，按各自房间和时间排录。' : '观微这一页，照例只留笔墨。') +
      '</p>' + connections(a) +
      (a.events ? '<div class="jgProof"><h3>两地对时 <small>北京时间</small></h3>' +
        timeline([...a.events, ...a.quotes].sort((x, y) => x['时间'].localeCompare(y['时间']))) + '</div>'
        : a.quotes.length ? refs(a.quotes) : '') +
      a.related
        .map(
          (c) =>
            '<details class="jgExtra"><summary>同门接话 · ' +
            esc(c.title) +
            '</summary><p>' +
            esc(c.story) +
            '</p>' +
            timeline(c.quotes) +
            '</details>'
        )
        .join('') +
      '<div class="jgMore"><button data-jg="more-seat">看他的插画 · ' +
      esc(nick(a)) +
      '</button><button data-jg="more-room">同游此地 · ' +
      esc(a.place) +
      '</button><button data-jg="list">回画目</button></div>' +
      (rows.length > 1 && idx >= 0 ? '<nav class="jgTurn jgTail" aria-label="卷末翻画">' + nav + '</nav>' : '') +
      '</article></div></div>';
    sel('.jgBody').focus({ preventScroll: true });
  }
  function address(key) {
    window.JMNav?.go(key, key === 'gallery' ? 'gallery' : 'painting');
  }
  function reset() {
    state = { mode: 'plates', q: '', seat: '', host: '', y: 0 };
  }
  function start(id = 0, places = false) {
    if (!dialog.open) {
      origin = document.activeElement;
      reset();
      if (places) state.mode = 'places';
      dialog.showModal();
    }
    if (id && findPlate(id)) show(id);
    else list(!!viewId);
  }
  function turn(delta) {
    const rows = result(),
      n = rows.findIndex((a) => a.id === viewId);
    if (n >= 0 && rows.length > 1) show(rows[(n + delta + rows.length) % rows.length].id);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-plate]');
    if (!b || dialog.contains(b)) return;
    start(+b.dataset.plate);
  });
  dialog.addEventListener('click', (e) => {
    e.stopPropagation();
    const b = e.target.closest('button');
    if (e.target === dialog) {
      dialog.close();
      return;
    }
    if (!b) return;
    const d = b.dataset,
      a = findPlate(viewId);
    if (d.plate) return show(d.plate);
    if (d.destination) {
      dialog.close();
      if (!pane.open || currentPane?.route !== d.destination) JMNav.visit(d.destination);
      return;
    }
    if (d.jgMode) {
      state.mode = d.jgMode;
      return list();
    }
    if (d.jgRoom) {
      state.host = d.jgRoom;
      state.mode = 'plates';
      return list();
    }
    switch (d.jg) {
      case 'prev':
        turn(-1);
        break;
      case 'next':
        turn(1);
        break;
      case 'list':
        list(true);
        break;
      case 'exit':
        dialog.close();
        break;
      case 'jump':
        sel('.jgProof')?.scrollIntoView({ block: 'start' });
        break;
      case 'more-seat':
        reset();
        state.seat = String(a.seat);
        list();
        break;
      case 'more-room':
        reset();
        state.host = a.room;
        list();
        break;
      case 'reset':
        reset();
        list();
        break;
    }
  });
  dialog.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (!viewId || e.altKey || e.ctrlKey || e.metaKey) return;
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      turn(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    window.JMNav?.closed('gallery', 'painting');
    if (origin?.isConnected && !document.querySelector('dialog[open]:not(#panel)'))
      origin.focus({ preventScroll: true });
    dialog.replaceChildren();
    viewId = 0;
    origin = null;
    document.dispatchEvent(new CustomEvent('jm:end', { detail: 'gallery' }));
  });
  window.JMArt = {
    open: start,
    promo,
    strip,
    byRoom,
    words: (i) =>
      plates
        .filter((a) => includesSeat(a, i + 1))
        .map((a) => hostWord(a) + ' ' + a.title + ' ' + (a.label || ''))
        .join(' ')
  };
})();
