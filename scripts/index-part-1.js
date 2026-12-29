/* scripts/outings.js */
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
  const rooms = a => [a.room, ...(a.otherRooms || [])];
  const roomCount = rows => new Set(rows.flatMap(rooms)).size;
  const phrase = (a) => a.host + ' · ' + a.place;
  const miniatures = new Map(archive.drama.filter((a) => a.mini).map((a) => [a.image, a.mini]));
  function photo(a, mode = 'card') {
    const file = (mode === 'fan' && miniatures.get(a.thumb)) || 'assets/' + a.thumb;
    const sizes = mode === 'detail' ? '(max-width:899px) 88vw, min(48vw,584px)' :
      mode === 'related' ? 'auto, (max-width:680px) 38vw, min(44vw,524px)' : '';
    const source = mode === 'deferred' ? ' data-src="' + esc(jmAsset(file)) + '"' : jmReadingSource(file, sizes);
    const alt = (a.label || nick(a) + '与' + a.host) + ' · ' + a.title;
    return '<img' + source + ' alt="' + esc(alt) + '" width="1536" height="1024" ' +
      (mode === 'detail' ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
  }
  const quoteList = (a) => a.quotes.map((x) => x['发言']).join(' ');
  const archiveText = (a) =>
    norm(
      [
        peopleAt(a).words,
        a.label,
        ...((a.events || []).map(x => [x.guest, x['房间'], x['发言'] || x['礼物']].join(' '))),
        ...((a.companions || []).map(k => people[k - 1].words)),
        hostWord(a),
        ...rooms(a).map(JMAlbums.words),
        a.title,
        a.rhyme,
        a.story.join(' '),
        quoteList(a),
        ...a.related.map((c) => c.title + ' ' + quoteList(c))
      ].join(' ')
    ).replaceAll(' ', '');
  let texts;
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
    (short ? '' : photo(a, 'related')) +
    '<span><small>' +
    esc(a.place) +
    ' · ' +
    esc(a.host) +
    '</small><b>' +
    esc(a.title) +
    icon('arrow') +
    '</b></span></button>';
  const promo = () =>
    '<button class="jgPromo" data-stage="gallery"><span><small>同游图　·　' +
    roomCount(plates) +
    ' 境</small><b>循山找画，听画中人说话</b></span><span class="jgFan">' +
    [1, 13, 5].map((i) => photo(findPlate(i), 'fan')).join('') +
    '</span><span><em>看画</em> →</span></button>';
  function strip(i, mode) {
    const short = mode === 'map';
    const items = plates.filter((a) => includesSeat(a, i + 1));
    if ([20, 21].includes(i)) items.sort((a, b) => a.quotes[0]['时间'].localeCompare(b.quotes[0]['时间']));
    if (mode === 'fold' && items.length) return profileFold('同游图', items.length + ' 幅',
      '<div class="jgStrip">' + items.map(a => ownerButton(a)).join('') + '</div>', 'jmOutings');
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
  const roomPlates = room => plates.filter(a => includesRoom(a, room));
  function byRoom(room) {
    const items = roomPlates(room);
    return items.length
      ? '<div class="jgRelated jmPictures"><small>同游图</small>' +
          items
            .map((a) => '<button data-plate="' + a.id + '">' + esc(nick(a)) + ' · ' + esc(a.title) + '</button>')
            .join('') +
          '</div>'
      : '';
  }
  const head = (isList) =>
    '<div class="jgBar">' +
    (isList ? '<strong>同游图</strong>' : '<button data-jg="list">‹ 画目</button>') +
    '<span>' +
    (isList
      ? ''
      : esc(findPlate(viewId).place) + ' ／ 卷 ' + stamp(findPlate(viewId))) +
    '</span><button class="jmLink" data-share-route>分享</button><button data-jg="exit" aria-label="关闭同游图">收卷　×</button></div>';
  // 画下两地对时与检索定位共用同一行序，赠礼仍然单独标注。
  function timelineRows(a) {
    return a.events ? [...a.events, ...a.quotes].sort((x, y) => x['时间'].localeCompare(y['时间'])) : a.quotes;
  }
  function evidenceRows(a) {
    return [...timelineRows(a), ...a.related.flatMap(r => r.quotes)];
  }
  function timeline(rows) {
    const data = rows.map(x => ({
      uid: x.guest ? undefined : peopleAt(x)?.uid, byline:nick(x), room:x.房间, rid:x.房间号,
      time:x.时间, text:x.发言, gift:x.礼物
    }));
    return '<ol class="jgTime">' + inkQuotes(data, {timeline:true}) + '</ol>';
  }
  function result() {
    const words = jmTerms(state.q);
    if (words.length) texts ??= new Map(plates.map(a => [a, archiveText(a)]));
    return plates.filter(
      (a) =>
        (!state.host || includesRoom(a, state.host)) &&
        (!state.seat || includesSeat(a, +state.seat)) &&
        (!words.length || jmMatches(texts.get(a), words))
    );
  }
  let previews;
  function stopPreviews() {
    previews?.disconnect();
    previews = null;
  }
  function renderRows() {
    stopPreviews();
    const defer = typeof IntersectionObserver === 'function';
    const rows = result();
    // 合画按两处山头都能找到。已限定山头时，画目和境数也只显示这一处。
    const places = state.mode === 'places';
    const groups = hosts.filter(h => !state.host || h.room === state.host)
      .map(host => ({ host, items:rows.filter(a => includesRoom(a, host.room)) }))
      .filter(group => group.items.length);
    const covers = places
      ? groups.map(({host, items}) => ({host, a:items.find(a => a.room === host.room) || items[0], n:items.length}))
      : rows.map(a => ({a}));
    sel('.jgCount').textContent = groups.length + ' 境 · ' + rows.length + ' 幅';
    const terms = jmTerms(state.q);
    const matches = terms.length ? hosts.filter(h => jmMatches(JMAlbums.words(h.room), terms)) : [];
    const book = JMAlbums.entry(state.host || (matches.length === 1 ? matches[0].room : ''));
    const album = sel('.jgAlbum');
    album.hidden = !book;
    if (book) {
      album.href = '#' + book.route;
      album.textContent = '看' + book.name + '的全部 ' + book.count + ' 幅插画 →';
    }
    const grid = sel('.jgGrid');
    grid.innerHTML =
      covers
        .map(({a, host, n}) => {
          return (
            '<button class="jgCard" ' +
            (places ? 'data-jg-room="' + host.room + '"' : 'data-plate="' + a.id + '"') +
            '>' +
            photo(a, defer ? 'deferred' : 'card') +
            '<span><small>' +
            (places ? esc(host.alias) + '　·　同游图 ' + n + ' 幅' : stamp(a) + '　' + esc(a.label || nick(a) + ' × ' + a.host)) +
            '</small><b>' +
            esc(places ? phrase(host) : a.title) +
            '</b><i>↗</i></span></button>'
          );
        })
        .join('') || '<div class="jgEmpty">没找到这幅画。<button data-jg="reset">清除筛选</button></div>';
    // 画目只预读紧邻视口的预览图，详情和其他入口仍沿用原来的加载方式。
    if (!defer || !covers.length) return;
    previews = new IntersectionObserver((entries, observer) => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (!(isIntersecting ?? intersectionRatio > 0) || !target.isConnected || !target.dataset.src) continue;
        observer.unobserve(target);
        target.src = target.dataset.src;
        delete target.dataset.src;
      }
    }, { root: sel('.jgBody'), rootMargin: '250px 0px' });
    grid.querySelectorAll('img[data-src]').forEach(img => previews.observe(img));
  }
  function list(keep = false) {
    const last = viewId;
    viewId = 0;
    address('gallery');
    dialog.innerHTML =
      head(true) +
      '<div class="jgBody" tabindex="-1">' + JMAlbums.navigation('gallery') +
      '<div class="jgIntro"><h2>一纸同游</h2><p>选一处山水，或寻一位门人。点开画，便能读故事、看原笺。</p></div><div class="jgFind"><div>' +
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
      '</div><label><span>⌕</span><input type="search" placeholder="搜人名、山头、原笺或梗" aria-label="搜同游图" autocomplete="off"></label><select aria-label="选择门人" data-jg-seat><option value="">各峰门人</option>' +
      people.map((p) => '<option value="' + (p.i + 1) + '">' + esc(p.title) + '</option>').join('') +
      '</select><select aria-label="选择山头" data-jg-host><option value="">全部山头</option>' +
      hosts.map((a) => '<option value="' + a.room + '">' + esc(a.host + '·' + a.place) + '</option>').join('') +
      '</select></div><div class="jgTip"><span class="jgCount" aria-live="polite"></span><button data-jg="reset">清除筛选</button></div><a class="jgAlbum" hidden></a><div class="jgGrid"></div><p class="jgNote">画里有些情节是大伙儿的玩笑。原笺和房间名都保留了当时的写法。</p></div>';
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
    listReturn(stage, sel('.jgBar > span'), sel('.jgFind'));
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
    '<div class="jgProof"><h3>' + (new Set(rows.map(q => q['时间'].slice(0, 10))).size > 1 ? '往日原笺' : '当日原笺') + ' <small>共 ' + rows.length + ' 条</small></h3>' + timeline(rows) + '</div>';
  function connections(a) {
    const route = (key, label) => '<button data-destination="' + esc(key) + '">' + esc(label) + ' →</button>';
    const links = [];
    const extras = [];
    const cover = JMRead.threads.find(t => t.cover === a.id);
    const thread = JMRead.threads.find(t => t.scenes.some(s => s.slice(3).includes('painting-' + a.id)));
    if (cover) links.push(route(cover.key, '串读 · ' + cover.title));
    if (thread && thread !== cover) links.push(route(thread.key, '串读 · ' + thread.title));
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
    if (a.id === 39) links.push(route('record-25', '前一天 · 谁送的不重要'));
    if ([40, 41, 45, 50].includes(a.id)) {
      for (const next of [40, 45, 41, 50]) if (next !== a.id)
        extras.push('<button data-plate="' + next + '">再看帅宝 · ' + esc(findPlate(next).title) + '</button>');
    }
    if ([46, 47, 48, 49].includes(a.id)) {
      const sibling = findPlate(a.id % 2 ? a.id - 1 : a.id + 1);
      links.push('<button data-plate="' + sibling.id + '">另一幅 · ' + esc(sibling.title) + '</button>');
      const story = a.seat === 23 ? 'thread-noon' : 'thread-elder';
      if (thread?.key !== story && cover?.key !== story) links.push(route(story, '从头读这段故事'));
    }
    if ([52, 53, 54].includes(a.id)) {
      for (const next of [54, 53, 52]) if (next !== a.id)
        extras.push('<button data-plate="' + next + '">再看泰妍 · ' + esc(findPlate(next).title) + '</button>');
    }
    if ([1, 46, 52].includes(a.id)) {
      for (const next of [1, 52, 46]) if (next !== a.id)
        extras.push('<button data-plate="' + next + '">同一句落款 · ' + esc(findPlate(next).host) + '</button>');
    }
    if (a.id === 39) extras.push(route('parallel', '山外对读 · 查猪与杰哥'));
    const play = archive.drama.findIndex(t => t.plate === a.id);
    if (play !== -1) extras.push(route('drama-' + (play + 1), '猜下一句'));
    const peopleLinks = [];
    for (const seat of [a.seat, ...(a.companions || [])]) {
      const p = people[seat - 1];
      peopleLinks.push(route('member-' + p.uid, p.title + '小传'));
    }
    for (const key of [a.room, ...(a.otherRooms || [])]) {
      if (window.JMPeaks?.has(key)) peopleLinks.push(route('peak-' + key, JMTian.room(key) + '小志'));
    }
    // 画目常驻卷首。只在确有别幅可读时提供按人、按地点翻画的入口。
    const filters = [];
    if (plates.some(p => p !== a && includesSeat(p, a.seat)))
      filters.push('<button data-jg="more-seat">再看' + esc(nick(a)) + '的画</button>');
    if (plates.some(p => p !== a && includesRoom(p, a.room)))
      filters.push('<button data-jg="more-room">同游 · ' + esc(a.place) + '</button>');
    return (links.length ? '<div class="jgMore jgDest">' + links.join('') + '</div>' : '') +
      '<details class="jrAlso jgFurther"><summary>画中人与相关篇目</summary>' +
      '<div class="jgMore jgDest">' + extras.join('') + peopleLinks.join('') + '</div>' +
      (filters.length ? '<div class="jgMore">' + filters.join('') + '</div>' : '') + '</details>';
  }
  function imageLinks(a, file) {
    // Chrome 直接打开本地 HTML 时会忽略图片的 download，另开画幅以保留阅读位置。
    const local = location.protocol === 'file:';
    const link = (url, label, name, card = false) => {
      const action = name ? 'download="' + esc(name) + '"' : 'target="_blank" rel="noopener"';
      return `<a${card ? ' data-card' : ''} href="${url}" ${action} aria-label="${label}">${label} ${name ? '↓' : '↗'}</a>`;
    };
    const title = a.label || nick(a) + '与' + a.host;
    return link(file, '看原图') +
      (local ? '' : link(file, '下载原图', title + '_' + a.title + '.' + a.art.split('.').pop())) +
      (a.card ? link(esc(jmAsset('assets/' + a.card.file)), local ? '看题字版' : '存题字版',
        local ? '' : a.card.by + '与' + a.host + '_题字版.jpg', true) : '');
  }
  function show(id) {
    const a = findPlate(id);
    if (!a) return;
    stopPreviews();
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
    const file = esc(jmAsset('assets/' + a.art));
    // 合画可从两卷进入，优先回到当前筛选或下层正在看的画册。
    const book = document.querySelector('#panel[open] [data-river-open]')?.dataset.riverOpen;
    const room = state.host || archive.heroines[book]?.room;
    const albums = rooms(a).sort((x, y) => (y === room) - (x === room)).map(id => {
      const album = JMAlbums.entry(id, a.art);
      return album ? `<a class="jgAlbum" href="#${album.route}">${esc(album.name)}的画册 · ${album.count} 幅 →</a>` : '';
    });
    const evidence = evidenceRows(a);
    dialog.innerHTML =
      head(false) +
      '<div class="jgBody" tabindex="-1"><div class="jgDetail"><div class="jgOpening">' +
      '<div class="jgHeading"><small>宗门演义　·　' + esc(a.label || nick(a) + ' × ' + a.host) +
      '</small><h2>' + esc(a.title) + '</h2><h4>' + esc(a.rhyme) + '</h4></div>' +
      '<div class="jgLeft"><a class="jgImage" href="' +
      file +
      '" target="_blank" rel="noopener" title="看原图" aria-label="看原图，' + esc(a.title) + '">' +
      photo(a, 'detail') +
      '</a><div class="jgSave">' + imageLinks(a, file) +
      (a.room === '8727436' && !a.issue ? '<button data-gate>放大方印</button>' : '') +
      (a.quotes.length ? '<button data-jg="jump">查看原笺 ↓</button>' : '') +
      '</div></div><div class="jgControls"><nav class="jgTurn" aria-label="翻画">' +
      nav + '</nav><div class="jgAlbums">' + albums.join('') + '</div></div></div><article>' +
      a.story.flatMap(s => s.split(/\n+/)).map(s =>
        '<p' + (inkCited(s, evidence) ? ' class="recordVoice"' : '') + '>' + esc(s) + '</p>'
      ).join('') +
      '<div class="jgHost"><b>' +
      esc(a.place) +
      ' · ' +
      esc(a.alias) +
      '</b><a href="https://www.douyu.com/' +
      a.room +
      '" target="_blank" rel="noopener noreferrer">' +
      esc(a.current || a.host) +
      ' ↗</a></div><p class="jgNote">画面和故事为演义。' +
      (a.events ? '两地原笺按豆看时间排录，礼物另据 Adahn 记时。先后有据，隔山是否听见，只有当事人知道。'
        : a.quotes.length ? '以下原笺附有当时的直播间和时间。' : '观微这一页，照例只留笔墨。') +
      '</p>' +
      (a.events ? '<div class="jgProof"><h3>两地对时 <small>北京时间</small></h3>' +
        timeline(timelineRows(a)) + '</div>'
        : a.quotes.length ? refs(a.quotes) : '') +
      a.related
        .map(
          (c) =>
            '<details class="jrProof jgExtra">' +
            JMRead.proofSummary('还有一段', c.quotes.length, c.title) +
            '<p>' +
            esc(c.story) +
            '</p>' +
            timeline(c.quotes) +
            '</details>'
        )
        .join('') +
      (rows.length > 1 && idx >= 0 ? '<nav class="jgTurn jgTail" aria-label="卷末翻画">' + nav + '</nav>' : '') +
      connections(a) +
      '</article></div></div>';
    const body = sel('.jgBody');
    body.addEventListener('scroll', () => followReading(body, body), {passive:true});
    body.focus({ preventScroll: true });
  }
  // 逐幅换画会重建正文，观察固定的画窗即可。
  new ResizeObserver(() => {
    if (!dialog.open || !viewId) return;
    const body = sel('.jgBody');
    if (body) fitReadingPosition(body, body);
  }).observe(dialog);
  function address(key) {
    window.JMNav?.go(key, key === 'gallery' ? 'gallery' : 'painting');
  }
  function reset() {
    state = { mode: 'plates', q: '', seat: '', host: '', y: 0 };
  }
  const pageKey = (id) => id ? detailUrl(id) : 'gallery';
  // 去主播画册会关闭同游图。筛选和两层滚动位置只随来处的历史项恢复。
  function rememberAlbum(link) {
    if (history.state?.jm?.key !== pageKey(viewId)) return;
    const gallery = { state, scroll:sel('.jgBody').scrollTop, album:link.hash };
    try {
      history.replaceState({ ...history.state, gallery }, '');
    } catch {}
  }
  function start(id = 0, places = false) {
    let saved;
    if (!dialog.open) {
      origin = document.activeElement;
      if (history.state?.jm?.key === pageKey(id)) saved = history.state.gallery;
      if (saved) state = { ...saved.state };
      else {
        reset();
        if (places) state.mode = 'places';
      }
      dialog.showModal();
    } else if (!id && !viewId) {
      // 「画目」已恢复列表。随后到达的历史回退只同步路由，避免重绘丢掉滚动位置和焦点。
      return address('gallery');
    }
    if (id && findPlate(id)) show(id);
    else list(!!viewId);
    if (saved) {
      sel('.jgBody').scrollTop = saved.scroll;
      const links = [...dialog.querySelectorAll('.jgAlbum:not([hidden])')];
      (links.find(a => a.hash === saved.album) || links[0])?.focus({ preventScroll: true });
    }
  }
  function turn(delta) {
    const rows = result(),
      n = rows.findIndex((a) => a.id === viewId);
    if (n >= 0 && rows.length > 1) show(rows[(n + delta + rows.length) % rows.length].id);
  }
  // 只在从出处进入时展开命中的附段，不写入画册筛选和分享地址。
  function revealQuote(line, terms) {
    const row = dialog.querySelectorAll('.jgTime li')[line];
    if (!row) return;
    const fold = row.closest('details');
    if (fold) fold.open = true;
    const quote = row.querySelector('blockquote, .jgGift');
    quote.innerHTML = JMRead.marked(quote.textContent, terms);
    row.classList.remove('inkNext');
    row.classList.add('jgHit');
    row.tabIndex = -1;
    row.focus({ preventScroll: true });
    row.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-plate]');
    if (!b || dialog.contains(b)) return;
    start(+b.dataset.plate);
  });
  dialog.addEventListener('click', (e) => {
    e.stopPropagation();
    const album = e.target.closest('.jgAlbum');
    if (album && !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      // 由画册点进同一张画的故事，合起同游图即可回到原来的选折和缩图。
      if (pane.open && JMAlbums.samePage(currentPane?.route, album.hash.slice(1))) {
        e.preventDefault();
        return dialog.close();
      }
      e.preventDefault();
      rememberAlbum(album);
      dialog.close();
      JMNav.visit(album.hash.slice(1));
      return;
    }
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
    stopPreviews();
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
    evidenceRows,
    revealQuote,
    promo,
    strip,
    byRoom,
    roomPlates,
    words: (i) =>
      plates
        .filter((a) => includesSeat(a, i + 1))
        .map((a) => hostWord(a) + ' ' + a.title + ' ' + (a.label || ''))
        .join(' ')
  };
})();

;
/* scripts/passport.js */
// 方印是同一房间码的两种读法。小屏点开后可扫码，也可直接去直播间。
(() => {
  const locations = {
    倾云阙: [520, 615],
    '06': [1241, 620],
    '07': [459, 586],
    '08': [1245, 661],
    15: [470, 571],
    16: [1269, 564],
    17: [1246, 559],
    18: [1212, 602]
  };
  const modal = document.createElement('dialog');
  modal.id = 'jmGate';
  modal.setAttribute('aria-labelledby', 'jmGateTitle');
  modal.innerHTML =
    '<article><button data-gate-close aria-label="关闭通行印">×</button><small>倾云阙　·　歪门正道</small><h2 id="jmGateTitle">这一笑，歪到哪儿了？</h2><img width="462" height="462" alt="FG 直播间的二维码" loading="lazy" src="' + esc(jmAsset('assets/通行印.png')) + '"><p>本向暖门寻一笑，谁知拐进枫哥庙。</p><a target="_blank" rel="noopener noreferrer" href="https://www.douyu.com/9999">去看枫哥 · 斗鱼 9999 ↗</a></article>';
  document.body.append(modal);
  const open = () => {
    if (modal.open) return;
    modal.showModal();
    window.JMNav?.seal();
  };
  modal.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target === modal || e.target.closest('[data-gate-close]')) modal.close();
  });
  modal.addEventListener('keydown', (e) => e.stopPropagation());
  window.addEventListener('hashchange', () => modal.close());
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('[data-gate]')) {
        e.preventDefault();
        e.stopPropagation();
        open();
        return;
      }
      const a = e.target.closest('.jgImage,.jaFull');
      if (!a || !e.detail) return;
      const img = a.querySelector('img');
      const key = img?.getAttribute('src')?.split('/').pop()?.split('.')[0];
      const pt = locations[key];
      if (!pt) return;
      const r = img.getBoundingClientRect();
      // 画册用 contain 展示整幅画，点印时扣除两边或上下的留白。
      const scale = Math.min(r.width / 1536, r.height / 1024);
      const x = r.left + r.width / 2 + (pt[0] - 768) * scale;
      const y = r.top + r.height / 2 + (pt[1] - 512) * scale;
      const radius = Math.max(22, 61 * scale);
      if (Math.abs(e.clientX - x) > radius || Math.abs(e.clientY - y) > radius)
        return;
      e.preventDefault();
      e.stopPropagation();
      open();
    },
    true
  );
})();

;
/* scripts/choices.js */
// 题前只给上文。若画中有谜底，先用同席门人的小像，揭晓后再展画。
(() => {
  const scenes = archive.drama;
  const roomNames = {
    12899567: '杰哥与英梓',
    11518380: '徐哥与文文',
    8727436: '暖妹与阿绿、CS哥',
    9088841: '烟皇与大鹅',
    12512098: '一哥与羊羊',
    182102: '白毛坐堂',
    3903192: '苏州哥与苏阿灿',
    12846805: '帅宝与小田'
  };
  const names = (a) => {
    if (a.room === '8727436') return a.seat === 6 ? '阿绿与暖妹' : 'CS哥与暖妹';
    if (a.room === '12869858') return people[a.seat - 1].title + '与小冉';
    return roomNames[a.room] || people[a.seat - 1].title + '与' + a.quotes[0]['房间'];
  };
  const progress = progressSlot('jie.v2.quizplay');
  let solved = {};
  function syncSolved() {
    return progress.sync((old) => {
      solved = {};
      for (const a of scenes) {
        const choice = old?.[a.key];
        if (Number.isInteger(choice) && choice >= 0 && choice < 3) solved[a.key] = choice;
      }
    });
  }
  syncSolved();
  const done = (a) => Number.isInteger(solved[a.key]) && solved[a.key] >= 0 && solved[a.key] < 3;
  function img(a, small = false) {
    const seat = !done(a) && a.quiz.portraitSeat;
    const person = seat && people[seat - 1];
    const portrait = person && archive.portraits.find((row) => row.uid === person.uid);
    const source = person
      ? (small ? portrait?.thumb : portrait?.image) || person.face
      : (small && a.mini) || a.preview || 'assets/' + a.image;
    return '<img alt="" loading="lazy" decoding="async" width="1536" height="1024"' +
      (person ? ' class="jdPortrait"' : '') +
      jmReadingSource(source, !small && !person && 'auto, (max-width:720px) 88vw, min(40vw,460px)') + '>';
  }
  const score = () => scenes.filter((a) => solved[a.key] === 0).length;
  const played = () => scenes.filter(done).length;
  const badge = () =>
    ['山下听风客', '堂前掌灯人', '执卷知音', '观微亲传', '祖师肚里那条虫'][
      Math.floor((score() / scenes.length) * 4)
    ];
  const notice = () =>
    played() === scenes.length ? '封号 · ' + badge() : '已阅 ' + played() + ' / ' + scenes.length + ' 折';
  function promo() {
    return (
      '<button class="jdPromo" data-dp-list><span>' +
      img(scenes[0]) +
      '</span><div><small>问心小戏　·　' +
      hanNumber(scenes.length) +
      '折</small><b>这一句，他真敢说？</b><em>' +
      (played() ? notice() : '三句挑一句，猜他当时怎么答。') +
      '</em></div><i>' +
      icon('arrow') +
      '</i></button>'
    );
  }
  function strip(i) {
    const idx = scenes.findIndex((a) => a.seat === i + 1);
    return idx < 0 ? '' : '<button data-dp="' + idx + '">问心小戏 · ' + esc(names(scenes[idx])) + icon('arrow') + '</button>';
  }
  function byRoom(room) {
    const same = scenes.filter((a) => a.room === room);
    if (!same.length) return '';
    const seats = [...new Set(same.map((a) => a.seat))];
    return '<div class="jgRelated"><small>猜句原话</small>' +
      seats.map((seat) => {
        const tales = same.filter((a) => a.seat === seat);
        const scene = tales.find((a) => !done(a)) || tales[0];
        return '<button data-dp="' + scenes.indexOf(scene) + '">' + esc(names(scene)) + '</button>';
      }).join('') + '</div>';
  }
  const total = () =>
    '<div class="jdScore"><span>' + notice() + '</span><strong>猜中 ' + score() + ' 折</strong></div>';
  function put(content, replace, n) {
    focusId = -1;
    openPane((n === undefined ? JMAlbums.navigation('drama') : '') + '<section class="jdTheatre">' + content + '</section>', '问心小戏', replace,
      n === undefined ? 'drama' : 'drama-' + (n + 1));
  }
  function progressBar() {
    const next = scenes.findIndex(a => !done(a));
    return total() + '<div class="jdFoot">' +
      (next >= 0 ? '<button data-dp="' + next + '">' + (played() ? '接着猜' : '猜第一题') + ' →</button>' : '') +
      (played() > score() ? '<button data-dp-wrong>重看错题</button>' : '') +
      (played() ? '<button data-dp-reset>重新答题</button>' : '') + '</div>';
  }
  const verdict = a => done(a) ? (solved[a.key] ? '错' : '中') : '›';
  function list(replace = false) {
    syncSolved();
    put(
      '<small>问情谱　·　灯下听书</small><h2>这一句，他真敢说？</h2><p>话说到一半，且停一停。三句里，两句是观微添的戏。挑出他当时说的那一句，再看下文。</p>' +
        '<div class="jdProgress">' + progressBar() + '</div>' +
        '<div class="jdMenu">' + scenes.map((a, n) =>
          `<button data-dp="${n}">${img(a, true)}
            <span><small>${numeral(n)} · ${esc(names(a))}</small><b>${esc(a.title)}</b></span>
            <i>${verdict(a)}</i></button>`).join('') + '</div>',
      replace
    );
    const menu = inner.querySelector('.jdMenu');
    filterInPane(menu, menu.querySelectorAll('button'), '主播、门人或题名', (_, i) => {
      const a = scenes[i];
      return [names(a), JMAlbums.words(a.room), people[a.seat-1].words, a.title];
    });
    listReturn(inner, $('#panelName'), inner.querySelector('.jmListSearch'));
  }
  // 从一折回到目录时只更新进度和揭晓的画，保留原筛选、焦点和滚动位置。
  inner.addEventListener('jm:resume', ({detail}) => {
    if (detail.route !== 'drama') return;
    syncSolved();
    const progress = inner.querySelector('.jdProgress');
    const resume = progress.contains(detail.active);
    const top = inner.querySelector('.jdMenu').offsetTop;
    progress.innerHTML = progressBar();
    if (resume) detail.active = progress.querySelector('button');
    else if (detail.scroll > 0) detail.scroll += inner.querySelector('.jdMenu').offsetTop - top;
    inner.querySelectorAll('.jdMenu button').forEach((b, i) => {
      const mark = b.querySelector('i');
      const a = scenes[i];
      if (mark.textContent === verdict(a)) return;
      mark.textContent = verdict(a);
      if (a.quiz.portraitSeat) b.querySelector('img').outerHTML = img(a, true);
    });
  });
  function show(n, replace = false, justPicked = false) {
    syncSolved();
    const a = scenes[n];
    if (!a) return;
    const answered = done(a),
      line = a.quotes[a.quiz.at],
      choices = [line['发言'], ...a.quiz.wrong];
    const prev = a.quotes.slice(Math.max(0, a.quiz.at - (a.quiz.before ?? 2)), a.quiz.at);
    const quotes = rows => inkQuotes(rows.map(x => ({
      uid: people[x.seat - 1].uid, byline: people[x.seat - 1].title, room:x.房间, rid:x.房间号,
      time:x.时间, text:x.发言,
      key: answered && x === line
    })), {className:'jdQuote', short:true});
    const original = JMAlbums.playArt(a);
    const album = JMAlbums.entry(a.room, original);
    const src =
      (a.room === '8727436' ? '<button data-gate>放大二维码</button>' : '') +
      JMAlbums.bookLink(a.room, original) +
      '<a href="' + esc(jmAsset('assets/' + original)) + '" target="_blank" rel="noopener" aria-label="看原图">看原图 ↗</a>' +
      (a.room === '182102'
        ? '<a href="https://www.douyu.com/182102" target="_blank" rel="noopener noreferrer">国民大舅哥 ↗</a>'
        : '<button data-plate="' + a.plate + '">翻同游图 ↗</button>');
    let next = scenes.findIndex((s, i) => i > n && !done(s));
    if (next < 0) next = scenes.findIndex((s) => !done(s));
    // 进度只记选项序号，演义会修订。重读旧卷时不拿新句子冒充上回的选择。
    const answers = answered
      ? '<div class="jdReveal" aria-live="polite">' +
        (justPicked ? '<i class="jdSeal" aria-hidden="true">' + (solved[a.key] ? '惜' : '中') + '</i>' : '') +
        '<small>' +
        (solved[a.key] ? '猜错了 · 他的原话是' : '猜中了 · 果然是自己人') +
        '</small><blockquote>' +
        esc(line['发言']) +
        '</blockquote>' +
        (solved[a.key] && justPicked ? '<div class="jdPicked">你选的这句出自演义　' + esc(choices[solved[a.key]]) + '</div>' : '') +
        '<p><b>观微批曰　</b>' +
        esc(a.quiz.answer) +
        '</p></div>'
      : '<div class="jdChoices" role="group" aria-label="猜原话"><span>哪一句是当时的原话？</span>' +
        shuffle([0, 1, 2])
          .map(
            (k, i) =>
              '<button data-dp-choose="' + k + '"><i>' + '甲乙丙'[i] + '</i>' + esc(choices[k]) + '</button>'
          )
          .join('') +
        '</div>';
    const text =
      '<div class="jdFoot"><button data-dp-list>‹ 全卷</button><small>第' +
      numeral(n) +
      '折　·　' +
      esc(names(a)) +
      '</small></div><div class="jdPanel">' +
      (answered && album
        ? `<a data-ja-link href="#${album.route}" aria-label="到${esc(album.name)}的画册看图">${img(a)}<span>看画册 ↗</span></a>`
        : img(a)) +
      '<div><small>' +
      (answered ? '宗门演义' : '猜原话') +
      '</small><h2>' +
      esc(a.title) +
      '</h2><p>' +
      esc(answered ? a.rhyme : a.quiz.ask) +
      '</p></div></div>';
    const body = answered
      ? '<div class="jdStory">' +
        a.story.map((x) => '<p>' + esc(x) + '</p>').join('') +
        '</div><h3>当时的原笺 <small>' + a.quotes.length + ' 条</small></h3>' +
        quotes(a.quotes) + total() +
        '<div class="jdFoot">' +
        '<button data-dp-list>返回题目列表</button>' +
        (next < 0 ? '' : '<button data-dp="' + next + '">再猜一折 →</button>') +
        '</div><div class="jdFoot jdSources">' + src + '</div>' +
        JMRead.more('drama-' + (n + 1), a.room === '182102' ? [] : ['painting-' + a.plate])
      : '';
    put(
      '<article data-dp-id="' +
        n +
        '">' +
        text +
        (answered ? answers : '<div class="jdQuestion">' +
          (prev.length ? '<div class="jdBefore">' + quotes(prev) + '</div>' : '') + answers + '</div>') +
        body +
        '</article>',
      replace, n
    );
  }
  function save() {
    if (!progress.save(solved)) toast('本页可继续作答，刷新后可能丢失进度');
    document.querySelectorAll('.jdPromo').forEach((el) => (el.outerHTML = promo()));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset,
      live = !!b.closest('.jdTheatre');
    if ('dpList' in d) {
      if (live && frames.at(-1)?.route === 'drama') backPane();
      else list(live);
    }
    if ('dp' in d) show(+d.dp, live && !!b.closest('[data-dp-id]'));
    if ('dpChoose' in d) {
      const n = +b.closest('[data-dp-id]').dataset.dpId,
        a = scenes[n];
      if (!a) return;
      syncSolved();
      if (done(a)) {
        show(n, true);
        return;
      }
      solved[a.key] = +d.dpChoose;
      save();
      show(n, true, true);
    }
    if (('dpWrong' in d || 'dpReset' in d) && syncSolved()) {
      list(true);
      toast('另一页已更新成绩，请核对后再操作');
      return;
    }
    if ('dpWrong' in d) {
      const wrong = scenes.filter((a) => done(a) && solved[a.key] !== 0);
      if (wrong.length) {
        wrong.forEach((a) => delete solved[a.key]);
        save();
        show(scenes.indexOf(wrong[0]), true);
      }
    }
    if ('dpReset' in d) {
      if (!b.hasAttribute('data-ready')) {
        b.dataset.ready = '1';
        b.textContent = '确认清空成绩';
        return;
      }
      solved = {};
      save();
      list(true);
    }
  });
  window.JMPlay = { promo, strip, byRoom, list, show };
})();

;
/* scripts/ranking.js */
(function createRankings() {
  'use strict';
  // 只核对入围笺。引文用已公开的永久索引，计量和排序在打开时重算。
  const catalog = [
    [
      '温言榜',
      'long',
      '三句安慰话，只数汉字，字多的排前面',
      '谁把「看看风景」说成一封长信，还要她翻转镜头？',
      [
        ['0-1203', '杰哥 · 英梓', '让她抬眼看山色，自己低头写长笺。为了劝英子少看一会儿屏幕，先请她读完这么长一行字。'],
        ['3-671', '烟皇 · 大鹅', '别人忙着挑错，他偏替大鹅数做得好的地方。灯火不声张，照人最久长。'],
        ['5-1268', '阿绿 · 暖妹', '旁人忙着判输赢，他先替暖宝宝讨一句公道。答得对不对另议，认真二字得记。']
      ]
    ],
    [
      '回马榜',
      'gap',
      '同一桩事说两遍，间隔短者居先',
      '谁只花六秒，又说了一遍想念，专为给徒弟补个逗号？',
      [
        ['0-491 0-492', '杰哥 · 英梓', '人还在门边，话已走两遍。山门的规矩，头一遍算告辞，第二遍才算数。'],
        [
          '5-150978 5-150979',
          '阿绿 · 暖妹',
          '第二遍只多了个逗号。把「徒弟」二字念到这儿，恰好停一停，等那头应一声。'
        ],
        ['yang-12 yang-13', '一哥 · 羊羊', '十五秒，一哥就把请羊羊吃螃蟹的日子定下来了。大家都熟的那个日子，改天。']
      ]
    ],
    [
      '夜巡榜',
      'late',
      '各取一条夜话，只比凌晨钟点，越晚越高',
      '哪位在子墨楼熬到三点三十八分，还在为一句「幼稚」讨公道？',
      [
        ['0-554', '杰哥 · 英梓', '快到凌晨三点，杰哥还在琢磨，藏得这样好，英子怎么认出来的？且慢，万一她没认出来，今夜还睡得着么？'],
        ['4-200', '徐哥 · 文文', '都凌晨三点多了，徐哥还没睡。仔细一读，没睡的是他那点委屈。'],
        ['5-6321', '阿绿 · 暖妹', '「我错了」三个字都低了头，后面那双眼睛还往天上翻。']
      ]
    ],
    [
      '护身榜',
      'gap',
      '两句之间，谁最快补上一句解释',
      '谁跟大鹅说自己不封人，二十五秒后才说是怕自己被封？',
      [
        ['3-138 3-139', '烟皇 · 大鹅', '别人求个房管，好替大鹅守门。烟皇求个房管，怕哪天自己被关在门外。'],
        [
          '4-365 4-366',
          '徐哥 · 文文',
          '在文文面前，学杰学的功劳归徐哥。具体哪句话说得肉麻，那得找当晚借号的人。'
        ],
        ['yang-1 yang-2', '一哥 · 倾云阙念羊羊', '告诉暖妹自己想羊羊了。三十八秒后，一哥连信也懒得写了，打算把自己寄过去。']
      ]
    ],
    [
      '惜墨榜',
      'short',
      '直抒胸臆，只数汉字，少者居先',
      '谁在倾云阙只写了三个字，连那句「我爱你」的标点都省了？',
      [
        ['6-363', 'CS哥 · 暖妹', 'CS哥平常最爱提醒别人，开头那个字母要大写。这回稳了，三个汉字。'],
        ['yang-7', '一哥 · 羊羊', '不写门牌也不写街巷。五个字一出，听澜峰连夜把行李搬了。'],
        ['3-659', '烟皇 · 大鹅', '劝大鹅放宽心，六个字刚好。再多讲两条道理，倒像又给她布置了功课。']
      ]
    ],
    [
      '同声榜',
      'gap',
      '同场同句，前后相差几秒',
      '谁在倾云阙连着两日，留下五对同秒的「暖妹天天开心」？',
      [
        [
          '5-6820 6-5523 5-6900 6-5532 5-7363 6-5957 5-7377 6-5959 5-7561 6-6026',
          '阿绿 × CS哥',
          '五回都是同一句、同一秒。两峰隔水各执一笔，落下去却只听见一声。'
        ],
        ['1-3279 3-1220', '罡哥 × 烟皇', '前脚刚让杰哥先上，后脚又有人替他排了一次队。谦让之道，专让祖师。'],
        ['4-360 12-818', '徐哥 × 一哥', '劝杰哥勇敢一次，十二秒后再劝一次。勇敢的名额只有一个，军师倒占两席。']
      ]
    ],
    [
      '传声榜',
      'bark',
      '只数入选原笺里的「汪」，一字作一声',
      '谁还替打趣自己的人补了一笔，五条原笺合计十五声「汪」？',
      [
        ['0-74 0-90 0-232 0-419 0-1494', '杰哥 · 英梓', '一条三声，五条十五声。数到一半，隔壁养的那只也来帮忙了。'],
        [
          '9-2808 9-2987 9-3114 9-3259',
          '小畅 · 电饭宝',
          '连明日也没法继续了，末尾三声却一声没短。钱袋可空，礼数须周。'
        ],
        ['17-116984', '苏少 · 暖妹', '苏少写「汪汪难以启齿啊」。好消息，开头那两个字，账房已经替你算上了。']
      ]
    ],
    [
      '报喜榜',
      'date',
      '十二月三封喜报，先到者列前',
      '三封喜报，谁的最早？他刚在栖铃汀说找到家，不到一分钟便问起了三金五金。',
      [
        [
          'yang-7 yang-8 yang-9',
          '一哥 · 羊羊',
          '从找到家，到问三金五金，只隔五十八秒。再给他片刻，连五金店都开好了。'
        ],
        ['0-74', '杰哥 · 英梓', '报喜的有两位。一位长了本事，一位长了尾巴。'],
        ['9-3259', '小畅 · 电饭宝', '门外是副族长，门内是接引使。罡哥才露半边袍，小畅已把三声报。']
      ]
    ]
  ];
  function prepare([title, method, rule, riddle, entries]) {
    const ranked = entries.map(([refs, caption, note]) => {
      const texts = refs.split(' ').map((k) => archive.idx[k] && getRef(k));
      if (texts.some((q) => !q || q.type !== '本人弹幕')) return null;
      const stamp = (q) => Date.parse(q.t.replace(' ', 'T') + '+08:00') / 1000;
      const text = texts[0].m,
        time = texts[0].t;
      let value, label;
      if (method === 'gap') {
        value = stamp(texts[1]) - stamp(texts[0]);
        label = value + ' 秒';
      } else if (method === 'date') {
        value = stamp(texts[0]);
        label = time.slice(5, 10).replace('-', '月') + '日';
      } else if (method === 'late') {
        label = time.slice(11);
        value = -Number(label.replaceAll(':', ''));
      } else if (method === 'bark') {
        value = -texts.reduce((n, q) => n + q.m.split('汪').length - 1, 0);
        label = -value + ' 声';
      } else {
        const length = (text.match(/\p{Script=Han}/gu) || []).length;
        value = method === 'long' ? -length : length;
        label = length + ' 字';
      }
      const members = [...new Set(texts.map((q) => q.p))];
      const name = members.map((p) => (p.i === 4 ? '徐哥' : p.title)).join(' × ');
      return { refs, caption, note, texts, members, name, value, label };
    });
    if (ranked.includes(null)) return null;
    ranked.sort((a, b) => a.value - b.value);
    return { title, rule, riddle, ranked };
  }
  const boards = catalog.map(prepare).filter(Boolean);
  const shuffle = (list) => {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  let current = 0,
    seat = 0,
    game = null,
    paused = null,
    tucked = false,
    stored = true;
  // 只保存本局的榜号和席次，读回时重新关联原榜。原笺或名次变了就不套用旧答案。
  const progress = progressSlot('jiemen.rank.v1');
  const edition = progressVersion(boards.map((b) => [b.title, b.ranked.map((row) => row.refs)]));
  function save() {
    const round = game || paused;
    const data = { edition, current, seat, tucked, playing: !!game };
    if (round) {
      const { order, step, choices, picks } = round;
      data.round = {
        order, step,
        choices: choices.map((list, i) => list.map((row) => boards[order[i]].ranked.indexOf(row))),
        picks: picks.map((row, i) => choices[i].indexOf(row))
      };
    }
    stored = progress.save(data);
  }
  function restore(data) {
    current = seat = 0;
    game = paused = null;
    tucked = false;
    const index = (i, n) => Number.isInteger(i) && i >= 0 && i < n;
    const distinct = (ids, n) => Array.isArray(ids) && ids.length <= n &&
      new Set(ids).size === ids.length && ids.every((i) => index(i, n));
    if (data?.edition !== edition || !index(data.current, boards.length) ||
        !index(data.seat, boards[data.current].ranked.length)) return;
    if (data.round) {
      const { order, step, choices, picks } = data.round;
      if (!distinct(order, boards.length) || !order.length || !index(step, order.length + 1) ||
          !Array.isArray(choices) || choices.length !== order.length ||
          !Array.isArray(picks) || picks.length > order.length ||
          (picks.length !== step && picks.length !== step + 1)) return;
      const round = { order, step, choices: [], picks: [] };
      for (let i = 0; i < order.length; i++) {
        const ranked = boards[order[i]].ranked;
        if (!distinct(choices[i], ranked.length) || choices[i].length !== ranked.length) return;
        const rows = choices[i].map((id) => ranked[id]);
        round.choices.push(rows);
        if (i < picks.length) {
          if (!index(picks[i], rows.length)) return;
          round.picks.push(rows[picks[i]]);
        }
      }
      if (data.playing === true) game = round;
      else paused = round;
    }
    current = data.current;
    seat = data.seat;
    tucked = data.tucked === true;
  }
  function portraits(row) {
    return `<span class="dbFaces" aria-hidden="true">${row.members.map((p) => pic(p.i)).join('')}</span>`;
  }
  function slip(q) {
    return `<div class="dbSlip verse"><div><button data-person="${q.p.i}">${esc(q.p.title)} ↗</button><span>${esc(q.r)}</span>${inkTime(q.t)}${copyBtn(q)}</div><blockquote>${esc(q.m)}</blockquote></div>`;
  }
  function evidence(row, cut = 2) {
    const extra = row.texts.slice(cut);
    return `<div class="dbCase"><h4>${esc(row.caption)}<em>${row.label}</em></h4>
      ${row.texts.slice(0, cut).map(slip).join('')}
      ${JMRead.proof(extra, {title:'余下原笺'})}
      <p><b>观微批曰</b>${row.note}</p></div>`;
  }
  function launch(all) {
    const order = shuffle(all);
    paused = null;
    game = { order, step: 0, choices: order.map((i) => shuffle(boards[i].ranked)), picks: [] };
  }
  function reading() {
    const { ranked, rule } = boards[current];
    return `<div class="dbTabs" role="group" aria-label="分榜">${boards.map((q, i) => `<button data-db-tab="${i}" aria-pressed="${i === current}">${q.title}</button>`).join('')}</div>
      <div class="dbRule"><b>${rule}</b><span>点名字查看原笺</span></div>
      <div class="dbGrid"><div class="dbSeats">${ranked.map((row, i) => `<button data-db-seat="${i}" aria-pressed="${seat === i}"><i>${'壹贰叁'[i]}</i>${portraits(row)}<strong>${esc(row.name).replace(' × ', '<wbr> × <wbr>')}</strong><em>${row.label}</em></button>`).join('')}</div>
      <div aria-live="polite">${evidence(ranked[seat])}</div></div>`;
  }
  function match() {
    const { order, step, choices, picks } = game;
    const total = order.length;
    const right = (k) => picks[k] === boards[order[k]].ranked[0];
    const wins = picks.filter((_, k) => right(k)).length;
    const dots = `<div class="dbRoute" aria-hidden="true">${order.map((_, i) => `<span class="${i < picks.length ? (right(i) ? 'dbWin' : 'dbMiss') : ''}"></span>`).join('')}</div>`;
    if (step === total) {
      const title =
        wins === total
          ? '风云掌印使'
          : wins * 4 >= total * 3
            ? '听声辨人手'
            : wins * 2 >= total
              ? '识人小仙'
              : '看热闹散人';
      return `${dots}<div class="dbFinish"><small>猜中 ${wins} / ${total} 席</small><h3 tabindex="-1">${title}</h3>
      <p>${wins === total ? '一眼识尽满山仙，蒙面也知谁递笺。' : '山外青山楼外楼，认错同门再回眸。'}</p>
      <div class="dbReview">${order.map((i, k) => `<button data-db-review="${i}"><small>${right(k) ? '中' : '误'} · ${boards[i].title}</small>${esc(boards[i].ranked[0].name)} ↗</button>`).join('')}</div>
      <div class="dbAgain">${wins < total ? '<button class="dbGold" data-db-retry>再猜错题 · ' + (total - wins) + ' 席</button>' : ''}
      <button class="${wins === total ? 'dbGold' : 'dbReset'}" data-db-start>重猜八榜</button></div></div>`;
    }
    const board = boards[order[step]],
      answer = board.ranked[0],
      picked = picks[step];
    return `${dots}<div class="dbPlay"><small>${board.title}　·　${step + 1}/${total} 擂　·　中 ${wins} 席</small>
      <h3 tabindex="-1">${board.riddle}</h3>
      <div class="dbPicks">${choices[step].map((row, j) => `<button data-db-pick="${j}" ${picked ? 'disabled' : ''} class="${!picked ? '' : row === answer ? 'dbWin' : row === picked ? 'dbMiss' : ''}">${portraits(row)}<strong>${esc(row.name).replace(' × ', '<wbr> × <wbr>')}</strong><small>${!picked ? '甲乙丙'[j] : row === answer ? '榜首' : row === picked ? '所猜' : row.label}</small></button>`).join('')}</div>
      ${
        picked
          ? `<div class="dbReply"><b tabindex="-1">${right(step) ? '一猜便中' : '这一席看走眼了'} · ${esc(answer.name)}夺魁</b>
      <button class="dbGold" data-db-next>${step + 1 === total ? '领称号' : '下一擂'} →</button></div>${evidence(answer)}`
          : ''
      }</div>`;
  }
  function mount(root) {
    if (!boards.length || root.querySelector('.jmDouBang')) return;
    const box = document.createElement('section');
    box.className = 'jmDouBang';
    box.setAttribute('aria-label', '风云擂台');
    root.prepend(box);
    progress.sync(restore);
    let folded = tucked;
    function draw(target) {
      if (target) save();
      box.classList.toggle('dbFolded', folded);
      const round = game || paused;
      const resume = round && round.step === round.order.length ? '回看战绩' : '继续猜榜';
      box.innerHTML = `<div class="dbBanner"><div><h2>八榜会武</h2>
        <p${stored ? '' : ' role="alert"'}>${stored ? '只比笺中趣，不量席外心。' : '无法保存，刷新后进度会丢失。'}</p></div>
        <div class="dbActions">${folded ? '<button data-db-expand>展开分榜</button>' : '<button data-db-fold>收起擂台</button>'}
        <button class="dbGold" data-db-toggle>${game && !folded ? '回看分榜' : round ? resume : '猜榜首'} ${icon('arrow')}</button></div></div>
        ${folded ? '' : `<div class="dbInner">${game ? match() : reading()}</div>`}`;
      if (!target) return;
      const focus = box.querySelector(target);
      if (focus) {
        focus.focus({ preventScroll: true });
        const rect = focus.getBoundingClientRect();
        if (focus.matches('.dbReply b'))
          focus.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
        else if (focus.matches('.dbPlay h3, .dbFinish h3'))
          box.querySelector('.dbRoute').scrollIntoView({ block: 'start', behavior: 'instant' });
        else if (rect.top < ($('.mastHead')?.offsetHeight || $('header').offsetHeight) || rect.bottom > innerHeight - 20)
          focus.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (Object.keys(d).some((key) => key.startsWith('db')) && progress.sync(restore)) {
        folded = tucked;
        draw();
        toast('另一页已更新擂台，请从新进度继续');
        return;
      }
      if ('dbFold' in d) {
        folded = tucked = true;
        draw('[data-db-expand]');
      } else if ('dbExpand' in d) {
        folded = tucked = false;
        if (game) paused = game;
        game = null;
        draw('[data-db-tab][aria-pressed=true]');
      } else if ('dbToggle' in d || 'dbStart' in d || 'dbRetry' in d) {
        if ('dbToggle' in d && game && !folded) {
          paused = game;
          game = null;
        } else if ('dbToggle' in d && paused) {
          game = paused;
          paused = null;
        } else if ('dbRetry' in d) launch(game.order.filter((i, k) => game.picks[k] !== boards[i].ranked[0]));
        else if (!folded || !game) launch(boards.map((_, k) => k));
        folded = tucked = false;
        draw(!game ? '[data-db-tab][aria-pressed=true]' : game.picks.length > game.step ? '.dbReply b' : '.dbPlay h3, .dbFinish h3');
      } else if ('dbTab' in d || 'dbReview' in d) {
        if (game) paused = game;
        game = null;
        current = Number(d.dbTab ?? d.dbReview);
        seat = 0;
        draw('[data-db-tab][aria-pressed=true]');
      } else if ('dbSeat' in d) {
        seat = Number(d.dbSeat);
        draw('[data-db-seat][aria-pressed=true]');
      } else if ('dbPick' in d && game && game.picks.length === game.step) {
        game.picks.push(game.choices[game.step][Number(d.dbPick)]);
        draw('.dbReply b');
      } else if ('dbNext' in d && game && game.picks.length === game.step + 1) {
        game.step++;
        draw('.dbPlay h3, .dbFinish h3');
      }
    });
    draw();
  }
  window.JMDouBang = { mount, boards };
})();

