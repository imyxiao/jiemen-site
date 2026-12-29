/* scripts/portraits.js */
// 写照从本席选录入卷。观微自述只写演义，不列原笺。
(() => {
  const paintings = window.JMMirrors = archive.folios;
  const cast = archive.portraits;
  const find = uid => people.find(p => String(p.uid) === uid);
  const name = uid => find(uid).title;
  const label = i => String(i + 1).padStart(2, '0');
  const img = (source, alt = '', lazy = false, sizes = '') =>
    `<img${jmReadingSource(source, sizes)} alt="${esc(alt)}" decoding="async"${lazy ? ' loading="lazy"' : ''}>`;
  const link = (key, contents, cls = '') =>
    `<button type="button" class="${cls}" data-ink-route="${esc(key)}">${contents}</button>`;
  const handle = r => 'portrait-' + r.uid;
  const portrait = uid => cast.find(r => r.uid === uid);
  const chips = values => values.map(v => `<span>${esc(v)}</span>`).join('');
  const latest = archive.outings.slice(-5).reverse();
  const news = () => '<section class="inkNew" aria-label="新绘同游图">' +
    latest.map(row => {
      const id = row.id;
      const by = esc(row.card.by + ' · ' + row.host);
      return '<button data-plate="' + id + '">' +
        jmHomeArt('<img alt="" loading="lazy" decoding="async" src="' + esc(jmAsset('assets/' + row.thumb)) + '"' +
        (row.mini ? ' srcset="' + esc(jmAsset(row.mini)) + ' 240w, ' + esc(jmAsset('assets/' + row.thumb)) +
          ' 780w" sizes="(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 240px"' : '') + '>') +
        '<span><small>' + by + '</small><b>' + esc(row.title) + '</b></span></button>';
    }).join('') + '</section>';
  // 镜中人、山头小志和问情画册共用画像与原画地址。
  const keepers = new Map(archive.heroines.filter(s => s.keeper).map(({ room, name, place, keeper, keeperMini }) => {
    const path = 'keepers/' + room;
    return [room, { room, name, place, ...keeper, art: path + '-原画.webp', preview: 'assets/' + path + '.webp', mini: keeperMini }];
  }));
  // 宽屏小像至多 78px，已有的 200px 预览足够。手机的双列大图和高倍屏仍用大一档。
  function keeperCard(a) {
    const photo = img(a.preview, '', true);
    if (!a.mini) return photo;
    return `<picture><source media="(min-width:561px) and (max-resolution:2.5dppx), (max-width:430px) and (max-resolution:1dppx)"
      srcset="${esc(jmAsset(a.mini))}">${photo}</picture>`;
  }
  function guestBook() {
    return '<div class="inkHosts">' + [...keepers.values()].map(a =>
      '<div><button data-peak-book="' + a.room + '">' + keeperCard(a) +
      '<span><small>' + esc(a.place) + '</small><b>' + esc(a.name) + ' →</b></span></button>' +
      JMAlbums.bookLink(a.room, a.art, true) + '</div>').join('') + '</div>';
  }
  function trails(i, context) {
    const compact = context === 'map';
    const profile = context === 'profile';
    const row = window.JMStats?.periods.all.rows.find(r => r.i === i);
    const rooms = new Set(archive.outings.filter(a => a.seat === i + 1 || a.companions?.includes(i + 1)).map(a => a.room));
    for (const [key] of row?.rooms || []) rooms.add(key);
    const links = [...rooms].filter(key => window.JMPeaks?.has(key)).slice(0, compact ? 2 : 4).map(key => {
      const name = [JMTian.place(key), JMTian.room(key)].filter(Boolean).join(' · ');
      return '<button data-peak-book="' + key + '" title="' + esc(name) + '">' +
        esc(profile ? JMTian.room(key) : name + ' →') + '</button>';
    });
    const more = i === 0 && !compact ? link('parallel', '山外对读 · 查猪与杰哥' + (profile ? icon('arrow') : ' →'), 'inkButton') : '';
    if (!links.length) return more;
    if (profile) return profileFold('诸峰小志', links.length + ' 处',
      '<div class="inkTrails jmPathGrid">' + links.join('') + '</div>', 'jmPeakList') + more;
    return '<div class="inkTrails">' + links.join('') + more + '</div>';
  }
  function parallel() {
    const snow = JMTopics.all.find(t => t.id === 'snow');
    const after = JMTopics.all.find(t => t.id === 'snowAfter');
    const sheets = archive.artworks.flatMap((item, i) => item.book === 'parallel' ? [
      '<button class="inkPrint" data-scroll="' + i + '">' + img(item.preview || item.file, item.name, false, '(max-width:570px) 88vw, min(44vw,524px)') +
      '<span><small>' + (item.file.endsWith('.jpg') ? '贰 · 观微手记原卷' : '壹 · 五回合对照') +
      '</small><b>' + esc(item.name) + ' ↗</b></span></button>'
    ] : []).join('');
    return `<article class="inkPage inkParallel">
      <small>山外对读　/　观微手记</small><h2>查猪与杰哥，谁听谁的？</h2>
      <p class="inkRhyme">一箭穿营盼同行，一杯过岸怕留名。</p>
      <p>查猪就是查理斯，阿雅直播间里常喊他猪哥。他没拜过杰门。观微把他的弹幕和杰哥的咖啡单摆到一块儿，倒发现两人都挺会教人。</p>
      <p>12 月 22 日凌晨，查猪在直播间教阿雅打游戏。「你射箭的时候能不能 站好位置后瞄准第二波野怪？」隔了八秒，补上一句「不是必收两波野吗」。再过四十一秒，还是站位的事。这回轮到他自己了。<br>「这么听话怎么不让我进桌」</p>
      <p>这张桌子，指的是能跟阿雅一起打游戏的队伍。再看杰哥，托牛姐给英梓送咖啡，连杯子上该写什么都想好了。十六日，昨晚惹她生气的水友。十七日，昨晚又惹她生气的水友。多写个「又」，都没舍得写个「杰」。</p>
      <div class="inkPrints">${sheets}</div>
      <p class="inkCaption">点画展卷，可放大细读。两张旧稿照原貌收录。</p>
      <a class="snowFollow" href="${esc(jmAsset(snow.file))}">圣诞夜上篇 · ${esc(snow.title)}${icon('arrow')}</a>
      <a class="snowFollow" href="${esc(jmAsset(after.file))}">圣诞夜下篇 · ${esc(after.title)}${icon('arrow')}</a>
      <h3>一个想上桌，一个怕落款</h3>
      <p>查猪问的是「这么听话」。翻回 10 月 25 日凌晨，英梓要学叠纸牌，杰哥给她找好两位老师，先说「其他的铺路 我来解决」，二十六秒后又说「可以 我听你的」。这「听」字一来一回，观微忍不住给他们各添了一句回话。</p>
      <p>一边是，来，给你留了位子。另一边是，昨晚惹我生气的，是不是你？</p>
      <h3>平安夜，空椅子还在</h3>
      <p>12 月 24 日晚，阿雅说，要是没位子，她可以让出来。查猪先说「一起玩我就正常了」，隔了四十三秒，又问「我要你位置有啥用」。回头看，两天前那句「怎么不让我进桌」，大约还少写了两个字。她这一让，桌上空出了位子，也正好把「一起」让没了。</p>
      <div class="inkLinks">${link('folio-2', '前一杯 · 多放一个「又」')}<button data-plate="39">下一杯 · 两本账</button></div></article>`;
  }
  function doors() {
    $('#shelf .jmIssues').innerHTML = JMTopics.cards(JMTopics.featured, jmHomeArt);
    const paths = $('#jmPaths');
    const gate = (attr, art, title, note) =>
      '<button class="inkGate" ' + attr + '>' + jmHomeArt(art) + '<span><b>' + title +
      '</b><small>' + esc(note) + '</small></span>' + icon('arrow') + '</button>';
    paths.innerHTML = gate('data-ink-route="portraits"', img(cast[0].thumb, '', true), '门人写照', '看 ' + cast.length + ' 幅写照与原笺') +
      gate('data-ink-route="love"', img(paintings[0].albumMini || paintings[0].mini, '', true), '问情谱', '按主播读故事、看画册') +
      gate('id="jmClassics" title="杰哥经典语录" aria-label="杰哥经典语录" aria-haspopup="dialog"', icon('book'), '经典语录', '镇宗十句、搜索与收藏') +
      gate('id="jmPlay" aria-haspopup="dialog"', icon('cast'), '互动奇遇', '抽杰签、断案、选结局');
    paths.hidden = false;
    const node = $('#inkDoor');
    node.innerHTML = '<div class="homeTitle"><h2>新绘同游图</h2>' +
      '<button data-stage="gallery">全部同游图' + icon('arrow') + '</button></div>' + news();
    node.hidden = false;
  }
  function memberTopics(uid) {
    return JMTopics.all.filter(t => t.member === String(uid)).map(t =>
      `<a class="lampFollow" href="${esc(jmAsset(t.file))}">读专题 · ${esc(t.title)}${icon('arrow')}</a>`
    ).join('');
  }
  function teaser(person) {
    const row = portrait(person.uid);
    if (!row) return memberTopics(person.uid);
    return link(handle(row), img(row.thumb) +
      `<span><small>门人写照　/　${row.count ? esc(person.title) + '的旧事' : '执笔人自述'}</small>
      <b>${esc(row.title)}</b><em>${esc(row.couplet)}</em></span>` + icon('arrow'), 'inkGlance') + memberTopics(person.uid);
  }
  const quotes = (rows, uid) => inkQuotes(rows.map(q => ({
    uid: uid || q.uid, byline: name(uid || q.uid), room:q.room, time:q.time, text:q.text
  })));
  function nextUp(rows, i, key, index, title) {
    const side = (delta, label) => link(key(rows[(rows.length + i + delta) % rows.length]), label);
    return `<div class="inkNav">${side(-1,'← 上一幅')}${link(index, title)}${side(1,'下一幅 →')}</div>`;
  }
  const card = t => {
    const preview = esc(jmAsset(t.mini));
    const set = jmReadingSet(t.mini) || jmAsset(t.mini) + ' 540w';
    const sizes = t.albumMini ? ` srcset="${esc(jmAsset(t.albumMini))} 240w, ${esc(set)}"
      sizes="auto, (max-width:899px) 45vw, min(29vw,344px)"` : '';
    return link(t.route, `<img alt="" loading="lazy" decoding="async" src="${preview}"${sizes}>
      <span><small>${esc(t.head)}</small><b>${titleParts(t.title)}</b></span>`, 'inkPrint');
  };
  const shelf = (list) => `<div class="inkPrints">${list.map(card).join('')}</div>`;
  function cover(art) {
    return (art ? JMAlbums.navigation('folios') : '') + `<section class="inkPage inkBook${art ? ' inkFolios' : ''}">
      ${art ? `<small>问情谱　/　观微手记</small><h2>镜中人</h2><h3 class="inkGroup">主播小像<small><span class="inkCount">${keepers.size} 幅 · </span>读诸峰小志</small></h3>` : ''}
      ${art ? guestBook() + `<h3 class="inkGroup">画中故事<small><span class="inkCount">${paintings.length} 幅 · </span>读镜中人手记</small></h3>` + shelf(paintings) : `<div class="inkWall">${cast.map((r, i) => link(handle(r),
        img(r.thumb, '', i > 5, (i > 5 ? 'auto, ' : '') + '(max-width:570px) 44vw, (max-width:899px) 29vw, 220px') + `<span>${label(i)}　${esc(name(r.uid))}</span><small>${esc(r.title)}</small>`
      )).join('')}</div>`}
      ${art ? `<div class="inkLinks">${link('parallel', '山外对读 · 查猪与杰哥 →', 'inkButton')}
        ${link('portraits', '看门人写照 →', 'inkButton')}</div>` : ''}</section>`;
  }
  function portraitNote(p, nickname) {
    if (!p.count) return `<div class="inkAbout"><b>${esc(nickname)}</b>　执笔人自述，只作演义，未收录本人原笺</div>`;
    return `<div class="inkAbout">
      <div class="inkSource"><b>${esc(nickname)}</b>
        <span><time>${esc(p.from)}</time> 至 <time>${esc(p.until)}</time></span></div>
      <div class="inkFigures"><span><strong>${p.count.toLocaleString('zh-CN')}</strong> 条原笺</span>
        <span>活跃 <strong>${p.days}</strong> 天</span></div>
      <div class="inkNote">写照只取言语间流露的性情。<span>原笺保留当时的房名，时间均为北京时间。</span></div>
    </div>`;
  }
  // 同游图按出镜人，镜中人按手记所引原笺的署名。每幅画、每篇手记只列一次。
  const mirrorsFor = uid => paintings.filter(t => t.quotes.some(q => q.uid === String(uid)));
  function portraitArt(m) {
    const gallery = JMArt.strip(m.i, 'fold');
    const related = mirrorsFor(m.uid);
    if (!gallery && !related.length) return '';
    const entries = related.map(t => link(t.route, '<span>' + esc(t.title) + '</span>' + icon('arrow'))).join('');
    const mirrors = entries ? profileFold('镜中人', related.length + ' 篇', '<div class="inkRoutes">' + entries + '</div>') : '';
    return '<div class="jmTogether inkFurther">' + gallery + mirrors + '</div>';
  }
  function feature(p) {
    const m = find(p.uid);
    const name = esc(m.title);
    const thread = JMRead.threads.find(t => t.cover === handle(p));
    const sheet = p.story.map((para, i) =>
      `<section class="inkPart"><h3><span>${['壹','贰','叁'][i]}</span>${esc(p.traits[i])}</h3>
       <p>${esc(para)}</p>${quotes(p.examples[i] || [], p.uid)}</section>`).join('');
    return `<article class="inkPage">
      <div class="inkFront"><a href="${esc(jmAsset(p.image))}" title="看原图" aria-label="看原图，${name}的国风角色画" target="_blank" rel="noopener">${img(p.image,name + '的国风角色画')}</a>
       <div><small>${m.dao && m.dao !== m.title && m.dao !== '待定' ? esc(m.dao) + '　/　' : ''}${esc(m.pos)}</small><h2>${name}</h2>
        <div class="inkSub">${esc(p.title)}</div><p class="inkRhyme">${esc(p.couplet).replace('，','，<br>')}</p>
        <div class="inkTags">${chips(p.traits)}</div>
        <div class="inkLinks">${link('member-' + p.uid, '人物小传')}${link('portraits','全部写照')}</div>
        <p class="inkCaption">${esc(p.scene)}</p>
        ${portraitNote(p, m.n)}
        <p class="inkReading">${esc(p.reading)}</p></div></div>
      ${thread ? link(thread.key, '<span>串读 · ' + titleParts(thread.title) + '</span>' + icon('arrow'), 'inkButton') : ''}
      ${sheet}
      ${nextUp(cast, cast.indexOf(p), handle, 'portraits','全部写照')}
      ${memberTopics(p.uid)}
      ${portraitArt(m)}</article>`;
  }
  function tale(t) {
    const i = paintings.indexOf(t);
    const album = JMAlbums.mirrorLink(t.id).slice(1);
    const peopleInStory = [...new Set(t.quotes.map(q => q.uid))];
    const albums = [t.room, ...(t.otherRooms || [])].map(room => JMAlbums.bookLink(room, t.art));
    return `<article class="inkPage inkTale">
      <small>镜中人　/　${label(i)}　·　${esc(t.head)}</small><h2>${esc(t.title)}</h2>
      <div class="inkOpening">
        <div>${link(album, img(t.preview,t.caption) + '<span>入画册看大图 ↗</span>', 'inkFull')}
          <p class="inkCaption">${esc(t.caption)}</p></div>
        <div><h3>画从何处来</h3><p>${esc(t.lead)}</p>
          <a class="inkFootnote" href="${esc(t.source.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(t.source.name)} · ${esc(t.source.group)}　${esc(t.source.title)}</span>${icon('arrow')}</a>
          <div class="inkLegend">${albums.join('')}</div></div>
      </div>
      <div class="inkManuscript">
      <h3>观微手记 <small>演义</small></h3>
      ${t.paragraphs.map(p => '<p>' + esc(p) + '</p>').join('')}
      <h3>翻阅原笺 <small>${t.quotes.length} 条 · 北京时间</small></h3>
      ${quotes(t.quotes)}
      </div>
      ${nextUp(paintings, i, t => t.route, 'folios', '全部手记')}
      <div class="inkRoutes">
        <div><small>门人写照</small>${peopleInStory.map(uid => link('portrait-' + uid, esc(name(uid)) + icon('arrow'))).join('')}</div>
        ${t.id === '糯糯' ? '<button data-plate="55">同游图 · 好不容易轮到猫了' + icon('arrow') + '</button>' + link('river27-6', '读聚拢的晚安' + icon('arrow')) : ''}
        ${t.id === '牛姐' || t.id === '英梓' ? '<button data-plate="39">续篇 · 一杯咖啡，两本账' + icon('arrow') + '</button>' + link('parallel', '山外对读 · 查猪与杰哥' + icon('arrow')) : ''}</div></article>`;
  }
  function open(key) {
    if (key === 'parallel') {
      focusId = -1;
      return openPane(parallel(), '山外对读', false, key);
    }
    const p = key.startsWith('portrait-') && portrait(key.slice(9));
    const t = paintings.find(a => a.route === key);
    if (!p && !t && key !== 'portraits' && key !== 'folios') return;
    const replace = pane.open && ((t && currentPane?.route?.startsWith('folio-')) || (p && currentPane?.route?.startsWith('portrait-')));
    focusId = -1;
    openPane(p ? feature(p) : t ? tale(t) : cover(key === 'folios'),
      t || key === 'folios' ? '镜中人' : '门人写照', !!replace, key);
    if (key === 'folios') {
      const rows = [...keepers.values(), ...paintings];
      const cards = inner.querySelectorAll('.inkHosts > div, .inkPrints .inkPrint');
      filterInPane(inner.querySelector('.inkGroup'), cards, '主播、房间号、画名', (_, i) => {
        const t = rows[i];
        return [t.head, t.title, JMAlbums.words(t.room), ...(t.otherRooms || []).map(JMAlbums.words)];
      });
    }
    if (key === 'portraits') {
      const wall = inner.querySelector('.inkWall');
      filterInPane(wall, wall.querySelectorAll('button'), '人名、别名、题名',
        (_, i) => [find(cast[i].uid).words, cast[i].title]);
    }
    if (key === 'folios' || key === 'portraits') {
      listReturn(inner, $('#panelName'), inner.querySelector('.jmListSearch'));
    }
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('button[data-ink-route]');
    if (!button) return;
    const key = button.dataset.inkRoute;
    if (JMAlbums.samePage(frames.at(-1)?.route, key)) backPane();
    else JMNav.visit(key);
  });
  window.JMPortraitBook = { teaser, open, trails, keepers, mirrorsFor };
  doors();
})();

;
/* scripts/quotes.js */
// 旧卷保留原来的画号和选录。续卷取同游图作封面，原话单独核对，不另占签号。
(() => {
  const stories = archive.heroines;
  // 目录先读有来回的几卷。卷号、画号与人物原笺仍按原席次查找。
  const featured = [1, 4, 31, 5, 27, 34, 8, 7, 35, 6, 2, 3, 12, 33, 13, 30, 29, 32, 14, 24, 17, 9];
  const order = [...new Set([...featured.map(n => n - 1), ...stories.keys()])].filter(i => stories[i]);
  const mirrors = window.JMMirrors || [];
  const mirrorRoutes = new Map();
  const mirrorLink = (id) => mirrorRoutes.get(id) || '';

  // 小戏有时复用同游图的预览。按图名找原画，同一题关联的故事可能用的是另一幅画。
  const playArt = a => a.original || archive.outings.find(p => p.thumb === a.image)?.art || a.image;
  // 一幅原画可能同时是列传封面、小戏插图和同游图。按房间和原文件合并。
  const albums = stories.map((s, i) => {
    const rows = new Map();
    const add = (art, preview, mini, title, extra) => {
      const row = rows.get(art) || { art, title, preview, mini: mini || preview };
      Object.assign(row, extra);
      rows.set(art, row);
    };
    const cover = s.cover || s.place + '.png';
    // 单绘的列传封面取第一折的短题。若为同游图，下面会换回画作本身的题名。
    add(cover, s.preview || 'assets/' + cover, s.mini, s.stages[0].name, { cover:true });
    const plates = archive.outings.filter(a => a.room === s.room);
    const originalPlates = plates.filter(a => !a.appendToAlbum);
    const plays = new Map();
    archive.drama.forEach((a, i) => {
      if (a.room !== s.room) return;
      const art = playArt(a);
      const plate = plates.find(p => p.art === art);
      if (plays.has(art)) return;
      plays.set(art, i + 1);
      // 小戏借用续画时只记入口，等同游图排到册末再挂上。
      if (!plate?.appendToAlbum) add(art, a.preview || 'assets/' + a.image, a.mini, a.title, { seat: a.seat });
    });
    const addPlate = a => add(a.art, 'assets/' + a.thumb, a.mini, a.title,
      { plate: a.id, title: a.title, seat: a.seat, label: a.label, wide: a.issue === 1 });
    originalPlates.filter(a => !a.issue && !a.supplement).forEach(addPlate);
    // 旧画序号已用于分享链接。新画只在各册末尾追加，不按题名重排。
    const addMirror = a => add(a.art, a.preview, a.albumMini || a.mini, a.title, { mirror: a });
    mirrors.filter(a => a.room === s.room && !a.appendToAlbum).forEach(addMirror);
    originalPlates.filter(a => a.issue || a.supplement).forEach(addPlate);
    // 合画另入同画主播的卷，保留手记的原始去处。只挂明确标注的房间，原笺提及不算入画。
    mirrors.filter(a => a.otherRooms?.includes(s.room) && !a.appendToAlbum).forEach(addMirror);
    const keeper = JMPortraitBook.keepers.get(s.room);
    if (keeper) add(keeper.art, 'assets/' + keeper.art, s.keeperMini || keeper.preview, keeper.place + ' · ' + keeper.name, { keeper });
    archive.outings.filter(a => a.otherRooms?.includes(s.room) && !a.appendToAlbum).forEach(addPlate);
    // 老续画保留先同游、后镜中人的顺序。各类新画共用递增的 albumOrder，免得旧链接换图。
    const appended = a => a.appendToAlbum && (a.room === s.room || a.otherRooms?.includes(s.room));
    const additions = [
      ...archive.outings.filter(appended).map(a => [a, addPlate]),
      ...mirrors.filter(appended).map(a => [a, addMirror])
    ];
    if (s.season) additions.push([s.season, a =>
      add(a.art, a.preview || 'assets/' + a.art, a.mini, a.title, { season: a })]);
    additions.sort(([a], [b]) => (a.albumOrder ?? 0) - (b.albumOrder ?? 0));
    additions.forEach(([a, append]) => append(a));
    const album = [...rows.values()];
    album.forEach((item, n) => {
      if (plays.has(item.art)) item.play = plays.get(item.art);
      if (item.mirror?.room === s.room) mirrorRoutes.set(item.mirror.id, '#' + riverKey(i, 0, n));
    });
    return album;
  });
  // 没有列传的主播也能按名字找画。小戏单幅只引用原题，不占卷号。
  const books = stories.map((s, i) => ({
    room: s.room, place: s.place, pics: albums[i],
    name: s.name || archive.outings.find(a => a.room === s.room)?.host || s.who.split(' · ')[0],
    aliases: [s.who, fates[i].lady, fates[i].aliases]
  }));
  archive.drama.forEach((a, n) => {
    if (stories.some(s => s.room === a.room)) return;
    let book = books.find(b => b.room === a.room);
    if (!book) {
      const label = a.quotes.find(q => q.房间号 === a.room)?.房间 || a.room;
      book = { room:a.room, name:a.room === '182102' ? '白毛' : label,
        place:a.room === '182102' ? '白发台' : '', aliases:[label], pics:[] };
      books.push(book);
    }
    const art = playArt(a);
    if (!book.pics.some(p => p.art === art))
      book.pics.push({art, title:a.title, mini:a.mini, preview:a.preview || 'assets/' + a.image, play:n+1});
  });
  const host = i => books[i].name;
  const shelfOrder = [...new Set([...order, ...books.keys()])];
  const shelfRoute = k => k ? 'album-' + books[k-1].room : 'love';
  const roomIndex = new Map(books.map((b, i) => [b.room, i]));
  const shelfIndex = key => key?.startsWith('album-') ? (roomIndex.get(key.slice(6)) ?? -1) + 1 : 0;
  const names = books.map(b => jmFields([b.name, b.place, b.room, ...b.aliases]));
  const words = room => names[roomIndex.get(room)] || '';
  // 画册里只查人。全站目录还要把“插画”和“列传”等词用作栏目线索。
  function hostQuery(value, directory = false) {
    return value.trim().replace(/^(\S+?)\s*(?:的\s*)?(?:(?:全部|所有)\s*)?(四时小像|小像|画像|插画|插图|画册|列传)$/,
      directory ? '$1 $2' : '$1');
  }
  // 只按画作的明确归属回链。合画在每位主播的画册中有各自的画号。
  function entry(room, art) {
    const i = roomIndex.get(room);
    if (i == null) return;
    const {name, pics} = books[i];
    const n = pics.findIndex(a => a.art === art);
    return {name, count:pics.length, route:stories[i] && n >= 0 ? riverKey(i, 0, n) : shelfRoute(i+1)};
  }
  function bookLink(room, art, compact = false) {
    const book = entry(room, art);
    if (!book) return '';
    const name = esc(book.name);
    return `<a class="jaBookLink" data-ja-link href="#${book.route}" aria-label="${name}的画册，共 ${book.count} 幅">
      ${compact ? '' : name + '的'}画册 · ${book.count} 幅${icon('arrow')}</a>`;
  }
  const openers = [
    '杰哥请英子喝咖啡，回回不肯署名，回回都怕她认不出来。',
    '烟皇先问大鹅带没带护腰，转头又想当她直播间的房管。他急着给谁禁言？',
    '文文的直播间里，谁爱管她叫老婆？徐哥说他知道，可他不能说。二十秒后，他又开口了。',
    '阿绿负责发号施令，CS 哥负责改错字。暖妹只说手疼，这堂课就换了个讲法。',
    '一哥在羊羊的直播间里张罗婚事。说好要备金首饰，怎么逛到五金店去了？'
  ];
  function choices(i, viewing = false) {
    const name = esc(host(i));
    const story = '读' + hanNumber(stories[i].stages.length) + '折故事';
    const pictures = viewing ? '逐幅看图' : '看 ' + albums[i].length + ' 幅插画';
    return `<div class="jaChoices">
      <button data-story-start data-river="${i}" aria-label="${name} · ${story}" aria-haspopup="dialog">${story}${icon('arrow')}</button>
      <a data-ja-link href="#${viewing ? riverKey(i, 0) : shelfRoute(i+1)}" aria-label="${name} · ${pictures}"${viewing ? ' aria-haspopup="dialog"' : ''}>${pictures}${icon('arrow')}</a>
    </div>`;
  }
  function shortcut(i) {
    const s = stories[i];
    const cover = `<img width="240" height="160" src="${esc(jmAsset(s.mini))}" alt="" loading="lazy" decoding="async"
      srcset="${esc(jmAsset(s.mini))} 240w, ${esc(jmAsset(s.preview))} 780w" sizes="(max-width:620px) 25vw, (max-width:940px) 46vw, min(30vw, 400px)">`;
    return `<article class="jaStory">
      <a class="jaCover" data-ja-link href="#${shelfRoute(i+1)}" aria-label="看${esc(host(i))}的全部插画">${jmHomeArt(cover)}</a>
      <b>${esc(host(i))}</b>
      <strong>${esc(s.title)}</strong><em>${esc(s.lead || openers[i])}</em>
      ${choices(i)}${portraitLinks(i)}</article>`;
  }
  function portraitLinks(i) {
    const links = [];
    albums[i].forEach((item, n) => {
      const { mirror, keeper, season } = item;
      if (!mirror && !keeper && !season) return;
      // 总览中一画只出现一次，合画归到同画主播的故事下。
      if (mirror && (mirror.otherRooms?.[0] || mirror.room) !== stories[i].room) return;
      const kind = season ? '小像' : mirror ? '镜中人' : '山中主人';
      const label = season ? '四时小像' : kind + ' · ' + (mirror ? mirror.head : keeper.name);
      const thumb = `<img src="${esc(jmAsset(item.mini))}" alt="" width="120" height="80" loading="lazy" decoding="async">`;
      links.push(`<a data-ja-link${season ? ' data-season' : ''} href="#${riverKey(i, 0, n)}" title="${esc(item.title)}"
        aria-label="${esc(host(i) + ' · ' + label + ' · ' + item.title)}">
        ${jmHomeArt(thumb)}${kind}${season ? '<small>' + esc(item.title) + '</small>' : ''}</a>`);
    });
    return links.length ? `<div class="jaMirrors" aria-label="主播画像" role="group">${links.join('')}</div>` : '';
  }
  // 五栏沿用原有地址。各栏只在目录显示导航，读正文或答题时给内容留出空间。
  const sections = [
    ['love', '问情列传', '找主播、看画册', '看画册', '女主播 女君列传 画册'],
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
  function kind(a) {
    if (a.mirror) return '镜中人';
    if (a.keeper) return '山中客';
    if (a.season) return '四时小像';
    if (a.plate) return '同游图';
    return a.play && !a.cover ? '问心小戏' : '列传封面';
  }
  // 同高时的相对宽度。竖幅 2:3，常幅 3:2，第一期邸报的两幅横卷 16:9。
  const artSpan = a => a.keeper || a.season ? 12 : a.wide ? 32 : 27;
  // 按相近的画幅总宽分行。手机一行最多两幅，长册末尾的竖画跟邻画同排。
  function rowSpans(pics, columns) {
    let total = pics.reduce((sum, a) => sum + artSpan(a), 0);
    let rows = columns === 2 ? Math.ceil(pics.length / 2) : Math.ceil(total / (27 * columns + 12));
    const widths = [];
    for (let first = 0; first < pics.length; rows--) {
      let end = first + 1, row = artSpan(pics[first]);
      while (end <= pics.length - rows && (columns !== 2 || end - first < 2)) {
        const next = artSpan(pics[end]);
        if (row + next / 2 > total / rows && (columns !== 2 || pics.length - end <= 2 * (rows - 1))) break;
        row += next;
        end++;
      }
      while (first < end) widths[first++] = row;
      total -= row;
    }
    return widths;
  }
  function pictureCard(i, a, n, layout) {
    const vertical = !!(a.season || a.keeper);
    const standalone = !stories[i];
    const href = standalone ? jmAsset('assets/' + a.art) : '#' + riverKey(i, 0, n);
    const link = standalone ? 'target="_blank" rel="noopener"' : 'data-ja-link aria-haspopup="dialog"';
    const larger = a.keeper ? a.keeper.preview : a.mirror ? a.mirror.mini : a.preview;
    const small = esc(jmAsset(a.mini));
    // 少于五幅的短册会排成大图。长册中的普通横图仍用目录预览，避免全册下载阅读图。
    const short = books[i].pics.length < 5;
    const width = window.JM_READING?.[larger]?.[0] || (a.season ? 620 : 780);
    const cardSet = (short || a.mirror || a.keeper) && jmReadingSet(larger);
    const sources = larger && larger !== a.mini ? ` srcset="${small} ${vertical ? 200 : 240}w, ${esc(cardSet || jmAsset(larger) + ' ' + width + 'w')}"
      sizes="auto, (max-width:720px) 48vw, ${short ? 'min(50vw, 610px)' : 'min(32vw, 400px)'}"` : '';
    const style = `--span:${artSpan(a)};--large:${layout[0][n]};--medium:${layout[1][n]};--small:${layout[2][n]}`;
    return `<a class="jaPrint" style="${style}" ${link} href="${esc(href)}"
      aria-label="第 ${n + 1} 幅，${kind(a)}，${esc(a.title)}${standalone ? '，看原图' : ''}">
      ${jmHomeArt(`<img loading="lazy" decoding="async" src="${small}"${sources} width="240" height="160" alt="">`)}
      <span class="jaPrintTitle"><small>${String(n+1).padStart(2,'0')}　${kind(a)}${standalone ? ' · 看原图 ↗' : ''}</small>
        <b>${esc(a.title)}</b></span></a>`;
  }
  function shelf(i) {
    const book = books[i];
    const layout = [4, 3, 2].map(columns => rowSpans(book.pics, columns));
    const buttons = stories[i] ? choices(i, true) :
      `<button class="jaSingle" data-dp="${book.pics[0].play-1}">猜这句原话${icon('arrow')}</button>`;
    return `<section class="jaCollection" aria-label="${esc(book.name)}的画册">
      <div class="jaCollectionHead">
        <h2>${esc(book.name)}的画册 <small>共 ${book.pics.length} 幅</small></h2>${buttons}
      </div>
      <div class="jaPrints" data-count="${book.pics.length}">${book.pics.map((a, n) => pictureCard(i, a, n, layout)).join('')}</div></section>`;
  }
  function picker(selected) {
    const tabs = shelfOrder.map(i => {
      const name = host(i), count = books[i].pics.length;
      return `<button data-fate="${i+1}"${name.length > 3 ? ' data-long' : ''} aria-label="${esc(name)} · ${count} 幅插画" aria-pressed="${selected === i+1}">
        <span>${esc(name)}</span><small aria-hidden="true">${count}幅</small></button>`;
    });
    return navigation('love') + `<div class="jaPicker">
      ${selected ? `<button type="button" class="jaAll" data-fate="0">${icon('arrow')}全部主播</button>` : '<h2>主播画册</h2>'}
      <label>${icon('search')}<input id="jaHost" type="search" maxlength="90" aria-label="查找主播"
        placeholder="搜主播、别名或房间号" enterkeyhint="search" autocomplete="off"></label>
      <button type="button" class="jaShare" data-share-route="${shelfRoute(selected)}"${selected ? '' : ' hidden'}>分享画册</button>
      <button type="button" id="jaExpand" aria-controls="jaHosts" aria-expanded="true"></button>
    </div>
    <div class="jaCount" role="status"></div>
    <div id="jaHosts" class="passes" role="group" aria-label="按主播看插画">${tabs.join('')}</div>
    <div class="jaMatches" hidden></div>`;
  }
  let expanded;
  // 搜索词只写回来处的浏览记录。分享独立画册时只带房间号。
  function rememberPicker() {
    if (history.state?.jm?.key !== shelfRoute(filter)) return;
    const anchor = [...grid.querySelectorAll('button,a')].indexOf(document.activeElement);
    const picker = { q:$('#jaHost').value, expanded:$('#jaHosts').classList.contains('expanded'),
      notes:!!grid.querySelector('.jaNotes[open]'), top:scrollY, anchor };
    try { history.replaceState({...history.state, picker}, ''); } catch {}
  }
  function bindPicker() {
    const search = $('#jaHost'), list = $('#jaHosts'), toggle = $('#jaExpand');
    const status = grid.querySelector('.jaCount'), results = grid.querySelector('.jaMatches');
    const index = grid.querySelector('.jaIndex'), share = grid.querySelector('.jaShare');
    const buttons = Array.from(list.children);
    function expand(open) {
      list.classList.toggle('expanded', open);
      toggle.setAttribute('aria-expanded', open);
      toggle.textContent = open ? '收起名单' : filter ? '换主播' : '全部 ' + books.length + ' 位';
    }
    const saved = history.state?.jm?.key === shelfRoute(filter) && history.state.picker;
    expand(saved ? saved.expanded : !filter && (expanded ?? !matchMedia('(max-width:940px)').matches));
    toggle.onclick = () => {
      const open = !list.classList.contains('expanded');
      if (!filter) expanded = open;
      expand(open);
    };
    // 只搜已标注的主播和别名。精确到一位时直接铺开整册，输入过程不写历史。
    function find() {
      const terms = jmTerms(hostQuery(search.value));
      const searching = !!terms.length;
      grid.classList.toggle('findingHost', searching);
      toggle.hidden = searching;
      const hits = [];
      buttons.forEach(button => {
        const i = Number(button.dataset.fate) - 1;
        button.hidden = searching && !jmMatches(names[i], terms);
        if (!button.hidden) hits.push(i);
      });
      status.textContent = !searching ? '' : hits.length ? '找到 ' + hits.length + ' 位主播' :
        '没有匹配的主播，试试别名或房间号。';
      const current = searching ? (hits.length === 1 ? hits[0]+1 : 0) : filter;
      share.hidden = !current;
      share.dataset.shareRoute = shelfRoute(current);
      index.hidden = searching;
      results.hidden = !searching || !hits.length;
      const key = searching ? hits.join(',') : '';
      if (key === results.dataset.hits) return;
      // 只有一位时把名字直接用作画册标题，原按钮仍可进入独立画册。
      results.before(list);
      results.dataset.hits = key;
      status.classList.toggle('jaOnly', hits.length === 1);
      results.innerHTML = !key ? '' : hits.length === 1 ? shelf(hits[0]) :
        '<div class="jaStories">' + hits.map(i => stories[i] ? shortcut(i) : shelf(i)).join('') + '</div>';
      if (hits.length === 1) results.querySelector('.jaCollectionHead h2').replaceWith(list);
    }
    search.oninput = find;
    search.onkeydown = e => {
      if (e.isComposing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        search.value = '';
        find();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const hits = buttons.filter(b => !b.hidden);
        if (hits.length === 1) hits[0].click();
        else search.blur();
      }
    };
    if (saved) {
      search.value = saved.q;
      find();
      if (saved.notes === false) grid.querySelector('.jaNotes')?.removeAttribute('open');
      window.scrollTo({top:saved.top, behavior:'instant'});
      grid.querySelectorAll('button,a')[saved.anchor]?.focus({preventScroll:true});
    }
  }
  function index(selected) {
    if (selected) {
      const i = selected - 1;
      const s = stories[i];
      const notes = s ? `<details class="jaNotes" open>
        <summary>${icon('book')}<b>画外小记</b><span>${esc(s.place)} · ${esc(host(i))}</span>${icon('chevron')}</summary>
        ${affection(i)}</details>` : '';
      return `<section class="jaIndex jaSelected" tabindex="-1">${shelf(i)}${notes}</section>`;
    }
    return `<section class="jaIndex">
      <div class="jaShelfBar"><h2>主播列传</h2>
        <button type="button" data-stage="gallery" data-host-list>${icon('mount')}按山头看同游图</button>
      </div>
      <div class="jaStories">${order.map(shortcut).join('')}</div></section>`;
  }
  window.JMAlbums = {
    sections, navigation, picker, bindPicker, rememberPicker, index, shelfIndex, shelfRoute, order, shelfOrder,
    playArt, words, hostQuery, entry, bookLink,
    samePage(previous, key) {
      // 从画中事回到同一幅画时，保留先前选读的折数。
      return previous === key || previous?.replace(/^(river\d+)-\d+(?=-art)/, '$1').replace(/-art1$/, '') === key;
    },
    fit(root) {
      const box = root.querySelector('.jaAlbum');
      if (box.classList.contains('jaLarge')) {
        const canvas = box.querySelector('.jaCanvas');
        canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) / 2;
      } else centerThumb(box);
    },
    shareKey() {
      const root = inner.querySelector('[data-river-open]');
      const i = +root.dataset.riverOpen, box = root.querySelector('.jaAlbum');
      if (box.hidden) return riverKey(i, currentAct(root), 0, true);
      return riverKey(i, 0, +box.dataset.artCurrent);
    },
    standalone(i) {
      const {room, place, pics} = books[i];
      return [shelfRoute(i+1), host(i), place + ' · ' + pics.length + ' 幅',
        [words(room), ...pics.map(a => a.title), '问情谱 主播 插画 插图 画册 图片 原图 问心小戏'].join(' '), pics[0].mini];
    },
    count: i => books[i]?.pics.length || 0,
    mirrorLink,
    portraitEntry(i, season = false) {
      let n = season ? -1 : albums[i].findIndex(a => a.keeper || a.mirror);
      if (n < 0) n = albums[i].findIndex(a => a.season);
      return n < 0 ? null : {route: riverKey(i, 0, n), mini: albums[i][n].mini};
    },
    host,
    keywords: i => albums[i].map(a =>
      a.season ? '四时小像 ' + a.title : a.mirror ? '镜中人 ' + a.mirror.head + ' ' + a.title : a.keeper ? '山中主人 主播画像' : a.title
    ).join(' '),
  };
  function subject(i, item) {
    const who = item.seat ? people[item.seat - 1]?.title : '';
    if (item.season) return '四时小像 · ' + host(i);
    if (item.mirror) return '镜中人 · ' + item.mirror.head;
    if (item.keeper) return item.keeper.place + ' · ' + host(i);
    return item.label || (who ? who + '与' : '') + host(i);
  }
  function title(i, n) {
    const item = albums[i][n];
    const credit = item.cover && !item.plate ? '列传封面' : subject(i, item);
    return `<b>${esc(item.title)}</b><small>${esc(credit)}　·　${n+1} / ${albums[i].length}</small>`;
  }
  function caption(i, n) {
    const item = albums[i][n];
    const text = (item.season || item.mirror || item.keeper)?.caption;
    const related = item.season?.related;
    const lore = related && JMLore.match(related);
    const story = lore || (related?.startsWith('painting-')
      ? archive.outings.find(a => 'painting-' + a.id === related)
      : related && JMRead.threads.find(t => t.key === related));
    const original = esc(jmAsset('assets/' + item.art));
    const ext = item.art.split('.').pop();
    return `${text ? `<p class="jaCaption">${esc(text)}</p>` : ''}
      <div class="jaActions">
      ${item.mirror ? `<a data-ja-link href="#${esc(item.mirror.route)}">读画中事</a>` : ''}
      ${item.keeper ? `<a data-ja-link href="#peak-${item.keeper.room}">读诸峰小志</a>` : ''}
      ${item.plate ? '<button data-plate="' + item.plate + '">这幅画的故事</button>' : ''}
      ${item.play ? '<button data-dp="' + (item.play - 1) + '">猜这句原话</button>' : ''}
      ${story ? `<a class="jaThread" data-ja-link href="#${esc(related)}"><small>${icon('book')}${lore ? '诸峰掌故' : '相关故事'}</small><b>${titleParts(lore ? lore.name : story.title)}</b>${icon('arrow')}</a>` : ''}
      <div class="jaTools">
        <a class="jaOverview" data-ja-link href="#${shelfRoute(i+1)}">${icon('mount')}整册画目</a>
        <a href="${original}" target="_blank" rel="noopener">看原图${icon('arrow')}</a>
        ${location.protocol === 'file:' ? '' : `<a href="${original}" download="${esc(subject(i, item) + '_' + item.title + '.' + ext)}">下载${icon('arrow')}</a>`}
      </div></div>`;
  }
  const currentAct = root => +(root.querySelector('.jmScenePick')?.value || 0);
  const readLabel = page => page ? '续读列传 · 第' + hanNumber(page + 1) + '折' : '读列传';
  function album(i, n, page, reading) {
    const pics = albums[i];
    const switcher = shelfOrder.map(k =>
      `<option value="${k}"${k === i ? ' selected' : ''}>${esc(host(k))} · ${books[k].pics.length} 幅</option>`
    ).join('');
    const turn = (step, label) => pics.length < 2 ? '' :
      `<button data-art-turn="${step}" aria-label="${label}一幅插画">${icon('chevron')}</button>`;
    return `<section class="jaAlbum"${reading ? ' hidden' : ''} data-art-current="${n}" aria-label="${esc(host(i))}的插画">
      <div class="jaMain">
        <button class="jaFull" aria-pressed="false">
          <span class="jaCanvas"></span><span class="jaZoomHint" aria-hidden="true">放大</span>
        </button>
        <div class="jaTurn">${turn(-1, '上')}<div class="jaLabel" aria-live="polite" aria-atomic="true">${title(i, n)}</div>${turn(1, '下')}</div>
      </div>
      <div class="jaRail">
        <div class="jaBar">
          <label class="jaBookPick">${esc(host(i))}的画册${icon('chevron')}
            <select aria-label="切换主播画册">${switcher}</select></label>
          <button data-art-read aria-controls="riverAct">${readLabel(page)}${icon('arrow')}</button>
        </div>
        <div class="jaPhotos" role="group" aria-label="选择插画">${pics.map((a, j) =>
          `<button data-art-index="${j}" title="${kind(a)} · ${esc(a.title)}" aria-label="第 ${j + 1} 幅，${kind(a)}，${esc(a.title)}" aria-pressed="${j === n}">
            <img${a.keeper || a.season ? ' data-vertical' : ''} src="${esc(jmAsset(a.mini))}" alt="" width="240" height="160" loading="lazy">
          </button>`).join('')}</div>
        <div class="jaInfo">${caption(i, n)}</div>
      </div>
    </section>`;
  }
  function centerThumb(box) {
    const strip = box.querySelector('.jaPhotos');
    if (strip.scrollWidth <= strip.clientWidth) return;
    const thumb = strip.querySelector('[aria-pressed=true]');
    strip.scrollLeft = thumb.offsetLeft + (thumb.offsetWidth - strip.clientWidth) / 2;
  }
  function showImage(box, item) {
    const full = box.querySelector('.jaFull');
    const large = box.classList.contains('jaLarge');
    const vertical = !!(item.keeper || item.season);
    const control = large ? '还原' : '放大';
    full.toggleAttribute('data-vertical', vertical);
    full.setAttribute('aria-pressed', large);
    full.setAttribute('aria-label', control + '看画，' + item.title);
    const canvas = full.querySelector('.jaCanvas');
    full.querySelector('.jaZoomHint').textContent = control;
    // 新画先显示自己的小图。旧图的延迟响应不能盖到新题签上，放大时才取原图。
    const image = new Image();
    const mini = box.querySelector('.jaPhotos [aria-pressed=true] img').src;
    const file = item.keeper?.preview || (item.mirror && full.clientWidth * devicePixelRatio <= 800
      ? item.mirror.mini : item.preview);
    const preview = jmAsset(file);
    image.alt = item.title;
    image.fetchPriority = 'high';
    image.style.background = `center / contain no-repeat url("${mini}")`;
    image.onload = () => { image.style.background = ''; };
    image.onerror = () => {
      if (!image.isConnected) return;
      if (image.srcset) image.removeAttribute('srcset');
      else if (image.getAttribute('src') !== preview && image.src !== mini) image.src = preview;
      else if (image.src !== mini) image.src = mini;
    };
    const set = !large && jmReadingSet(file);
    if (set) {
      image.sizes = vertical
        ? '(max-width:740px) min(66vw,32svh), (max-width:900px) and (orientation:portrait) 32svh, min(39svh,360px)'
        : '(max-width:740px) 96vw, (max-width:900px) and (orientation:portrait) 96vw, min(66vw,802px)';
      image.srcset = set;
    }
    image.src = large ? jmAsset('assets/' + item.art) : preview;
    canvas.replaceChildren(image);
    if (large) canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) / 2;
    centerThumb(box);
  }
  function zoom(box) {
    box.classList.toggle('jaLarge');
    const i = +box.closest('[data-river-open]').dataset.riverOpen;
    showImage(box, albums[i][box.dataset.artCurrent]);
    inner.scrollTop = 0;
    box.querySelector('.jaFull').focus({preventScroll:true});
  }
  pane.addEventListener('cancel', e => {
    const box = inner.querySelector('.jaLarge');
    if (!box) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    zoom(box);
  }, true);
  function selectArt(box, index) {
    const root = box.closest('[data-river-open]');
    const i = +root.dataset.riverOpen, pics = albums[i];
    const n = (index + pics.length) % pics.length;
    if (+box.dataset.artCurrent === n) return;
    box.dataset.artCurrent = n;
    box.querySelectorAll('[data-art-index]').forEach((b, j) => b.setAttribute('aria-pressed', String(j === n)));
    showImage(box, pics[n]);
    box.querySelector('.jaLabel').innerHTML = title(i,n);
    box.querySelector('.jaInfo').innerHTML = caption(i,n);
    window.JMNav?.panel(riverKey(i, currentAct(root), n), true);
  }
  inner.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.matches('select,input,textarea')) return;
    const box = inner.querySelector('.jaAlbum');
    if (!box || box.hidden || (event.target !== inner && !box.contains(event.target))) return;
    if (box.getBoundingClientRect().bottom <= inner.getBoundingClientRect().top) return;
    const index = +box.dataset.artCurrent;
    const next = {ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:-1}[event.key];
    if (!Number.isInteger(next)) return;
    event.stopPropagation();
    event.preventDefault();
    const move = event.target.matches('[data-art-index]') || event.target.closest('.jaInfo');
    selectArt(box, next);
    if (move) box.querySelector('.jaPhotos [aria-pressed=true]').focus({preventScroll:true});
  });
  let swipe;
  inner.addEventListener(
    'touchstart',
    (e) => {
      const target = e.target.closest('.jaFull');
      const canvas = target?.querySelector('.jaCanvas');
      // 竖屏放大横画后，横向滑动用来平移看细节，不翻到下一幅。
      swipe = canvas && canvas.scrollWidth <= canvas.clientWidth && e.touches.length === 1
        ? { target, x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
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
      ids.has(a.uid) ? [`<button data-scroll="${j}">${esc(a.name)}</button>`] : []
    );
    return links.length ? '<div class="jgRelated"><small>手记长图</small>' + links.join('') + '</div>' : '';
  }

  function relatedMirrors(uid) {
    const list = JMPortraitBook.mirrorsFor(uid);
    if (!list.length) return '';
    const links = list.map(a =>
      `<a data-ja-link href="${esc(mirrorLink(a.id))}" title="${esc(a.title)}" aria-label="镜中人，${esc(a.head + ' · ' + a.title)}">
        <img width="78" height="52" src="${esc(jmAsset(a.mini))}" alt="" loading="lazy">
        <span><small>${esc(a.head)}</small>${esc(a.title)}</span>${icon('arrow')}</a>`
    );
    return profileFold('镜中人', links.length + ' 幅',
      '<div class="jaMirrors">' + links.join('') + '</div>', 'jmMirrorList');
  }
  window.fateLinks = (p) => {
    const links = order.flatMap(i =>
      stories[i].cast.includes(p.i)
        ? ['<button data-river="' + i + '" title="' + esc(stories[i].place + ' · ' + host(i) + '的画册和故事') + '">' + esc(host(i)) + '</button>']
        : []
    );
    return (
      (links.length ? profileFold('问情列传', links.length + ' 位',
        '<div class="jmPathGrid">' + links.join('') + '</div>', 'jmRivers') : '') +
      JMArt.strip(p.i, 'fold') +
      relatedMirrors(p.uid) +
      window.JMPortraitBook.trails(p.i, 'profile') +
      '<div class="jmDest"><button data-abode="' +
      p.i +
      '">' +
      '驻地 · ' + esc(p.abode || p.mountain || '第' + hanNumber(p.i + 1) + '峰') +
      icon('arrow') + '</button>' +
      window.JMPlay.strip(p.i) +
      artsLinks(p) +
      '</div>'
    );
  };
  function frame(i, n) {
    const s = stories[i],
      act = s.stages[n],
      lines = JMRead.selectedLines(act, true);
    const total = s.stages.length;
    const step = '第' + hanNumber(n + 1) + '折';
    const caption = step + '，共' + hanNumber(total) + '折';
    const select = total > 1 ? '<select class="jmScenePick" aria-label="' + caption + '，跳到另一折">' +
      s.stages.map((a, k) => '<option value="' + k + '"' + (n === k ? ' selected' : '') + '>第' +
        hanNumber(k + 1) + '折 · ' + esc(a.name) + '</option>').join('') + '</select>' : '';
    // 把当前折、选折和返回画册收在一行。各折的原话始终保留在正文之后。
    const picker = '<div class="jmChapterBar"><div class="jmChapterChoice">' +
      '<span>' + step + '</span><small>共' + hanNumber(total) + '折</small>' +
      (select ? icon('chevron') + select : '') +
      '</div><span class="jmChapterTrack" aria-hidden="true">' +
      s.stages.map((_, k) => '<i class="' + (k === n ? 'current' : k < n ? 'past' : '') + '"></i>').join('') +
      '</span><button type="button" class="jaBack" data-art-back aria-label="回到' + esc(host(i)) +
      '的画册，共' + albums[i].length + '幅插画">' + icon('mount') + '画册 <span>' + albums[i].length + ' 幅</span></button></div>';
    const last = n + 1 === s.stages.length;
    const book = (i + 1) % stories.length;
    const next = last
      ? '<button data-river="' + book + '" data-continue><span>下一卷 <em>' + esc(host(book))
      : '<button data-scene-page="' + (n + 1) + '"><span>下一折 <em>' + esc(s.stages[n + 1].name);
    const related = JMRead.more(riverKey(i, n), [
      'peak-' + s.room, ...JMArt.roomPlates(s.room).map(a => 'painting-' + a.id)
    ]);
    const old = act.context
      ? '<div class="jmEcho"><small>当时的水友接话　·　' +
        esc(act.context.time.slice(5)) +
        '</small><p>' +
        esc(act.context.text) +
        '</p></div>'
      : '';
    // 卷名与题诗只在第一折开篇出现，续读直接到这一折。
    const intro = n ? '' :
        '<div class="jmHeroine"><div><small>第' + hanNumber(i+1) + '卷　·　' +
        esc(s.place) +
        '　·　' +
        esc(s.who) +
        '</small><h2>' +
        titleParts(s.title) +
        '</h2><p>' +
        esc(s.rhyme) +
        '</p><small>每折末尾都能展开原笺。故事里添的戏，算观微的。</small>' +
        (s.room === '8727436' ? '<button data-gate>放大方印 · 此路通何处？</button>' : '') +
        '</div></div>';
    return (
      '<div class="jmPage" id="riverAct" tabindex="-1">' + intro + picker +
      '<article><h3><span class="jmChapterSeal">宗门演义</span><span>' +
      esc(act.name) +
      '</span></h3>' +
      act.body.split(/\n+/).map(text =>
        (/^「.*」$/.test(text) ? '<p class="jmSpoken">' : '<p>') + esc(text) + '</p>'
      ).join('') +
      '</article>' +
      JMRead.proof(lines, {className:'jmOriginal', roomLinks:!!act.lines, tail:old}) +
      '<nav aria-label="列传翻页">' +
      (n ? '<button data-scene-page="' + (n - 1) + '">← 上一折</button>' : '') +
      '<small>' + (n + 1) + ' / ' + s.stages.length + ' 折</small>' +
      next + '</em></span>' + icon('arrow') + '</button></nav>' +
      (related ? '<aside class="jmRiverAlso" aria-label="本折相关故事">' + related + '</aside>' : '') +
      '</div>'
    );
  }
  function openTale(i, replace = false, page = 0, picture = 0, reading = false) {
    const s = stories[i];
    focusId = -1;
    openPane(
      '<div class="jmRiver" data-river-open="' +
        i +
        '">' +
        album(i, picture, page, reading) +
        '<div class="jmChapters"' + (reading ? '' : ' hidden') + '>' + frame(i, page) +
        '<details class="jmTaleLinks jrAlso"><summary>本卷人物与延伸阅读</summary>' +
        (s.coverId ? '' : '<div class="jgRelated"><small>互动番外</small><button data-fun="romance-' +
            (i + 1) + '">换你来写结局</button></div>') +
        window.JMPlay.byRoom(s.room) +
        (window.JMPeaks?.has(s.room) ? '<div class="jgRelated"><small>诸峰小志</small><button data-read="peak-' +
          s.room + '">还有谁来过' + esc(s.place) + '？</button></div>' : '') +
        window.JMArt.byRoom(s.room) +
        highlights(i) +
        '<div class="jmRiverCast"><small>故事人物</small><div class="jmCompanions">' +
        s.cast.map((k) => author(people[k])).join('') +
        '</div></div><a class="jmRoom" href="https://www.douyu.com/' +
        esc(s.room) +
        '" target="_blank" rel="noopener noreferrer">' +
        esc(s.who.split(' · ')[0]) +
        '的斗鱼直播间 ↗</a></details></div></div>',
      host(i) + ' · ' + s.place,
      replace,
      riverKey(i, page, picture, reading)
    );
    if (!reading) showImage(inner.querySelector('.jaAlbum'), albums[i][picture]);
  }
  // 一次只展一页。看画与读列传各记住自己的位置，互换时不重建原笺和选折。
  function changeView(root, reading) {
    const i = +root.dataset.riverOpen;
    const box = root.querySelector('.jaAlbum');
    const act = root.querySelector('#riverAct');
    const page = currentAct(root), n = +box.dataset.artCurrent;
    if (!reading) {
      root.readingTop = inner.scrollTop;
      rememberPaneReading(root);
    }
    box.hidden = reading;
    root.querySelector('.jmChapters').hidden = !reading;
    window.JMNav?.panel(riverKey(i, page, n, reading), true);
    if (reading) {
      inner.scrollTop = root.readingTop || 0;
      fitReadingPage();
      act.focus({preventScroll:true});
    } else {
      if (!box.querySelector('.jaFull img')) showImage(box, albums[i][n]);
      else centerThumb(box);
      inner.scrollTop = 0;
      const selected = box.querySelector('.jaPhotos [aria-pressed=true]');
      (selected.offsetWidth ? selected : box.querySelector('.jaFull')).focus({preventScroll:true});
    }
  }
  inner.addEventListener('jm:resume', () => {
    const box = inner.querySelector('.jaAlbum:not([hidden])');
    if (box) centerThumb(box);
  });
  function turnAct(control, page) {
    const root = control.closest('[data-river-open]');
    const i = +root.dataset.riverOpen;
    root.querySelector('.jmTaleLinks').open = false;
    root.querySelector('#riverAct').outerHTML = frame(i, page);
    root.querySelector('[data-art-read]').innerHTML = readLabel(page) + icon('arrow');
    window.JMNav?.panel(riverKey(i, page, 0, true), true);
    const active = root.querySelector('#riverAct');
    root.readingTop = inner.scrollTop = 0;
    root.readingAnchor = null;
    const picker = active.querySelector('.jmScenePick');
    (picker || active).focus({ preventScroll: true });
  }
  inner.addEventListener('change', e => {
    if (e.target.matches('.jaBookPick select')) {
      const i = +e.target.value;
      if (!stories[i]) return JMNav.visit(shelfRoute(i+1));
      openTale(i, true);
      inner.querySelector('.jaBookPick select').focus({preventScroll:true});
    }
    if (e.target.matches('.jmScenePick')) turnAct(e.target, +e.target.value);
  });
  document.addEventListener('click', (e) => {
    // 普通点击沿用弹层的返回栈，长按复制或另开标签仍是可分享的原生链接。
    const link = e.target.closest('a[data-ja-link]');
    if (link && window.JMNav && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && !e.button) {
      e.preventDefault();
      const key = link.hash.slice(1);
      // 和画册里的同游图按钮一样，叠在原画册上。收卷仍回到点开的那幅小像。
      if (pane.open && JMAlbums.samePage(frames.at(-1)?.route, key)) backPane();
      else if (link.matches('.jaOverview') && tab === 7 && key === shelfRoute(filter) && !grid.classList.contains('findingHost')) closePane();
      else if (key.startsWith('painting-')) JMArt.open(Number(key.slice(9)));
      else window.JMNav.visit(key);
      return;
    }
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (b.matches('.jaFull')) return zoom(b.closest('.jaAlbum'));
    if ('artIndex' in d || 'artTurn' in d) {
      const box = b.closest('.jaAlbum');
      selectArt(box, 'artIndex' in d ? +d.artIndex : +box.dataset.artCurrent + +d.artTurn);
    }
    const readStory = 'river' in d && ('storyStart' in d || 'continue' in d);
    if ('river' in d) openTale(+d.river, 'continue' in d, 0, 0, readStory);
    if (readStory) inner.querySelector('#riverAct').focus({ preventScroll: true });
    if ('artRead' in d || 'artBack' in d) changeView(b.closest('.jmRiver'), 'artRead' in d);
    if ('scenePage' in d) turnAct(b, +d.scenePage);
    if ('abode' in d) {
      if (pane.open) closePane();
      switchTab(3);
      const m = $('#mountainMap');
      m.querySelector('[data-peak="' + d.abode + '"]')?.click();
      m.scrollIntoView({ block: 'start' });
    }
  });
  function riverKey(i, n, picture, reading = false) {
    // 带折数时，第一幅也显式写 art1，刷新才不会把看画误作读列传。
    const art = !reading && picture != null && (picture || n) ? '-art' + (picture + 1) : '';
    return 'river' + (i + 1) + (n || reading ? '-' + (n + 1) : '') + art;
  }
  window.JMRiver = openTale;
})();

;
/* scripts/posters.js */
// 长卷独立于人物详情，只有展卷时才请求这一幅原图。
(() => {
  const dlg = document.createElement('dialog');
  dlg.id = 'jmReader';
  dlg.setAttribute('aria-labelledby', 'jmReadName');
  const icon = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  dlg.innerHTML = `
    <div class="jrBar">
      <div class="jrFlip">
        <button data-jr="prev" aria-label="上一幅" title="上一幅（[）">${icon('M15 5l-7 7 7 7')}</button>
        <span class="jrCount"></span>
        <button data-jr="next" aria-label="下一幅" title="下一幅（]）">${icon('M9 5l7 7-7 7')}</button>
      </div>
      <strong id="jmReadName" aria-live="polite"></strong>
      <div class="jrActions">
        <div class="jrTools">
          <button data-jr="minus" aria-label="缩小" title="缩小（−）">${icon('M5 12h14')}</button>
          <span class="jrRatio" aria-live="polite" title="相对于适宽的倍率"></span>
          <button data-jr="plus" aria-label="放大" title="放大（+）">${icon('M5 12h14M12 5v14')}</button>
        </div>
        <button data-jr="fit" title="适合窗口宽度（0）">适宽</button>
        <a class="jrOpen" target="_blank" rel="noopener noreferrer" title="在新标签页看原图">看原图${icon('M8 16L19 5M9 5h10v10')}</a>
        <a class="jrSave" target="_blank" rel="noopener noreferrer" download>${icon('M12 3v12M6 9l6 6 6-6M4 16v4h16v-4')}下载原图</a>
      </div>
      <button data-jr="exit" aria-label="关闭长卷" title="关闭（Esc）">${icon('M5 5l14 14M5 19L19 5')}</button>
      <div class="jrTrack" aria-hidden="true"></div>
    </div>
    <div class="jrView" role="region" tabindex="0" autofocus aria-label="长图正文，滚动阅读，双击放大或还原"></div>
    <div class="jrNotice" role="status"><span></span><button data-jr="retry">重新加载</button></div>`;

  const el = (s) => dlg.querySelector(s);
  if (location.protocol === 'file:') el('.jrSave').remove();
  const button = (id) => el('[data-jr="' + id + '"]');
  const view = el('.jrView'),
    note = el('.jrNotice'),
    track = el('.jrTrack');
  const sizes = [50, 67, 80, 100, 125, 150, 200, 250, 300, 400, 500, 600];
  const fit = sizes.indexOf(100);
  let index, step, image, drag, origin;
  function progress() {
    const end = view.scrollHeight - view.clientHeight;
    const ratio = end > 0 ? Math.min(1, Math.max(0, view.scrollTop / end)) : 0;
    track.style.transform = 'scaleX(' + ratio + ')';
  }
  function controls() {
    const loading = !note.hidden;
    const focus = document.activeElement;
    button('minus').disabled = loading || step === 0;
    button('plus').disabled = loading || step === sizes.length - 1;
    button('fit').disabled = loading;
    if (dlg.contains(focus) && focus.disabled) view.focus({ preventScroll: true });
    button('fit').setAttribute('aria-pressed', String(step === fit));
    el('.jrRatio').textContent = sizes[step] + '%';
    progress();
  }
  function zoom(to, point) {
    if (!note.hidden || to === step || !sizes[to]) return;
    // 以当前视野中心或双击位置为锚，避免长图缩放后跳到别处。
    const box = view.getBoundingClientRect(),
      before = image.getBoundingClientRect();
    const x = point?.clientX ?? box.left + view.clientWidth / 2;
    const y = point?.clientY ?? box.top + (view.scrollTop > 1 ? view.clientHeight / 2 : 0);
    const fx = (x - before.left) / before.width,
      fy = (y - before.top) / before.height;
    step = to;
    image.style.width = sizes[step] + '%';
    const after = image.getBoundingClientRect();
    view.scrollBy(after.left + fx * after.width - x, after.top + fy * after.height - y);
    controls();
  }
  function release() {
    if (drag && view.hasPointerCapture(drag.id)) view.releasePointerCapture(drag.id);
    drag = null;
    view.classList.remove('jrDragging');
  }
  function discard() {
    if (!image) return;
    image.onload = image.onerror = null;
    image.removeAttribute('src');
    view.replaceChildren();
    image = null;
  }
  function open(i) {
    const list = archive.artworks;
    const item = list?.[i];
    if (!Number.isInteger(i) || !item || !/^posters\/[^/\\?#]+\.(png|jpg)$/i.test(item.file)) return;
    index = i;
    step = matchMedia('(max-width: 800px), (pointer: coarse) and (max-height: 550px)').matches
      ? fit
      : sizes.indexOf(67);
    release();
    if (!dlg.open) {
      origin = document.activeElement;
      if (!dlg.isConnected) document.body.append(dlg);
    }
    el('#jmReadName').textContent = item.name;
    el('.jrCount').textContent = i + 1 + ' / ' + list.length;
    button('prev').disabled = button('next').disabled = list.length < 2;
    const original = jmAsset(item.file);
    el('.jrOpen').href = original;
    const save = el('.jrSave');
    if (save) {
      save.href = original;
      save.download = item.file.split('/').pop();
    }

    note.hidden = false;
    el('.jrNotice span').textContent = '正在展卷…';
    button('retry').hidden = true;
    discard();
    const img = new Image();
    image = img;
    img.style.width = sizes[step] + '%';
    img.alt = item.name;
    img.hidden = true;
    img.draggable = false;
    img.onload = () => {
      if (image !== img || !dlg.open) return;
      note.hidden = true;
      img.hidden = false;
      view.scrollTo(0, 0);
      controls();
    };
    img.onerror = () => {
      if (image !== img || !dlg.open) return;
      el('.jrNotice span').textContent = '原图未能载入，请确认「长图」目录与网页放在一起。';
      button('retry').hidden = false;
    };
    view.append(img);
    if (!dlg.open) dlg.showModal();
    if (!document.activeElement?.closest('.jrFlip')) view.focus({ preventScroll: true });
    controls();
    img.src = jmAsset(item.file);
    window.JMNav?.go('scroll-' + (index + 1), 'reader');
  }
  function turn(offset) {
    const total = archive.artworks.length;
    if (total > 1) open((index + offset + total) % total);
  }
  dlg.addEventListener('close', () => {
    if (dlg.open) return;
    release();
    discard();
    if (origin?.isConnected) origin.focus({ preventScroll: true });
    origin = null;
    window.JMNav?.closed('reader');
  });
  dlg.addEventListener('click', (e) => {
    e.stopPropagation();
    switch (e.target.closest('[data-jr]')?.dataset.jr) {
      case 'prev':
        turn(-1);
        break;
      case 'next':
        turn(1);
        break;
      case 'exit':
        dlg.close();
        break;
      case 'minus':
        zoom(step - 1);
        break;
      case 'plus':
        zoom(step + 1);
        break;
      case 'fit':
        zoom(fit);
        break;
      case 'retry':
        open(index);
        break;
    }
  });
  dlg.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    const page = view.clientHeight * 0.86;
    switch (e.key) {
      case 'Escape':
        dlg.close();
        break;
      case '=':
      case '+':
        zoom(step + 1);
        break;
      case '-':
      case '_':
        zoom(step - 1);
        break;
      case '0':
        zoom(fit);
        break;
      case '[':
        turn(-1);
        break;
      case ']':
        turn(1);
        break;
      case 'ArrowRight':
      case 'ArrowLeft': {
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        if (view.scrollWidth > view.clientWidth) view.scrollBy((delta * view.clientWidth) / 4, 0);
        else turn(delta);
        break;
      }
      case 'ArrowUp':
        view.scrollBy(0, -70);
        break;
      case 'ArrowDown':
        view.scrollBy(0, 70);
        break;
      case 'PageUp':
        view.scrollBy(0, -page);
        break;
      case 'PageDown':
        view.scrollBy(0, page);
        break;
      case 'Home':
        view.scrollTop = 0;
        break;
      case 'End':
        view.scrollTop = view.scrollHeight;
        break;
      default:
        return;
    }
    e.preventDefault();
  });
  view.addEventListener('scroll', progress, { passive: true });
  // 横竖屏切换时，图像随容器等比伸缩，尽量留在原来的行上。
  let lastWidth;
  new ResizeObserver(() => {
    const width = view.clientWidth;
    if (width && lastWidth && width !== lastWidth && !note.hidden) {
      const scale = width / lastWidth;
      view.scrollTo(view.scrollLeft * scale, view.scrollTop * scale);
    }
    lastWidth = width;
    progress();
  }).observe(view);
  view.addEventListener('dblclick', (e) => {
    if (e.target === image || e.target === view) zoom(step === fit ? sizes.indexOf(200) : fit, e);
  });
  // 触控保留浏览器的惯性滚动与双指缩放，鼠标支持直接拖动画卷。
  view.addEventListener('pointerdown', (e) => {
    if (e.target !== image || e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX + view.scrollLeft, y: e.clientY + view.scrollTop };
    view.setPointerCapture(e.pointerId);
    view.classList.add('jrDragging');
  });
  view.addEventListener('pointermove', (e) => {
    if (drag?.id === e.pointerId) view.scrollTo(drag.x - e.clientX, drag.y - e.clientY);
  });
  view.addEventListener('lostpointercapture', release);
  window.readScroll = (index) => open(Number(index));
})();

;
/* scripts/gallery.js */
// 曲目按作品分组，版本共用一个播放器。翻画时仍可听曲，离开雅集则停。
(() => {
  const songs = archive.songs || [];
  const paintings = archive.artworks || [];
  const roster = new Map(people.map((p) => [p.uid, p]));
  const tracks = songs.flatMap((song) =>
    song.takes.map((take, i) => ({
      ...take,
      song,
      version: '第' + hanNumber(i + 1) + '版'
    }))
  );
  const player = document.createElement('audio');
  player.preload = 'none';
  player.hidden = true;
  let current = -1;
  const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3 21 12 6 21Z"/></svg>';
  const pauseIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4H10V20H5ZM14 4H19V20H14Z"/></svg>';
  const downloadIcon =
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-6-6 6 6 6-6M4 15v5h16v-5"/></svg>';

  function byline(item) {
    const p = roster.get(item.uid);
    return p ? author(p) : '<button data-ink-route="parallel">山外对读 ' + icon('arrow') + '</button>';
  }

  // 曲笺小印，依次为月相、足印、霜花。
  function seal(i) {
    const marks = [
      '<path d="M50 10a31 31 0 1 0 20 46 29 29 0 0 1-20-46Z"/><path d="M62 18q0 13 11 13-11 0-11 12 0-12-11-12 11 0 11-13Z"/>',
      '<g transform="rotate(16 40 40)"><ellipse cx="17" cy="36" rx="5" ry="8"/><ellipse cx="32" cy="24" rx="6" ry="9"/><ellipse cx="49" cy="24" rx="6" ry="9"/><ellipse cx="64" cy="36" rx="5" ry="8"/><path d="M40 37c-10 0-26 18-19 26s12-1 19-1 13 9 20 1S50 37 40 37Z"/></g>',
      Array.from(
        { length: 6 },
        (_, k) => '<path transform="rotate(' + 60 * k + ' 40 40)" d="M40 40V9m-9 7 9 9 9-9M40 29l10 6"/>'
      ).join('')
    ];
    return '<svg class="songSeal" viewBox="0 0 80 80" aria-hidden="true">' + marks[i % marks.length] + '</svg>';
  }

  function takeRow(t, index) {
    const name = esc(t.song.name + ' · ' + t.version);
    const original = /^https:\/\/acemusic\.ai\/(?:zh\/)?song\/[\w-]+$/.test(t.url)
      ? '<a href="' +
        esc(t.url) +
        '" target="_blank" rel="noopener noreferrer" aria-label="打开' +
        name +
        '的 ACE 原曲">ACE 原曲 ↗</a>'
      : '';
    return (
      '<div class="songTake"><button data-song="' +
      index +
      '" aria-label="播放' +
      name +
      '" aria-pressed="false">' +
      '<span class="songDisc">' +
      playIcon +
      '</span>' +
      t.version +
      '<time>' +
      esc(t.duration) +
      '</time></button>' +
      original +
      '<input type="range" min="0" max="100" step="0.1" value="0" disabled aria-label="' +
      name +
      '播放进度"></div>'
    );
  }

  function songCard(s, i) {
    return (
      '<article class="songCard"><div class="songPaper">' +
      seal(i) +
      '<small>曲　' +
      numeral(i) +
      '</small><h3>' +
      esc(s.name) +
      '</h3>' +
      (s.korean ? '<span lang="ko">' + esc(s.korean) + '</span>' : '') +
      '</div><div class="songSource">' +
      byline(s) +
      '<small>曲中原笺</small></div>' +
      '<blockquote>' +
      esc(s.line) +
      '</blockquote><button class="jmMvLink" data-stage="mv-' +
      (i + 1) +
      '">▶　看动画 MV</button>' +
      '<div class="songVersions">' +
      tracks.map((t, index) => (t.song === s ? takeRow(t, index) : '')).join('') +
      '</div></article>'
    );
  }

  function artCard(item, i) {
    const p = roster.get(item.uid);
    const local = location.protocol === 'file:';
    const label = local ? '看原图' : '下载原图';
    const original = /^posters\/[^/\\?#]+\.(png|jpg)$/i.test(item.file)
      ? `<a href="${esc(jmAsset(item.file))}" target="_blank" rel="noopener noreferrer"
          ${local ? '' : 'download="' + esc(item.file.slice(3)) + '"'} aria-label="${label}，${esc(item.name)}">
          ${local ? '看原图 ↗' : downloadIcon + label}</a>`
      : '';
    return (
      '<article class="artCard"><button class="artPreview" data-scroll="' +
      i +
      '" aria-label="展开长卷《' +
      esc(item.name) +
      '》">' +
      (p ? '<span class="scene">' + pic(p.i, true) + '</span>' :
        '<img class="guestScroll" loading="lazy"' +
        jmReadingSource(item.preview || item.file, 'auto, min(46vw,410px)') + ' alt="">') +
      '<small>卷' +
      numeral(i) +
      '</small><b>展卷细读 ' +
      icon('arrow') +
      '</b></button>' +
      '<h3>' +
      esc(item.name) +
      '</h3><p>' +
      esc(item.note) +
      '</p><div class="artSign">' +
      byline(item) +
      original +
      '</div></article>'
    );
  }

  function heading(name, count, dest, label) {
    return (
      '<div class="artsHead"><h2>' +
      name +
      '</h2><span>' +
      count +
      '</span>' +
      (songs.length && paintings.length ? '<button data-artjump="' + dest + '">' + label + '</button>' : '') +
      '</div>'
    );
  }

  window.renderArts = () => {
    if (grid.contains(player)) return;
    const music = songs.length
      ? '<section id="songShelf">' +
        heading(
          '弦歌',
          hanNumber(songs.length) + '曲 · ' + hanNumber(tracks.length) + '版',
          'artStart',
          '去赏画 ↓'
        ) +
        '<div class="songList">' +
        songs.map(songCard).join('') +
        '</div></section>'
      : '';
    const gallery = paintings.length
      ? '<section id="artShelf">' +
        heading('丹青', hanNumber(paintings.length) + '幅长卷', 'songShelf', '去听曲 ↑') +
        '<div class="artList">' +
        paintings.map(artCard).join('') +
        '</div></section>'
      : '';
    // 「去赏画」从同游图开始，目录中的「长图画卷」仍直达丹青。
    grid.innerHTML = music + '<div id="artStart">' + window.JMArt.promo() + gallery + '</div>';
    if (music) grid.append(player);
    updatePlayer();
  };

  window.artsLinks = (p) => {
    const song = tracks.findIndex((t) => t.song.uid === p.uid);
    const titles = songs.filter((s) => s.uid === p.uid);
    const name =
      titles.length > 1
        ? hanNumber(titles.length) + '曲' + hanNumber(titles.reduce((sum, s) => sum + s.takes.length, 0)) + '版'
        : titles[0]?.name;
    const listen = song < 0 ? '' : '<button data-hear="' + song + '">听曲 · ' + esc(name) + icon('arrow') + '</button>';
    const read = paintings
      .map((a, i) =>
        a.uid === p.uid ? '<button data-scroll="' + i + '">展卷 · ' + esc(a.name) + icon('arrow') + '</button>' : ''
      )
      .join('');
    return listen + read;
  };

  function elapsed(t) {
    return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  }
  function updatePlayer() {
    if (tab !== 8 || current < 0) return;
    const button = grid.querySelector('[data-song="' + current + '"]');
    if (!button) return;
    const playing = !player.paused && !player.ended;
    const track = tracks[current];
    if (button.getAttribute('aria-pressed') !== String(playing)) {
      button.setAttribute('aria-pressed', playing);
      button.setAttribute('aria-label', (playing ? '暂停' : '播放') + track.song.name + ' · ' + track.version);
      button.querySelector('.songDisc').innerHTML = playing ? pauseIcon : playIcon;
    }
    const range = button.parentElement.querySelector('input');
    const ready = Number.isFinite(player.duration) && player.duration > 0;
    range.disabled = !ready;
    range.max = ready ? player.duration : 100;
    range.value = player.currentTime;
    range.setAttribute('aria-valuetext', elapsed(player.currentTime) + ' / ' + track.duration);
    button.querySelector('time').textContent = ready ? range.getAttribute('aria-valuetext') : track.duration;
  }
  window.stopSongs = () => player.pause();
  window.addEventListener('pagehide', window.stopSongs);

  async function sing(i) {
    const t = tracks[i];
    if (!t || !/^music\/[\w-]+\.mp3$/.test(t.file)) return;
    if (current === i && !player.paused) return player.pause();
    if (on) $('#sound').click();
    if (current !== i || player.error) {
      player.pause();
      if (current >= 0) {
        const old = grid.querySelector('[data-song="' + current + '"]').parentElement;
        old.outerHTML = takeRow(tracks[current], current);
      }
      current = i;
      player.src = jmAsset(t.file);
    }
    if (player.ended) player.currentTime = 0;
    try {
      await player.play();
    } catch (error) {
      if (i === current && error.name !== 'AbortError') toast('此曲未能播放，可点「ACE 原曲」试听');
    }
    updatePlayer();
  }
  for (const event of ['play', 'loadedmetadata', 'timeupdate', 'pause', 'ended', 'error']) {
    player.addEventListener(event, updatePlayer);
  }
  grid.addEventListener('input', (e) => {
    if (e.target.matches('.songTake input:enabled')) player.currentTime = e.target.valueAsNumber;
  });
  function visit(target) {
    target.scrollIntoView({ block: 'start' });
    const button = target.querySelector('button');
    if (button) button.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const button = e.target.closest('button,a');
    if (!button) return;
    const d = button.dataset;
    if ('song' in d) sing(+d.song);
    if ('scroll' in d) window.readScroll(+d.scroll);
    if ('artjump' in d) visit(document.getElementById(d.artjump));
    if ('hear' in d) {
      if (pane.open) closePane();
      switchTab(8);
      visit(grid.querySelector('[data-song="' + d.hear + '"]').closest('.songCard'));
    }
  });
})();

;
/* scripts/vignettes.js */
// 诸峰掌故的横卷。与同页山河图共用松、舟，主景留在窄屏与横裁都能看到的右半幅。
function loreScenery(i, place) {
  const night = [2, 3, 8, 14, 15, 17, 18, 24].includes(i);
  const [sky, haze, sun] = [
    ['#163e46', '#edb574', '#fff0bd'],
    ['#234c58', '#adcec0', '#fff4cd'],
    ['#091d35', '#507e82', '#fff1c3']
  ][night ? 2 : i % 2];
  const x = 241 + i * 17 % 38;
  const tag = 'lp' + i;
  const use = (id, x, y, s = 1) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
  const defs = `<defs>
    <linearGradient id="${tag}Sky" x2="0" y2="1">
      <stop stop-color="${sky}"/><stop offset=".52" stop-color="${haze}"/><stop offset="1" stop-color="#174749"/>
    </linearGradient>
    <radialGradient id="${tag}Light"><stop stop-color="#ffda83"/><stop offset="1" stop-color="#ffa64a" stop-opacity="0"/></radialGradient>
    <g id="${tag}Lamp">
      <path d="M0-11V11" stroke="#ba773d"/><circle r="14" fill="url(#${tag}Light)"/>
      <rect x="-3" y="-4" width="6" height="8" rx="2" fill="#ffdc78" stroke="#f58b43"/>
    </g>
    <g id="${tag}Crag">
      <path d="M-118 96l42-35 8 1 26-33 6 3 20-24 3 4L-4 0l8 4 3 10 5-2 18 25 4-3 17 24 3-1 53 39Z"/>
      <path fill="#f9e3ac" opacity=".26" d="M-118 96l42-35 8 1 26-33 6 3 20-24 3 4L-4 0l-27 54 5-23-34 46 9-18Z"/>
      <path fill="#091c24" opacity=".35" d="M-4 0l12 27 4-5 29 58-24-32 9 33Z"/>
    </g>
    <g id="${tag}Roof" stroke="#f3c584" stroke-width="1.2">
      <path fill="#0a2328" d="M-50-19Q-32-8-4-30L0-39 4-30Q32-8 50-19L39-9H-39Z"/>
      <path fill="none" stroke-width=".7" d="M0-39V-45M-19-23L-31-12H31L19-23M-5-29L-12-12M5-29L12-12M-31-6H31"/>
    </g>
    <g id="${tag}Hall">
      <path fill="#632f23" stroke="#d49555" d="M-32 0V-26H32V0Z"/>
      <path stroke="#ffcb78" stroke-width="5" d="M-24-4v-16m8 0v16m8 0v-16M8-4v-16m8 0v16m8 0v-16"/>
      <path stroke="#552c21" d="M-30-14h60M-30-10h60"/>
      ${use(tag + 'Roof', 0, -14)}
    </g>
    <g id="${tag}Pavilion">
      <path stroke="#582d23" stroke-width="4" d="M-27 0V-34M-15 0V-34M15 0V-34M27 0V-34"/>
      <path stroke="#ffd18a" d="M-29 0V-34M25 0V-34M-31-8H31M-31-4H31"/>
      ${use(tag + 'Roof', 0, -23)}${use(tag + 'Lamp', 0, -20)}
    </g>
  </defs>`;
  // 一道石拱，两岸灯火。渡口的船留在亭子下游。
  const bridge = /桥/.test(place);
  const ferry = i === 25 || /渡|埠|船/.test(place);
  const cliff = /崖|壁/.test(place);
  let scene;
  if (bridge) {
    scene = `<path fill="#153333" stroke="#d6b07b" d="M223 121Q333 52 443 121V139H384C372 80 294 80 282 139H223Z"/>
      <path fill="none" stroke="#ebc586" stroke-width="2" d="M225 112Q333 43 441 112M275 139C287 72 379 72 391 139"/>
      <path stroke="#eac496" stroke-width="2" d="M263 89v12m23-22v14m23-19v13m24-15v13m24-11v13m23-8v14m23-4v12"/>
      ${use(tag + 'Lamp', 263, 85)}${use(tag + 'Lamp', 403, 85)}${use('mpBoat', 334, 137, .57)}`;
  } else if (ferry) {
    scene = `${use('mpBoat', 299, 128, 1.32)}${use(tag + 'Pavilion', 393, 107, .77)}
      <path stroke="#162d2c" stroke-width="4" d="M352 108H440M360 108v23m19-23v22m20-22v25m19-25v24"/>
      ${use(tag + 'Lamp', 353, 100, .78)}`;
  } else {
    const gate = /关|门/.test(place);
    const stall = /铺|舍|坊|驿/.test(place);
    const pennant = '<path d="M0 0v-53l23 4-5 7 6 8-24-4" fill="#a1452f" stroke="#e4ae67"/>';
    const tower = /阁|楼|塔/.test(place);
    const pavilion = cliff || /亭|台|坊/.test(place);
    const size = cliff ? .62 : pavilion ? 1.12 : 1;
    const house = gate ? use('mpGate', 0, 0, 1.05)
      : use(tag + (pavilion ? 'Pavilion' : 'Hall'), 0, 0, size) + (tower ? use(tag + 'Hall', 0, -34, .77) : '');
    // 车行门口的独轮、七灯峰灯串、驿旗与店幌。
    const token = i === 6 ? `<g transform="translate(-21 -9)" stroke="#f3c47f">
      <circle r="11" fill="#512e22" stroke-width="2"/><path d="M0-11V11M-11 0H11M-8-8L8 8M8-8L-8 8"/></g>`
      : i === 18 ? Array.from({length:4}, (_, j) => use(tag + 'Lamp', -54 + j * 36, -12, .66)).join('')
      : stall || gate || i === 16 ? `<g transform="translate(-52 5)">${pennant}</g>` : '';
    const edge = cliff ? 'M259 120l25-9 65 6 91-10v75H306l-9-26 10-16Z' : 'M172 188l69-46 34-3 19-17 73-3 17 4 56-16v81Z';
    scene = `<path fill="#0c2a2c" stroke="#a4a77e" d="${edge}"/>
      <path fill="#265050" d="M302 125l38-3-23 34 6-20ZM355 127l29 1-42 42 13-24-14 7Z"/>
      ${use('mpFir', 411, 118, 1.48)}${use('mpFir', 394, 123, .9)}
      ${cliff ? use('mpFir', 297, 114, 1.37) : use('mpFir', 264, 142, .52 + .12 * (i % 4))}
      ${i === 10 || i === 20 ? use(tag + 'Hall', 280, 140, .76) : ''}
      <g transform="translate(${cliff ? 351 : 335} 119)">${house}
        <path fill="#553726" stroke="#e1c492" d="M-41 1H41V5H-41Z"/>
        ${use(tag + 'Lamp', -36, pavilion ? -23 : -13, .8)}${use(tag + 'Lamp', 36, pavilion ? -23 : -13, .8)}${token}
      </g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 180" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" stroke-linejoin="round">
    ${defs}
    <rect width="440" height="180" fill="url(#${tag}Sky)"/>
    <circle cx="${x}" cy="60" r="58" fill="url(#${tag}Light)" opacity=".42"/>
    <circle cx="${x}" cy="60" r="${i === 14 ? 21 : night ? 12 : 18}" fill="${sun}"/>
    ${night ? '<path d="M206 36h2m13-17h1m67 16h1m16 12h2m37-24h1m21 14h1m-56-9h2m52 36h2m27-27h1" stroke="#f8d398" stroke-linecap="round"/>' : ''}
    <g fill="#24484b" opacity=".52">${use(tag + 'Crag', 96, 16)}${use(tag + 'Crag', 211 - i * 7 % 28, 48, .8)}${use(tag + 'Crag', 363 + i * 31 % 89, 20 + i * 19 % 45, 1.07)}</g>
    <g fill="#163f43">${use(tag + 'Crag', 150, 55)}${use(tag + 'Crag', 267, 83, .57)}${use(tag + 'Crag', 444, 53, .89)}</g>
    <ellipse fill="url(#mpMist)" cx="244" cy="109" rx="190" ry="25"/>
    <path d="M0 122H440V180H0Z" fill="#164448" opacity=".44"/>
    <path fill="none" stroke="#d9d6ab" opacity=".68" d="M222 123h69m-39 5h47m-84 4h49m11 4h50m-102 6h63m30 0h29m-57 8h86m13-16h43m-88-7h42"/>
    <path d="M186 47q7-4 12 2 5-8 14-6M213 56q4-2 7 2 4-6 9-4" fill="none" stroke="#103336" stroke-width="1.4"/>
    ${scene}
    <path fill="#091f24" d="M0 82L85 52l28 25 24-4 21 21 12-4 23 38 18 5 16 12 39 10 41 25H0ZM350 180l47-22 14-2 29-25v49Z"/>
    ${use('mpFir', 197, 136, 1.41)}${use('mpFir', 219, 141, .84)}${use('mpFir', 434, 151, 1.27)}
    <ellipse fill="url(#mpMist)" cx="344" cy="167" rx="125" ry="27" opacity=".56"/>
  </svg>`;
}

;
/* scripts/peaks.js */
// 门牌与掌故为演义。席号与原笺编号沿用名册，换昵称或补录不改变链接。
(() => {
  // 驻地席号、地点、同游门人、灵感原笺、掌故。
  const tales = [
    [0, '留步亭', [], ['0-145', '0-197', '0-492'],
      '留步亭的挑夫头一回替杰哥挑行李，下山前先问，跟英子姑娘道过别了？\n「该说的我都说完了 我走了」\n挑夫天黑才回来。亭里没人，石桌上多了张字条。说是出去一趟，又说人还在。\n到了十九日，亭里又传来一声「你慢慢跳 我走了」。挑夫这回很懂规矩。行李留下，只把那句「我走了」捎下山去。'],
    [1, '报账房', [0], ['1-109812', '1-109813'],
      '罡哥抱着礼单进了报账房。杰哥才蘸好墨，他就把手指按在一架飞机上。\n「杰哥。这个飞机能报销一下嘛？」\n十九秒后，院子里响起一声「族长威武！」\n掌柜闻声便来拿批条。纸上一片雪白。\n罡哥，把你刚才谢我的工夫省下来，好歹让我写个「不」啊。'],
    [2, '偷听崖', [23], ['jm24-20261225113343', 'jm24-20261225113359', 'jm24-20261225113422', 'jm24-20261225113718'],
      '观微在偷听崖收徒，考的头一道题，认偏旁部首。泰妍贴着他耳朵问，旁边不熟？\n观微挪开半步。泰妍跟了半步，又念一遍，「偏旁部首 是 旁边不熟 呗😅」。\n守崖弟子替他俩记下八个字。\n素不相识，附耳密谈。'],
    [3, '禁言楼', [], ['3-112035', '3-134', '3-138', '3-139', '3-980'],
      '烟皇上禁言楼，先问大鹅，护腰是不是没带？转身又讨一块能封人禁言的房管牌。\n掌事怕他乱封人。烟皇连忙摆手，「不是 我不封人」「我是防封」。\n到了十二月二十日深夜，掌事才懂了。满楼都睡下了，烟皇还有一句非说不可。\n「零食够吃么」'],
    [4, '两难桥', [], ['jm5-20261015032246', 'jm5-20261015032301'],
      '三更过了，温华还在两难桥上试雨。右手伸出去，干的。换只手试试。\n「下雨了吗，没下雨啊」\n只过十五秒，又说「可以，我拿伞去接你」。\n这下为难了。一路盼着天晴，怕文文淋着。到了桥头，又盼着落两滴，好有个去接她的由头。\n文文走到身边，他还伸着手。\n徐哥，您到底是来接我的，还是来接雨的？'],
    [5, '百签食铺', [], ['jm6-20261121030235', 'jm6-20261205235451', 'jm6-20261218140418', 'jm6-20261218140551', 'jm6-20261224010305'],
      '百签食铺抽签送猪脚饭。十一月，阿绿说两个月没中过。十二月初再来，三个月。到了十八日，四个月。\n掌柜偷偷问伙计，咱家这一个月到底有几天？\n伙计说，您只管看账本。阿绿算日子，用的是碗。\n掌柜把账本往前翻一页，喜道，昨天可开过一回签！阿绿叹了口气。\n「昨天猪脚饭我不在」'],
    [6, '一轮车行', [], ['6-2527', '6-4226', '6-5962'],
      'CS 哥找暖妹催交宾利，等不及整辆，好歹先给个轮胎。他在正字峰下开了家一轮车行。\n九天后，车行里挂出告示。掌柜没钱吃饭，正去暖妹那儿抽猪脚饭。\n又过几天，掌柜欢天喜地回来了。「谢暖姐 终于有钱吃猪脚饭了」\n有人探头问，车呢？掌柜低头看了看手里的碗。圆的，热的。今儿先交付这个。'],
    [7, '轻叩关', [], ['jm8-20261023120025'],
      '小火龙去轻叩关上任，头一天，听见有人在城门外挠痒痒。他隔门喊，「你是怕门会痛吗 敲这么轻？」\n外头那人铆足了劲，一锤下去，两扇门轰然倒地。\n小火龙从灰里爬出来，才认出是请来钉门牌的木匠。木匠一手举着锤子，一手捧着「轻叩」二字。\n大人，还钉哪儿？'],
    [8, '逍遥阁', [16], ['8-135', '16-52'],
      '牛汁哥给逍遥阁定了条规矩，「大家来是为了开心，做自己」。\n塞克斯提着鎏金净尘帚，东院扫完扫西院，一脸的不开心。牛汁哥问他，怎么不照阁规办？\n塞克斯把扫帚往阁主怀里一塞，往躺椅上一倒。\n「不早说？」'],
    [9, '通名坊', [1], ['9-1936', '9-2928', '9-2943', '9-3259'],
      '通名坊过门先报姓名。小畅守头一班，罡哥路过，偏偏没认出他。「罡哥 我小畅阿」\n后来小畅替杰门收徒，常在门口念叨，罡哥怎么还不过来？\n这天远处才露出半截人影，小畅就替来人报了名，「罡哥来了汪汪汪」。\n罡哥在门外犯了难。前四个字我听懂了，后头那三声，得跟着念吗？'],
    [10, '鹿鸣书院', [0], ['10-40', '10-41'],
      '张震岳来鹿鸣书院听课，先在名帖上写了个阿杰，旁边画一头鹿。写一个，画一头，一连五回。管饭的弟子看完，赶紧去后山割了五捆草。\n散学时，杰哥捧着空碗站在灶前。\n「他还写了五个我呢，一碗饭都没给我留？」'],
    [11, '候音壁', [0], ['11-101412', '11-168', '11-169', '11-171', '11-172'],
      '半梦道人在回音峰挑了面石壁，等杰哥传授一句宗门心法。先催「赶紧吧，族长」，接着喊「宗门心法拿出来啊」。\n山里有回音，半梦怕漏听一个字，听见一句刻一句。刻到「发话吧 族长」，两只手都酸了。\n末了他忍不住又喊，「族长一句话的事」。\n一低头，满壁都是自己的话。'],
    [12, '望羊亭', [0], ['yang-4', 'yang-5', 'yang-7', 'yang-10'],
      '一哥在望羊亭安了家。杰哥来替他写门牌，一哥先说家在江西。才过十二秒，墨还没干，他改了主意，「羊羊在哪我家就在哪，我决定了」。\n杰哥只好把门牌挂在朝着栖铃汀的那一面。四天后，一哥在羊羊那儿捎来话，说是找到家了。\n第二天羊羊换了个地方。一哥没舍得动杰哥的字。\n他把亭子转了半圈。'],
    [13, '迷津驿', [0], ['13-61', '13-73'],
      '杰哥第三回路过迷津驿，终于肯下马问阿东，去问情峰怎么走。\n阿东掐指算了半天，「你打开高德就能定位了」。十三分多钟后，又教了他一招，看手机的流量记录。\n杰哥低头一看，半日用的流量都花在这条路上。正想再问，马儿先拐了弯。\n「您已偏离路线，正在为您重新规划。」'],
    [14, '观月楼', [2], ['jm15-20260925011409'],
      '雪绒在听风峰盖了座观月楼，头一晚就把观微请上了楼。\n「谁把我施施宝宝挂天上了？我还以为是月亮呢」\n初一那晚，观微又来敲门。今夜无月，早点打烊吧？\n雪绒趴在窗沿上，头也没回。你再等等，施施还没开播呢。'],
    [15, '换月亭', [], ['jm16-20260930234642'],
      '九月三十日，夜里十一点四十六分。御纸道人在换月亭向迪士尼赔不是，答应这个月再也不拿她打趣了。\n迪姐刚要夸他，发现纸条折了个角。展开一看，底下还有一行。\n「十五分钟以后我再来」\n纸飞机刚绕过飞笺峰，亭上换了张日历。十月了。'],
    [16, '护红台', [], ['jm17-20260831014223', '16-50'],
      '护红台上比武，塞克斯挂出一条背带裤、一条红裤衩。规矩写在台边，「请攻击背带裤，不要攻击红裤衩，谢谢！」\n箭如雨下，红裤衩果然毫发无伤。塞克斯正要下台，忽见台下一双鞋底贴着地面飞来。躲过这一遭，他忙给规矩添上四个字。\n「小心滑铲」'],
    [17, '梦中账房', [], ['17-116229', 'jm18-20261224032027'],
      '小马来金阙峰请苏少算一笔账。凌晨四点五十二分，苏少推过算盘，请她先替自己算一算。\n「我平常4点睡，你今天把我锁到五点，我明天怎么上班」\n六天后，小马再来，才三点二十分，苏少就要关门了。「睡觉了，梦里帮你想🤔想」\n第二天门上贴出一张告示。梦中账房，急招抄手。昨晚算出来了，今早一睁眼，全忘了。'],
    [18, '唱票亭', [], ['18-18103', '18-23087', '18-23088'],
      '七灯峰唱票，拖鞋投自己一票，橘子投自己一票。苏州哥数出四张来，三张都投了橘子。\n拖鞋气得直跺脚，一跺，掉出来两只袜子。一只小声跟另一只说，我可不敢选拖鞋。它要是当了官，咱俩每天得跟着上早朝。\n一个多月后，苏州哥在文文那儿又听见这位赢家的名字，忙追问两遍。\n「橘子吗？」\n「是真的橘子吗」'],
    [19, '回马亭', [], ['19-7641', '19-7645'],
      '帅宝在回马亭讲三国，先讲刘禅守成都，问五虎将的牌位，「你们都没买活吗？」\n听客嫌他把打游戏的词儿带进了蜀汉。帅宝说，那咱往前倒，讲讲这孩子还叫阿斗的时候。\n赵云怀抱阿斗，在长坂坡七进七出。每挑落一员敌将，阿斗就探出头，喊一声「单杀！」\n这回听客不埋怨帅宝了。原来游戏是阿斗带进来的。'],
    [20, '断事堂', [2], ['jm21-20261222202508', 'jm21-20261222202630'],
      '断事堂收到两张状纸，头一张说有人许了永远支持哈尼。后一张说，同一个人，还许了永远支持虎姐。两张状纸都是在小冉这儿递的，前后只差八十二秒。\n隐灾一拍惊堂木，这案子好断，把两张纸上的「永远」对对笔迹。\n对完沉默了半晌，起身把椅子让给观微，自己下了公堂。\n惊堂木一响，他先答了声「在」。'],
    [21, '借电铺', [20], ['jm22-20261203000838', 'jm22-20261203131308', 'jm22-20261203191022', 'jm22-20261203200423', 'jm21-20261208202231', 'jm22-20261209231650'],
      '隐灾来借电铺借个充电宝。小二掀开柜台下的帘子，充电宝正躺着，「空电了 拿了也没用」。\n天一黑，小冉来了，帘子自己掀开了。「点歌可以吗」八点刚过，充电宝点了首《爱笑的眼睛》。\n过了五天，隐灾专程来问，「充电宝又充满电了吗」。\n小二说，您明晚再来听听。第二天夜里，柜台后头果然又响起了同一个歌名。'],
    [22, '唱名楼', [], ['jm23-20261204013507', 'jm23-20261204184815', 'jm23-20261204185816', 'jm23-20261215135116', 'jm23-20261215135136', 'jm23-20261215235843', 'jm23-20261218233433'],
      '奶嘴上唱名楼，先报姓名，再报时辰。名字得分三段念。他说手里有十三张改名卡，正要改个短的，低头一看，过期了。\n十二月十五日，奶嘴托牛姐给小田留根烤肠。到了夜里，他还在打听吃了没。十八日，又问「烤肠没好吗」。\n这回楼下索性支了个摊。楼上念完第一段名字，烤肠翻了个面。第二段念完，油花滋滋响。\n第三段迟迟没听见。大伙儿抬头一看，奶嘴正替小田吹着呢。'],
    [23, '半熟茶舍', [2], ['jm24-20260929004837', 'jm24-20261016221728', 'jm24-20261111162039', 'jm24-20261221133944'],
      '不熟长老泰妍在初见峰开了间半熟茶舍，生客免费，熟客付钱。\n观微九月来，不熟。十月来，不熟。十一月来，还是不熟。十二月，连掌柜自己的名字也不熟了。\n观微翻了翻账簿。四个月的茶钱，他一文也没给过。\n正想问问，泰妍已经把茶端了上来。还是老样子，少放半勺糖。'],
    [24, '回心灯楼', [], ['jm25-20260811131434', 'jm25-20260816002644', 'jm25-20261031223540', 'jm25-20261211010912', 'jm25-20261211010917'],
      '回心灯楼有盏怪灯。心里还有话没交代，走多远它都会亮。\n聚拢下楼前，把平日叮嘱糯糯的那几句挨个儿过了一遍。记得吃药，记得补水，记得看路。说完「爱你爱你 睡了」，吹了灯就走。\n五秒后，满楼通明。\n聚拢在台阶上跺脚。还漏了一句。\n「少蹦跶」'],
    [25, '告假亭', [], ['jm26-20261117011444', 'jm26-20261117015125', 'jm26-20261117023213'],
      '夜里一点一刻，归燕渡的船家听见爱宝跟小晴道晚安，「睡了晴宝」。\n半个多钟头后，爱宝又来了，在告假亭填了张出门条。去处，晴宝那儿。事由，成亲。归期，一会儿。末了还托船家捎句话，圆圆，你慢点哭。\n船家头一回接这种喜差，问他，花轿要几个人抬？\n爱宝站在船头直催，先别管花轿，回程那班船给我留个位。\n又过了四十多分钟，船家听见他在那儿嘀咕。\n「没这出戏我早睡了」'],
  ];
  const places = tales.map(([i, name, peers, keys, story]) => {
    const lines = keys.map(key => {
      const [seat, row] = archive.idx[key] || [];
      return people[seat]?.tags[row];
    }).filter(q => q?.type === '本人弹幕');
    return { i, name, story, keys, lines, route:'lore-' + (i + 1),
      peak:people[i].abode || people[i].mountain, cast:[i, ...peers].map(seat => people[seat]) };
  });
  const at = i => places.find(place => place.i === i);
  const match = key => places.find(place => place.route === key);
  const route = () => $('#jmLore')?.dataset.route || 'map';

  function heading(place) {
    return loreScenery(place.i, place.name) +
      '<div><small>' + esc(place.peak) + '　·　掌故</small><h3>' + esc(place.name) +
      '</h3><button data-lore-map>回到地图 ↑</button></div>';
  }
  function story(place) {
    const cast = place.cast.map(p => author(p)).join('');
    return '<div class="jlCast">' + cast + '<button data-share-route="' + place.route +
      '" aria-label="分享' + esc(place.name) + '">' + icon('share-link') + '分享</button></div>' +
      '<div class="jlText"><p><small>演义</small>' + esc(place.story).replaceAll('\n', '</p><p>') + '</p></div>' +
      JMRead.proof(place.lines, {className:'jlSources', title:'灵感原笺'});
  }
  function mount(chosen, selectPeak) {
    const root = $('#jmLore');
    root.innerHTML = '<div class="jlHead"><h2 id="jlTitle">诸峰掌故</h2>' +
      '<button aria-expanded="false" aria-controls="jlList">全部地点 · ' + places.length + ' ' + icon('arrow') + '</button></div>' +
      '<div id="jlList" hidden></div><div class="jlPage">' +
      '<div class="jlView" aria-live="polite" aria-atomic="true"></div>' +
      '<div class="jlControls"><button data-step="-1">← 上一处</button><button data-lucky>随机游览</button>' +
      '<button data-step="1">下一处 →</button></div><div class="jlBody"></div></div>';
    const list = root.querySelector('#jlList');
    const toggle = root.querySelector('[aria-controls="jlList"]');
    const page = root.querySelector('.jlPage');
    const view = root.querySelector('.jlView');
    let current;
    function paint(place) {
      if (place === current) return;
      current = place;
      root.dataset.seat = place.i;
      view.innerHTML = heading(place);
      root.querySelector('.jlBody').innerHTML = story(place);
      for (const b of list.querySelectorAll('[data-lore]'))
        b.setAttribute('aria-current', +b.dataset.lore === place.i);
    }
    function showList(open) {
      if (open && !list.childElementCount) {
        const grid = document.createElement('div');
        grid.className = 'jlPlaces';
        grid.innerHTML = places.map(p => '<button data-lore="' + p.i + '" aria-current="' + (current === p) +
          '"><b>' + esc(p.name) + '</b><small>' + esc(p.peak) + ' · ' + esc(people[p.i].title) + '</small></button>').join('');
        list.append(grid);
        filterInPane(grid, grid.querySelectorAll('button'), '地名、人名、掌故', (item, n) => {
          const place = places[n];
          return [item.textContent, place.story, ...place.cast.map(p => p.words),
            ...place.lines.flatMap(q => [q.m, q.r, q.t, ...jmDateWords(q.t.slice(0, 10))])];
        });
      }
      list.hidden = !open;
      page.hidden = open;
      toggle.setAttribute('aria-expanded', open);
      toggle.firstChild.data = open ? '收起地点 ' : '全部地点 · ' + places.length + ' ';
    }
    function focusCard() {
      root.focus({preventScroll:true});
      root.scrollIntoView({block:'start', behavior:'instant'});
    }
    function read(place, jump = true) {
      if (!list.hidden) showList(false);
      const top = root.getBoundingClientRect().top;
      paint(place);
      selectPeak(place.i);
      root.dataset.route = place.route;
      if (jump || top < 0) focusCard();
      else window.scrollBy({top:root.getBoundingClientRect().top - top, behavior:'instant'});
      JMNav.tab(3);
    }
    function step(n) {
      const index = (places.indexOf(current) + n + places.length) % places.length;
      read(places[index], false);
    }
    root.onclick = event => {
      const b = event.target.closest('button');
      if (!b) return;
      if (b === toggle) {
        showList(list.hidden);
        root.scrollIntoView({block:'start', behavior:'instant'});
      } else if ('lore' in b.dataset) read(at(+b.dataset.lore));
      else if ('step' in b.dataset) step(+b.dataset.step);
      else if ('lucky' in b.dataset) step(1 + Math.floor(Math.random() * (places.length - 1)));
      else if ('loreMap' in b.dataset) {
        selectPeak(current.i, true);
        delete root.dataset.route;
        JMNav.tab(3);
      }
    };
    root.onkeydown = event => {
      if (event.key === 'Escape' && !list.hidden) {
        showList(false);
        toggle.focus();
      }
      if (page.hidden || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
        if (!root.contains(document.activeElement)) root.focus({preventScroll:true});
      }
    };
    let start;
    page.addEventListener('touchstart', e => {
      start = e.touches.length === 1 && !e.target.closest('button,details') ? e.touches[0] : null;
    }, {passive:true});
    page.addEventListener('touchend', e => {
      if (!start || e.touches.length || !window.getSelection()?.isCollapsed) return;
      const end = e.changedTouches[0];
      const dx = end.clientX - start.clientX;
      if (Math.abs(dx) > Math.max(55, 2 * Math.abs(end.clientY - start.clientY))) step(dx < 0 ? 1 : -1);
      start = null;
    }, {passive:true});
    paint(at(chosen) || places[0]);
    // 地图与掌故共用选中的山门，点山名只更新下方掌故，不主动滚走。
    return {
      visit(i) { read(at(i) || current); },
      sync(i) {
        if (at(i)) paint(at(i));
        if (root.dataset.route) {
          delete root.dataset.route;
          JMNav.tab(3);
        }
      }
    };
  }
  window.JMLore = { places, at, match, route, mount };
})();

;
/* scripts/map.js */
// 一人一境。山水铺在下层，名签、游径与小传共用固定席次。
(() => {
  const atlas = [
    // 横、纵坐标，选录下标，山志
    [644, 118, 0, '杰哥请石匠把那句情话刻在山顶，特地交代，别刻人家的名字。石匠刚凿到「某」字，山下就有人喊英子了。'],
    [929, 166, 1, '五色峰上插着五面旗，各朝一方。罡哥摇着扇子说，风往哪儿吹都行，我的心可只有一颗。等他把扇子摇慢了，观微数了数，扇面上画了五颗。'],
    [
      1170,
      119,
      null,
      '观微半夜挑亮了灯，替杰哥记了半句情话。天一亮，整座山都知道了。有人想翻翻观微自己那一页。巧了，今早刚换的白纸。'
    ],
    [
      350,
      150,
      11,
      '烟皇找大鹅讨了枚房管大印。见他把印举得老高，大伙儿忙问，谷主打算先封谁的嘴？烟皇把印往自己头顶一挡。'
    ],
    [1062, 317, 5, '山顶有个岔路口，往左去找英子，往右去找文文。徐哥站在左边，劝杰哥勇敢一回。劝完四下一看，没人。提着剑就往右拐了。'],
    [885, 453, 4, '阿绿在堂前挂了四面旗。头三面依次展开，「我命令你！」「立刻！」「马上！」等大伙儿披上盔甲，跨上马，第四面旗也展开了。「去吃药！」'],
    [1188, 463, 0, '戒律堂门前的台阶，头一级比别的高三寸。听说是 CS 哥亲自改的。写 Jered，头一个字母得大写。修台阶，他也照办了。'],
    [101, 180, 0, '从中原赶到焚天峰，快马也得跑上好几天。小畅连贴两张招人告示，远在西域的小火龙也来贴了一张。从头一张到第三张，只隔了十六秒。'],
    [481, 296, 1, '牛汁哥进逍遥阁听课，不到一分钟，自己就讲上了。从那以后，烟皇来听课只点凉茶。怕热茶还没吹凉，又得认个师父。'],
    [748, 631, 0, '迎仙峰门口挂了三只迎客铃。自打小畅来了，三只铃全闲着。罡哥刚到山脚，满山都听见了。「罡哥来了汪汪汪」'],
    [214, 318, 1, '张震岳来听课，头一件事是报到。过了一会儿，连喊五声阿杰。别人拜师，等师父点名。咱们这位首席大弟子，先点师父的名。'],
    [363, 450, 1, '半梦道人喊了句「族长！面子辣么重要吗？」墙那边一字不差。两个脑袋一齐探出墙头。半梦纳闷，山里的回声，怎么长了一哥的脸？'],
    [785, 312, 0, '一哥想进内门。等了两天，再问他如今在哪一门，他还管自己叫外门弟子。观微搬了把椅子来，问朝哪儿摆。一哥朝椅子比画了两下。挪到门外。对，这儿看得见羊羊。'],
    [104, 473, 2, '定方峰下岔路多，过路人都找一窍道人阿东问路。阿东在袖子里摸了半天，大伙儿等着看罗盘，他掏出部手机，点开了高德地图。'],
    [223, 623, 0, '开饭了，雪绒一会儿喊侯爷，一会儿喊猴哥。厨房问，到底添几副碗筷？这两位还没数清，八戒又喊饿了。'],
    [1069, 614, 0, '御纸道人说，打起来他第一个跑。后来还真跑了个第一。就是方向没选对，一口气跑到队伍最前头，带着大伙儿喊出征去了。'],
    [514, 591, 1, '塞克斯换了把金扫帚，牛汁哥也送来一份贺礼。他拿笔在地图上多圈了个院子。往后，那儿也归塞克斯扫了。'],
    [
      735,
      461,
      0,
      '苏少把杰哥那句「小狗很欣慰」送给暖妹，又送给大鹅。有人到万宝阁问，独一无二的宝贝，怎么有两件？厦门王答得快，本来就是一对。'
    ]
  ];
  const W = 1280,
    H = 740;
  const newNotes = [
    '七灯峰年年缺灯油。苏州哥查了三回才弄明白，谁过生日都来吹一遍山顶的七盏灯。贺礼没收着，回回倒贴七根灯芯。',
    '听橘峰开讲，新客每人分半个橘子。帅宝来时说是头一回听，茶童也分了他半个。转身见他正把两半往一处合，连橘络都对得上。',
    '伏雷峰那块惊堂木，是从讲武堂传下来的。过去先生拿它开课，后来隐灾拿它断案。如今又添了个用处，给猫当枕头。',
    '栖猫峰的铜铃响了三声。观微问，谁来了？充电宝把爪子往袖里一收，先答了声喵。',
    '晌午台早先养过一只公鸡。天还没亮就打鸣，吵得奶嘴一夜没睡好。等这位报晓真人补完觉，山下已经吃过午饭了。',
    '初见峰门口挂着块牌子，上写「熟客免进」。每回观微来，不熟长老泰妍嘴上说着好久不见，手已经替他把门打开了。',
    '未眠台养了两只猫。聚拢一说晚安，暹罗就往被窝里钻。橘猫老练些，先拿爪子挡住眼睛。果然，那盏回心灯又亮了。',
    '归燕渡的船家只听爱宝说了半句话，就要收桨。圆圆忙叫住他。等他把后半句说完，这船还得划回去。'
  ];
  const sites = people.map((p, i) => {
    const extra = i - atlas.length;
    const [x, y, line, note] = atlas[i] || [
      W + 131 + Math.floor(extra / 4) * 275 + (extra % 2 ? 29 : -29),
      135 + (extra % 4) * 159,
      [4, 14, 15, 28, 28, 16, 1, 0][extra] ?? p.tags.findIndex(q => q.type === '本人弹幕'),
      newNotes[extra] || p.story || p.legend
    ];
    return {
      p,
      i,
      x,
      y,
      name: p.abode || p.mountain || '第' + hanNumber(i + 1) + '峰',
      note: note || p.pos,
      q: line === null ? null : p.tags[line] || p.tags[0]
    };
  });
  // 与问情列传共用卷序。津渡沿水，楼台依山。两层共用底图，互不占用对方的席号。
  const locations = [
    [644,118], [640,303], [929,166], [350,150], [544,454], [810,128], [223,623], [735,461],
    [748,631], [481,296], [1382,135], [1062,317], [1170,119], [214,318], [104,473], [500,145],
    [514,591], [785,312], [885,453], [1069,614], [390,628], [101,180], [363,450], [1188,463],
    [1440,294], [903,588], [1382,453], [1245,290], [1440,612], [1715,612], [1715,294], [1657,453],
    [1657,135]
  ];
  // 续卷从画面东边另开一列，保留旧卷坐标。
  const extraColumns = Math.ceil(Math.max(0, archive.heroines.length - locations.length) / 4);
  const width = W + Math.max(2 + extraColumns, Math.ceil((people.length - atlas.length) / 4)) * 275;
  const realms = archive.heroines.map((story, i) => {
    const extra = i - locations.length;
    const [x, y] = locations[i] || [W + 680 + Math.floor(extra / 4) * 275, 135 + (extra % 4) * 159];
    return { i, x, y, name: story.place, host: JMAlbums.host(i), story, route: 'map-' + story.room };
  });
  let selectedRealm = 0;
  window.JMRealm = {
    match: key => realms.find(s => s.route === key),
    route: () => $('#mountainMap')?.dataset.realmRoute,
    visit: place => showRealm($('#mountainMap'), place.i)
  };
  let chosen = 0, lore;
  let drawing;

  // 固定笔触，重新开卷时山势不变。远峰、皴线和松影一次绘就。
  function landscape() {
    let seed = 1701;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const r = (n) => Math.round(n * 10) / 10;
    function stroke(x, y, X, Y, rough, steps) {
      if (!steps) return 'L' + r(X) + ' ' + r(Y);
      const mid = (x + X) / 2 + rough * (rnd() - 0.5) * 0.6;
      const h = (y + Y) / 2 + rough * (rnd() - 0.5);
      return stroke(x, y, mid, h, rough * 0.56, steps - 1) + stroke(mid, h, X, Y, rough * 0.56, steps - 1);
    }
    function ridge(y, fill) {
      let d = 'M-60 ' + y,
        h = y;
      for (let x = -60; x <= width; x += 90) {
        const e = y + (rnd() - 0.5) * 130;
        d += stroke(x, h, x + 90, e, 55, 4);
        h = e;
      }
      return '<path d="' + d + 'V750H-60Z" fill="' + fill + '"/>';
    }
    function mountain(x, y, sz, fire = false, temple = true) {
      let crags = '',
        pines = '';
      for (let j = 0; j < 10; j++) {
        const tx = 14 + j * 8;
        crags +=
          '<path d="M' +
          (j * 2 - 8) +
          ' 8' +
          stroke(j * 2 - 8, 8, tx, 118 - rnd() * 30, 26, 4) +
          '" opacity="' +
          r(0.2 + rnd() * 0.6) +
          '"/>';
      }
      for (let j = 0; j < 9; j++) {
        const side = j % 2 ? 1 : -1,
          off = r(30 + rnd() * 100);
        pines +=
          '<use href="#mpFir" transform="translate(' +
          off * side +
          ' ' +
          r(off * 0.79 + 14) +
          ') scale(' +
          r(0.25 + rnd() * 0.77) +
          ')"/>';
      }
      const left = stroke(-174, 132, -72, 82, 36, 4) + stroke(-72, 82, -14, 1, 26, 4);
      const right = stroke(16, 1, 61, 63, 32, 4) + stroke(61, 63, 177, 132, 35, 4);
      return (
        '<g transform="translate(' +
        x +
        ' ' +
        y +
        ') scale(' +
        sz +
        ')"><path d="M-174 132' +
        left +
        'L16 1' +
        right +
        'Z" fill="url(#mpRock)"/>' +
        '<path d="M-14 1L16 1' +
        right +
        'L91 118' +
        stroke(91, 118, -14, 1, 39, 5) +
        '" fill="url(#mpShade)"/>' +
        '<path d="M-174 132' +
        left +
        'L16 1' +
        right +
        '" fill="none" stroke="' +
        (fire ? '#f3b768' : '#d6ddb2') +
        '" stroke-width="1.6" opacity=".7"/>' +
        '<g stroke="#9fc7b7" stroke-width="1.4" fill="none" opacity=".4">' +
        crags +
        '</g>' +
        pines +
        (temple ? '<use href="#mpTemple"/>' : '') +
        (fire
          ? '<path d="M-12-28Q-34-43-10-78Q-11-58 0-54Q15-72 11-82Q36-48 12-29Z" fill="url(#mpFlame)"/>'
          : '') +
        '</g>'
      );
    }
    const defs = `<defs>
      <linearGradient id="mpSky" x2="0" y2="1"><stop stop-color="#182f38"/><stop offset=".23" stop-color="#8b9e8e"/><stop offset=".65" stop-color="#245357"/><stop offset="1" stop-color="#0e292d"/></linearGradient>
      <linearGradient id="mpRock" x2="0" y2="1"><stop stop-color="#487471"/><stop offset=".48" stop-color="#244f50"/><stop offset="1" stop-color="#22494b" stop-opacity=".08"/></linearGradient>
      <linearGradient id="mpShade" x2="0" y2="1"><stop stop-color="#0a2226"/><stop offset=".7" stop-color="#0c262c" stop-opacity=".88"/><stop offset="1" stop-color="#0c2225" stop-opacity="0"/></linearGradient>
      <linearGradient id="mpWater" x2="0" y2="1"><stop stop-color="#c7d6c0"/><stop offset=".3" stop-color="#74bab1"/><stop offset="1" stop-color="#418d92"/></linearGradient>
      <radialGradient id="mpMist"><stop stop-color="#d4e0c6" stop-opacity=".5"/><stop offset="1" stop-color="#c7dfd2" stop-opacity="0"/></radialGradient>
      <radialGradient id="mpFlame"><stop stop-color="#fff89e"/><stop offset=".64" stop-color="#f89746"/><stop offset="1" stop-color="#c65324"/></radialGradient>
      <g id="mpFir" fill="#102e2e"><path d="M-2 0L0-46L2 0M0-52L-9-32L-3-34L-13-21L-6-22L-16-9L-2-14L0-10L14-7L6-21L12-19L4-32L8-30Z"/><path d="M-13-9L-6-22M-9-23L-3-34" stroke="#83a18b" fill="none"/></g>
      <g id="mpTemple">
        <path d="M-23 1V-17H23V1ZM-11-13V-32H11V-13Z" fill="#783e2b" stroke="#efd299"/>
        <path d="M-18-2V-13M-11-2V-13M-4-2V-13M4-2V-13M11-2V-13M18-2V-13M-6-19V-28M0-19V-28M6-19V-28" stroke="#ffd793" stroke-width="3"/>
        <path d="M-34-19Q-27-16-16-20L-9-25H9L16-20Q27-16 34-19L26-13H-26ZM-22-34Q-14-28 0-43Q14-28 22-34L14-27H-14ZM0-40V-50" fill="#173335" stroke="#f6d5a3" stroke-width="1.6"/>
        <path d="M-30 1H30M-24 4H24" stroke="#ead9b4" stroke-width="2"/>
      </g>
      <g id="mpGate"><path d="M-33 4V-30H33V4H12V-8A12 11 0 0 0-12-8V4Z" fill="#233137" stroke="#c0ab82" stroke-width="2"/><use href="#mpTemple" y="-31"/></g>
      <g id="mpBoat" fill="#0b3033"><path d="M-22 0Q2 5 22-2L15 6H-14Z"/><path d="M0 0V-39M-10-2L-21 15" stroke="#876039" stroke-width="1.8"/><path d="M-1-38Q-12-22-17-6L-1-8ZM2-32L13-8L2-7Z" fill="#f3d598"/></g>
    </defs>`;
    let markup =
      '<svg class="jmLand" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 ' +
      width +
      ' ' +
      H +
      '">' +
      defs +
      '<rect width="100%" height="100%" fill="url(#mpSky)"/><ellipse cx="791" cy="75" rx="365" ry="170" fill="url(#mpMist)"/><g class="jmSun"><circle cx="790" cy="77" r="47" fill="#ffdfaa"/><circle cx="776" cy="64" r="40" fill="#fff7d3" opacity=".17"/></g>';
    markup += '<g class="jmSkyDots">';
    for (let n = 0; n < 60; n++)
      markup +=
        '<circle cx="' +
        r(rnd() * width) +
        '" cy="' +
        r(rnd() * 95) +
        '" r="' +
        r(0.5 + rnd()) +
        '" fill="#ecd5a2"/>';
    markup += '</g>';
    markup += ridge(141, '#527574') + ridge(201, '#315a5d') + ridge(266, '#1e4649');
    for (let y = 205; y < 740; y += 170) {
      for (let x = -60; x <= width + 90; x += 168)
        markup += mountain(x, y + r(35 * rnd()), r(0.6 + rnd() * 0.42), false, false);
    }
    markup +=
      '<path d="M625 181C690 259 479 230 607 327C742 431 368 445 553 500S860 510 514 765H720C1006 462 656 518 608 463S779 382 632 314C494 250 696 276 625 181" fill="url(#mpWater)" stroke="#efe3af" stroke-opacity=".74" stroke-width="2"/>';
    markup +=
      '<path d="M601 276C582 319 679 330 644 382S474 463 553 492M591 507Q981 545 587 755M625 509Q994 529 679 747" stroke="#bde7d9" stroke-width="2" stroke-opacity=".74" fill="none"/>';
    markup += '<g class="jmCloud">';
    for (let y = 135; y < 730; y += 155) {
      for (let x = -50; x < width; x += 245)
        markup +=
          '<ellipse cx="' +
          (x + r(110 * rnd())) +
          '" cy="' +
          (y + r(20 * rnd())) +
          '" rx="' +
          r(115 + 150 * rnd()) +
          '" ry="' +
          r(21 + 46 * rnd()) +
          '" fill="url(#mpMist)"/>';
    }
    markup += '</g>';
    const route =
      'M101 180Q255 92 350 150T644 118Q720 220 929 166T1170 119Q1240 269 1062 317Q931 265 785 312T481 296Q339 382 214 318Q65 237 101 180M214 318Q221 427 104 473Q231 520 363 450T481 296M1062 317Q926 345 885 453Q1081 521 1188 463T1062 317M1188 463Q1211 613 1069 614T748 631T514 591Q416 668 223 623Q69 671 104 473M363 450Q442 562 514 591M885 453Q851 620 748 631' +
      (sites[17] ? 'M644 118Q855 209 785 312Q674 353 735 461Q809 416 885 453M735 461Q838 551 748 631' : '') +
      sites.slice(atlas.length).map((s, k) => {
        const from = sites[k ? s.i - 1 : 2];
        return 'M' + from.x + ' ' + from.y + 'Q' + (from.x + 78) + ' ' + (s.y - 63) + ' ' + s.x + ' ' + s.y;
      }).join('') + (sites[21] ? 'M1440 612Q1300 665 1188 463' : '');
    markup +=
      '<path d="' +
      route +
      '" fill="none" stroke="#5d4834" stroke-width="6" opacity=".55"/><path d="' +
      route +
      '" fill="none" stroke="#f2ca7f" stroke-width="2.4" stroke-dasharray="7 5" opacity=".94"/>';
    for (const s of [...sites].sort((a, b) => a.y - b.y)) {
      markup += mountain(s.x, s.y, s.i === 0 ? 1.51 : s.i === 7 ? 1.08 : 1, s.i === 7, s.i !== 2);
      // 万宝阁临水，金瓦重檐，山径北通祖庭，东接四象峰。
      if (s.i === 17)
        markup += `<g transform="translate(${s.x} ${s.y})" stroke="#ffdf96" stroke-linejoin="round">
          <path fill="#bc772b" d="M-34-19Q-27-16-16-20L-9-25H9L16-20Q27-16 34-19L26-13H-26ZM-22-34Q-14-28 0-43Q14-28 22-34L14-27H-14Z"/>
          <path fill="none" stroke-width="2" d="M-27-12H27M-16-26H16M-29 0H29"/>
          <path fill="#ffe698" d="M0-57L5-50L0-43L-5-50Z"/>
        </g>`;
      if (s.i === 0)
        markup +=
          '<use href="#mpTemple" transform="translate(588 141) scale(.75)"/><use href="#mpTemple" transform="translate(702 139) scale(.75)"/>';
    }
    markup +=
      '<g transform="translate(597 431) rotate(-18)"><path d="M-75 0Q0-51 77 0V12Q0-35-75 12Z" fill="#573c30" stroke="#ffdfac" stroke-width="2"/><path d="M-75-7Q0-59 77-7" stroke="#ffdfac" stroke-width="2" fill="none" stroke-dasharray="4 3"/></g><use href="#mpGate" transform="translate(608 703) scale(1.06)"/><use href="#mpBoat" transform="translate(667 576) scale(.8)"/><use href="#mpBoat" transform="translate(544 467) scale(.6)"/>';
    markup += '<rect class="jmTwilight" width="100%" height="100%" fill="#00122c" opacity="0"/>';
    markup += '<path d="M0 737H' + width + '" stroke="#e2bc72" stroke-width="3" opacity=".6"/>';
    return (
      markup +
      '<path class="jmPilgrim" fill="none" stroke="#ffdf92" stroke-width="2.6" stroke-dasharray="3 8" stroke-linecap="round"/></svg>'
    );
  }
  // 独立一层放云水与人物，不移动山体、庙宇或文字。坐标沿用山志。
  function movingScene() {
    const repeat = (count, make) => Array.from({ length: count }, (_, i) => make(i)).join('');
    const near = (i, content, dx = 0, dy = 0) => {
      const peak = sites[i];
      return peak ? `<g transform="translate(${peak.x + dx} ${peak.y + dy})">${content}</g>` : '';
    };
    const defs = `<defs>
      <radialGradient id="jmGlow"><stop stop-color="#ffeb95" stop-opacity=".93"/><stop offset=".5" stop-color="#fd9847" stop-opacity=".44"/><stop offset="1" stop-color="#ffaa55" stop-opacity="0"/></radialGradient>
      <linearGradient id="jmBurn" x2="0" y2="1"><stop stop-color="#ffd074"/><stop offset=".44" stop-color="#ff7227"/><stop offset="1" stop-color="#bf2a0b" stop-opacity=".25"/></linearGradient>
      <linearGradient id="jmCascade" x2="0" y2="1"><stop stop-color="#f6fffc"/><stop offset=".6" stop-color="#b1e7df"/><stop offset="1" stop-color="#b7eaf2" stop-opacity=".25"/></linearGradient>
      <g id="jmCrane" stroke-linecap="round">
        <path d="M-7 0l-15-2m16 1-16 2" fill="none" stroke="#3e3a35" stroke-width=".9"/>
        <g class="jmPinion"><path d="M-3 0Q-9-13-21-16Q-15-6-13-4Z" fill="#fffde8"/><path d="M-22-16l10 4-4 3Z" fill="#283743"/></g>
        <path d="M-10-1Q-2-4 5-1Q12-7 16-4L23-3 16-2Q12-5 5 2Q-2 4-10-1" fill="#fff9dc"/>
        <g class="jmPinion"><path d="M-7 0Q1-12 13-17L5-3Z" fill="#fffde8"/><path d="M14-17l-4 8-4-3Z" fill="#213133"/></g>
        <path d="M16-3l8 1" stroke="#643a24"/><circle cx="15" cy="-4.4" r="1.1" fill="#b43e20"/>
      </g>
      <g id="jmCash"><circle r="8" fill="#d17910" stroke="#ffd681" stroke-width="1.5"/><circle cy="-1.4" r="7" fill="#ffd36b" stroke="#fff2ae"/>
        <path d="M-2-3.5H2V.5H-2Z" stroke="#c48424" fill="#845026"/><path d="M-5-4Q-1-9 4-5" fill="none" stroke="#fff9c6" stroke-width="2"/>
      </g>
      <g id="jmLamp">
        <circle class="jmGlowLight" cx="-14" cy="-22" r="46" fill="url(#jmGlow)"/>
        <path d="M-20-33Q-26-39-14-53Q-3-40-9-33" fill="#faa537"/><path d="M-18-32Q-20-40-15-45Q-9-40-12-32" fill="#fff9ca"/>
        <path d="M-31-32H3L-10-24V-8L0-2H-29L-18-8V-24Z" fill="#724124" stroke="#ffdb85" stroke-width="2"/>
        <path d="M4-1Q19-11 41-6L37 3Q18-1-1 6Z" fill="#ffe8b5" stroke="#d6ab68"/>
        <g class="jmNib"><path d="M16-6L34-54" stroke="#4f2415" stroke-width="6"/><path d="M14-6L32-54" stroke="#d78337" stroke-width="3"/>
          <path d="M12-1Q9-9 16-16L20-14Q22-9 12-1" fill="#182320"/><path d="M12-16L21-13M27-52L36-49" stroke="#ffe5a5" stroke-width="3"/></g>
      </g>
      <pattern id="jmDrizzle" patternTransform="matrix(1 0 -0.26666667 1 0 0)" width="120" height="150" patternUnits="userSpaceOnUse">
        ${repeat(14, (i) => `<path d="M${(i * 43) % 120} ${12 + ((i * 79) % 133)}l0 ${6 + (i % 7)}" fill="none" stroke="#c8f5f9" stroke-opacity="${0.22 + (i % 3) * 0.09}" stroke-width="1.3"/>`)}
      </pattern>
      <pattern id="jmSnow" width="160" height="180" patternUnits="userSpaceOnUse">
        ${repeat(16, (i) => `<circle cx="${4 + ((i * 53) % 150)}" cy="${4 + ((i * 73) % 172)}" r="${0.8 + (i % 4) * 0.45}" fill="#fffcde" opacity="${0.45 + (i % 3) * 0.2}"/>`)}
      </pattern>
    </defs>`;
    const sky = `<g transform="translate(650 49)"><g class="jmFlock"><use href="#jmCrane" transform="translate(56 -4) scale(.68)"/>
      <use href="#jmCrane" transform="translate(23 9) scale(.55)"/><use href="#jmCrane" transform="translate(-4 -8) scale(.48)"/><use href="#jmCrane" transform="translate(-37 10) scale(.4)"/></g></g>
      <g class="jmWisps" fill="none" stroke="#fffbdb" stroke-linecap="round">
        <path d="M78 95q77 3 142-10t89-4M410 192q91 12 141-3t104-6M758 93q55-10 91-2t110-6M981 182q103-15 231 12" stroke-width="5" opacity=".2"/>
        <path d="M92 103q83 0 149-16M386 196h70M766 100q37-7 87-1t68-2M967 191q97-17 209 5" stroke-width="2" opacity=".37"/>
      </g>`;
    const falls = `<g transform="translate(570 213)">
      <path d="M-8 0q10 9 19 0C0 34 13 46 8 84l-28 1Q-5 40-8 0" fill="url(#jmCascade)" opacity=".9"/>
      <g class="jmFalls" fill="none" stroke="#ecfff8" stroke-linecap="round">
        <path d="M-5 3Q2 36-12 85M0 5Q0 49-5 79M8 3Q6 52 6 84" stroke-width="2.7" stroke-dasharray="8 13"/>
        <path d="M-8 5Q-6 45-15 80M4 3Q5 52-1 79" stroke-dasharray="9 5 4 3"/>
      </g><ellipse cy="82" rx="34" ry="17" fill="url(#mpMist)"/><path d="M-22 84q14-10 33 0" fill="none" stroke="#f3fff3" opacity=".85"/>
      </g><g stroke="#edffe5" fill="none" stroke-width="1.5">
      ${[
        [585, 316],
        [630, 370],
        [575, 451],
        [513, 483],
        [609, 518],
        [707, 603],
        [645, 642]
      ]
        .map(
          ([x, y], i) =>
            `<g transform="translate(${x} ${y})"><ellipse class="jmRipple" rx="23" ry="6" style="animation-delay:-${i * 1.22}s"/></g>`
        )
        .join('')}
      <path class="jmStream" stroke-dasharray="16 28" opacity=".65" d="M608 320C737 418 368 445 558 504S853 520 537 765"/>
      </g>`;
    const valley = near(
      3,
      `<ellipse cx="-4" cy="-40" rx="72" ry="58" fill="url(#jmGlow)"/>
      ${[-32, -19, 0, 18, 32]
        .map(
          (x, i) => `<g transform="translate(${x} -21) scale(${i === 2 ? 1.16 : 0.66})">
        <g class="jmFlame" style="animation-delay:-${i * 0.41}s"><path d="M0 4Q-27 0-14-39Q-14-28-7-26Q-17-46 3-66Q0-44 12-38Q22-34 17-54Q36-7 0 4" fill="url(#jmBurn)"/>
        <path d="M-6 0Q-16-12-6-29Q-10-12 8-38Q20-8 1 1" fill="#ffd152"/><path d="M-3 0Q-9-9 5-20L6-4Z" fill="#fff7bb"/></g></g>`
        )
        .join('')}
      ${repeat(8, (i) => `<circle class="jmCinder" cx="${i * 9 - 30}" cy="-56" r="${1.2 + (i % 3) * 0.5}" style="animation-delay:-${i * 0.28}s" fill="#ffd574"/>`)}
      <use href="#mpTemple"/>`
    );
    const wyrm = near(
      7,
      `<g class="jmWyrm"><g class="jmDragonBody">
      <path d="M-67-1C-62-31-24-24-15-13S-13 7 6 16C32 31 44-31 80-19Q99-11 99 6" fill="none" stroke="#7d2216" stroke-width="16"/>
      <path d="M-67-1C-62-31-24-24-15-13S-13 7 6 16C32 31 44-31 80-19Q99-11 99 6" fill="none" stroke="#ee6a31" stroke-width="11"/>
      <path d="M-67-1C-62-31-24-24-15-13S-13 7 6 16C32 31 44-31 80-19Q99-11 99 6" fill="none" stroke="#ffc96c" stroke-width="7" stroke-dasharray="1 5"/>
      <path d="M-73-6Q-78 8-55 14L-62 6L-44 8L-62-4M-49-24L-53-38L-36-25L-36-33L-19-19M44-17L36-34L59-23L57-37L74-24" fill="#fa8035" stroke="#8f361b"/>
      <path d="M-26-9L-37 3L-24 13M39 6L53 16L66 7" stroke="#c14e28" stroke-width="5" fill="none"/>
      <path d="M-28 10l9 0m-8 2 5 6M63 9l8 2m-8-2 4-6" stroke="#ffdd83" fill="none" stroke-width="2"/>
      </g><g transform="translate(101 6)">
      <path d="M0-4L-25-27L-18-8L-41-19L-23 2L-38 8L-7 15L-14 24L4 16L30 13L33 6L16 3L11-9Z" fill="#cb4721" stroke="#ffb556" stroke-width="2"/>
      <path d="M2-6L-14-31L-10-14L-27-20M11-7L8-28L3-17L-8-26" fill="none" stroke-linecap="round" stroke="#ffe38c" stroke-width="2.8"/>
      <path d="M-6-2L12 2L8 6Z" fill="#fff49a"/><path d="M21 10Q44-2 46 13T62 16M26 15Q25 29 45 23" fill="none" stroke="#ffcf73" stroke-width="1.7"/>
      </g></g>`,
      4,
      -117
    );
    const gold = near(
      17,
      repeat(
        9,
        (i) =>
          `<g transform="translate(${((i * 23) % 81) - 55} ${-91 - (i % 3) * 9})"><g class="jmFallingCoin" style="--n:${i}"><use href="#jmCash"/></g></g>`
      )
    );
    const letter = near(
      0,
      `<g class="jmLetter"><path d="M-35-2H0M-29 4H-13" stroke="#ffeead" stroke-width="2" opacity=".68"/><rect x="-14" y="-10" width="28" height="20" rx="1" fill="#ffebbc" stroke="#9f5630"/>
      <path d="M-14-10L0 1L14-10" stroke="#a2632d" stroke-width="1.5" fill="none"/><circle r="3.4" fill="#b54124"/></g>`,
      10,
      -70
    );
    const blade = near(
      4,
      `<g stroke-linejoin="round" stroke-linecap="round">
      <path d="M-21 3L-53-31M-44-29L-50-22" fill="none" stroke="#e4bd7e" stroke-width="3"/>
      <path d="M-46-24L-9 10L-5 18L-13 13L-50-19Z" fill="#d7f6ef" stroke="#496b70"/>
      <path d="M-6-50Q-19-67-2-75Q11-82 9-65L15-59L9-57L7-51L0-50L2-40L-7-40" fill="#efc392"/>
      <path d="M7-74Q5-89-5-85Q-13-84-9-76Q-22-68-12-51L-34-23Q-8-25 1-66L12-66Z" fill="#0e2225"/>
      <path d="M-12-76L5-77" stroke="#dfc47d" stroke-width="2.5"/>
      <path d="M-4-50L8-44L12-18L43-6L50 7L5 7L-10 11L-32 7L-22-17L-16-40Z" fill="#fffee6" stroke="#9ababd"/>
      <path d="M-14 6L-4-19L13-8L32-4L40 5L5 3Z" fill="#a2c1c4"/>
      <path d="M-17-17L12-21" stroke="#405c61" stroke-width="5"/>
      <g class="jmCup"><path d="M1-42Q14-35 24-52L30-45L16-16L-3-28" fill="#ebf5e8" stroke="#a5bcc3"/>
        <path d="M24-49L20-59" stroke="#e1ae85" stroke-width="6"/>
        <path d="M12-67L31-67L24-56L18-56Z" fill="#fdeda7" stroke="#b37633"/></g>
      <path class="jmSash" d="M-10-46Q-36-38-52-49Q-37-32-7-41Z" fill="#eefae9"/>
      </g>`,
      58,
      -7
    );
    const weather = `<rect class="jmRain" x="-80" y="-152" width="120%" height="135%" fill="url(#jmDrizzle)"/>
       <rect class="jmSnowfall" x="-80" y="-185" width="120%" height="135%" fill="url(#jmSnow)"/>`;
    return `<svg class="jmLand jmLive" viewBox="0 0 ${width} ${H}" aria-hidden="true">${defs}${sky}${falls}${valley}${wyrm}${gold}${letter}${blade}${near(2, '<use href="#jmLamp"/>')}${weather}</svg>`;
  }

  const skyTools = `<div class="jmAtmos">
    <label>时辰<select aria-label="时辰" data-hours><option value="">随日月</option><option value="dawn">破晓</option><option value="noon">白昼</option><option value="sunset">晚霞</option><option value="night">月夜</option></select></label>
    <label>天气<select aria-label="天气" data-weather><option value="">随风云</option><option value="clear">晴空</option><option value="rain">烟雨</option><option value="snow">飞雪</option></select></label>
    </div>`;
  const dispatchBar = `<div class="jmBulletin">
    <button class="jmReport" data-bulletin aria-haspopup="dialog"><span>宗门演义</span><strong></strong><span aria-hidden="true">›</span></button>
    <button data-draw-omen>换一则</button></div>`;
  // 前四项为演义，第五项为人物原笺索引。未曾题笺的执笔人只展示山志。
  const bulletins = [
    [
      0,
      '宗门异象',
      '祖师隐身，三息即破',
      '杰哥又隐身去了啸月台。才过三息，英子就知道他在。守门弟子问，怎么认出来的？别急，等他自己开口。「我隐身你都知道我在」',
      [35, 57]
    ],
    [
      17,
      '万宝阁急报',
      '金雨落尽，尚欠三声',
      '苏少给暖妹送礼物，眼看就快把礼单送齐了。偏偏杰哥教的那三声汪，他怎么也叫不出口。万宝阁的账房不敢催，只在欠条上画了三只小爪印。',
      [2, 5]
    ],
    [
      3,
      '焚香谷火报',
      '谷主举印，满堂噤声',
      '烟皇问大鹅能不能给个房管。朱红的大印一举起来，满堂都不敢出声了。烟皇赶紧解释，「不是 我不封人」。二十来秒后，他才把大印往自己身前一挡。「我是防封」',
      [9, 10, 11]
    ],
    [
      4,
      '问情峰夜话',
      '剑客独酌，借号者未归',
      '问情峰下只温了一壶酒，却摆了两只杯子。温华昨晚才说「说的人又不是我，都是别人上我号」，半夜又夸文文好看。一壶酒倒是好分，这脸红算谁的？',
      [5, 6]
    ],
    [
      7,
      '西关飞报',
      '赤龙衔帖，乡音未改',
      '小火龙在西关替杰门招人，山门外排起了长队。使君不问功夫，先请各位把招人的告示念上一遍。谁念得最像伦敦郊区的口音，谁坐头排。',
      [0, 1]
    ],
    [
      2,
      '藏经阁夜录',
      '观微峰灯明，雪上无人',
      '雪刚停，藏经阁里又多了一卷书。来客顺着墨迹上山，想见见写书的观微。屋里灯还亮着，纸上刚写了个左括号。等到天明，人没回来，括号也没合上。',
      []
    ],
    [
      1,
      '五色峰告示',
      '五面幡上同题一心',
      '罡哥今晚在五色峰发誓，心里只装得下一个人。月亮升起时，山下五座楼各收到他一面锦旗。五面旗上写的都是「独一无二」。',
      [0, 1]
    ],
    [
      5,
      '传功堂急令',
      '三军披甲，药童出征',
      '阿绿连下三道令，弟子们忙着牵马、拔剑，等他吩咐往哪儿打。第四道令一到，大伙儿全歇了。只有暖妹身边的小药童，默默揭开了药罐盖。',
      [1, 2, 3, 4]
    ],
    [
      6,
      '戒律堂驿报',
      '江湖一别，三十三秒',
      'CS哥要去看首秀，郑重向暖妹告别，说往后江湖再见。门房刚要落锁，门缝里又挤进来三个字。「金印王」这一别，足足三十三秒。',
      [22, 23]
    ],
    [
      8,
      '逍遥阁换座',
      '一盏未凉，师徒易位',
      '烟皇低下头，吹开杯里的一片茶叶。再抬头，刚才坐在旁边听课的牛汁哥已经站上讲台，点了他的名。「烟皇 好好学」',
      [0, 1]
    ],
    [
      9,
      '迎仙峰传声',
      '三铃罢响，山客自来',
      '罡哥上山，迎客、通名、报喜的三只铜铃，一只也没响。铸铃师傅赶来修铃，正好听见小畅喊「罡哥来了汪汪汪」。当晚就改了行。',
      [0]
    ],
    [
      10,
      '鸣钟峰传令',
      '首徒点名，祖师应到',
      '张震岳来听课，喊一声阿杰，门外就跑进来一头鹿。五声喊完，点名的先生握着笔犯难。今儿这堂课，有角的比交学费的多。',
      [0, 1]
    ],
    [
      11,
      '回音峰奇闻',
      '两人隔墙，共写一笺',
      '半梦道人和锦鳞道人隔着一扇门，各写了一张纸条。同一秒递出来，两张都是「族长！面子辣么重要吗？」守门人把门板都拆了，想看看这墨是怎么透过去的。',
      [1]
    ],
    [
      12,
      '听澜峰传书',
      '求入内门，书案先行',
      '一哥递了帖子，求进内门。书桌才抬进来一半，就听说羊羊到了山下的栖铃汀。观微再一看，一哥已经掉头扛着桌子过桥去了，说要去那边练写情书。',
      [0, 5]
    ],
    [
      13,
      '定方峰路引',
      '九十九岔，一指通山',
      '过路人捧着罗盘向阿东问路。阿东抬头看了看星星，又低头点了下手机。半座山都听见了，前方路口请掉头。',
      [2]
    ],
    [
      14,
      '听风峰开席',
      '侯爷未到，八戒先来',
      '雪绒请侯爷吃晚饭。厨房刚把侯爷的名牌摆好，十二秒后，雪绒又喊「猴哥 八戒饿了」。牌子得换，饭还得多盛一碗。',
      [0, 1]
    ],
    [
      15,
      '飞笺峰捷报',
      '逃兵一转，竟成先锋',
      '御纸道人昨晚特地在地图上标好了退路。今早战鼓一响，他撒腿就跑，连先锋都追不上。等大伙儿追到阵前才弄明白，他昨晚把地图拿倒了。',
      [0, 2]
    ],
    [
      16,
      '锁尘峰告示',
      '金帚出匣，来客止步',
      '塞克斯拿到金扫帚，把东西两院的石阶扫得能照见鞋底。眼看来客脚下一滑，司尘道人赶紧在门口添了四个字。「小心滑铲」',
      [1]
    ],
    [
      0,
      '水牛渡新笺',
      '旧笺添一字，满座知其名',
      '杰哥托牛姐给英子送咖啡，只说是昨晚惹她生气的水友送的。谁呀？渡口的船夫还在猜。第二天，杰哥又托牛姐送了一杯，只多说了一个字，昨晚「又」惹她生气的水友。船夫掉头就往无名峰划。',
      [22, 25]
    ],
    [18, '七灯峰值夜', '今日生辰者请走偏门', '苏州哥讲三国，讲到谢彬在帐中点了七星灯，向天借寿。徐杰推门一看，一口气全吹灭了。「哈哈师傅，你怎么知道今天是我生日？」从此苏州哥值夜先锁门。第二天门还锁着，灯又灭了。查了半宿，才知道听橘峰送来一把扇子。', [4]],
    [19, '听橘峰待客', '生客请坐，熟客也请坐', '帅宝两天没听文文讲寄橘子的事，又来催她讲一遍。苏州哥笑他，这都听了多少遍了？帅宝去抓了把瓜子，回来就说「主播主播 哥们第一次来直播间 什么是吃橘子啊」。从此听橘峰发瓜子得看名帖。照他这么来，新客就没得吃了。', [14]],
    [20, '伏雷峰急报', '今夜恐有反扑', '隐灾提醒小冉，充电宝最近要反扑。观微赶紧把桌上的茶往里挪了挪。三十九秒后，充电宝说「我爱小冉主人」。又过了四十八秒，终于听见他叫阵了。「喵喵喵」', [14,15]],
    [21, '栖猫峰新规', '摸猫须本人点头', '充电宝想当小冉的猫。隐灾以为他就想蹭蹭，充电宝又说「想被摸下巴」。观微定了条规矩，摸猫得等猫自己点头。充电宝犯了难。下巴都仰好了，怎么点头？', [28,32]],
    [22, '晌午台失物', '灶上少了口锅', '糯糯说灶上少了口大黑锅。观微远远看见奶嘴背上飘着两条红绸，走近一看，锅就系在他背上。糯糯笑着摆摆手，先别急着还，他乐意替我背呢。', [28]],
    [23, '初见峰新印', '举荐人请留步', '泰妍在少施施那儿庆幸自己跟观微没那么熟。八十八秒后，他又举荐33，说凭33那些弹幕，怎么也能当个山门长老。观微听完，先给泰妍封了个不熟长老。', [16]],
    [24, '未眠台夜话', '熄灯五秒，又亮了', '聚拢跟糯糯说「爱你爱你 睡了」，吹熄了灯。五秒后，窗纸又亮了。观微问，长明真人，还有什么要紧话没说？聚拢推开窗，朝山下补了三个字。「少蹦跶」', [0,1]],
    [25, '归燕渡来信', '回来告个假', '观微在门上挂了两块木牌，一块写在家，一块写出门。爱宝过桥，刚喊出「圆圆我回来」，我翻出在家那一块。好在手还没松，听到最后，得换。', [0]]
  ].filter(([id]) => sites[id]);
  // 新席还没写专篇时，用本人山志接上原话，既有异象分享编号不动。
  for (const site of sites) {
    if (bulletins.some(([id]) => id === site.i)) continue;
    const index = site.p.tags.findIndex(q => q.type === '本人弹幕');
    bulletins.push([site.i, site.name + '来信', site.p.title + '入山', site.p.story || site.note, index < 0 ? [] : [index]]);
  }
  let report,
    queue = [],
    sky = '',
    weather = '',
    tick = 0;
  const times = ['sunset', 'night', 'dawn', 'noon'];
  const conditions = ['clear', 'snow', 'clear', 'rain'];
  function roll(root) {
    if (!queue.length) queue = [...bulletins];
    let n = Math.floor(Math.random() * queue.length);
    if (queue.length > 1 && queue[n] === report) n = (n + 1) % queue.length;
    report = queue.splice(n, 1)[0];
    root.querySelector('.jmReport strong').innerHTML = '<small>' + esc(report[1]) + '</small>' + esc(report[2]);
    root.querySelector('[data-omen-here]')?.removeAttribute('data-omen-here');
    root.querySelector('[data-peak="' + report[0] + '"]').setAttribute('data-omen-here', '');
  }
  window.JMOmen = (n) => {
    if (!bulletins[n]) return false;
    report = bulletins[n];
    readReport();
    return true;
  };
  function readReport() {
    const [i, issue, title, tale, refs] = report;
    const s = sites[i];
    const rows = refs.map((index) => s.p.tags[index]).filter((q) => q?.type === '本人弹幕');
    focusId = -1;
    openPane(
      `<section class="chapter jmOmen">
      <small>宗门演义　·　${esc(issue)}</small><h2>${esc(title)}</h2>
      <p>${esc(tale)}</p>
      <div class="jmOmenActions"><button data-omen-site="${i}">赴${esc(s.name)}看异象 ${icon('arrow')}</button>
      <button data-person="${i}">访${esc(s.p.title)} · 读小传</button></div>
      ${rows.length ? '<h3>' + esc(s.p.title) + ' · 本人原笺</h3>' + rows.map((q) => quote(q, true)).join('') : '<h3>' + esc(s.name) + ' · 山志</h3><p>' + esc(s.note) + '</p>'}
      </section>`,
      issue + ' · 宗门演义', false, 'omen-' + (bulletins.indexOf(report) + 1)
    );
  }

  // 地图仅在视野内运转。每轮一份通告，三轮一时辰。离开地图时释放定时器。
  let world = null,
    timerId,
    inView = false;
  function setSky(root) {
    const phase = Math.floor(tick / 3);
    root.dataset.light = sky || times[phase % times.length];
    root.dataset.weather = weather || conditions[Math.floor(phase / 2) % conditions.length];
  }
  function schedule() {
    clearTimeout(timerId);
    if (!world) return;
    if (!world.isConnected) {
      observer?.disconnect();
      world = null;
      return;
    }
    const stopped = quiet() || document.hidden || !inView || !!document.querySelector('dialog[open]');
    world.toggleAttribute('data-halted', stopped);
    if (stopped) return;
    timerId = setTimeout(() => {
      if (!world?.isConnected) return;
      tick++;
      setSky(world);
      const bar = world.querySelector('.jmBulletin');
      if (!bar.matches(':focus-within,:hover')) roll(world);
      schedule();
    }, 14000);
  }
  const observer = typeof IntersectionObserver === 'function' ? new IntersectionObserver((entries) => {
    const entry = entries.slice().reverse().find((item) => item.target === world);
    if (entry) {
      inView = entry.isIntersecting ?? entry.intersectionRatio > 0;
      schedule();
    }
  }) : null;
  function checkView() {
    if (!world?.isConnected) return;
    const box = world.getBoundingClientRect();
    const visible = box.bottom > 0 && box.top < innerHeight;
    if (visible === inView) return;
    inView = visible;
    schedule();
  }
  if (!observer) {
    addEventListener('scroll', checkView, { passive:true });
    addEventListener('resize', checkView);
  }
  const changes = new MutationObserver(schedule);
  changes.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  changes.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', schedule);
  changes.observe(grid, { childList: true });
  document.addEventListener('visibilitychange', schedule);
  function startWorld(root) {
    observer?.disconnect();
    world = root;
    inView = false;
    if (observer) observer.observe(root);
    else checkView();
    root.querySelector('[data-hours]').value = sky;
    root.querySelector('[data-weather]').value = weather;
    root.querySelector('[data-hours]').onchange = (e) => {
      sky = e.target.value;
      setSky(root);
    };
    root.querySelector('[data-weather]').onchange = (e) => {
      weather = e.target.value;
      setSky(root);
    };
    root.querySelector('[data-bulletin]').onclick = readReport;
    root.querySelector('[data-draw-omen]').onclick = () => {
      roll(root);
      schedule();
    };
    setSky(root);
    roll(root);
    schedule();
  }
  pane.addEventListener('click', (e) => {
    const target = e.target.closest('[data-omen-site]');
    if (!target) return;
    const i = Number(target.dataset.omenSite);
    closePane();
    if (!world?.isConnected) switchTab(3);
    if (!world) return;
    choose(world, i);
    lore.sync(i);
    const pin = world.querySelector('[data-peak="' + i + '"]');
    pin.focus({ preventScroll: true });
    world
      .querySelector('.jmViewport')
      .scrollIntoView({ block: 'center', behavior: quiet() ? 'instant' : 'smooth' });
  });

  function pin(s) {
    const host = s.story ? s.host : s.p.title;
    return `<button class="jmMapPin" ${s.story ? 'data-realm' : 'data-peak'}="${s.i}" aria-pressed="false"
      style="left:${s.x / width * 100}%;top:${s.y / H * 100}%" aria-label="游${esc(s.name)} · ${esc(host)}">
      <b>${esc(s.name)}</b><span>${esc(host)}</span></button>`;
  }
  function setLayer(root, isRealm) {
    const layer = isRealm ? 'realms' : 'members';
    if (root.dataset.layer === layer) return;
    root.dataset.layer = layer;
    for (const button of root.querySelectorAll('[data-map-layer]')) {
      const active = button.dataset.mapLayer === layer;
      button.setAttribute('aria-pressed', active);
      root.querySelector('#' + button.getAttribute('aria-controls')).hidden = !active;
    }
    const select = root.querySelector('.jmTrail select');
    select.setAttribute('aria-label', isRealm ? '选一处女君仙境' : '选一处山门');
    select.replaceChildren(...(isRealm ? realms : sites).map(s =>
      new Option(s.name + ' · ' + (isRealm ? s.host : s.p.title), s.i)));
    const help = isRealm ? '点地名访女君' : '点山名访同门';
    root.querySelector('.jmMapHelp').lastChild.textContent = help;
    root.querySelector('.jmViewport').setAttribute('aria-label', '杰门山河，' + help);
    $('#part').textContent = isRealm ? hanNumber(realms.length) + '处' : parts[3];
    $('#partNote').textContent = isRealm ? '循山水访女君，读一卷问情往事' : summaries[3];
    if (isRealm) {
      root.querySelector('.jmPilgrim').removeAttribute('d');
      root.querySelector('.jmMapMore').replaceChildren();
      delete root.dataset.summit;
    } else delete root.dataset.realmRoute;
  }
  function showRealm(root, i, reveal = false) {
    setLayer(root, true);
    selectedRealm = (i + realms.length) % realms.length;
    const { story, name, host, route } = realms[selectedRealm];
    const [person, epithet] = story.who.split(' · ');
    root.dataset.realmRoute = route;
    for (const b of root.querySelectorAll('[data-realm]'))
      b.setAttribute('aria-pressed', +b.dataset.realm === selectedRealm);
    root.querySelector('.jmTrail select').value = selectedRealm;
    const card = root.querySelector('.jmMapBio');
    card.innerHTML = `<div class="jmRealmIntro">
        <img src="${esc(jmAsset(story.preview))}" width="780" height="520" alt="${esc(name)} · ${esc(host)}列传插画">
        <h3>${esc(name)}<span>${esc(person)}${epithet ? ' <small>' + esc(epithet) + '</small>' : ''}</span></h3>
      </div>
      <div class="jmRealmStory"><h4>${esc(story.title)}</h4><p>${esc(story.lead)}</p></div>
      <div class="jmRealmLinks">
        <button class="jmVisit" data-story-start data-river="${selectedRealm}" aria-haspopup="dialog">读列传${icon('arrow')}</button>
        <button data-peak-book="${esc(story.room)}" aria-haspopup="dialog">诸峰小志${icon('arrow')}</button>
      </div>`;
    revealSite(root, card, reveal);
  }
  function detail(s, peer) {
    const q = s.q;
    return (
      '<div class="jmOwner"><div>' +
      (s.i === 2
        ? '<svg class="jmScholar" role="img" aria-label="观微峰灯笔" viewBox="-59 -69 118 118"><use href="#jmLamp"/></svg>'
        : pic(s.i)) +
      '</div><div><small>' +
      esc(s.p.pos) +
      '</small><h3>' +
      esc(s.name) +
      '</h3><b>' +
      esc(s.p.title) +
      '</b>' +
      (JMLore.at(s.i) ? '<button data-read-lore>读掌故 · ' + esc(JMLore.at(s.i).name) + icon('arrow') + '</button>' : '') +
      '</div></div><p>' +
      esc(s.note) +
      '</p>' +
      (s.i === 2
        ? '<div class="jmMapQuote"><small>藏经阁执笔</small><p>观微只替旁人记事。这一页若有引文，都是同门转述。</p></div>'
        : q
          ? '<div class="jmMapQuote"><small>' +
            (q.type === '水友转引' ? '水友转引' : '本人原笺') +
            '</small><blockquote>' +
            esc(q.m) +
            '</blockquote></div>'
          : '') +
      (peer
        ? '<button class="jmCompanion" data-companion="' +
          peer.i +
          '"><small>循笺访友</small><b>' +
          esc(peer.name) +
          ' · ' +
          esc(peer.p.title) +
          ' →</b></button>'
        : '') +
      '<button class="jmVisit" data-person="' +
      s.i +
      '">访' +
      esc(s.p.title) +
      ' · 读小传 ' +
      icon('arrow') +
      '</button>'
    );
  }
  const quiet = () =>
    document.documentElement.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function centerMap(root, animate = false) {
    const frame = root.querySelector('.jmViewport');
    const pin = root.querySelector('.jmPins:not([hidden]) [aria-pressed="true"]');
    if (!pin || !frame) return;
    frame.scrollTo({
      left: pin.offsetLeft - frame.clientWidth / 2,
      top: pin.offsetTop + pin.offsetHeight / 2 - frame.clientHeight / 2,
      behavior: animate && !quiet() ? 'smooth' : 'instant'
    });
  }
  function choose(root, i, reveal = false) {
    setLayer(root, false);
    chosen = (i + sites.length) % sites.length;
    const current = sites[chosen];
    root.dataset.summit = chosen;
    for (const b of root.querySelectorAll('[data-peak]'))
      b.setAttribute('aria-pressed', +b.dataset.peak === chosen);
    root.querySelector('.jmTrail select').value = chosen;
    const card = root.querySelector('.jmMapBio');
    const peer = sites[archive.tales[current.i]?.[4] ?? (current.i === 17 ? 0 : -1)];
    const route = root.querySelector('.jmPilgrim');
    if (peer && current !== peer) {
      const x = (current.x + peer.x) / 2,
        y = Math.min(current.y, peer.y) - 98;
      route.setAttribute(
        'd',
        'M' + current.x + ' ' + (current.y - 30) + 'Q' + x + ' ' + y + ' ' + peer.x + ' ' + (peer.y - 30)
      );
    } else route.removeAttribute('d');
    card.innerHTML = detail(current, peer);
    // 小志和同游图单列在图下，展开画目时不把山门和人物之间拉开。
    const trails = window.JMPortraitBook.trails(chosen, 'map');
    root.querySelector('.jmMapMore').innerHTML =
      (trails ? '<div class="jmMapPaths"><b>诸峰小志</b>' + trails + '</div>' : '') +
      window.JMArt.strip(chosen, 'map');
    if (reveal) lore.sync(chosen);
    revealSite(root, card, reveal);
  }
  function revealSite(root, card, reveal) {
    centerMap(root, reveal);
    if (reveal && card.getBoundingClientRect().top > innerHeight - 120) {
      root
        .querySelector('.jmExplorer')
        .scrollIntoView({ block: 'start', behavior: quiet() ? 'instant' : 'smooth' });
    }
  }

  window.renderMountains = () => {
    const root = document.getElementById('mountainMap');
    if (!root || !sites.length) return;
    drawing ||= landscape() + movingScene();
    root.innerHTML =
      `<div class="jmMapHeader">
        <div class="jmMapLinks">
          <button data-lineage>
            <svg class="ico" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M12 2l4 4-4 4-4-4zM12 10v4M5 17v-3h14v3"/>
              <circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/>
            </svg>看师承
          </button>
          <button data-read-lore>${icon('book')}读掌故</button>
        </div>
        <details>
          <summary>
            <svg class="ico" aria-hidden="true" viewBox="0 0 24 24">
              <path d="M6 20a4 4 0 1 1 .5-8 5.5 5.5 0 0 1 10.4 1A3.5 3.5 0 1 1 18 20z"/>
              <path d="M12 6a4.5 4.5 0 0 1 7 5M16 1v1.5M22 4l-1.2 1.2M10 3l1 1M21.5 9H23"/>
            </svg>时辰与天气${icon('chevron')}
          </summary>
          ${skyTools}
        </details>
      </div>` +
      '<div class="jmExplorer">' +
      `<div class="jmTrail">
        <div class="jmMapLayers" role="group" aria-label="地图图层">
          <button data-map-layer="members" aria-controls="jmMemberPins">宗门驻地<small>${sites.length}</small></button>
          <button data-map-layer="realms" aria-controls="jmRealmPins">女君仙境<small>${realms.length}</small></button>
        </div>
        <div class="jmWalk">
          <button data-walk="-1" aria-label="上一处">←<span> 上一处</span></button>
          <select></select>
          <button data-walk="1" aria-label="下一处"><span>下一处 </span>→</button>
        </div>
      </div>` +
      '<div class="jmMapBody" style="--land-width:' +
      width +
      ';--land-height:' +
      H +
      '"><div class="jmViewport" tabindex="0" role="region" aria-label="杰门山河，点山名访同门">' +
      '<div class="jmScroll">' +
      drawing +
      `<button class="jmOrb" data-wonder="moon" aria-label="拨开无名峰上的云"></button>
       <div class="jmPins" id="jmMemberPins">${sites.map(pin).join('')}</div>
       <div class="jmPins" id="jmRealmPins" hidden>${realms.map(pin).join('')}</div>` +
      '</div></div><p class="jmMapHelp"><span>滑动游山，</span>点山名访同门</p></div>' +
      '<article class="jmMapBio" aria-live="polite" aria-atomic="true"></article><div class="jmMapMore"></div></div>' +
      dispatchBar;
    const frame = root.querySelector('.jmViewport');
    function pick(i, realm = !!root.dataset.realmRoute, reveal = true) {
      if (realm) showRealm(root, i, reveal);
      else choose(root, i, reveal);
      if (realm) JMNav.tab(3);
      else if (!reveal) {
        lore.sync(chosen);
        JMNav.tab(3);
      }
    }
    const step = delta => pick((root.dataset.realmRoute ? selectedRealm : chosen) + delta);
    root.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if ('mapLayer' in b.dataset && b.dataset.mapLayer !== root.dataset.layer) {
        const realm = b.dataset.mapLayer === 'realms';
        pick(realm ? selectedRealm : chosen, realm, false);
      }
      if ('realm' in b.dataset) pick(+b.dataset.realm, true);
      if ('peak' in b.dataset) pick(+b.dataset.peak, false);
      if ('walk' in b.dataset) step(+b.dataset.walk);
      if ('companion' in b.dataset) {
        choose(root, +b.dataset.companion, true);
        root.querySelector('[data-peak="' + chosen + '"]').focus({ preventScroll: true });
        root
          .querySelector('.jmExplorer')
          .scrollIntoView({ block: 'start', behavior: quiet() ? 'instant' : 'smooth' });
      }
      if ('readLore' in b.dataset) lore.visit(chosen);
      if ('lineage' in b.dataset) {
        const tree = grid.querySelector('.tree');
        tree?.scrollIntoView({ block: 'start', behavior: quiet() ? 'instant' : 'smooth' });
        tree?.querySelector('button')?.focus({ preventScroll: true });
      }
    };
    root.querySelector('.jmTrail select').onchange = (e) => pick(+e.target.value);
    frame.onkeydown = (e) => {
      const delta = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!delta) return;
      e.preventDefault();
      step(delta);
      frame.querySelector('.jmPins:not([hidden]) [aria-pressed=true]').focus({ preventScroll: true });
    };
    root.classList.toggle('jmMapLong', width > W);
    root.classList.toggle('jmPannable', frame.scrollWidth > frame.clientWidth + 1);
    choose(root, chosen);
    lore = JMLore.mount(chosen, (i, visit) => {
      if (root.dataset.realmRoute || chosen !== i) choose(root, i);
      if (visit) {
        root.querySelector('[data-peak="' + i + '"]').focus({preventScroll:true});
        root.querySelector('.jmExplorer').scrollIntoView({block:'start', behavior:'instant'});
      }
    });
    JMLore.visit = lore.visit;
    startWorld(root);
  };
  window.addEventListener('resize', () => {
    const root = document.getElementById('mountainMap');
    if (root) {
      const frame = root.querySelector('.jmViewport');
      if (frame) root.classList.toggle('jmPannable', frame.scrollWidth > frame.clientWidth + 1);
      centerMap(root);
    }
  });
})();

;
/* scripts/search.js */
(function jieSearch() {
  // 仅索引公开选录。收藏保存稳定的引文编号，不保存搜索词和弹幕正文。
  const key = 'jiemen.jie-favorites.v1';
  const owner = people[0];
  const topics = [
    [
      '深情',
      /某个人|从头再来|想你了|开心|乖乖|不许叹气|别担心|一觉|晚安|停下来|看看自己|向前奔跑|吃点亏|翻转摄像头|你自己|看你吃饭|有鼻音|以后 不会再温柔/
    ],
    ['咖啡', /咖啡|给英子的 就说昨晚/],
    ['小狗汪汪', /小狗|汪汪|主人|被狗训/],
    ['隐身', /隐身/],
    ['运气', /我的运|没运|运气/],
    ['风景', /风景|摄像头/],
    ['练习生', /练习生/],
    ['护短', /分摊|火力|保房|让喷子|过滤弹幕|别担心/]
  ];
  const normalize = (s) => norm(s).replace(/\s+/g, '');
  const refs = new Map(
    Object.entries(archive.idx)
      .filter(([, [i]]) => +i === 0)
      .map(([id, [, j]]) => [owner.tags[j], id])
  );
  const ranks = new Map(ten.map(([id, title, note, volume], i) => [id, { title, note, volume, rank: i + 1 }]));
  const isMaster = (q) => q.p === owner && q.type === '本人弹幕';
  const catalog = new Map(
    qs.map((q) => {
      const id = refs.get(q),
        top = ranks.get(id);
      const day = q.t.slice(0, 10);
      const categories = topics.filter(([, re]) => re.test(q.m)).map(([tag]) => tag);
      const notes = [top?.note, q.gloss?.note].filter(Boolean);
      const words = [
        q.p.words,
        q.p.title,
        q.m,
        q.r,
        q.t,
        ...jmDateWords(day),
        ...categories,
        top?.title,
        q.gloss?.term,
        ...notes
      ];
      const links = !isMaster(q) ? [] : [
        ...books
          .filter((b) => b.i === top?.volume || b.pages.includes(q))
          .map((b) => `<button data-book="${b.i}">习《${esc(b.name)}》</button>`),
        ...lessons
          .filter((l) => l.master === q || l.student === q)
          .map((l) => `<button data-lesson="${l.member.i}">传灯 · ${esc(l.title)}</button>`),
        ...stories
          .filter((s) => s.parts.includes(q))
          .map((s) => `<button data-scene="${s.i}">实录 · ${esc(s.title)}</button>`)
      ];
      return [q, { id, q, top, notes, day, links, fields: words.filter(Boolean).map(normalize).join('\n') }];
    })
  );
  const items = owner.tags.filter(isMaster).map((q) => catalog.get(q));
  const byId = new Map(items.map((row) => [row.id, row]));
  const saved = new Set();
  const favorites = progressSlot(key);
  function readFavorites() {
    return favorites.sync((keys) => {
      saved.clear();
      if (Array.isArray(keys)) keys.filter((k) => byId.has(k)).forEach((k) => saved.add(k));
    });
  }
  readFavorites();
  function search(text, mode = 'all', room = '', day = '') {
    const terms = jmTerms(text);
    return items
      .filter(
        (row) =>
          (mode !== 'ten' || row.top) &&
          (mode !== 'saved' || saved.has(row.id)) &&
          (!room || room === row.q.r) &&
          (!day || day === row.day) &&
          jmMatches(row.fields, terms)
      )
      .sort((a, b) => (mode === 'ten' ? a.top.rank - b.top.rank : b.q.t.localeCompare(a.q.t)));
  }
  function highlight(line, text) {
    const parts = [...new Set(jmTerms(text).slice(0, 10).flat())].sort((a, b) => b.length - a.length);
    if (!parts.length) return esc(line);
    const re = new RegExp('(' + parts.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'ig');
    return line
      .split(re)
      .map((s, i) => (i % 2 ? `<mark>${esc(s)}</mark>` : esc(s)))
      .join('');
  }
  function favorite(id) {
    return saved.has(id) ? '★ 已收藏' : '☆ 收藏';
  }
  function markFavorite(button, id) {
    button.textContent = favorite(id);
    button.setAttribute('aria-pressed', String(saved.has(id)));
    button.title = saved.has(id) ? '取消收藏这句杰语' : '收藏这句杰语到本机';
  }
  function reflectFavorites() {
    archiveBar.querySelector('[data-jq-open="saved"] span').textContent = saved.size;
    for (const b of grid.querySelectorAll('[data-jq-keep]')) markFavorite(b, b.dataset.jqKeep);
    inner.querySelector('.jqDesk')?.dispatchEvent(new Event('jm:favorites'));
  }
  function toggleFavorite(id) {
    if (!byId.has(id)) return;
    const adding = !saved.has(id);
    readFavorites();
    if (adding) saved.add(id);
    else saved.delete(id);
    if (favorites.save([...saved])) toast(adding ? '已收藏到本机' : '已取消收藏');
    else toast('本机未开放存储，收藏仅本次有效');
    reflectFavorites();
  }
  window.addEventListener('storage', (event) => {
    if ((event.key === key || event.key === null) && readFavorites()) reflectFavorites();
  });
  inner.addEventListener('jm:resume', () => {
    inner.querySelector('.jqDesk')?.dispatchEvent(new Event('jm:favorites'));
  });
  function share(q, label = '分享') {
    const id = refs.get(q);
    return id && byId.has(id)
      ? `<button type="button" class="jqShare" data-share-route="quote-${esc(id)}" title="分享这句杰语和点评">${icon('share-link')}${esc(label)}</button>`
      : '';
  }
  // 语录阁的入选标记跟随原笺编号。即使这句另有眉批，也保留它在十句里的位次。
  function archiveQuote(q, terms) {
    const { id, top } = catalog.get(q);
    const rank = top ? `<button data-jq-rank="${esc(id)}" aria-haspopup="dialog">
      <span>镇宗十句 · 第${hanNumber(top.rank)}句${icon('arrow')}</span></button>` : '';
    const byline = byId.has(id) ? `<div class="jqByline">${author(q.p)}${rank}<button data-jq-keep="${esc(id)}"></button></div>` : '';
    return quote(q, false, byline, '', terms);
  }
  function card({ id, q, top, notes, links }, text, single = false) {
    const title = top ? `第${hanNumber(top.rank)}句 · ${esc(top.title)}` : esc(q.gloss?.term || '');
    return `<article class="jqCard" data-jq-id="${esc(id)}">
      <div class="jqMeta">${title ? `<strong>${title}</strong>` : ''}<span class="jqSource">${esc(q.r)}${inkTime(q.t)}</span></div>
      <blockquote>${highlight(q.m, text)}</blockquote>
      ${notes.length ? `<details class="jqReview" ${top || single ? 'open' : ''}>
        <summary><span>观微批曰</span><small aria-hidden="true"><span>展开</span><span>收起</span></small></summary>
        ${notes.map((n) => `<p>${esc(n)}</p>`).join('')}
      </details>` : ''}
      <div class="jqButtons"><button data-jq-copy>${icon('copy')}复制原笺</button>${share(q)}
        <button data-jq-star aria-pressed="${saved.has(id)}">${favorite(id)}</button>
        ${links.length ? `<button data-jq-links aria-expanded="false">心法与出处 ${icon('arrow')}</button>` : ''}
      </div>
      ${links.length ? `<div class="jqLinks" hidden>${links.join('')}</div>` : ''}
      ${single ? JMRead.sameQuote(q) : ''}
    </article>`;
  }
  async function copyLine(line, button) {
    try {
      await navigator.clipboard.writeText(line);
      toast('已复制原笺');
    } catch {
      if (!button.isConnected) return;
      const article = button.closest('.jqCard');
      const box = article.querySelector('textarea') || document.createElement('textarea');
      box.readOnly = true;
      box.className = 'manual';
      box.setAttribute('aria-label', '杰哥原笺');
      box.value = line;
      article.append(box);
      box.focus();
      box.select();
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {}
      if (copied) {
        box.remove();
        button.focus({ preventScroll: true });
      }
      toast(copied ? '已复制原笺' : '已选中原笺，请手动复制');
    }
  }
  $('#jmClassics').onclick = () => show();
  function openArchive(text) {
    reset();
    if (tab === 2) {
      field.value = text;
      filter = 0;
    } else state[2] = { q: text, f: 0 };
    switchTab(2);
  }
  const options = (values) => [...new Set(values)].map((s) => `<option>${esc(s)}</option>`).join('');
  const timeAndRoom = (rows) =>
    `<select aria-label="出处房间"><option value="">全部房间</option>${options(rows.map((o) => o.q.r))}</select>
     <select aria-label="原笺日期"><option value="">全部日期</option>${options(rows.map((o) => o.day).sort().reverse())}</select>`;
  // 语录阁直接复用各卷的 #query。换范围保留检索词和筛选，镇宗十句、收藏仍可单独展开。
  const archiveBar = document.createElement('section');
  archiveBar.id = 'jqArchive';
  archiveBar.setAttribute('aria-label', '语录收藏、工具与筛选');
  const toolbar = $('.toolbar');
  toolbar.insertAdjacentHTML('beforeend', `
    <button id="jqMore" class="jqToggle" aria-expanded="false" aria-controls="jqTools">
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6h5m4 0h7M2 14h9m4 0h3"/><circle cx="9" cy="6" r="2"/><circle cx="13" cy="14" r="2"/></svg>筛选</button>
    <button id="jqMenu" class="jqToggle" aria-expanded="false" aria-controls="jqExtra">更多 ${icon('arrow')}</button>`);
  archiveBar.innerHTML = `
    <div id="jqTools" hidden>
      <div class="jqRefine">
        <select aria-label="话题"><option value="">全部话题</option>${options(topics.map(([tag]) => tag))}</select>
        ${timeAndRoom([...catalog.values()])}</div>
    </div>
    <div id="jqExtra" hidden>
      <div class="jqShortcuts">
        <button data-jq-open="saved">★ 收藏 <span>${saved.size}</span></button>
        <button class="jqTool" data-fun="translate" aria-haspopup="dialog" title="换作杰哥，这话怎么说？">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h13a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-6 4v-4H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z"/><path d="M7 9h9m-2-2 2 2-2 2m2 2H7l2-2m-2 2 2 2"/></svg>
          杰语翻译器</button>
        <button class="jqTool" data-tj-go="gazette-index" title="历期杰语与观微朱批">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20a2 2 0 0 1-2-2V6h4M4 20h15a2 2 0 0 0 2-2V3H6v15a2 2 0 0 1-2 2Z"/><path d="M10 7h7m-7 4h7m-7 4h4"/></svg>
          历期杰语</button>
      </div>
      <div class="jqReading"></div>
    </div>
    <div class="jqApplied"></div>`;
  toolbar.after(archiveBar);
  const refinements = [...archiveBar.querySelectorAll('.jqRefine select')];
  const [topicFilter, roomFilter, dateFilter] = refinements;
  const more = $('#jqMore'), menu = $('#jqMenu');
  function setPanel(active) {
    for (const toggle of [more, menu]) {
      toggle.setAttribute('aria-expanded', toggle === active);
      document.getElementById(toggle.getAttribute('aria-controls')).hidden = toggle !== active;
    }
  }
  // 各卷共用一组分类按钮，只有语录阁将它们收到筛选面板里。
  function setup() {
    setPanel();
    const categories = $('#filters');
    if (tab === 2) $('#jqTools').prepend(categories);
    else if (archiveBar.contains(categories)) $('#finder').before(categories);
  }
  for (const toggle of [more, menu]) {
    toggle.onclick = () => setPanel(toggle.getAttribute('aria-expanded') === 'true' ? null : toggle);
  }
  document.addEventListener('keydown', (event) => {
    if (tab !== 2 || pane.open || event.key !== 'Escape') return;
    const active = toolbar.querySelector('.jqToggle[aria-expanded="true"]');
    if (!active) return;
    event.preventDefault();
    event.stopPropagation();
    setPanel();
    active.focus({preventScroll:true});
  }, true);
  archiveBar.addEventListener('change', (e) => {
    if (tab === 2 && refinements.includes(e.target)) render();
  });
  archiveBar.addEventListener('click', (e) => {
    const clear = e.target.closest('[data-jq-remove], [data-jq-clear-scope]');
    if (clear) {
      if (clear.hasAttribute('data-jq-clear-scope')) $('#filters [data-filter="0"]').click();
      else {
        refinements[+clear.dataset.jqRemove].value = '';
        render();
      }
      (archiveBar.querySelector('.jqApplied button') || more).focus({preventScroll:true});
      return;
    }
    if (e.target.closest('.jqShortcuts button')) {
      setPanel();
      menu.focus({preventScroll:true});
    }
    const mode = e.target.closest('[data-jq-open]')?.dataset.jqOpen;
    if (mode) show({ mode });
  });
  const scopes = ['全阁选录', '杰哥原笺', '其他门人原笺', '水友转引', '观微批曰'];
  function matches(q, terms, classics = false) {
    const row = catalog.get(q);
    return (
      (!topicFilter.value || row.fields.includes(topicFilter.value)) &&
      (!roomFilter.value || roomFilter.value === q.r) &&
      (!dateFilter.value || dateFilter.value === row.day) &&
      (classics ? !!row.top : jmMatches(row.fields, terms))
    );
  }
  function reset() {
    page = 0;
    topicFilter.value = roomFilter.value = dateFilter.value = '';
  }
  // 选录与故事共用出处索引。补出的原话单独显示，不改签号、收藏和精选计数。
  function findInStories(scope, page = 0) {
    if (scope > 2 || !field.value.trim()) return '';
    const topic = topics.find(([name]) => name === topicFilter.value)?.[1];
    return JMRead.search(field.value, page, q =>
      !q.gift && (scope === 0 || (scope === 1 ? q.i === 0 : q.i > 0)) &&
      (!topic || topic.test(q.text)) && (!roomFilter.value || roomFilter.value === q.room) &&
      (!dateFilter.value || q.time.startsWith(dateFilter.value))
    );
  }
  // 先在全量选录中匹配，再按页绘制。切卷返回保留页码，改变条件从头看。
  const pageSize = 24;
  let page = 0, expanded = false, lastFilter;
  function pager(pages, compact = false) {
    const options = Array.from({length: pages}, (_, i) =>
      '<option value="' + i + '"' + (i === page ? ' selected' : '') + '>' + (i + 1) + ' / ' + pages + '</option>');
    const select = '<select aria-label="语录页码">' + options.join('') + '</select>';
    if (compact) return '<span class="jqPager">' + select + '</span>';
    return '<div class="jqPager" role="group" aria-label="语录翻页">' +
      '<button data-jq-page="' + (page - 1) + '"' + (!page ? ' disabled' : '') + '>上一页</button>' +
      select +
      '<button data-jq-page="' + (page + 1) + '"' + (page === pages-1 ? ' disabled' : '') + '>下一页</button></div>';
  }
  function turnPage(n) {
    if (n === 'all') expanded = !expanded;
    else page = Number(n);
    setPanel();
    render();
    grid.focus({preventScroll:true});
    toolbar.scrollIntoView({block:'start',behavior:'instant'});
  }
  document.getElementById('shelf').addEventListener('click', e => {
    const b = e.target.closest('[data-jq-page]');
    if (tab === 2 && b && !b.disabled) turnPage(b.dataset.jqPage);
  });
  document.getElementById('shelf').addEventListener('change', e => {
    if (tab === 2 && e.target.matches('.jqPager select')) turnPage(e.target.value);
  });
  function report(scope, source, terms) {
    // 搜专卷名时直接列出入选原话，保留当前范围和日期等条件；整卷按钮始终可用。
    const classics = JMGuide.isClassics(field.value);
    const items = source.filter(q => matches(q, terms, classics));
    if (classics) items.sort((a, b) => catalog.get(a).top.rank - catalog.get(b).top.rank);
    const filters = JSON.stringify([scope, field.value, topicFilter.value, roomFilter.value, dateFilter.value]);
    if (filters !== lastFilter) page = 0;
    lastFilter = filters;
    const count = items.length;
    const pages = Math.ceil(count / pageSize);
    const start = expanded ? 0 : page * pageSize;
    const rows = expanded ? items : items.slice(start, start + pageSize);
    const nav = !expanded && pages > 1 ? pager(pages) : '';
    grid.innerHTML = rows.map(q => archiveQuote(q, terms)).join('') + nav;
    archiveBar.querySelector('.jqReading').innerHTML = pages > 1 ?
      (expanded ? '' : '跳至' + pager(pages, true)) +
      '<button data-jq-page="all">' + (expanded ? '分页阅读' : '连续阅读') + '</button>' : '';
    const applied = archiveBar.querySelector('.jqApplied');
    applied.innerHTML = (scope ? `<button data-jq-clear-scope aria-label="移除分类筛选 ${scopes[scope]}">${scopes[scope]} ×</button>` : '') +
      refinements.map((el, i) => el.value ?
        `<button data-jq-remove="${i}" aria-label="移除${el.getAttribute('aria-label')}筛选 ${esc(el.value)}">${esc(el.value)} ×</button>` : ''
      ).join('');
    more.classList.toggle('hasFilter', !!applied.childElementCount);
    for (const b of grid.querySelectorAll('[data-jq-keep]')) markFavorite(b, b.dataset.jqKeep);
    const label = scopes[scope];
    const active = !!(field.value.trim() || topicFilter.value || roomFilter.value || dateFilter.value);
    field.placeholder = scope === 1 ? '搜杰哥原笺' : '搜原笺或人名';
    field.setAttribute('aria-label', '搜索' + label + '，可输入原笺内容、人名、房间或日期');
    const status = document.getElementById('results');
    if (classics) {
      status.innerHTML = `<button data-jq-open="ten" aria-haspopup="dialog">杰哥经典语录 · 镇宗十句 ${icon('arrow')}</button>
        <button data-reset>清除筛选</button>` +
        (count === ranks.size ? '' : `<span>当前筛选下有 ${count} 句入选</span>`);
      return;
    }
    if (!active && count) return;
    const stories = !count && active ? findInStories(scope) : '';
    if (stories) grid.innerHTML = '<section class="jqPassages">' + stories + '</section>';
    const result = count ? '找到 ' + count + ' 条' : stories ? '另见下方故事原笺' : '未找到相关语录';
    status.innerHTML = `<span>${result}</span><button data-reset>清除筛选</button>`;
    if (!count && !stories && field.value.trim())
      status.insertAdjacentHTML('beforeend', '<button data-browse-query>去全站搜 →</button>');
    if (scope && active && !count) {
      const n = qs.filter((q) => matches(q, terms)).length;
      if (n) status.insertAdjacentHTML('beforeend', `<button data-jq-widen>去全阁看 ${n} 条</button>`);
    }
  }
  document.getElementById('results').addEventListener('click', (e) => {
    if (e.target.closest('[data-jq-open="ten"]')) show();
    if (e.target.closest('[data-jq-widen]')) $('#filters [data-filter="0"]')?.click();
  });
  grid.addEventListener('click', (e) => {
    const page = e.target.closest('.jqPassages [data-read-page]');
    if (page) {
      const box = page.closest('.jqPassages');
      box.innerHTML = findInStories(filter, Number(page.dataset.readPage));
      const heading = box.querySelector('summary');
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:'start'});
      return;
    }
    const rank = e.target.closest('[data-jq-rank]');
    if (rank) show({ target: rank.dataset.jqRank });
    const b = e.target.closest('[data-jq-keep]');
    if (b) toggleFavorite(b.dataset.jqKeep);
  });
  function show({ jump, target, mode = 'ten' } = {}) {
    if (jump != null && !byId.has(jump)) return false;
    // 收藏只分享入口。接收者从自己的浏览器读取，不携带收藏内容或筛选条件。
    const listRoute = () => mode === 'saved' ? 'saved' : 'quotes';
    const folded = jump || matchMedia('(max-width: 680px), (max-height: 620px)').matches;
    focusId = -1;
    openPane(
      `<section class="jqDesk"${jump ? ` data-quote-id="${esc(jump)}"` : ''}>
      <div class="jqSticky"><div class="jqSearch">${icon('search')}
        <input type="search" autocomplete="off" maxlength="128" aria-label="检索杰语" placeholder="搜杰语，如 12-15 咖啡">
        <button data-jq-clear>清空</button></div></div>
      <div class="jqPills" role="group" aria-label="杰语分类">
        <button data-jq-tab="ten">镇宗十句</button>
        <button data-jq-tab="all">全部 ${items.length}</button>
        <button data-jq-tab="saved">收藏</button>
        <button data-jq-fold aria-controls="jqAdvanced" aria-expanded="${!folded}" title="话题、房间和日期">筛选 ${icon('arrow')}</button>
        <span role="status" class="jqTotal"></span>
      </div>
      <div id="jqAdvanced"${folded ? ' hidden' : ''}>
      <div class="jqPills jqTopics" role="group" aria-label="杰语话题">${topics
        .map(([tag]) => `<button data-jq-tab="${tag}">${tag}</button>`)
        .join('')}</div>
      <div class="jqFilter">
        ${timeAndRoom(items)}
      </div></div><div class="jqCards"></div>
      <button data-jq-ranking>去风云榜看镇宗十句 ${icon('arrow')}</button></section>`,
      '杰哥经典语录',
      mode !== 'saved' && !!inner.querySelector('.jqDesk'),
      jump ? 'quote-' + jump : listRoute()
    );
    const desk = inner.querySelector('.jqDesk');
    const input = desk.querySelector('input'),
      [room, day] = desk.querySelectorAll('select');
    const list = desk.querySelector('.jqCards');
    const advanced = desk.querySelector('#jqAdvanced');
    const fold = desk.querySelector('[data-jq-fold]');
    if (jump) mode = 'quote';
    function refresh() {
      const term = input.value.trim();
      const single = mode === 'quote';
      if (!single && pane.open && currentPane.route !== listRoute()) {
        delete desk.dataset.quoteId;
        JMNav.panel(listRoute(), true);
      }
      const classics = JMGuide.isClassics(term);
      const result = single ? [byId.get(jump)] : search(classics ? '' : term, mode, room.value, day.value);
      desk.querySelector('[data-jq-ranking]').hidden = mode !== 'ten';
      desk.toggleAttribute('data-empty-saved', mode === 'saved' && !saved.size);
      const current = mode === 'all' && topics.some(([tag]) => tag === term) ? term : mode;
      for (const b of desk.querySelectorAll('[data-jq-tab]')) {
        b.setAttribute('aria-pressed', String(b.dataset.jqTab === current));
        if (b.dataset.jqTab === 'saved') b.textContent = `收藏 ${saved.size}`;
      }
      fold.classList.toggle('hasFilter', !!(room.value || day.value || topics.some(([tag]) => tag === term)));
      const filtered = [room.value, day.value].filter(Boolean);
      desk.querySelector('.jqTotal').textContent =
        term || filtered.length ? [...filtered, '找到 ' + result.length + ' 条'].join(' · ') : '';
      list.innerHTML = result.length
        ? result.map((row) => card(row, term, single)).join('')
        : `<div class="jqVoid"><strong>${mode === 'saved' && !saved.size ? '尚未收藏' : '未找到这句杰语'}</strong>
        <p>${
          mode === 'saved' && !saved.size
            ? '点原笺旁的「☆ 收藏」，下回就能在此翻阅。收藏只留在本机。'
            : `本卷只收杰哥的 ${items.length} 条精选。试试少写几个字，或清除筛选。`
        }</p>
        ${mode === 'all' && term ? '<button data-jq-archive>去语录阁搜原笺 →</button>' : ''}
        ${mode === 'saved' && saved.size ? '<button data-jq-clear>清除筛选</button>' : ''}
        <button data-jq-tab="all">翻阅全部</button><button data-jq-tab="ten">镇宗十句</button></div>`;
      inner.scrollTop = 0;
    }
    desk.addEventListener('jm:favorites', () => {
      if (mode === 'saved') {
        const y = inner.scrollTop;
        refresh();
        inner.scrollTop = y;
      } else {
        desk.querySelector('[data-jq-tab="saved"]').textContent = `收藏 ${saved.size}`;
        for (const b of list.querySelectorAll('[data-jq-star]')) markFavorite(b, b.closest('.jqCard').dataset.jqId);
      }
    });
    desk.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.isComposing) return;
      if (e.key === 'Escape' && e.target === input && input.value) {
        e.preventDefault();
        input.value = '';
        filterNow();
      } else if (e.key === 'Enter' && e.target === input) {
        const archive = list.querySelector('[data-jq-archive]');
        if (archive) archive.click();
        else input.blur();
      }
    });
    function switchBack(next) {
      if (mode !== 'saved' || next === 'saved' || frames[frames.length - 1]?.route !== 'quotes') return false;
      backPane();
      inner.querySelector('.jqPills [data-jq-tab="' + CSS.escape(next) + '"]').click();
      return true;
    }
    function filterNow() {
      if (JMGuide.isClassics(input.value)) {
        if (switchBack('ten')) return;
        mode = 'ten';
      } else if (mode === 'ten' || mode === 'quote') mode = 'all';
      refresh();
    }
    input.addEventListener('input', filterNow);
    room.addEventListener('change', filterNow);
    day.addEventListener('change', filterNow);
    desk.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset,
        article = b.closest('.jqCard');
      if ('jqRanking' in d) {
        if (tab === 6 && JMTian.key() === 'rank-ten') closePane();
        else JMNav.visit('rank-ten');
      } else if ('jqArchive' in d) {
        closePane();
        openArchive(input.value.trim());
      } else if ('jqFold' in d) {
        advanced.hidden = !advanced.hidden;
        fold.setAttribute('aria-expanded', String(!advanced.hidden));
      } else if ('jqTab' in d || 'jqClear' in d) {
        const next = d.jqTab || (mode === 'saved' ? 'saved' : 'all');
        // 从十句进入收藏时保留上一页的原话、展开状态和滚动，显式换栏则沿用原卷。
        if (next === 'saved' && mode !== 'saved') return show({ mode: 'saved' });
        if (switchBack(next)) return;
        mode = ['saved', 'ten'].includes(next) ? next : 'all';
        input.value = mode === 'all' && next !== 'all' ? next : '';
        room.value = day.value = '';
        refresh();
        if ('jqClear' in d) input.focus({ preventScroll: true });
      } else if (article) {
        const id = article.dataset.jqId;
        if ('jqCopy' in d) copyLine(byId.get(id).q.m, b);
        if ('jqStar' in d) {
          const pos = Array.from(list.children).indexOf(article);
          toggleFavorite(id);
          if (mode === 'saved') {
            const following = list.children[pos] || list.lastElementChild;
            (following.querySelector('[data-jq-star]') || following.querySelector('button') || input)
              .focus({ preventScroll: true });
          }
        }
        if ('jqLinks' in d) {
          const links = article.querySelector('.jqLinks');
          links.hidden = !links.hidden;
          b.setAttribute('aria-expanded', String(!links.hidden));
        }
      }
    });
    refresh();
    if (jump || target) {
      const row = target ? list.querySelector(`[data-jq-id="${CSS.escape(target)}"]`) : list.firstElementChild;
      if (row) {
        if (target) {
          row.classList.add('jqSelected');
          if (row !== list.firstElementChild)
            inner.scrollTop = row.getBoundingClientRect().top - desk.querySelector('.jqSticky').getBoundingClientRect().bottom;
        }
        const original = row.querySelector('blockquote');
        original.tabIndex = -1;
        original.focus({ preventScroll: true });
      }
    }
    return true;
  }
  window.JMQuotes = {
    open: (id) => show({ jump: id }),
    saved: () => show({ mode: 'saved' }),
    top: (q) => catalog.get(q)?.top,
    share, matches, setup, report, reset, openArchive
  };
  if (tab === 2) {
    setup();
    render();
  }
})();

;
/* scripts/entrance.js */
// 小传卷首。立绘用静置的宗门画册，法器、山雾和星火在右侧独立绘制。
(() => {
  'use strict';
  const info = document.getElementById('inner');
  const panel = document.getElementById('panel');
  if (!panel || !info || window.JMEntrance) return;

  // 分镜以 UID 定位，席次变动时不串人。判词为演义，不作原话。
  const cast = {
    989610: ['swords', '万剑归宗卷八荒', '袖中抢答一声汪', '#ffd89c', '#224661'],
    1959059: ['fans', '五扇同开五处春', '封封只写一心人', '#ffb5a8', '#632f3c'],
    1873302: ['ink', '笔蘸松烟照古今', '半行留白待回音', '#a8e7de', '#20505a'],
    5941343: ['phoenix', '火凤冲霄烟未收', '炉边白羽慢悠悠', '#ffbd8f', '#6c3222'],
    142202974: ['snow', '双剑横斜雪满楼', '欲藏心事鼠探头', '#c7edff', '#224968'],
    28478604: ['flags', '四面青旗动九霄', '药箱才启剑归鞘', '#9decc5', '#10564d'],
    1264107: ['ruler', '朱尺敲开第一关', '小钩一跃上云端', '#ffc4b2', '#51313a'],
    32137528: ['dragon', '一螺传遍海云间', '回首船犹系故湾', '#ffbb7d', '#6b2f30'],
    132461678: ['thunder', '惊雷一响茶犹暖', '转眼同窗坐讲坛', '#ffde98', '#414269'],
    1012229: ['barks', '铜铃未动客初临', '三啸先传迎客音', '#a9d7ff', '#254c72'],
    16536: ['call', '五剑穿云齐点名', '师尊还欠五声应', '#ccd4ff', '#394679'],
    140713931: ['bell', '半梦摇铃叩朱门', '两厢同问一篇文', '#d2c9ff', '#41335d'],
    3089539: ['wall', '一鳞跃水听澜动', '墙外先将下句诵', '#ffda95', '#175365'],
    1509183: ['compass', '雾锁千峰路未开', '罗盘一转高德来', '#dbedaa', '#394b34'],
    1489865: ['kitchen', '帚扫炊烟笼盖跳', '侯爷未至八戒叫', '#ffdcaa', '#604134'],
    1220511: ['paper', '一纸乘风过石桥', '先锋当日最能逃', '#b5edff', '#265579'],
    21679303: ['broom', '十五灵石换金装', '一帚归来扫两廊', '#ffe896', '#574529'],
    51542735: ['rich', '金珠万斛滚成行', '财神开口三声汪', '#ffe198', '#20467e'],
    2650126: ['dipper', '七盏星灯才点亮', '寿星一到又重来', '#a7daff', '#283e75'],
    19835248: ['plume', '满座争听天下计', '独君打听扇何名', '#ffce79', '#5d3d29'],
    1988007: ['gavel', '惊堂一响风雷起', '三朵梅花落案头', '#cfc2ff', '#403568'],
    1229036: ['catBell', '三声清响铜铃暖', '满格归来一只猫', '#a1edd1', '#155650'],
    99322652: ['noon', '日上三竿方报晓', '红绸一束背锅来', '#ffd47e', '#124961'],
    16950700: ['ledger', '只道初逢难入册', '金章偏落自家名', '#b8f4d6', '#13524d'],
    955310: ['lotusLamp', '才道晚安灯影暗', '又添三字满窗明', '#a5ede0', '#143f50'],
    30245649: ['swallow', '两岸灯明传一纸', '归来只为告归迟', '#f9cf87', '#12504c']
  };
  const scenes = new WeakMap(),
    seen = new Set();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'jiemen.entrance.mute';
  const off = () => reduce.matches || document.documentElement.classList.contains('still');
  let muted = false,
    active = null,
    audio,
    air;
  try {
    muted = localStorage.getItem(key) === '1';
  } catch {}

  const pi = Math.PI,
    tau = 2 * pi,
    sin = Math.sin,
    cos = Math.cos;
  const limit = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => 1 - (1 - limit(x)) ** 3;
  const pulse = (x) => (x < 0 ? 0 : Math.exp(-x * 4.5));
  const gold = '#ffdc94',
    white = '#fff0cf',
    night = '#0a2028',
    cinnabar = '#ee6545';
  const paths = new Map();
  const duration = 4.2;
  // 司尘道人的新帚，登场与机缘簿共用。膳堂那柄闻风扫帚仍由雪绒执掌。
  function gildedBroom(c) {
    c.save();
    c.lineCap = c.lineJoin = 'round';
    function metal(width) {
      const g = c.createLinearGradient(-width, 0, width, 0);
      for (const [stop, color] of [[0,'#a6550f'],[0.16,'#ffd14e'],[0.31,'#fff9b6'],[0.52,'#ffcf33'],[0.78,'#d3810c'],[1,'#ffdf6a']]) {
        g.addColorStop(stop, color);
      }
      return g;
    }
    function draw(shape, fill, edge = '#fff0a2', width = 0.9) {
      if (!paths.has(shape)) paths.set(shape, new Path2D(shape));
      const outline = paths.get(shape);
      if (fill) {
        c.fillStyle = fill;
        c.fill(outline);
      }
      c.strokeStyle = edge;
      c.lineWidth = width;
      c.stroke(outline);
    }
    const handle = metal(3), cuff = metal(10);
    draw('M-2.5 -48H2.5V7H-2.5Z', handle);
    draw('M0 -58L5 -52 0 -46 -5 -52Z', cuff);
    draw('M0 -55L2 -52 0 -49 -2 -52Z', '#197669');
    draw('M-4 -45H4V-42H-4ZM-4 -20H4V-17H-4Z', '#d78b17');
    draw('M-4 -36L4 -33M-4 -31L4 -28M-4 -26L4 -23', null, '#9a5016', 1.5);
    draw('M-7 1Q-8 24 -27 44Q-3 56 27 44Q9 22 7 1Z', metal(27), '#ffe381', 1.6);
    for (let i = -6; i <= 6; i++) {
      c.beginPath();
      c.moveTo(i * 1.2, 8);
      c.quadraticCurveTo(i * 1.95, 30, i * 4, 49 - 0.13 * i * i);
      c.lineWidth = i % 2 ? 0.95 : 1.25;
      c.strokeStyle = i % 2 ? '#c17608' : '#fff394';
      c.stroke();
    }
    draw('M-10 -3Q0 -6 10 -3L12 10Q0 15 -12 10Z', cuff);
    draw('M-11 0Q0 3 11 0L12 6Q0 10 -12 6Z', '#a22a16');
    draw('M0 -3L6 4 0 11 -6 4Z', '#12786c', '#fff0b0', 1.6);
    draw('M-13 16Q0 21 13 16M-15 20Q0 26 15 20', null, '#a35a0d', 1.6);
    draw('M9 3Q26 1 23 13T32 25M10 4Q17 8 16 16T21 32', null, '#f3653e', 2.8);
    draw('M-1 -50L0 -59 1 -51 7 -50 1 -49 0 -43 -1 -49 -6 -50Z', '#fffdd8', '#fff8be', 0.4);
    c.restore();
  }
  function picture(canvas, kind, tint, name) {
    const c = canvas.getContext('2d');
    const turn = (x, y, angle, size, paint) => {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      c.scale(size, size);
      paint();
      c.restore();
    };
    function trace(shape, fill, stroke, width = 1) {
      if (fill) {
        c.fillStyle = fill;
        c.fill(shape);
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke(shape);
      }
    }
    function path(key, fill, stroke, width) {
      if (!paths.has(key)) paths.set(key, new Path2D(key));
      trace(paths.get(key), fill, stroke, width);
    }
    function line(points, stroke, width = 1) {
      c.beginPath();
      c.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke();
    }
    function disk(x, y, r, fill, stroke, width = 1) {
      if (r <= 0) return;
      c.beginPath();
      c.arc(x, y, r, 0, tau);
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke();
      }
    }
    const markFont = getComputedStyle(document.documentElement).getPropertyValue('--kai').trim();
    function mark(x, y, glyph, size, color, family = markFont) {
      c.font = 'bold ' + size + 'px ' + family;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = color;
      c.fillText(glyph, x, y);
    }
    function alpha(a, draw) {
      const saved = c.globalAlpha;
      c.globalAlpha *= limit(a);
      if (c.globalAlpha > 0.001) draw();
      c.globalAlpha = saved;
    }
    function shine(x, y, r, tone = gold) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, tone + 'aa');
      g.addColorStop(0.25, tone + '44');
      g.addColorStop(1, tone + '00');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function glint(x, y, scale, color = white) {
      turn(x, y, 0, scale, () => path('M0 -8 Q1 0 6 0 Q1 0 0 8 Q-1 0 -6 0 Q-1 0 0 -8Z', color));
    }
    function burst(x, y, k, tone) {
      if (k < 0 || k > 1) return;
      alpha(1 - k, () => {
        for (let i = 0; i < 23; i++) {
          const a = i * 2.4,
            d = ease(k) * (27 + (i % 6) * 6);
          line([x + cos(a) * d, y + sin(a) * d, x + cos(a) * (d - 5), y + sin(a) * (d - 5)], tone, 1.4);
        }
      });
    }
    function blade() {
      path('M0 -51L5 -36L4 16H-4L-5 -36Z', '#b4d5df', white, 1.2);
      path('M0 -50V16H-4L-5 -36Z', '#fffdeb');
      path('M-4 16H4L3 37H-3Z', '#954337', gold);
      path('M-15 10L0 15L15 10L12 17L0 21L-12 17Z', '#cc8a43', white);
      disk(0, 16, 3, night, white);
      disk(0, 38, 3.2, gold);
    }
    function dog() {
      path('M-18 3Q-20 -17 -1 -17T18 3Q18 18 0 18T-18 3Z', '#edb368', white, 1.4);
      for (const sign of [-1, 1]) {
        turn(sign * 14, -9, sign * 0.4, 1, () =>
          path('M-6 1Q0 -13 8 1Q12 18 4 18Q0 17 -6 1Z', '#ad5e32', '#feb868')
        );
        disk(sign * 7, -1, 2.5, '#2c2526');
        disk(sign * 7 - 0.7, -1.7, 0.8, white);
      }
      disk(0, 8, 9, '#fff1d2');
      path('M-3 10Q0 19 3 10Z', '#fe8475', '#a85b38');
      path('M-5 4Q0 0 5 4Q3 8 0 8T-5 4Z', '#332321');
      line([-5, 9, -3, 10, 0, 8, 3, 10, 5, 9], '#8b4d36');
    }
    function paw() {
      path('M-9 5Q-6 -3 0 -3T9 5Q11 12 0 9Q-11 12 -9 5Z', gold);
      for (const s of [-1, 1]) {
        disk(s * 4, -9, 3.3, gold);
        disk(s * 10, -4, 2.7, gold);
      }
    }
    function broom() {
      path('M-2 -55H2V6H-2Z', '#b87538', gold);
      path('M-5 0H5Q9 23 23 45Q0 54 -23 45Q-9 23 -5 0Z', '#daa454', white, 1.5);
      for (let i = -3; i <= 3; i++) line([i, 2, i * 6, 46], i % 2 ? '#95612d' : '#ffe6a7', 1.4);
      path('M-8 0H8V7H-8ZM-9 9H9V13H-9Z', '#ba3924', gold);
    }
    function bell() {
      path('M-22 16Q-16 14 -16 0Q-16 -21 0 -21T16 0Q16 14 22 16V20H-22Z', '#a06131', gold, 2);
      path('M-13 10Q-15 -15 -2 -17Q-8 -7 -7 10Z', gold);
      line([-16, 9, 16, 9], gold, 2);
      disk(0, -24, 4, night, gold, 2);
      disk(0, 23, 4, gold);
    }
    function vapour(x, y, t, color) {
      for (let q = 0; q < 3; q++) {
        const v = (t * 0.85 + q / 3) % 1;
        alpha(sin(v * pi), () =>
          turn(x + sin(v * 7) * 3, y - v * 18, 0, 0.7 + v * 0.3, () => {
            path('M0 0Q-7 -5 0 -11T-2 -22', null, color, 1.5);
          })
        );
      }
    }
    function flames(x, y, size, t) {
      turn(x, y, 0, size, () => {
        for (let i = -4; i <= 4; i++) {
          const a = Math.abs(i);
          turn(i * 6, -a, sin(t * 7 + i) * 0.18 + i * 0.08, 1.1 - a * 0.11 + 0.17 * sin(t * 9 + i * 3), () =>
            path('M-8 0Q-11 -10 -3 -21Q-3 -12 0 -13Q8 -18 4 -31Q20 -7 8 0Z', a > 2 ? '#eb5c29' : '#fe9b2f')
          );
        }
        path('M-15 0Q-12 -6 -12 -15Q-4 -12 -3 -5L5 -22Q16 -8 12 0Z', '#ffe58c');
      });
    }
    function swords(t) {
      const k = ease(t / 1.35);
      alpha(0.8, () => {
        for (let i = 0; i < 27; i++) {
          const a = (tau * i) / 27 + 0.4,
            k2 = ease((t - (i % 4) * 0.08) / 1.6);
          const r = 36 + (1 - k2) * 124;
          turn(cos(a) * r, sin(a) * r, a - pi / 2, 0.19 + (i % 3) * 0.05, blade);
        }
      });
      turn(0, -65 * (1 - k), 0.64 * (1 - k), 1.08, blade);
      burst(0, 0, (t - 1.06) * 1.45, white);
      const move = ease((t - 1.65) / 0.68);
      turn(29, 41, 0.12, 1, () => {
        path('M-31 -8Q-50 -13 -70 6L12 17L15 -10Z', '#e6edf0', white);
        line([-42, -6, -52, 10], cinnabar, 3);
        path('M-16 -10Q2 -26 15 -9L11 15L-18 13Z', night, gold);
        if (move) turn(3, 6 - 21 * move, -0.18 + 0.15 * sin(t * 6), move * 0.91, dog);
        path('M-18 1Q-3 10 14 2L12 17L-18 14Z', '#e9e5d3', white);
      });
    }
    function fans(t) {
      for (let i = -2; i <= 2; i++) {
        const n = i + 2,
          u = ease((t - n * 0.24) / 0.8);
        if (!u) continue;
        const x = i * 38,
          y = -19 + i * i * 8;
        c.beginPath();
        c.moveTo(0, 47);
        c.bezierCurveTo(-i * 12, 20 + 4 * sin(t * 6), x + 16 * cos(t * 3 + n), y + 42, x, y + 16);
        c.strokeStyle = '#f86559';
        c.lineWidth = 1.7;
        c.stroke();
        turn(x, y + 14, i * 0.21, u, () => {
          path(
            'M0 0 L-23 -25 Q0 -44 23 -25Z',
            ['#386d8b', '#a73742', '#2e9077', '#90476e', '#8e5725'][n],
            gold,
            1.6
          );
          for (let j = -3; j <= 3; j++) line([0, 0, Math.sin(j * 0.22) * 32, -Math.cos(j * 0.22) * 32], gold, 0.8);
          disk(0, 0, 2.5, white);
        });
      }
      turn(0, 46, pi / 4, 1, () => path('M-6 -6H6V6H-6Z', cinnabar, gold, 1.5));
      if (t > 1.7) glint(0, 43, 1 + sin(t * 5) * 0.4);
    }
    function ink(t) {
      const strokes = [
        [-28, -19, 26, -19],
        [0, -35, 0, 11],
        [-2, -19, -12, -3, -32, 10],
        [2, -19, 14, -5, 32, 7],
        [-21, 23, -29, 36],
        [-7, 21, -6, 35],
        [8, 21, 13, 34],
        [23, 20, 32, 32]
      ];
      const stage = limit(t / 2.85) * 8;
      let bx = -28,
        by = -19;
      disk(0, 0, 51, '#e4d0a2', gold, 1.5);
      for (let i = 0; i < stage; i++) {
        const a = strokes[i],
          f = limit(stage - i);
        c.save();
        c.setLineDash([145, 145]);
        c.lineDashOffset = 145 * (1 - f);
        line(a, '#1a3135', 5);
        c.restore();
        bx = a[0] + (a[a.length - 2] - a[0]) * f;
        by = a[1] + (a[a.length - 1] - a[1]) * f;
      }
      const k = ease((t - 2.75) / 0.75);
      turn(bx + (50 - bx) * k, by + (28 - by) * k, 0.65 - k * 0.35, 1, () => {
        path('M0 0Q-10 -8 -5 -23H5Q8 -13 0 0', '#151e21', white);
        path('M-3 -23V-79H3V-23Z', '#914d2d', gold);
        line([-4, -28, 4, -28], gold, 3);
      });
    }
    function phoenix(t) {
      const p = ease(t / 1.25),
        wing = sin(t * 4.7) * 0.22;
      shine(0, 10, 64, '#ff6824');
      turn(-8, 37 - 52 * p, 0, 0.94 * p, () => {
        for (const side of [-1, 1]) {
          c.save();
          c.scale(side, 1);
          for (let j = 0; j < 7; j++) {
            turn(0, 3, -0.32 + j * 0.15 + wing, 1 - j * 0.05, () => {
              path('M0 0Q41 -8 76 -31Q59 0 0 7Z', j % 2 ? '#c63c1d' : '#ff712d', gold, 1.45);
            });
          }
          c.restore();
        }
        path(
          'M-11 5 Q-4 -8 -7 -24 Q-7 -36 9 -29L18 -24L7 -23 Q-3 -22 9 -8 Q20 9 -17 29Q-7 9 -11 5',
          '#f48735',
          gold,
          1.6
        );
        disk(4, -27, 1.6, night);
        for (let i = 0; i < 3; i++) line([-6, -27, -11 - i * 3, -34 + i * 3], gold, 1.6);
      });
      flames(-9, 41, 0.8, t);
      const k = ease((t - 1.9) / 0.65);
      turn(100 - 55 * k, 46 + sin(5 * t) * 1.9, 0, k, () => {
        path(
          'M15 -3Q-17 6 -26 -25L-13 -23Q-9 -35 -4 -34Q4 -34 2 -26Q-8 -18 -2 -15Q8 -24 26 -17Q22 -13 24 -9Z',
          white,
          '#ffe6ae'
        );
        path('M-10 -27L-20 -26L-10 -32Z', '#ff8737', gold);
        path('M-2 -15Q10 -17 17 -13Q7 -2 -2 -15', '#dae5dd', '#bdbb9b');
        disk(-5, -30, 1.3, night);
        line([2, -4, 2, 0, -3, 2], cinnabar, 2);
        line([9, -4, 12, 1, 8, 3], cinnabar, 2);
      });
    }
    function snow(t) {
      const k = ease(t / 1.25);
      disk(0, -17, 35, '#b2e0ee32', tint, 0.8);
      for (const x of [-1, 1]) turn(x * (18 + 65 * (1 - k)), -1, x * (0.7 + 2 * (1 - k)), 1.22, blade);
      turn(0, 4, 0, k, () => {
        path('M-8 -12 Q-22 -9 -24 11L-13 17L-21 39Q1 55 27 42Q13 21 19 7L26 11Q26 -6 9 -12Z', '#f2eee0', white);
        path('M5 -8Q14 9 12 40L22 38Q10 19 17 3Z', '#a5c5cd');
        disk(0, -22, 11.5, '#1c303a', white);
        disk(1, -34, 5, night, gold);
        line([-10, -31, 10, -33], gold, 2);
        path('M-9 -22Q-14 4 -30 7Q-6 5 -5 10L0 -20', '#14252a');
        line([-13, 8, 14, 9], '#467484', 3);
      });
      for (let i = 0; i < 41; i++) {
        const y = ((t * (12 + (i % 5) * 5) + i * 31) % 124) - 62;
        disk(sin(i * 13) * 87 + cos(t + i) * 12, y, 0.6 + (i % 4) * 0.32, '#e6f8ffb8');
      }
      turn(87 - 44 * ease((t - 1.6) / 1.2), 41, 0, 0.88, () => {
        path('M5 3Q31 6 20 -5Q14 -9 19 -14', null, '#fea5a7', 2);
        disk(1, -3, 11, '#8f98ae', white);
        disk(-6, -16, 7, '#a4aec5', white);
        disk(-6, -16, 4, '#f2b2b3');
        path('M2 -6L-18 -5L-7 -15L-3 -15', '#a4aec5', white);
        disk(-17, -5, 2, '#f79b9e');
        disk(-10, -10, 1.4, night);
      });
    }
    function flags(t) {
      for (let i = 0; i < 4; i++) {
        const k = ease((t - 0.4 * i) / 0.45);
        turn(-71 + 40 * i, 65 - (i == 1 || i == 2 ? 110 : 91) * k, 0, k, () => {
          line([0, -4, 0, 68], gold, 1.8);
          disk(0, -4, 2.2, gold);
          turn(0, 0, 0, 1, () => {
            c.scale(1 + sin(t * 6 + i) * 0.055, 1);
            path('M0 0Q11 7 30 1L25 19L31 37Q17 32 0 37Z', '#23846b', '#8aeccc', 1.4);
            path('M15 10L21 18L15 26L8 18Z', '#154431', gold, 1.3);
            disk(15, 18, 2, gold);
          });
        });
      }
      turn(0, 30 + 42 * (1 - ease((t - 1.6) / 0.52)), 0, 1, () => {
        path('M-28 -6H28V19H-28Z', '#fbf1d5', gold, 1.8);
        line([0, -1, 0, 14], cinnabar, 5);
        line([-8, 7, 8, 7], cinnabar, 5);
        turn(-29, -8, -0.48 * ease((t - 2.1) / 0.6), 1, () => path('M0 0H58V-9H0Z', '#b43427', white));
        const hop = 19 * ease((t - 2.4) / 0.45);
        disk(25, -11 - hop, 5, '#e16e5d', gold);
      });
    }
    function ruler(t) {
      const hit = 1.45,
        k = ease((t - 0.42) / 1.04);
      mark(-2, 9, t < hit ? 'j' : 'J', 102, t < hit ? white : tint, 'Georgia,serif');
      turn(0, -114 + 86 * k - 12 * ease((t - hit) / 0.6), -0.18 * (1 - k), 1, () => {
        path('M-65 -8H65V8H-65Z', '#a43525', gold, 1.4);
        for (let i = -11; i <= 11; i++) line([i * 5, -6, i * 5, i % 5 ? -3 : 0], gold, 1);
        disk(-59, 0, 2.8, night, gold);
      });
      burst(0, -24, (t - hit) * 1.2, gold);
      if (t > hit) glint(17, -20, 0.9 + sin(t * 5) * 0.22);
    }
    function dragon(t) {
      const u = ease(t / 1.86);
      path('M-98 44L-53 4L-44 15L-21 -20L14 34L46 10L99 52Z', '#481f24', '#c77243');
      flames(-18, 50, 0.98, t);
      const x = (a) => -87 + a * 122 + 43 * sin(a * 6.1 + t * 1.2);
      const y = (a) => 56 - a * 92 + sin(a * 8 + t * 2) * 9;
      const phase = t * 1.2;
      for (let i = 1; i <= u * 85; i++) {
        const a = i / 85,
          r = 1 + a * 8;
        disk(x(a), y(a), r, '#ab3926', i % 6 ? '#ed5f38' : gold, 0.9);
        if (i % 5 === 0) disk(x(a) - 0.3 * r, y(a) - r, 1 + 2 * a, gold);
      }
      turn(x(u), y(u), 0.15 * sin(phase), u, () => {
        path('M-18 6Q-9 1 -21 -18L-6 -11L-10 -23L8 -9L21 -1L20 6H-1L15 10L11 15L-7 11Z', '#c64a28', gold, 1.5);
        path('M-10 -10L-24 -16L-2 -14M-8 -11L-11 -24L-2 -13', null, gold, 2.2);
        path('M-6 -7L5 -4L2 0Z', white);
        disk(2, -3, 1, night);
        path('M16 2Q38 -11 39 10Q40 15 43 8M14 4Q18 20 37 18', null, white, 1.15);
      });
    }
    function thunder(t) {
      const h = ease((t - 1.32) / 0.8);
      if (t > 1.25 && t < 1.93) {
        alpha(pulse(t - 1.25) * 1.6, () => {
          for (const sign of [-1, 1]) {
            line([sign * 60, -67, sign * 23, -41, sign * 47, -41, 0, 26], '#e1d7ff', 4);
            line([sign * 40, -45, sign * 53, -16, sign * 76, -12, sign * 79, 4], white, 1.6);
          }
        });
      }
      shine(0, 1, 38 + 18 * h, '#ffb250');
      path('M-48 25V-22H48V25H-48Z', '#643022', gold);
      path('M-62 -32Q-22 -28 0 -53Q30 -27 62 -32L51 -21H-51Z', '#495266', gold, 2);
      path('M-37 24V-16H37V24Z', '#ffce88', white);
      for (const a of [-1, 1]) {
        c.save();
        c.scale(a, 1);
        c.translate(h * 32, 0);
        path('M0 -16H34V24H0Z', '#922f25', gold);
        disk(7, 5, 2, gold);
        c.restore();
      }
      burst(0, 20, (t - 1.25) * 1.8, tint);
      turn(0, -88 + 125 * limit((t - 0.54) / 0.75) ** 3, 0.1 * (1 - h), 1, () => {
        path('M-41 -7H41V9H-41Z', '#7e3921', gold, 1.6);
        path('M-41 -7L-34 -13H49L41 -7Z', '#ca8b46', gold);
        path('M41 -7L49 -13V4L41 9Z', '#592921', gold);
      });
    }
    function barks(t) {
      path('M-51 -34Q-22 -32 0 -48Q22 -32 51 -34L43 -25H-43Z', '#523432', gold);
      for (let i = 0; i < 3; i++) {
        const x = i * 36 - 36,
          v = t - 0.5 - i * 0.64;
        line([x, -25, x, -18], gold);
        turn(x, -6, pulse(v) * 0.8 * sin(v * 15), 0.45, bell);
        if (v >= 0) turn(x, 25 - 8 * pulse(v), -0.25 + i * 0.25, ease(v / 0.36), paw);
      }
    }
    function call(t) {
      for (let i = 0; i < 5; i++) {
        const a = i * 0.45 - 0.9,
          j = [3, 1, 0, 2, 4][i],
          k = ease((t - j * 0.41) / 0.45);
        if (!k) continue;
        turn(sin(a) * 50, 48 - 53 * cos(a) - 72 * (1 - k), a, k * 0.77, blade);
        mark(sin(a) * 102, 54 - 105 * cos(a), '杰', 17, gold);
        burst(sin(a) * 25, 41, (t - j * 0.41 - 0.22) * 2, tint);
      }
    }
    function chime(t) {
      path('M-41 -28A48 48 0 1 0 39 28A52 52 0 0 1 -41 -28Z', '#ffdd9660', gold);
      const swing = 0.58 * sin(t * 6) * Math.exp(-0.5 * t);
      turn(0, -42, 0, 1, () => {
        turn(0, 0, swing, 1.1, () => {
          line([0, 3, 0, -20], gold, 1.4);
          turn(0, 34, 0, 1, bell);
        });
      });
      for (let i = 0; i < 4; i++) {
        const v = t - 0.34 - i * 0.73;
        if (v >= 0 && v < 1.2) alpha(1 - v / 1.2, () => disk(0, 9, v * 71, null, tint, 1.25));
      }
    }
    function wall(t) {
      const k = ease((t - 0.65) / 1.05);
      turn(19, 33 - k * 37, 0, 1, () => {
        disk(0, 0, 23, '#edb17a', white);
        disk(0, -16, 23, '#21242e', gold);
        disk(0, -42, 9, night, gold);
        line([-10, -34, 10, -34], gold, 3);
        path('M-16 -9Q-8 -18 1 -10Q9 -12 16 -14L16 6H-16Z', '#edb17a');
        for (const x of [-8, 8]) disk(x - 2, -2, 2, night);
      });
      path('M-75 7H75V43H-75Z', '#694d47', gold);
      for (let y = 7; y < 40; y += 12) {
        line([-75, y, 75, y], '#c0946b');
        for (let x = -75 + (y === 19 ? 14 : 0); x < 75; x += 30) line([x, y, x, y + 12], '#c0946b');
      }
      path('M-81 3H81V10H-81Z', '#344e52', gold, 1.6);
      const v = limit((t - 0.45) / 2.34);
      turn(-88 + 55 * v, 15 - 50 * sin(v * 2.4), -0.96 + v, 1, () => {
        path('M16 -1Q7 -14 -9 -6L-23 -11L-18 0L-23 10L-10 5Q7 13 16 -1', '#ff814a', gold);
        disk(11, -2, 1.5, night);
        path('M3 -7Q-3 0 5 6', null, white, 4);
      });
    }
    function compass(t) {
      for (let i = 0; i < 24; i++) {
        const a = (i * pi) / 12,
          r = i % 3 ? 45 : 39;
        line([r * sin(a), r * cos(a), 49 * sin(a), 49 * cos(a)], gold, i % 3 ? 0.9 : 2);
      }
      disk(0, 0, 52, null, gold, 2);
      disk(0, 0, 34, '#264845', '#b0884d');
      for (let j = 0; j < 4; j++) mark(24 * sin((j * pi) / 2), -24 * cos((j * pi) / 2), '北东南西'[j], 11, white);
      turn(0, 0, -pi * 4 + 4.24 * pi * ease(t / 2.72), 1, () => {
        path('M0 -38L6 0L-6 0Z', '#e45638', white);
        path('M0 38L-6 0H6Z', gold, white);
        disk(0, 0, 4, night, gold, 1.5);
      });
      if (t > 2.4) glint(34, -36, 1.3);
    }
    function kitchen(t) {
      turn(-25, 6, 1.1 * sin(t * 5) * (1 - limit(t / 2)) + 0.34, 0.95, broom);
      for (let i = 0; i < 8; i++)
        turn(-50 + ((i * 39 + t * 31) % 107), 32 + 7 * sin(i + t * 4), t * 3 + i, 0.9, () =>
          path('M-6 0Q0 -6 6 0Q0 5 -6 0', '#dc8838')
        );
      const k = ease((t - 1.3) / 0.67);
      turn(30, 25, 0, 1, () => {
        path('M-27 -6H27V9Q0 20 -27 9Z', '#a46533', gold);
        for (let i = -1; i <= 1; i++) {
          disk(i * 14, -11, 8.5, white, gold);
          line([i * 14 - 2, -18, i * 14, -14, i * 14 + 2, -18], '#d5a377');
        }
        turn(0, -14 - 31 * k, -0.3 * k, 1, () => path('M-28 0V-10H-7V-13H7V-10H28V0Z', '#ae763c', gold));
        if (k) for (let i = 0; i < 2; i++) vapour(-14 + i * 26, -18, t + i * 0.33, white);
      });
    }
    function paper(t) {
      path('M-93 24Q-5 -16 88 23V45H39Q-2 -15 -39 45H-93Z', '#48616b', gold);
      path('M-90 18Q0 -24 85 17', null, white, 2);
      for (let x = -72; x <= 72; x += 18) line([x, (x * x) / 182 - 9, x, (x * x) / 182 + 1], gold, 2);
      for (let j = 0; j < 3; j++) {
        const k = ease((t - j * 0.4) / 2.7);
        const x = -119 + k * (160 - j * 26),
          y = 27 - (55 - j * 9) * sin(k * pi * 0.67);
        if (k)
          turn(x, y, -0.8 + 0.7 * k - 0.17 * j, 1.1 - j * 0.23, () => {
            path('M-25 -10L26 -1L-10 3ZM-25 10L26 -1L-6 4Z', '#e8f3ff', white);
            path('M-9 3L22 0L-3 8L-8 15Z', '#89aac8', white);
            line([-29, 0, -48, 0], tint, 1);
          });
      }
    }
    function weapon(t) {
      const v = ease((t - 1.57) / 0.62);
      for (let i = 0; i < 16; i++) {
        const a = (i * pi) / 8 + t * 0.27;
        alpha((1 - v) * 0.94, () => line([4 * cos(a), 4 * sin(a), 76 * cos(a), 76 * sin(a)], gold, i % 2 ? 1 : 3));
      }
      shine(0, 0, 47 + sin(t * 4) * 10);
      alpha(1 - v, () => turn(0, 2, -0.4, 1.1, blade));
      if (v) {
        for (let i = 0; i < 15; i++) {
          const phase = (i * tau) / 15 + t * 0.24;
          glint(65 * cos(phase), 48 * sin(phase), v * (0.53 + 0.29 * sin(i + 6 * t)), '#ffdf69');
        }
        turn(6, 2, 0.47 + 0.25 * (1 - v), 1.05 * v, () => gildedBroom(c));
        glint(31, -45, 0.82 + 0.3 * sin(t * 5));
      }
      burst(0, 0, (t - 1.58) * 1.48, gold);
      turn(-53, 15, -0.14, v * 0.8, () => {
        path('M-9 0V-7A9 9 0 0 1 9 -7V0', null, gold, 4);
        path('M-14 -1H14V18H-14Z', '#d59943', white, 1.7);
        disk(0, 7, 3, night);
        line([0, 7, 0, 13], night, 2);
      });
    }
    function rich(t) {
      const spent = window.JMEgg?.vaultDraws || 0;
      const coins = [19, 10, 4, 0, 0][spent];
      for (let i = 0; i < coins; i++) {
        const x = sin(i * 23) * 85,
          y = ((t * (38 + (i % 4) * 13) + 37 * i) % 140) - 70;
        turn(x, y, t * 0.9, 0.48 + 0.32 * (i % 3), () => {
          disk(0, 0, 7, '#d28a2d', white);
          disk(0, 0, 5.5, null, '#ffbf42');
          path('M-2 -2H2V2H-2Z', night, gold);
        });
      }
      turn(0, -9, spent === 4 ? .19 : -.1, ease(t / 0.6), () => {
        path('M-53 -30H53V30H-53Z', '#5d3020', gold, 2);
        for (let j = -4; j <= 4; j++) {
          line([j * 11, -27, j * 11, 27], '#efb973', 1.2);
          for (let i = 0; i < 5; i++) {
            const move = spent === 4 ? 0 : ease((t - 0.5 - 0.11 * (j + 4)) / 0.4);
            const y = i < 1 ? -24 + 10 * move : (i - 1) * 6 + 5 - (i % 3 === 0 ? 0 : move * (5 + cos(j) * 4));
            turn(j * 11, y, 0, 1, () =>
              path('M-5 0Q-5 -4 0 -4T5 0Q5 3 0 3T-5 0Z', j % 2 ? '#ffdd86' : '#ec9e36', '#422d23', 0.8)
            );
          }
        }
        line([-51, -8, 51, -8], gold, 2);
      });
      if (spent === 4) {
        turn(27, 22, -.2, 1, () => {
          disk(0, 0, 17, '#a53822', gold, 2);
          mark(0, 0, '空', 22, white);
        });
      }
      for (let i = 0; i < 3 - spent; i++) {
        const v = t - 1.94 - i * 0.43;
        if (v > 0) turn((i - 1) * 28, 40 - 7 * pulse(v), 0.25 * (i - 1), ease(v / 0.23), paw);
      }
    }
    // 七星道人。灯依斗柄次第点起，寿星吹灭一排，护灯的人又悄悄点了回来。
    function dipper(t) {
      const points = [[-68, 3],[-46, -15],[-19, -8],[6, -23],[46, -28],[56, 9],[20, 19]];
      alpha(ease(t / 1.4), () => line([...points.flat(), ...points[3]], '#95d9ff8f', 1.4));
      points.forEach(([x, y], j) => {
        const age = t - .16 - j * .19;
        const gust = t - 1.72 - (x + 68) * .004;
        const light = ease(age / .29) * (1 - ease(gust / .18) + ease((t - 2.7 - j * .12) / .5));
        turn(x, y, 0, ease(age / .26), () => {
          path('M-3 6L-3 13L-8 17H8L3 13V6Z','#a66430',gold);
          path('M-12 0Q-1 5 12 0Q8 11 0 10Q-9 10 -12 0Z','#903735',gold,1.3);
          path('M-11 0Q0 -4 11 0Q0 4 -11 0Z','#fed491',white);
          disk(0,0,1.5,night);
          if (light > .02) {
            shine(0,-7,22 * light,'#ffad43');
            turn(0,0,.11 * sin(t * 10 + j) + .94 * pulse(gust),light,() => {
              path('M0 0Q-10 -4 1 -20Q0 -13 5 -8Q8 -1 0 0Z','#ff9c39',gold);
              path('M0 0Q-5 -3 1 -11Q6 -2 0 0Z',white);
            });
          }
          alpha(pulse(gust - .12), () => path('M0 -3Q15 -8 4 -14T12 -24',null,white,1.5));
        });
      });
      for (let i=0; i<3; i++) {
        const k = limit((t - 1.58 - i*.11)/.86);
        alpha(sin(pi*k), () => turn(246*k-125,-25+i*16,0,1,() =>
          path('M-55 0Q-12 -6 22 1C50 8 37 -16 29 -8Q25 -4 32 -3',null,'#e4faff',1.7)));
      }
      burst(0, -12, (t-2.65)/.9, gold);
    }
    // 问扇道人。九翎徐展，铜钱作扇钉，橘子从扇后滚出来。
    function plume(t) {
      const unfold = ease((t - .34) / .98);
      turn(0, 23, -.7*(1-unfold)+.14*sin(7*t)*pulse((t-1.26)*.28), 1, () => {
        path('M-3 -25H3L4 25Q0 31 -4 25Z','#803728',gold,1.5);
        for (const j of [-4,4,-3,3,-2,2,-1,1,0]) {
          turn(0,0,j*.284*unfold,1-.044*Math.abs(j),() => {
            path('M0 0C-4 -15 -18 -36 -10 -52L-5 -55L-9 -56Q-6 -67 1 -75Q18 -51 11 -38L6 -32L10 -34Q7 -15 0 0Z',
              j%2 ? '#8ccac0' : '#ffedc0','#614e32',1);
            path('M0 2Q4 -35 1 -67',null,'#906b44',1.2);
            for(let k=0;k<4;k++) line([-8,-35-k*6,2,-26-k*6,10,-40-k*6],'#38636283',.8);
            glint(1,-72,.52);
          });
        }
        disk(0,1,8,'#b74926',gold,1.5);
        disk(0,1,3,white);
        line([0,9,0,20],gold,2);
      });
      for(let j=0;j<3;j++) {
        const k=limit((t-1.62-j*.32)/1.22);
        turn(60-(12+j*21)*ease(k),27+13*k-40*Math.abs(sin(tau*k))*(1-k),-k*6.12,ease(k*3),()=>{
          disk(0,0,10,'#ed8123','#ffdd8a');
          path('M-6 -4Q-4 -8 0 -6',null,white,1.7);
          path('M0 -8Q2 -18 13 -15Q9 -8 0 -8Z','#68bc7d','#bedd93');
        });
      }
    }
    function kitten(t, asleep = false) {
      const blink = asleep || Math.abs(t - 3.13) < .11;
      path('M-29 -3L-28 -27Q-27 -31 -10 -17Q0 -20 10 -17Q27 -31 28 -27L29 -3Q37 24 0 24T-29 -3Z','#f6d5a1',white,1.5);
      path('M-12 13Q-12 0 0 0T12 13Q7 21 0 21T-12 13Z',white);
      for (const j of [-1,1]) {
        c.save();
        c.scale(j,1);
        path('M15 -16L25 -24L25 -9Z','#cd7966');
        line([16,8,35,5],'#943d31',1.2);
        line([17,12,34,15],'#943d31',1.2);
        if(blink) path('M7 1Q12 -4 17 1', null, night, 1.8);
        else {disk(12,0,3.6,night);disk(11,-1,1.1,white);}
        path('M0 7Q4 14 8 8',null,'#753f36',1.3);
        c.restore();
      }
      path('M-3 4H3L0 8Z','#83382a');
    }
    function block() {
      path('M-50 -10L-39 -20H49L41 -10Z','#ba6342',gold);
      path('M41 -10L49 -20V3L41 11Z','#562525',gold);
      path('M-50 -10H41V11H-50Z','#8b322a',gold,1.6);
      line([-43,0,-24,0,-20,-4,-16,0,-20,4,-24,0],gold);
      line([34,0,15,0,11,-4,7,0,11,4,15,0],gold);
      mark(-4,0,'令',16,white);
    }
    // 爪子从右侧探入，再连同醒木一起拖走。空案重播也只留下脚印。
    function gavel(t, hit) {
      if (hit || window.JMEgg?.gavelStolen) {
        const { count = 3, k = 1 } = hit || {};
        const slide = (width / (2 * scale) + 70) * k * k;
        const lift = count === 1 ? 44 * sin(pi * limit(k * 2)) : 0;
        const x = count === 3 ? slide : 0;
        turn(x, 14 - lift, -.004 * lift, 1, block);
        if (count === 1 && k > .5) burst(0, 15, 2 * k - 1, gold);
        if (count !== 1) {
          const gap = count === 2 ? (1 - ease(k)) * 145 : slide;
          turn(34 + gap, -5, -.12, 1, () => {
            path('M0 -14H430V14H0Q-24 0 0 -14Z', '#efbf80', white, 1.7);
            for (let j=27; j<=65; j+=19) path('M'+j+' -14l-3 17 12 -17', '#ac5d39');
            turn(1, 0, -1.35, .86, paw);
          });
        }
        if (count === 3) for (let j=0; j<3; j++) {
          turn((j-1)*33, 18-j*15, .45, ease(k*3-j), paw);
        }
        if (!count && k===1) mark(0,-23,'没电',18,white);
        return;
      }
      const strike = 1.18, u = limit((t - .76)/.42);
      const jolted = pulse(t-strike) * sin(52*(t-strike));
      alpha(pulse((t-strike)*.61), () => {
        shine(0,0,84,tint);
        for(const j of [-1,1]) line([j*28,-61,j*12,-39,j*21,-41,0,0],white,2.6);
      });
      turn(0,14 - 43*sin(pi*limit(t/1.52))*(1-u*u) - Math.abs(jolted)*6,.25*(u-1),1,block);
      burst(0,18,(t-strike)/.79,gold);
      for(let j=0;j<3;j++) {
        const v=t-1.84-j*.36;
        if(v>0)turn((j-1)*29,41-(j%2)*6,.32*(j-1),.86*ease(v/.23),paw);
      }
      const rise = ease((t-2.6)/.67);
      if (rise) turn(0, -18 + 18*(1-rise), -.15, .81*rise, () => kitten(t));
    }
    // 充电宝。登场、定格与重播都按实际余电亮灯，没电就收爪睡觉。
    function catBell(t) {
      const k=ease((t-1.55)/.8);
      const bars = (window.JMWonders?.power ?? 100) / 25;
      const pillow = window.JMEgg?.gavelStolen;
      turn(0,-15-(1-k)*15,bars && !pillow ? .09*sin(t*6) : -.28,k,() => kitten(t,!bars || pillow));
      if (pillow) turn(0,23,0,k,block);
      else turn(0,-12+39*k, .49*sin(t*9)*(1-.7*k),1-.44*k,()=>{
        line([0,-23,0,-51+23*k],cinnabar,3);
        bell();
      });
      const glow = bars === 1 ? '#ff8054' : bars === 2 ? gold : '#94f7b6';
      for(let j=0;j<4;j++) {
        const v=t-.46-j*.55;
        const x=(j-1.5)*14;
        const lit = v>0 && j<bars;
        turn(x,49,0,1,()=>path('M-5 -3H5V3H-5Z',lit?glow:night,white));
        if(lit) {
          shine(x,49,8,glow);
          alpha(pulse(v*.86),() => disk(0,-12+39*k,16+ease(v)*40,null,gold,2));
        }
      }
      if (!bars || pillow) {
        alpha(k, () => {
          mark(36,-32,'z',13,white);
          mark(48,-45,'Z',18,white);
        });
        return;
      }
      for(const j of [-1,1]) {
        const v=t-2.6-(j+1)*.22;
        if(v>0)turn(j*45,8 - 8*pulse(v),.33*j,ease(v/.3),paw);
      }
    }
    function noon(t) {
      const k = ease((t - 1.22) / .9);
      turn(0, -12 + 28*k, .35*sin(t*6)*(1-k), 1, () => {
        disk(0, 0, 40, '#182630', gold, 2);
        disk(0, 0, 34, null, '#607178', 2);
        for (const j of [-1, 1]) {
          disk(42*j, 0, 8, null, gold, 3);
          line([25*j,-31,0,2,18*j,34],cinnabar,6);
          turn(0,0,0,j,()=>path('M0 2 Q-30 -24 -26 -3 Q-25 16 0 2',cinnabar,gold));
        }
        disk(0,2,5,cinnabar,gold);
      });
      turn(0,-4-39*k,.35*sin(t*6),1-.35*k,bell);
      if (k>0) shine(0,-42,15*k,gold);
    }
    function ledger(t) {
      const k=ease(t/.65);
      turn(0,10,.04,k,()=>{
        path('M-52 -38H52V38H-52Z','#195952',gold,2);
        path('M-46 -34Q-25 -40 0 -30Q25 -40 46 -34V32Q24 26 0 36Q-24 26 -46 32Z','#ffedc6',gold);
        line([0,-30,0,35],night,1);
        mark(-23,-12,'不',18,night);
        mark(-23,11,'熟',18,night);
        if (t>1.3) {
          path('M8 -22H38V22H8Z',cinnabar,gold,2);
          mark(23,-10,'长',16,white);
          mark(23,10,'老',16,white);
        }
      });
      const stamp = ease((t-.55)/.75)-ease((t-1.35)/.55);
      if(stamp>0)turn(21,-65+75*stamp,.12*(1-stamp),stamp,()=>{
        disk(0,-17,11,night,gold,3);
        path('M-20 -10H20V10H-20Z',cinnabar,gold,3);
      });
      burst(23,10,t-1.3,gold);
    }
    // 聚拢。灯灭，两只猫探头。三字叮咛还没说，灯又亮了。
    function lotusLamp(t) {
      const dim = ease((t - 1.1) / .46);
      const relit = ease((t - 2.38) / .52);
      const light = 1 - dim + relit;
      for (const side of [-1, 1]) {
        const siamese = side < 0;
        const peek = ease((t - (siamese ? 1.42 : 1.72)) / .68);
        if (!peek) continue;
        turn(side * 41, 22 - 32 * peek + 4 * relit, -side * .18, .58 * peek, () => {
          path('M-22 -6L-21 -25L-9 -14Q0 -17 9 -14L21 -25L22 -6Q30 18 0 18T-22 -6Z',
            siamese ? '#f9ead1' : '#ed9944', white, 1.6);
          if (siamese) {
            path('M-21 -22L-10 -13L-21 -6ZM21 -22L10 -13L21 -6ZM-18 -5Q0 -16 18 -5Q16 13 0 15Q-16 13 -18 -5Z','#5a4542');
          } else {
            path('M-9 -13L-7 -6M0 -14V-6M9 -13L7 -6', null, '#ae5222', 2.6);
          }
          for (const j of [-1, 1]) {
            const x = j * 10;
            if (relit < .4) line([x-4,0,x,2,x+4,0], siamese ? white : night, 2);
            else {
              disk(x, 0, 4.5, siamese ? '#96dfff' : white);
              disk(x - side, -1, 2.5, night);
            }
          }
          path('M-3 6H3L0 9Z', siamese ? '#ffc0b5' : night);
        });
      }
      alpha(dim - relit, () => vapour(0, 0, t, tint));
      alpha(light, () => {
        shine(0, -17, 62, '#ffb137');
        turn(0, 2, .08 * sin(10 * t), light * (1 + .04 * sin(14 * t)), () => {
          path('M0 2C-25 -9 -2 -23 -4 -45C3 -41 10 -30 8 -18L13 -24Q20 -7 0 2Z', '#f9a126', gold);
          path('M0 1Q-10 -5 1 -24Q12 -6 0 1Z', '#fff6b2');
        });
      });
      path('M-6 22Q-4 35 -21 39V43H21V39Q4 35 6 22Z', '#317b79', gold, 1.6);
      for (const j of [-2, 2, -1, 1, 0]) {
        turn(0, 27, j * .58, 1 + Math.abs(j) * .1, () => {
          path('M0 0Q-20 -12 0 -29Q20 -12 0 0Z', ['#a6e3d3', '#58afab', '#267d7c'][Math.abs(j)], white, 1.2);
          line([0,-4,0,-19], gold, 1.3);
        });
      }
      burst(0, -17, (t - 2.38) / .8, gold);
      if (relit) glint(7, -33, relit * .9);
    }
    // 新席有独立分镜之前，以名印入场。补齐专属分镜后，沿用同一个 UID。
    // 爱宝。信燕掠过两扇灯窗，回到桥心才落印。
    function swallow(t) {
      const x = -72 + 144 * ease(t / 1.28) - 72 * ease((t - 1.46) / 1.1);
      const y = -7 - 24 * sin(Math.PI * Math.min(t / 1.3, 1)) + 7 * sin(t * 3);
      path('M-83 47Q0 -10 83 47L72 50Q0 3 -72 50Z', '#45766d', gold);
      for (const side of [-1, 1]) {
        turn(69 * side, 4, 0, 1, () => {
          shine(0, 0, 27, side < 0 ? '#ff8b57' : gold);
          path('M-15 14V-10H15V14Z', '#713b28', gold);
          path('M-23 -17Q-11 -13 0 -26Q11 -13 23 -17L16 -9H-16Z', night, gold);
          disk(0, 2, 9, side < 0 ? '#ff915a' : gold);
          line([-9,2,9,2,0,2,0,-7,0,11], night, 1);
        });
      }
      const open = ease((t - 2.3) / .65);
      turn(x, y - 15 * open, .14 * sin(5*t), 1, () => {
        if (t > 1.38) c.scale(-1, 1);
        const lift = 18 + 11 * sin(t * 17) * (1 - open);
        c.beginPath();
        c.moveTo(-8, 0);
        c.quadraticCurveTo(-12, -lift, -31, -lift);
        c.quadraticCurveTo(-9, -lift-4, 3, -3);
        c.fillStyle = '#193f55';
        c.strokeStyle = white;
        c.lineWidth = 1.2;
        c.fill();
        c.stroke();
        path('M-28 -6L-12 0Q6 -11 12 -3L18 -2L11 0Q5 10 -12 3L-28 11L-17 1Z', night, white);
        disk(6,-2,1.2,gold);
      });
      turn(x + (t > 1.38 ? -15 : 15) * (1 - open), y + 6 + open * 8, -.1, .4 + open, () => {
        path('M-20 -12H20V12H-20Z', '#fff2cd', gold);
        line([-20,-12,0,2,20,-12], '#986134', 1);
        disk(0,1,5,'#b14026');
      });
      burst(0, 6, t - 2.64, gold);
    }
    function seal(t) {
      const k = ease(t / .85);
      turn(0,-52*(1-k),.17*(1-k),k,()=>{
        path('M-34 -34H34V34H-34Z','#a73a31',gold,2);
        path('M-29 -29H29V29H-29Z',null,white,1.4);
        const glyphs=Array.from(name).slice(0,4);
        glyphs.forEach((glyph,i) => mark((i%2)*25-12.5, Math.floor(i/2)*25-12.5,glyph,21,white));
      });
      burst(0,0,t-.73,gold);
    }
    const show = {
      swords,
      fans,
      ink,
      phoenix,
      snow,
      flags,
      ruler,
      dragon,
      thunder,
      barks,
      call,
      bell: chime,
      wall,
      compass,
      kitchen,
      paper,
      broom: weapon,
      rich, dipper, plume, gavel, catBell, noon, ledger, lotusLamp, swallow, seal
    }[kind];
    let width = 0,
      height = 0,
      scale = 1,
      ratio = 1;
    function fit() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      scale = Math.min(width / 210, height / 125);
    }
    function paint(t, hit) {
      if (!width || !height || !show) return;
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      c.clearRect(0, 0, width, height);
      c.translate(width / 2, height / 2);
      c.scale(scale, scale);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      const reach = width / (2 * scale);
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.moveTo(-reach, 70);
        for (let x = -reach; x <= reach + 4; x += 4) {
          c.lineTo(
            x,
            51 +
              j * 8 -
              (0.3 + Math.abs(x) / reach) *
                (15 + 12 * sin(x * 0.064 + j * 1.44) + 6 * sin(x * 0.17 + j * 4) + 3 * sin(x * 0.51))
          );
        }
        c.lineTo(reach, 75);
        c.closePath();
        c.fillStyle = ['#102a307a', '#102023a6', '#061317cc'][j];
        c.fill();
        c.strokeStyle = tint + '28';
        c.lineWidth = 0.6;
        c.stroke();
      }
      alpha(0.5, () => shine(0, 0, 75, tint));
      for (let i = 0; i < 36; i++) {
        const x = sin(38 * i) * reach,
          y = 64 - ((i * 19 + t * (3 + (i % 6))) % 123);
        alpha(0.54 + sin(i + t * 3) * 0.37, () => {
          if (i % 6) disk(x, y, 0.7 + (i % 3) * 0.21, i % 3 ? tint : gold);
          else glint(x, y, 0.38 + (i % 5) * 0.09);
        });
      }
      alpha(0.46 * ease(t / 0.5), () => {
        disk(0, 0, 54, null, tint + '85', 0.7);
        c.setLineDash([1, 4]);
        c.lineDashOffset = t * 6;
        disk(0, 0, 59, null, gold, 1.4);
        c.setLineDash([]);
      });
      for (const sign of [-1, 1]) {
        const len = Math.min(42, reach - 76);
        line([sign * 71, 0, sign * (69 + len), 0], gold + '69', 0.8);
        glint(sign * (74 + len), 0, 0.68);
      }
      const growth = ease(t / 0.45);
      if (growth) turn(0, 0, 0, growth, () => show(t, hit));
    }
    return { paint, fit };
  }

  // 本地合成短促拟音。独立增益控制，跳过、切换人物或关闭时立即淡出。
  function otherTrack() {
    return (
      document.hidden ||
      document.querySelector('dialog.jmCinema[open]') ||
      [...document.querySelectorAll('audio,video')].some((el) => !el.paused && !el.muted) ||
      document.getElementById('sound')?.getAttribute('aria-pressed') === 'true'
    );
  }
  function sound(kind) {
    if (muted || otherTrack()) return;
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      audio ||= new A();
      if (audio.state !== 'running') audio.resume().catch(() => {});
      const bus = audio.createGain(),
        time = audio.currentTime + 0.018,
        nodes = [];
      bus.gain.value = 0.11;
      bus.connect(audio.destination);
      function voice(node, t, vol, d, filter) {
        const g = audio.createGain();
        g.gain.setValueAtTime(0.0001, time + t);
        g.gain.exponentialRampToValueAtTime(vol, time + t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, time + t + d);
        (filter ? node.connect(filter) : node).connect(g).connect(bus);
        node.start(time + t);
        node.stop(time + t + d + 0.005);
        nodes.push(node);
      }
      function tone(t, f, d = 0.4, v = 0.42, to = f, type = 'sine') {
        const osc = audio.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(f, time + t);
        osc.frequency.exponentialRampToValueAtTime(to, time + t + d * 0.9);
        voice(osc, t, v, d);
      }
      function noise(t, f, d = 0.3, v = 0.44) {
        if (!air) {
          air = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
          const b = air.getChannelData(0);
          for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
        }
        const n = audio.createBufferSource(),
          filter = audio.createBiquadFilter();
        n.buffer = air;
        filter.type = 'bandpass';
        filter.Q.value = 1.1;
        filter.frequency.value = f;
        voice(n, t, v, d, filter);
      }
      function strike(t, f) {
        tone(t, f, 0.84, 0.54);
        tone(t, f * 2.014, 0.53, 0.2);
        tone(t, f * 3.12, 0.35, 0.12);
      }
      function woof(t, f = 330) {
        const osc = audio.createOscillator(),
          band = audio.createBiquadFilter();
        osc.type = 'sawtooth';
        band.type = 'lowpass';
        band.frequency.value = 1600;
        osc.frequency.setValueAtTime(f * 0.73, time + t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.22, time + t + 0.047);
        osc.frequency.exponentialRampToValueAtTime(f * 0.53, time + t + 0.19);
        voice(osc, t, 0.92, 0.22, band);
        noise(t + 0.035, 870, 0.18, 0.45);
      }
      const hits = (n, fn) => {
        for (let i = 0; i < n; i++) fn(i);
      };
      switch (kind) {
        case 'swords':
          noise(0.05, 2400, 0.83);
          strike(1.04, 616);
          woof(1.96);
          break;
        case 'fans':
          hits(5, (i) => {
            noise(0.21 * i, 2300, 0.22, 0.36);
            tone(0.21 * i + 0.06, [392, 494, 587, 659, 784][i]);
          });
          strike(1.83, 990);
          break;
        case 'ink':
          hits(8, (i) => noise(i * 0.35, 1700 - i * 68, 0.19, 0.24));
          tone(2.88, 234, 0.4, 0.45, 142);
          break;
        case 'phoenix':
          noise(0.06, 510, 0.97, 0.88);
          tone(0.62, 469, 0.8, 0.33, 1460);
          tone(2.08, 354, 0.38, 0.5, 249, 'triangle');
          break;
        case 'snow':
          noise(0.09, 2370, 0.94, 0.35);
          strike(0.8, 880);
          tone(2.28, 1300, 0.14, 0.2, 860);
          break;
        case 'flags':
          hits(4, (i) => tone(0.05 + i * 0.4, 150 + i * 26, 0.19, 0.58, 87));
          noise(2.02, 1860, 0.14);
          strike(2.46, 790);
          break;
        case 'ruler':
          noise(0.54, 1480, 0.41);
          tone(1.45, 203, 0.21, 0.8, 70);
          noise(1.45, 810, 0.24, 0.56);
          strike(1.67, 660);
          break;
        case 'dragon':
          hits(3, (i) => noise(0.13 + i * 0.48, 320 + i * 210, 0.9, 0.65));
          tone(0.78, 105, 1.05, 0.5, 55, 'triangle');
          break;
        case 'thunder':
          noise(1.25, 235, 0.99, 1.1);
          tone(1.27, 152, 0.75, 1.31, 43);
          noise(1.28, 1690, 0.21, 0.7);
          strike(1.9, 388);
          break;
        case 'barks':
          hits(3, (i) => {
            strike(0.5 + i * 0.64, 1076);
            woof(0.63 + i * 0.64, 336 + i * 20);
          });
          break;
        case 'call':
          hits(5, (i) => {
            noise(i * 0.41, 2450, 0.24);
            strike(i * 0.41 + 0.19, [330, 392, 440, 494, 659][i]);
          });
          break;
        case 'bell':
          hits(4, (i) => strike(0.34 + i * 0.73, 912 - i * 12));
          break;
        case 'wall':
          hits(3, (i) => tone(0.2 + i * 0.16, 242, 0.18, 0.54, 157));
          noise(1.35, 530, 0.6);
          tone(2, 672, 0.38, 0.3, 1222);
          break;
        case 'compass':
          hits(10, (i) => tone(0.02 + i * i * 0.025, 630 - i * 18, 0.08, 0.32, 440));
          strike(2.42, 594);
          break;
        case 'kitchen':
          hits(3, (i) => noise(i * 0.57, 1250, 0.58, 0.5));
          tone(1.61, 390, 0.4, 0.56, 198);
          noise(2, 2900, 0.79, 0.38);
          break;
        case 'paper':
          hits(3, (i) => noise(0.1 + i * 0.48, 670 + i * 650, 0.64, 0.44));
          tone(2, 641, 0.54, 0.28, 975);
          break;
        case 'broom':
          strike(0.2, 471);
          strike(0.58, 706);
          noise(1.56, 1530, 0.65, 0.61);
          tone(2.36, 168, 0.26, 0.72, 82);
          break;
        case 'dipper':
          hits(7, (i) => noise(.16 + i*.19, 2800, .11, .18));
          noise(1.63, 760, .94, .98);
          strike(2.82, 812);
          break;
        case 'plume':
          noise(.33, 3300, .86, .52);
          hits(3, (i) => tone(2.24 + i*.32, 175, .15, .42, 90));
          break;
        case 'gavel':
          noise(1.17, 1300, .22, .94);
          tone(1.18, 186, .46, .8, 61);
          hits(3, (i) => noise(1.84 + i*.36, 840, .16, .36));
          break;
        case 'catBell':
          hits(3, (i) => strike(.46 + i*.67, 1250));
          break;
        case 'noon':
          strike(.28, 1120);
          strike(1.64, 1490);
          break;
        case 'ledger':
          noise(.36,1250,.12,.45);
          tone(1.3, 192, .26, .7, 63);
          break;
        case 'swallow':
          for (const beat of [0.14, .34, 1.52, 1.72]) noise(beat, 1260, .18, .33);
          noise(2.42, 2250, .3, .42);
          tone(2.66, 145, .16, .54, 54);
          break;
        case 'lotusLamp':
          noise(1.1, 940, .48, .38);
          noise(2.38, 1900, .14, .42);
          strike(2.44, 963);
          break;
        case 'seal':
          noise(.73, 760, .34, .59);
          break;
        case 'rich':
          hits(8, (i) => strike(0.12 + i * 0.175, [1046, 1174, 1318, 1568][i % 4]));
          hits(3, (i) => woof(1.94 + i * 0.43, 320 + i * 42));
          break;
      }
      return () => {
        const t = audio.currentTime;
        bus.gain.setTargetAtTime(0, t, 0.009);
        for (const n of nodes)
          try {
            n.stop(t + 0.04);
          } catch {}
        setTimeout(() => bus.disconnect(), 70);
      };
    } catch {
      return null;
    }
  }

  const icons = {
    play: 'M18 6a8 8 0 1 0 1.3 10M18 2v5h-5M10 9l5 3-5 3z',
    skip: 'M5 5l10 7-10 7zM18 5v14',
    muted: 'M4 9h4l5-4v14l-5-4H4zM17 10l5 5M22 10l-5 5',
    sound: 'M3 9h4l5-4v14l-5-4H3zM16 9a5 5 0 0 1 0 6M18 5a10 10 0 0 1 0 14'
  };
  const sym = (name) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[name] + '"/></svg>';
  function update(scene) {
    const { mute, play, playing } = scene;
    mute.innerHTML = sym(muted ? 'muted' : 'sound') + (muted ? '静音' : '音效');
    mute.setAttribute('aria-pressed', String(!muted));
    mute.setAttribute('aria-label', muted ? '开启登场音效' : '关闭登场音效');
    play.innerHTML = sym(playing ? 'skip' : 'play') + (playing ? '跳过' : '重播');
    play.setAttribute('aria-label', playing ? '跳过登场' : '重播登场');
    scene.host.dataset.playing = String(playing);
  }
  function event(s, phase) {
    document.dispatchEvent(
      new CustomEvent('jm:cast', {
        detail: {
          index: s.person.i,
          uid: s.person.uid,
          phase,
          manual: s.manual
        }
      })
    );
  }
  function drawAt(s, t) {
    s.time = t;
    s.painter.paint(t);
    if (s.kind === 'swords') s.art.style.filter = t < 1.65 ? 'grayscale(' + limit(1 - t / 1.65) + ')' : '';
    s.host.style.setProperty('--cast-progress', t < duration ? t / duration : 0);
    s.lines.forEach((el, i) => {
      const f = ease((t - 0.17 - i * 0.86) / 0.88);
      el.style.clipPath = 'inset(0 ' + (100 - f * 100) + '% 0 0)';
      el.style.opacity = String(0.15 + 0.85 * f);
    });
  }
  function end(s, phase = 'skip') {
    if (!s?.playing) return;
    s.playing = false;
    cancelAnimationFrame(s.raf);
    clearTimeout(s.timeout);
    s.stop?.();
    s.stop = null;
    drawAt(s, duration);
    update(s);
    event(s, phase);
  }
  function start(s, manual) {
    end(s);
    seen.add(s.person.uid);
    s.playing = true;
    s.manual = manual;
    s.stop = sound(s.kind);
    const begin = performance.now();
    let previous = -Infinity;
    const tick = (now) => {
      if (s !== active || !s.playing) return;
      if (!panel.open || !s.host.isConnected || document.hidden || document.querySelector('dialog.jmCinema[open]'))
        return end(s);
      const t = (now - begin) / 1000;
      if (t >= duration) return end(s, 'finish');
      if (now - previous > 1000 / 40) {
        drawAt(s, t);
        previous = now;
      }
      s.raf = requestAnimationFrame(tick);
    };
    drawAt(s, 0);
    update(s);
    s.raf = requestAnimationFrame(tick);
    s.timeout = setTimeout(() => end(s, 'finish'), duration * 1000 + 90);
    event(s, 'start');
  }
  function setMuted(disabled) {
    muted = Boolean(disabled);
    try {
      localStorage.setItem(key, muted ? '1' : '0');
    } catch {}
    if (!active) return;
    if (muted) {
      active.stop?.();
      active.stop = null;
    } else if (active.playing) start(active, true);
    update(active);
  }
  function create(host, person) {
    const poem = (person.poem || '').split('/');
    const [kind, line1, line2, tint, sky] = cast[person.uid] ||
      ['seal', poem[0] || '门前新印初沾墨', poem[1] || '且听来人报姓名', '#ffd69c', '#185454'];
    const block = document.createElement('section');
    block.className = 'jmCast';
    block.dataset.uid = person.uid;
    block.dataset.scene = kind;
    block.setAttribute('aria-label', person.title + ' · 登场判词');
    block.style.setProperty('--cast-ink', tint);
    block.style.setProperty('--cast-sky', sky);
    const ink = kind === 'ink';
    // pic 对未配立绘的新席会退回原头像。这一层只接收专绘，绝不取真实头像。
    const painted = !ink && (person.i < 17 || /^avatars\/\d+-portrait\.(?:png|webp|jpg)$/.test(person.portrait));
    const artwork = painted
      ? '<div class="jmCastPortrait">' + pic(person.i) + '</div>'
      : '<div class="jmCastScribe">' + esc(person.dao) + '</div>';
    block.innerHTML =
      '<div class="jmCastView">' +
      artwork +
      '<div class="jmCastArt" aria-hidden="true"><canvas></canvas></div>' +
      '<div class="jmCastVerse"><span>' +
      esc(line1) +
      '</span><span>' +
      esc(line2) +
      '</span></div></div>' +
      '<div class="jmCastDeck"><div class="jmCastTitle"><small>' +
      esc(person.abode) +
      '</small>' +
      esc(person.gong) +
      '</div>' +
      '<div class="jmCastBar"><button type="button" data-en="mute"></button>' +
      '<button type="button" data-en="play"></button></div></div>';
    host.prepend(block);
    const s = {
      person,
      host: block,
      kind,
      art: block.querySelector('.jmCastArt'),
      playing: false,
      time: duration,
      manual: false,
      lines: [...block.querySelectorAll('.jmCastVerse span')],
      mute: block.querySelector('[data-en=mute]'),
      play: block.querySelector('[data-en=play]'),
      painter: picture(block.querySelector('canvas'), kind, tint, person.dao || person.title)
    };
    s.play.onclick = () => {
      if (s.playing) end(s);
      else {
        info.scrollTop = 0;
        start(s, true);
      }
    };
    s.mute.onclick = () => setMuted(!muted);
    scenes.set(host, s);
    return s;
  }
  const resize = new ResizeObserver(() => {
    if (active) {
      active.painter.fit();
      drawAt(active, active.time);
    }
  });
  function sync(autoplay = true) {
    const holder = panel.open && info.querySelector(':scope > .profile');
    if (holder && active && active.host.parentElement === holder) return active;
    resize.disconnect();
    end(active);
    active = null;
    if (!holder) return null;
    const p = people[focusId];
    if (!p) return null;
    const s = (active = scenes.get(holder) || create(holder, p));
    s.painter.fit();
    resize.observe(s.host.querySelector('.jmCastArt'));
    if (autoplay && !seen.has(p.uid) && !off() && !document.hidden && info.scrollTop < 10) start(s, false);
    else {
      drawAt(s, duration);
      update(s);
    }
    return s;
  }
  const observer = new MutationObserver(() => sync());
  observer.observe(info, { childList: true });
  observer.observe(panel, { attributes: true, attributeFilter: ['open'] });
  new MutationObserver(() => {
    if (active) {
      if (off()) end(active);
      update(active);
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  info.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('[data-jump]')) end(active);
    },
    true
  );
  info.addEventListener(
    'scroll',
    () => {
      if (active?.playing && info.scrollTop >= active.host.offsetHeight) end(active);
    },
    { passive: true }
  );
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) end(active);
  });
  document.addEventListener('play', () => end(active), true);
  window.addEventListener('pagehide', () => end(active));
  window.JMEntrance = {
    goldenProp() {
      const canvas = document.createElement('canvas');
      canvas.className = 'jmEggBroom';
      canvas.width = 200;
      canvas.height = 300;
      const c = canvas.getContext('2d');
      c.setTransform(2.5, 0, 0, 2.5, 100, 158);
      gildedBroom(c);
      return canvas;
    },
    play(index) {
      if (!Number.isInteger(index) || !people[index]) return false;
      if (!panel.open || focusId !== index || !info.querySelector(':scope > .profile')) profile(index);
      info.scrollTop = 0;
      const s = sync(false);
      if (!s) return false;
      start(s, true);
      return true;
    },
    skip() {
      end(active);
    },
    refreshProp() {
      if (active) active.painter.paint(active.time);
    },
    knock(count) {
      const s = active;
      if (s?.kind !== 'gavel') return;
      cancelAnimationFrame(s.hitFrame);
      const begin = performance.now();
      const tick = now => {
        if (active !== s || s.playing) return;
        const k = off() ? 1 : limit((now - begin) / 620);
        s.painter.paint(duration, { count, k });
        if (k < 1) s.hitFrame = requestAnimationFrame(tick);
      };
      tick(begin);
    },
    mute: setMuted,
    get muted() {
      return muted;
    },
    get playing() {
      return !!active?.playing;
    }
  };
  sync();
})();

;
/* scripts/secrets.js */
// 机缘簿按 UID 找人，按暗印 ID 记进度。隐身术与正字术均可当场还原。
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
    ['rich', '51542735', '财', '闽海分金', '算盘', '拨一拨苏少的算盘。再拨几次，看看银库还剩多少。', 1],
    ['call', '16536', '唤', '五剑唤尊', '佩剑', '连点佩剑五下，帮上海张震岳喊一声师父。', 5],
    ['seal', '5941343', '印', '一印护身', '印章', '借烟皇的房管印一用，看看印文。', 1],
    ['vow', '142202974', '愧', '问剑问心', '双剑', '点一下温华的相思剑，听听他在文文那儿说过什么。', 1],
    ['letter', '1264107', '正', '一尺正音', '戒尺', '点一下CS哥的戒尺，找找藏在人群里的小写 j。', 1],
    ['sweep', '21679303', '扫', '神兵出库', '金帚', '点一下塞克斯的鎏金净尘帚，看看十五枚灵石换来了什么。', 1],
    ['ink', '1873302', '墨', '墨隐观微', '墨笔', '点一下观微真人的墨笔。记得下满山往事，记得下执笔人么？', 1],
    // 末两项是按顺序亮起的字和触发时的演义。
    ['flags', '1959059', '专', '一心五用', '彩幡', '翻一翻罡哥的五色幡，看看背面绣了几个字。', 1,
      '专专专专专', '五面都写着专。哪一面朝外？'],
    ['order', '28478604', '令', '四令齐发', '令旗', '连点四下，替阿绿把四道令传完。', 4,
      '去吃药！', '众弟子收了剑，一人倒了杯热水。'],
    ['conch', '32137528', '螺', '万里回音', '海螺', '把小火龙的海螺凑近些，听听回音。', 1,
      '喂喂喂', '回音到了伦敦，回来时换了口音。'],
    ['lecture', '132461678', '师', '同窗上座', '醒木', '替牛汁哥拍一下醒木，留神讲台上换了谁。', 1,
      '好好学', '烟皇一抬头，同桌成了先生。'],
    ['whistle', '1012229', '迎', '山门三响', '铜哨', '连点三下铜哨，帮小畅迎一迎罡哥。', 3,
      '汪汪汪', '罡哥到了。谁家铜哨在摇尾巴？'],
    ['echo', '140713931', '催', '隔墙应铃', '金铃', '摇一下半梦的金铃，听听隔壁谁也在催。', 1,
      '族长族长', '半梦只摇了一下。另一声是一哥。'],
    ['fish', '3089539', '鳞', '隔墙听课', '玉简', '翻开一哥的玉简，看看小金鱼抄到哪儿了。', 1,
      '字字不漏', '先生还没下课，鱼鳞已写满两面。'],
    ['compass', '1509183', '路', '山路重算', '罗盘', '转一下阿东的罗盘，问问回山的路。', 1,
      '东西南北', '罗盘转了一圈。阿东打开了高德。'],
    ['wind', '1489865', '风', '听风辨杰', '扫帚', '点一下雪绒的闻风扫帚，听听谁在带节奏。', 1,
      '杰奏', '帚尖往无名峰一指。这个杰，没写错。'],
    ['plane', '1220511', '飞', '一纸当先', '飞笺', '放飞御纸道人的军令，看看哪一面迎风。', 1,
      '进退', '先锋跑得最快。怎么往回跑了？'],
    ['dipper', '2650126', '星', '七灯借寿', '星灯', '点亮苏州哥的七星灯，别惊动寿星。', 1,
      '✦✦✦✦✦✦✦', '寿星许完愿，一口气全吹灭了。'],
    ['fan', '19835248', '初', '又逢初见', '羽扇', '连点两下，看看帅宝扇子的正反两面。', 2,
      '再讲一遍', '扇子一翻，听了八回的又是新客。'],
    ['court', '1988007', '堂', '升堂问猫', '醒木', '拍一下隐灾的惊堂醒木，听听谁应了声。', 1,
      '喵喵喵', '充电宝翻了个身，把醒木又枕上了。'],
    ['cat', '1229036', '猫', '闻曲回春', '猫铃', '摇一摇充电宝的猫铃。每响一声，少一格电。', 1,
      '满格', '小冉才唱第一句，四格电就都回来了。'],
    ['noon', '99322652', '早', '午时报晓', '晓铃', '敲响奶嘴的报晓铃，看看山下什么时辰了。', 1,
      '早上好', '糯糯刚开播。午饭先放放，吃早饭。'],
    ['ledger', '16950700', '簿', '旁边不熟', '名簿', '翻开泰妍的熟人簿，找找他坐哪一栏。', 1,
      '旁边不熟', '熟和不熟各占一页，长老坐在书缝里。'],
    ['lamp', '955310', '灯', '晚安以后', '心灯', '替聚拢熄一回灯，看看还有哪句话没说完。', 1,
      '少蹦跶', '晚安说完了。五秒后，灯又亮了。'],
    ['home', '30245649', '归', '归燕报信', '归符', '点一下爱宝的回家符，看看他赶回来做什么。', 1,
      '今晚不回', '怕圆圆等，特地回家说一声。']
  ]
    .map(([id, uid, seal, title, prop, hint, steps, glyphs, reply]) => ({
      id,
      uid,
      seal,
      title,
      prop,
      hint,
      steps,
      glyphs,
      reply,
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
  function remember(id) {
    found = new Set([...known(), ...found, id]);
    try {
      localStorage.setItem(storage, JSON.stringify([...found]));
    } catch {
      privateMode = true;
    }
  }
  let veil = null,
    audio,
    fxTimer;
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
    '<div class="jmEggTrack" aria-hidden="true"></div></div><p>点线索去读小传，照提示点头像或法器。暗印第一次亮起就自动收藏，想再玩就再点。</p>' +
    '<div class="jmEggList"></div><div class="jmEggToggles"></div><small class="jmEggSave"></small></section>';
  document.body.append(book);
  function drawBook() {
    book.querySelector('.jmEggLead small').textContent =
      found.size === seals.length ? hanNumber(found.size) + '印齐全 · 拾遗有功' : '暗印线索簿';
    book.querySelector('.jmEggLead strong').textContent = '已收藏 ' + found.size + ' / ' + seals.length;
    book.querySelector('.jmEggTrack').innerHTML = seals
      .map((item) => '<i' + (found.has(item.id) ? ' class="lit"' : '') + '></i>')
      .join('');
    const list = book.querySelector('.jmEggList');
    list.replaceChildren();
    for (const item of seals) {
      const unlocked = found.has(item.id);
      const state = unlocked ? '已收藏' : '未发现';
      const b = clicker('', 'jmEggClue', () => {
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
      b.classList.toggle('solved', unlocked);
      const desc = el('span', 'jmEggText');
      desc.append(el('b', '', item.title), el('span', '', item.hint));
      if (unlocked) desc.append(el('em', '', lineFor(item)));
      desc.append(el('small', '', (unlocked ? state + ' · ' : '') + item.p.title + ' · 访 ' + item.prop + '\u00a0↗'));
      b.append(el('span', 'jmEggStamp', unlocked ? item.seal : '？'), desc);
      b.setAttribute(
        'aria-label',
        state + '，' + item.title + '。' + item.hint + (unlocked ? lineFor(item) + ' ' : '') + '访' + item.prop
      );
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
    // 小传的 close 事件可能晚于机缘簿打开，先收走它的全屏演出。
    removeFx();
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
    if (e.key === storage || e.key === null) {
      found = known();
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
      if (node.parentElement?.closest('script,style,textarea,select,input,pre,code,#jmEggBook,.jmEggFX,.jwNote,.jwFlash')) continue;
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
    if (!shelf.querySelector('.jaSelected .jaCollectionHead [data-river="0"]')) shelf.querySelector('[data-fate="1"]')?.click();
    requestAnimationFrame(() => {
      const card = shelf.querySelector('.jaSelected .jaCollectionHead [data-river="0"]');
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
        clicker('去啸月台', 'jwTrack', goMoon),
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
      badge(shelf.querySelector('.jaSelected .jaCollectionHead:has([data-river="0"]) h2'));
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
    clearTimeout(fxTimer);
    veil?.remove();
    veil = null;
  }
  // 进度随标签页，收藏随浏览器。禁用存储时仍能在当前页串门。
  function progress(name, max) {
    const key = 'jiemen.play.' + name;
    let value = 0;
    try {
      const n = Number(sessionStorage.getItem(key));
      if (Number.isInteger(n) && n >= 0 && n <= max) value = n;
    } catch {}
    return {
      get value() { return value; },
      set value(n) {
        value = n;
        try { sessionStorage.setItem(key, String(n)); } catch {}
      }
    };
  }
  const vault = progress('vault', 4);
  const strokes = progress('ink', 4);
  const stolen = progress('gavel', 1);
  function goTo(uid) {
    const key = 'member-' + uid;
    if (frames.at(-1)?.route === key) backPane();
    else JMNav.visit(key);
  }
  function offer(stage, cls, label, run) {
    if (!stage.querySelector('.' + cls)) stage.append(clicker(label, 'jmEggSeek ' + cls, run));
  }
  function syncVault() {
    const bank = root.querySelector('.jmCast[data-uid="51542735"]');
    if (bank) {
      if (strokes.value === 4) {
        bank.querySelector('.jwBackInk')?.remove();
        offer(bank, 'jwPayInk', '替观微买一锭墨', () => payInk(bank));
      } else bank.querySelector('.jwPayInk')?.remove();
      if (vault.value < 4) bank.querySelector('.jwFindBroom')?.remove();
      else offer(bank, 'jwFindBroom', '去找塞克斯，用金帚扫回铜钱 ↗', () => goTo('21679303'));
    }
    if (vault.value) root.querySelector('.jwBackBank')?.remove();
  }
  function setDraws(n) {
    vault.value = n;
    syncVault();
    window.JMEntrance?.refreshProp();
  }
  function treasury(item, stage) {
    if (item.id === 'sweep') {
      if (vault.value < 4) return item;
      setDraws(0);
      offer(stage, 'jwBackBank', strokes.value === 4 ? '银库又满了，回去买墨 ↗' : '银库又满了，回去拨算盘 ↗',
        () => goTo('51542735'));
      return { ...item, phase: 'refill', pieces: 26, reply: '都扫回去了。少的那枚？工钱。' };
    }
    const [phase, pieces, reply] = [
      ['full', 68, '金阙开仓，见者有份'],
      ['half', 20, '慢点拨，算盘珠子也算钱吗？'],
      ['last', 4, '一、二、三、四……真没了。'],
      ['debt', 0, '今日先欠着，明日再来。'],
      ['smoke', 0, '别拨了，真没了。']
    ][vault.value];
    if (vault.value < 4) setDraws(vault.value + 1);
    if (phase === 'debt' || phase === 'smoke') {
      window.JMWonders?.unlock('bankrupt');
      if (motionAllowed()) {
        stage.querySelector('.jmCastArt canvas').animate(
          ['none', 'rotate(-5deg)', 'rotate(5deg)', 'none'].map(transform => ({ transform })),
          { duration: 180, iterations: 2 }
        );
      }
    }
    return { ...item, phase, pieces, reply };
  }
  function syncInk(stage) {
    const left = 4 - strokes.value;
    stage.dataset.inkLeft = left;
    const line = stage.querySelector('.jmEggSecret');
    line.textContent = left ? '墨' : '今日已无墨可写';
    line.append(el('small', '', '余墨　' + '●'.repeat(left) + '○'.repeat(4 - left)));
    if (left) stage.querySelector('.jwBuyInk')?.remove();
    else offer(stage, 'jwBuyInk', '笔干了，去找苏少买墨 ↗', () => goTo('51542735'));
  }
  function useInk(item, stage) {
    if (strokes.value < 4) strokes.value++;
    stage.classList.add('jmEggInk');
    syncInk(stage);
    const left = 4 - strokes.value;
    return { ...item, pieces: [0, 3, 7, 14][left], reply: left ? lineFor(item) : '笔尖倒过来，也挤不出一滴。' };
  }
  function payInk(bank) {
    window.JMEntrance?.skip();
    if (vault.value === 4) {
      window.JMWonders?.unlock('dryink');
      play({ id: 'ink', phase: 'halt', reply: '因宗门财政困难，本书即日起停更。' }, bank);
      return;
    }
    strokes.value = 0;
    syncVault();
    offer(bank, 'jwBackInk', '墨买到了，回去催稿 ↗', () => goTo('1873302'));
    play({ id: 'ink', glyphs: '复更', reply: '墨买回来了。观微人呢？' }, bank);
  }
  function syncGavel(stage) {
    if (stage.dataset.scene === 'gavel') {
      if (window.JMWonders?.power) stage.querySelector('.jwTiredCat')?.remove();
      if (stolen.value) {
        stage.dataset.knocks = '3';
        offer(stage, 'jwFindCat', '顺着爪印去找充电宝 ↗', () => goTo('1229036'));
      } else {
        if (stage.dataset.knocks === '3') delete stage.dataset.knocks;
        stage.querySelector('.jwFindCat')?.remove();
      }
    }
    if (stage.dataset.scene === 'catBell') {
      if (stolen.value) {
        stage.querySelector('.jwBackCourt')?.remove();
        offer(stage, 'jwTakeGavel', '猫枕着惊堂木，轻轻抽回来', () => takeGavel(stage));
      } else stage.querySelector('.jwTakeGavel')?.remove();
    }
  }
  function knock(item, stage) {
    if (stolen.value) return { ...item, glyphs: '疼', reply: '忘了。刚才拍的是手。' };
    const count = Number(stage.dataset.knocks || 0) + 1;
    if (count === 3 && !window.JMWonders.power) {
      stage.dataset.knocks = '0';
      window.JMEntrance.knock(0);
      offer(stage, 'jwTiredCat', '猫没电了，去带它找小冉 ↗', () => goTo('1229036'));
      return { ...item, glyphs: '没电', reply: '爪子伸了一半，又缩回去了。' };
    }
    stage.dataset.knocks = count;
    window.JMEntrance.knock(count);
    if (count === 1) return { ...item, glyphs: '升堂', reply: '堂下何人？怎么有四只脚？' };
    if (count === 2) return { ...item, glyphs: '且慢', reply: '把爪子从案上拿下去。' };
    stolen.value = 1;
    syncGavel(stage);
    window.JMWonders.unlock('stolen');
    return { ...item, glyphs: '休庭' };
  }
  function takeGavel(stage) {
    if (!stolen.value) return;
    window.JMEntrance?.skip();
    stolen.value = 0;
    syncGavel(stage);
    const power = window.JMWonders.battery();
    window.JMEntrance?.refreshProp();
    offer(stage, 'jwBackCourt', '拿到惊堂木了，回去升堂 ↗', () => goTo('1988007'));
    play({ id: 'court', glyphs: '归还', reply: '惊堂木归位，猫还剩 ' + power + '% 的电。' }, stage);
  }
  function syncProps(stage) {
    if (!stage) return;
    syncVault();
    syncGavel(stage);
    if (stage.dataset.scene === 'ink') {
      if (!strokes.value) stage.classList.remove('jmEggInk');
      syncInk(stage);
    }
  }
  root.addEventListener('jm:resume', () => syncProps(root.querySelector('.jmCast')));
  function lineFor(egg) {
    return egg.reply || {
      woof: '汪！　汪！　汪！',
      rich: '金阙开仓，见者有份',
      call: '五声阿杰，师父应一声呀',
      seal: '此印仅供防封',
      vow: '“倘若我问心有愧呢”',
      letter: '首字当大写，原笺仍在',
      sweep: '职位不变，扫地范围翻倍！',
      ink: '观微隐入墨中',
      cloak: '杰哥隐身了，且往啸月台寻他'
    }[egg.id];
  }
  // 只让字与特效浮现在画面上，点击仍然落在原来的头像、法器和正文上。
  function play(egg, stage) {
    removeFx();
    if (egg.id === 'woof') chime();
    const fx = (veil = el('div', 'jmEggFX'));
    const duration = 5600;
    fx.dataset.fx = egg.id;
    if (egg.phase) {
      fx.dataset.phase = egg.phase;
      // 欠条和扫帚落在横卷上，给下方的串门入口让出位置。
      const view = stage.querySelector('.jmCastView').getBoundingClientRect();
      const bottom = stage.getBoundingClientRect().bottom;
      const mid = view.top < 0 ? Math.max(bottom + 78, innerHeight * .33) : view.top + view.height / 2;
      fx.style.setProperty('--prop-mid', mid + 'px');
      fx.style.setProperty('--reply-y', Math.min(innerHeight - 82, Math.max(innerHeight * .6, bottom + 58, mid + 110)) + 'px');
    }
    fx.setAttribute('role', 'status');
    fx.style.setProperty('--egg-duration', duration + 'ms');
    if ('showPopover' in fx) fx.setAttribute('popover', 'manual');
    panel.append(fx);
    if (fx.showPopover)
      try {
        fx.showPopover();
      } catch {
        fx.removeAttribute('popover');
      }
    const cloud = el('div', 'jmEggCloud');
    cloud.setAttribute('aria-hidden', 'true');
    fx.append(cloud, el('strong', 'jmEggLine', lineFor(egg)));
    const quantity = egg.pieces ?? { woof: 3, call: 5, sweep: 44, ink: 14, seal: 1, vow: 2, letter: 5, cloak: 5 }[
      egg.id
    ];
    const emblems = { woof: '汪', call: '阿杰', letter: letter ? 'J' : 'j', vow: '❞', seal: '防封', cloak: '✦' };
    if (egg.phase === 'halt') {
      cloud.append(el('b', 'jmStopPress', '停更'));
    } else if (egg.phase === 'debt') {
      const slip = el('div', 'jmDebt', '欠条');
      slip.append(el('small', '', '欠铜钱一枚'), el('b', '', '苏少'));
      cloud.append(slip);
    } else if (egg.phase === 'smoke') {
      const rect = stage.querySelector('.jmCastArt').getBoundingClientRect();
      const smoke = el('div', 'jmSmoke');
      smoke.style.left = (rect.left + rect.width / 2) + 'px';
      smoke.style.top = Math.max(136, rect.top + rect.height * .7) + 'px';
      smoke.append(el('b', ''), el('b', ''), el('b', ''));
      cloud.append(smoke);
    } else if (egg.glyphs) {
      const glyphs = [...egg.glyphs];
      cloud.classList.add('jmEggInscription');
      cloud.style.setProperty('--count', glyphs.length);
      cloud.style.setProperty('--cast-ink', stage.style.getPropertyValue('--cast-ink'));
      glyphs.forEach((text, i) => {
        const glyph = el('i', '', text);
        glyph.style.setProperty('--et', i * 0.1 + 's');
        glyph.style.setProperty('--er', (i - (glyphs.length - 1) / 2) * 4 + 'deg');
        cloud.append(glyph);
      });
    } else if (motionAllowed()) {
      for (let i = 0; i < quantity; i++) {
        const piece = el('i', '', emblems[egg.id] || '');
        const x = egg.phase === 'last' ? 12 + i * 21 :
          egg.id === 'call'
            ? 10 + i * 20
            : egg.id === 'woof'
              ? 27 + i * 23
              : egg.id === 'vow'
                ? 23 + i * 54
                : Math.random() * 100;
        piece.style.setProperty('--ex', x + (egg.phase === 'refill' ? 'vw' : '%'));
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
      if (egg.id === 'sweep') {
        cloud.append(window.JMEntrance.goldenProp());
        if (egg.phase === 'refill') cloud.append(el('b', 'jmWage', '工钱'));
      }
    }
    fxTimer = setTimeout(removeFx, duration);
  }
  // 说完晚安，前三秒闭眼，接着偷看两秒。只有睁眼时点他才算抓到。
  let napStage, napTimer;
  function wake() {
    if (!napStage) return;
    clearTimeout(napTimer);
    delete napStage.dataset.nap;
    delete napStage.dataset.catches;
    napStage = null;
    if (veil?.dataset.fx === 'lamp') removeFx();
  }
  function pretend(item, stage) {
    if (stage.dataset.nap === 'caught') wake();
    if (stage.dataset.nap === 'sleep') return item;
    const catches = stage.dataset.nap === 'peek' ? Number(stage.dataset.catches) + 1 : 0;
    clearTimeout(napTimer);
    napStage = stage;
    stage.dataset.catches = catches;
    if (catches === 3) {
      stage.dataset.nap = 'caught';
      window.JMWonders?.unlock('pretend');
      napTimer = setTimeout(wake, 5600);
      return { ...item, glyphs: '不装了', reply: '你不睡觉一直盯着我干嘛？' };
    }
    stage.dataset.nap = 'sleep';
    napTimer = setTimeout(() => {
      stage.dataset.nap = 'peek';
      if (veil?.dataset.fx === 'lamp') {
        veil.querySelector('.jmEggCloud').hidden = true;
        veil.querySelector('.jmEggLine').textContent = '嘘，趁他睁眼点一下。';
      }
      napTimer = setTimeout(wake, 2000);
    }, 3000);
    if (!catches) return item;
    return catches === 1
      ? { ...item, glyphs: '没睁眼', reply: '你看错了，我睡着呢。' }
      : { ...item, glyphs: '呼噜噜', reply: '这回连猫都能作证。' };
  }
  function napEyes() {
    const eyes = el('div', 'jmNapEyes');
    eyes.setAttribute('aria-hidden', 'true');
    eyes.innerHTML = '<svg viewBox="0 0 150 80" fill="none">' +
      '<g stroke="#ffdb98" stroke-width="3.5" stroke-linecap="round">' +
      '<path d="M29 41q14 15 29 0"/><path class="jmNapLid" d="M89 41q14 15 29 0"/></g>' +
      '<g class="jmNapWink"><path d="M86 42Q100 22 122 37Q109 59 86 42" fill="#ffebc2"/>' +
      '<circle cx="99" cy="40" r="7" fill="#142a38"/><circle cx="97" cy="37" r="2" fill="#fff"/>' +
      '<path d="M89 29q13-9 26-4" stroke="#ffdb98" stroke-width="2.5" stroke-linecap="round"/></g>' +
      '<g class="jmNapZ" fill="#f2e0bd" font-family="serif" font-weight="bold">' +
      '<text x="93" y="26" font-size="14">z</text><text x="103" y="20" font-size="18">z</text>' +
      '<text x="116" y="17" font-size="21">Z</text></g></svg>';
    return eyes;
  }
  function trigger(item) {
    const stage = root.querySelector('.jmCast');
    window.JMEntrance?.skip();
    if (!found.has(item.id)) {
      remember(item.id);
      document.dispatchEvent(new CustomEvent('jm:egg', { detail: { id: item.id, count: found.size } }));
    }
    if (item.id === 'cloak') {
      setCloak(!cloak);
      if (!cloak) item = { ...item, reply: '一角红巾归山门' };
    }
    if (item.id === 'letter') {
      setLetter(!letter);
      if (!letter) item = { ...item, reply: '戒尺归匣，原字归位' };
    }
    if (item.id === 'ink') item = useInk(item, stage);
    if (item.id === 'court') item = knock(item, stage);
    if (item.id === 'lamp') item = pretend(item, stage);
    if (item.id === 'rich' || item.id === 'sweep') item = treasury(item, stage);
    if (item.id === 'cat' && window.JMWonders) {
      if (stolen.value) return takeGavel(stage);
      const [glyphs, reply] = {
        75: ['喵喵喵', '猫一跃上了房梁。'],
        50: ['喵喵', '还剩一半，蹲回窗台。'],
        25: ['喵', '省电了，只动一下尾巴。'],
        0: ['没电', '铃还在响，猫已经睡着了。']
      }[window.JMWonders.battery()];
      item = { ...item, glyphs, reply };
    }
    play(item, stage);
  }
  function attach() {
    const stage = root.querySelector('.jmCast');
    if (!stage || stage.dataset.secret) return;
    if (stage.dataset.uid === '1229036') window.JMWonders?.syncBattery();
    const items = seals.filter((s) => s.uid === stage.dataset.uid);
    // 浏览器前进或刷新小传后，仍能沿原来的来路回到线索。
    if ((enteringClue || fromBook()) && !root.querySelector('.jmEggReturn')) {
      if (items.length && !clueSpot) clueSpot = { id: items[0].id, top: 0 };
      stage.after(clicker('← 返回机缘簿', 'jmEggReturn', revisit));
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
      const b = clicker(item.prop, 'jmEggAction', activate);
      function activate() {
        b.classList.remove('jmEggRing');
        clearTimeout(delay);
        accumulated++;
        if (accumulated < item.steps) {
          b.textContent = accumulated + '/' + item.steps;
          delay = setTimeout(() => {
            accumulated = 0;
            b.textContent = item.prop;
          }, 1700);
        } else {
          accumulated = 0;
          b.textContent = item.prop;
          trigger(item);
        }
      }
      b.dataset.egg = item.id;
      if (item.steps > 1) b.classList.add('jmEggCounter');
      b.title = item.hint;
      b.setAttribute('aria-label', item.hint);
      title.append(b);
      if (item.id !== 'cloak') {
        const spots = [prop, engraving, identity];
        if (item.id === 'lamp') {
          prop.append(napEyes());
          identity?.append(napEyes());
        }
        if (item.id === 'ink') {
          const secret = el('div', 'jmEggSecret', lineFor(item));
          stage.querySelector('.jmCastView').append(secret);
          spots.push(secret);
        }
        for (const x of spots.filter(Boolean)) {
          x.classList.add('jmEggHot');
          x.title = item.hint;
          x.addEventListener('click', activate);
        }
      }
    }
    syncProps(stage);
  }
  const refresh = () => {
    if (napStage && !root.contains(napStage)) wake();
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
  document.addEventListener('click', () => {
    if (veil) removeFx();
  }, true);
  panel.addEventListener('close', () => {
    if (!panel.open) {
      wake();
      removeFx();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) wake();
  });
  window.addEventListener('pagehide', wake);
  document.addEventListener('jm:cast', (e) => {
    if (e.detail.phase === 'start') {
      wake();
      root.querySelector('.jmEggInk')?.classList.remove('jmEggInk');
      removeFx();
    }
    attach();
  });
  window.JMEgg = {
    open,
    chime,
    get vaultDraws() { return vault.value; },
    get gavelStolen() { return !!stolen.value; },
    get cloaked() {
      return cloak;
    },
    recall() {
      setCloak(false);
    },
    get count() {
      return found.size;
    }
  };
  refresh();
})();

;
/* scripts/heritage.js */
// 数字引用成员的弹幕选录。另补的原话按日期、房间、发言原样录自该席全量弹幕。
// 每脉以本脉时序穿线，观微批曰与出师判语皆属演义。
(() => {
  'use strict';
  const scrolls = [
    [
      '犬道',
      '主人未点兵，山门先应声',
      [
        [0, [9, 10], '原笺', '三声落款', '杰哥先夸英子长大了，过了十九分多钟，又来跟她道晚安。观微数了数，前后两句话，「主人」只喊了一回，「汪」倒是喊了六声。'],
        [0, [18], '原笺', '鱼翅有数，余音无穷', '杰哥说，今天送礼的鱼翅花到自己定的数了。今天的账合上，明天那页也先替英子留好了。好在最后这三声不花钱，今晚还能再来。'],
        [
          1,
          [['2026-12-18 16:03:42', '小鱼小鱼吃虾米', '好了主人我今天的鱼翅到预定额度了 明天继续 汪汪汪']],
          '临帖',
          '罡哥省了几个空格',
          '隔了两天，罡哥把这句话送到了小鱼那儿。前头的空格，能省就省。末尾那三声，一声也没舍得省。'
        ],
        [
          9,
          [7],
          '翻案',
          '迎仙峰重算明日的账',
          '小畅也来跟宝姐报账。杰哥说「明天继续」，小畅在中间添了「也没法」，末尾又添个「了」。省下明天的鱼翅，倒没省那三声汪。'
        ],
        [3, [15], '设问', '烟皇说这可学不来', '烟皇听不下去了，问谁能汪得出来。先把这道题记下。明天下午，听他自己答。'],
        [
          1,
          [['2026-12-22 14:21:01', '国民大舅哥', '杰瑞德出征，汪汪汪']],
          '起兵',
          '罡哥带头出征',
          '第二天下午，罡哥在大舅哥这儿喊了声出征。前五个字念完，守门的还站得笔直。听完后三个字，已经蹲下来招手了。'
        ],
        [15, [2], '同句', '五秒后，又来三声', '五秒后，御纸道人的飞笺也到了。两张纸叠在一起，对着灯一照，连逗号都在同一个地方。'],
        [
          3,
          [2],
          '同句',
          '昨日出题，今日作答',
          '昨天烟皇问，谁能汪得出来？今天罡哥喊完出征，不到一分钟，答案来了。烟皇。三声，一声不少。'
        ]
      ]
    ],
    [
      '咖啡',
      '昨日留一盏，今朝添个「又」',
      [
        [0, [11, 12], '原笺', '三十三秒，两张单', '杰哥托牛姐给英子倒杯咖啡。才过了三十三秒，一模一样的单子又来了一张。牛姐手里还提着壶呢。诸位，倒一杯，还是两杯？'],
        [0, [22], '原笺', '单上不留名', '第二天，杰哥又来了。这回请牛姐别提他的名字，就说是「昨晚惹她生气」的那位送的。杰哥，您还不如直接报个名。'],
        [
          1,
          [4],
          '接话',
          '罡哥来问咖啡甜不甜',
          '到了晚上，罡哥来问英子了。谁点的咖啡，昨晚谁惹她生气，他一概不问。就问这杯咖啡甜不甜。'
        ],
        [
          0,
          [25],
          '添字',
          '次日添一「又」字',
          '昨天那位是谁，英子兴许还得猜一猜。今天杰哥自己添了个「又」。好办了，把昨天那个名字再念一遍。'
        ],
        [
          1,
          [6],
          '改写',
          '这回躲的是账',
          '杰哥托牛姐送咖啡，想藏个名字。罡哥托牛姐给暖妹做一杯，也只说是小狗狗送的。单子上倒有个人写明了全名。阿绿，你看看，是不是写在付钱那一栏？'
        ],
        [
          9,
          [['2026-12-21 16:40:32', '电饭宝OoO', 'AJ哥你好，给宝宝一杯咖啡，你就说是昨晚惹她生气的水友送的就好']],
          '改写',
          '这回轮到 AJ 哥接单',
          '小畅也要给宝姐送咖啡，还请了 AJ 哥来煮。煮的、喝的都换了人。问谁送的？还是昨晚惹她生气的那位。'
        ],
        [
          0,
          [51, 52],
          '回声',
          '十二分三十七秒后，杰哥又问',
          '杰哥刚跟英子说完「谁送的不重要」，过了十二分三十七秒，自己先问起来了，怎么都开始送咖啡了？大伙儿把他那句客气话听进去了。'
        ],
        [
          1,
          [
            [
              '2026-12-23 20:45:09',
              '水牛户外',
              '牛姐，能给我心爱的老公煮一杯甜甜的咖啡吗？和我老公说，有时候太累了，可以停下脚步看看沿途的风景，和帅帅的自己。'
            ]
          ],
          '合卷',
          '咖啡里又泡进一卷风景',
          '罡哥这一杯，一口气交了两门功课。牛姐煮完了咖啡，还得替他捎句话。累了就停一停，看看沿途的风景，也看看自己。'
        ]
      ]
    ],
    [
      '隐身',
      '人能藏住，字会带路',
      [
        [
          0,
          [56, 57],
          '原笺',
          '先报到，再藏身',
          '杰哥先跟英子打了声招呼，「我在」。二十二秒后，又告诉她自己一天二十四小时都隐身。祖师，下回把头一句忍住试试。'
        ],
        [0, [66, 67], '原笺', '举手三秒，才想起要保密', '杰哥这回连手都举起来了。等大家都看清是谁在隐身了，才想起来，嘘。'],
        [
          17,
          [
            ['2026-12-17 00:47:06', '暖妹QWQ', '我没开隐身？'],
            ['2026-12-18 01:12:52', '暖妹QWQ', '这就是隐身的好处，太可怕了']
          ],
          '同题',
          '金阙峰自问自答',
          '头天凌晨，苏少在暖妹这儿问，难道我没开隐身？第二天凌晨，他又回来讲隐身的好处。两张字条往一起一摆，出题的、讲题的都是他。'
        ],
        [0, [35], '原笺', '明明藏好了', '好不容易藏好了，英子偏偏还知道他在。看他这句，前半截还在隐身，后半截已经亲口承认自己在了。'],
        [12, [8], '点名', '听澜峰当众报信', '一哥跑到暖妹这儿，替杰哥报了个信。杰哥躲在哪儿，大伙儿还不知道。他躲起来这件事，大伙儿全知道了。'],
        [
          0,
          [39, 40],
          '原笺',
          '不隐身了，得说两遍',
          '几分钟后，杰哥在英子那儿说，不隐身了。过了二十二秒，又强调一遍。看来这回，他是真想让她看见。'
        ],
        [
          5,
          [
            [
              '2026-12-21 01:35:10',
              '暖妹QWQ',
              '有没有隐身的超帝 路过的国王 婚前放纵的幻神 对爱执着的公爵 不说话的神秘人 给主播喂点吧~点吧~吧'
            ]
          ],
          '同题',
          '四象峰开榜寻人',
          '阿绿替暖妹喊人送礼物。从隐身的喊到不说话的，满堂贵客都点到了。诸位尽管藏好，钱袋子伸出来就行。'
        ],
        [
          6,
          [
            [
              '2026-12-21 01:35:45',
              '暖妹QWQ',
              '没有隐身的超帝 路过的国王 婚前放纵的幻神 对爱执着的公爵 不说话的神秘人 给主播喂点吧~点吧~吧'
            ]
          ],
          '对句',
          '一转眼，超帝没了',
          '阿绿问「有没有」。三十五秒后，CS哥照着抄了一遍，只把开头那个「有」去了。后头还有那么长一串，头两个字就把话说完了。没有。'
        ]
      ]
    ],
    [
      '温柔',
      '口称收剑，转身替人挡风',
      [
        [
          0,
          [26, 27, 28],
          '原笺',
          '一夜两句从头再来',
          '杰哥劝英子先睡一觉，别的事都放一放。再往下，他连着说了两遍「从头再来」。观微把灯往前挪了挪，照见前头还有两个字。「我们」。'
        ],
        [0, [45], '立誓', '温柔到此为止', '晚上十点零三分，杰哥亲口关了温柔模式。记下这个时辰，待会儿算算，他坚持了多久。'],
        [
          0,
          [86],
          '原笺',
          '换了个名字叫分摊火力',
          '还没到三个钟头，杰哥就说了，大家拿他开开玩笑也好，英子能少挨两句。原来温柔换了个名字，叫分摊火力。'
        ],
        [
          0,
          [46, 47],
          '原笺',
          '第三个钟头刚过',
          '三个钟头刚过，杰哥就让英子停一停，转过镜头「看看风景」。隔了四十秒，又补了后半句，「看看自己」。'
        ],
        [
          15,
          [3],
          '临帖',
          '飞笺带走一片风景',
          '到了晚上，御纸道人把这片风景送到了大舅哥的直播间。观微拿来跟杰哥的原话一对，去掉几个空格，一个字都没差。'
        ],
        [
          9,
          [['2026-12-21 20:00:17', '电饭宝OoO', '所以以后不会再温柔模式了']],
          '临帖',
          '小畅只学了前半招',
          '御纸道人劝人看风景。过了将近一个钟头，小畅在宝姐这儿宣布不再温柔。两个人凑在一起，倒着把杰哥那一晚演完了。'
        ],
        [
          17,
          [['2026-12-21 22:56:11', '涂涂吃饱了', 'bingo 看看风景 看看自己']],
          '同句',
          '苏少最喜欢最后一句',
          '轮到苏少，他只挑了最后一句送给涂涂。前面那一大段都舍得省，偏偏舍不得省掉开头那声 bingo。'
        ],
        [
          4,
          [['2026-12-22 12:52:37', 'zyz英梓', '这个反击有点过于温柔了 说好的不在温柔模式呢']],
          '接话',
          '徐哥来查岗',
          '杰哥难得回一回嘴，还是客客气气的。徐哥看不下去了，替大伙儿问了一句。说好的不再温柔呢？'
        ]
      ]
    ],
    [
      '号令',
      '军令急如火，所求一袋冰',
      [
        [
          0,
          [
            ['2026-12-07 01:24:23', 'zyz英梓', '你现在'],
            ['2026-12-07 01:24:24', 'zyz英梓', '立刻'],
            ['2026-12-07 01:24:27', 'zyz英梓', '去你房间'],
            ['2026-12-07 01:24:31', 'zyz英梓', '拿冰袋去'],
            ['2026-12-07 01:24:50', 'zyz英梓', '不然删牌子了 赶紧的']
          ],
          '原笺',
          '四道急令，要拿什么？',
          '杰哥连发四道急令。头三道喊得人直着急。到了第四道，总算知道要英子去拿什么了。冰袋。又过十九秒，连自己的粉丝牌都押上了。'
        ],
        [
          9,
          [['2026-12-21 16:39:38', '电饭宝OoO', '你现在!立刻!回去!打bot!不然我立马删牌子!']],
          '仿句',
          '迎仙峰改派差事',
          '小畅一口气喊完，连删粉丝牌这招也学会了。只是宝姐领到的差事变了。冰袋先放下，回去打游戏。'
        ],
        [
          12,
          [['2026-12-21 17:38:18', '暖妹QWQ', '我命令你！立刻！马上！去吃药！']],
          '同题',
          '听澜峰先交一整句',
          '一哥后来管自己叫外门弟子。诸位记一下他交卷的时辰，再看教这堂课的先生几时来。'
        ],
        [
          5,
          [0, 1],
          '明示',
          '四象峰开坛讲句式',
          '过了十一分五十一秒，阿绿才来教大伙儿，杰哥平时怎么下命令。先生刚写下祖师的名字，外门弟子的卷子都快干了。'
        ],
        [
          5,
          [2, 3, 4],
          '分句',
          '一帖药，分四道军令',
          '一哥一口气说完的话，阿绿分了四回说。从「我命令你」到「去吃药」，足足十四秒。够三军把马牵来，再牵回去。'
        ],
        [6, [1], '校字', '戒律堂只写五个字母', '大伙儿还在等暖妹回话，CS哥先提笔，把杰哥的英文名重写了一遍。往前翻翻阿绿那一行，差在哪儿？'],
        [5, [5], '接话', '一秒后，阿绿改好了', '只过了一秒，阿绿就把小写的 j 改成了大写的 J。还特地写了个「严谨的」，请戒律堂验收。'],
        [6, [0], '点睛', '药没开错，错在小写', '又过了几秒，CS 哥才说出规矩，头一个字母得大写。先生这回遇着同门了。话还没说完，卷子已经改对了。']
      ]
    ],
    [
      '易名',
      '旁人学一句，苏少改了名',
      [
        [0, [3], '原笺', '无名峰议名', '杰哥说「改个id吧」，想给自己起名叫英梓的小狗。这会儿还只是个主意。往下看，有人真把改名卡用上了。'],
        [9, [2], '招徒', '迎仙峰开门收人', '小畅在宝姐这儿替杰哥招人。留神看，开头那个 j 是小写。一个多钟头后，CS哥就要去暖妹那儿给大伙儿补这堂课了。'],
        [
          12,
          [['2026-12-21 19:57:34', '易惜文O', '群里统一改名jered']],
          '倡议',
          '一哥传来易名帖',
          '一哥提议，群里的人都改叫 Jered。真照他这么办，往后先生点一次名，全堂都得答到。'
        ],
        [
          17,
          [['2026-12-21 20:14:22', '涂涂吃饱了', '我改个id吧，涂涂的小狗']],
          '仿句',
          '涂涂席前，先试半句',
          '苏少先在涂涂这儿试了个新名字，涂涂的小狗。再往落款上一瞧，还是旧名。'
        ],
        [
          6,
          [4],
          '拟名',
          '戒律堂已拟好门号',
          '第二天下午，CS哥连名字都替苏少拟好了。后来苏少真改了名。CS哥这几个字，连中间那道横线都没用上。'
        ],
        [
          17,
          [0],
          '旧署',
          '万宝阁递出改名帖',
          '苏少又拟了个名字，暖子的小狗。七天前杰哥那句「串到极致」，这回也补齐了。诸位记住这张帖子的落款，待会儿还认得出来吗？'
        ],
        [
          17,
          [1, 2],
          '新署',
          '金阙峰换了落款',
          '一分四十九秒，落款换了。又过了十二分零二秒，苏少说叫不出口。我替他数了数，「汪汪难以启齿啊」前头这两个字，按理也该算。'
        ],
        [
          17,
          [4, ['2026-12-24 13:09:53', '叫我好姑娘吧', '阉割版，后面还有三个叫声，说不出']],
          '出师',
          '赐印金阙，三声缓交',
          '两分多钟后，落款已换回了老名字。隔了两天，苏少又给大鹅送去同一句话。正文里是小狗，落款还是猴。观微提笔，准苏少出师，掌万宝阁。只是账上那三声，按他说的，一声没叫。按他写的，还差一声。'
        ]
      ]
    ]
  ];
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => media.matches || document.documentElement.classList.contains('still');
  const names = ['千年黑丝猴族Ooso', '暖子的小狗Ooso'];
  let modal, chapter, index, leaf, auto, timer, clock, counting, observer;
  const find = (sel) => modal.querySelector(sel);
  const steps = () => scrolls[chapter][2];
  const allSteps = scrolls.reduce((total, s) => total + s[2].length, 0);
  const last = () => index === steps().length - 1;
  const end = () => last() && chapter === scrolls.length - 1;
  const newName = () => chapter === 5 && index === 6;
  function entries([i, refs]) {
    return refs.map((x) => (Array.isArray(x) ? { t: x[0], r: x[1], m: x[2] } : people[i].tags[x]));
  }
  function make() {
    modal = document.createElement('dialog');
    modal.id = 'jmLineage';
    modal.setAttribute('aria-labelledby', 'jmLinTitle');
    modal.innerHTML = `
 <div class="linMast">
 <h2 id="jmLinTitle"><svg aria-hidden="true"><use href="#crest"/></svg>杰语传承大典</h2>
 <span>六脉传灯　·　${hanNumber(allSteps)}折</span>
 <button data-lin="close" autofocus aria-label="合卷退出" title="合卷退出">${icon('cross')}</button>
 </div>
 <div class="linPage" tabindex="0" role="region" aria-label="本脉原笺与评语">
 <div class="linPaths" role="group" aria-label="选择传承一脉">${scrolls.map(([name], i) => `<button data-vein="${i}"><small>${numeral(i)}</small>${name}</button>`).join('')}</div>
 <div class="linStage">
 <div class="linGuide"><b></b><span>点头像查看原笺</span></div>
 <div class="linHills" role="group" aria-label="金线循时序，点选人物翻至该折"></div>
 </div>
 <div class="linSheet"></div>
 <p class="linDisclaimer">观微依时辰排好原笺，且看一句话过几回手，能变出多少花样。说得像，未必真拜过师。</p>
 </div>
 <div class="linFoot">
 <button data-lin="prev" aria-label="上一折" title="上一折（←）">${icon('icon-back')}<span>上折</span></button>
 <button data-lin="replay" title="从本脉首折重看">重看本脉</button>
 <button data-lin="auto" aria-pressed="false">连读</button>
 <button data-lin="next" title="下一折（→）"></button>
 </div>
 <div class="linReader" role="status" aria-live="polite" aria-atomic="true"></div>`;
    document.body.appendChild(modal);
    // 接手滚动阅读时停在这一折，避免未读完就跳到下一页。
    const readManually = () => {
      if (!auto) return;
      auto = false;
      clearTimeout(timer);
      updateControls();
    };
    for (const type of ['wheel', 'touchmove'])
      find('.linPage').addEventListener(type, readManually, { passive: true });
    modal.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) {
        if (e.target === modal) {
          const rect = modal.getBoundingClientRect();
          if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
            modal.close();
        }
        return;
      }
      if (button.hasAttribute('data-vein')) return turn(+button.dataset.vein, 0);
      if (button.hasAttribute('data-ink')) return turn(chapter, +button.dataset.ink);
      switch (button.dataset.lin) {
        case 'close':
          modal.close();
          break;
        case 'prev':
          advance(-1);
          break;
        case 'next':
          advance(1);
          break;
        case 'replay':
          turn(chapter, 0);
          break;
        case 'auto':
          if (end()) return turn(0, 0, true);
          auto = !auto;
          updateControls();
          schedule();
          break;
        case 'reveal':
          unveil();
          break;
      }
    });
    modal.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return;
      if (['PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) readManually();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        advance(e.key === 'ArrowRight' ? 1 : -1);
      }
    });
    modal.addEventListener('close', () => {
      if (modal.open) return;
      stop();
      auto = false;
      observer.disconnect();
      media.removeEventListener('change', pause);
      document.removeEventListener('visibilitychange', pause);
      document.dispatchEvent(new CustomEvent('jm:end', { detail: 'lineage' }));
    });
    observer = new MutationObserver(() => {
      if (still()) pause();
    });
  }
  function stop() {
    clearTimeout(timer);
    clearInterval(clock);
    counting = false;
  }
  function pause() {
    if (!modal.open) return;
    if (document.hidden || still()) {
      auto = false;
      if (counting) unveil();
      else {
        stop();
        updateControls();
      }
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (!auto || end() || counting || document.hidden || !modal.open) return;
    const page = find('.linPage'), sheet = find('.linSheet');
    const n = sheet.textContent.length;
    const advancePage = () => {
      if (!auto || !modal.open || document.hidden) return;
      const rest = sheet.offsetTop + sheet.offsetHeight - page.scrollTop - page.clientHeight;
      if (rest > 2) {
        page.scrollTop += Math.min(rest + 8, Math.ceil(page.clientHeight * .72));
        timer = setTimeout(advancePage, 5200);
      } else advance(1, true);
    };
    timer = setTimeout(advancePage, Math.min(18000, Math.max(6900, n * 75)));
  }
  function updateControls() {
    find('[data-lin="prev"]').disabled = !chapter && !index;
    const run = find('[data-lin="auto"]');
    run.setAttribute('aria-pressed', String(auto));
    run.textContent = end() ? '从头连读' : auto ? '暂停连读' : '连读';
    const next = find('[data-lin="next"]');
    next.innerHTML =
      (counting ? '揭晓' : end() ? '重展全卷' : last() ? '下脉 · ' + scrolls[chapter + 1][0] : '下折') +
      icon('arrow');
    next.setAttribute(
      'aria-label',
      counting ? '跳至新名揭晓' : end() ? '重展全卷' : last() ? next.textContent : '下一折'
    );
  }
  function advance(delta, run = false) {
    if (delta > 0 && counting) return unveil();
    if (delta < 0 && index === 0) {
      if (!chapter) return;
      return turn(chapter - 1, scrolls[chapter - 1][2].length - 1);
    }
    if (delta > 0 && last()) return turn(end() ? 0 : chapter + 1, 0, run);
    turn(chapter, index + delta, run);
  }
  function turn(c, k, run = false, opening = false) {
    stop();
    const changed = opening || chapter !== c;
    chapter = c;
    index = k;
    auto = run && !end();
    leaf = steps()[index];
    modal
      .querySelectorAll('[data-vein]')
      .forEach((button, n) => button.setAttribute('aria-pressed', String(n === chapter)));
    find('.linGuide b').textContent = scrolls[chapter][1];
    paint(changed);
    if (newName() && !still()) countDown();
    else unveil();
    if (opening) find('.linPage').scrollTop = 0;
    else if (counting) fitLetter();
    if (modal.open && !modal.contains(document.activeElement))
      find('[data-lin="next"]').focus({ preventScroll: true });
  }
  function fitLetter() {
    const page = find('.linPage'), sheet = find('.linSheet'), paths = find('.linPaths');
    // 矮屏优先露出原笺和观微批曰，长笺始终从标题读起。
    const top = sheet.offsetTop - (getComputedStyle(paths).position === 'sticky' ? paths.offsetHeight : 0) - 6;
    // 头像本身也是选页按钮，翻折时不把它们截成半张脸。
    page.scrollTop = page.scrollHeight - page.clientHeight >= top ? top : 0;
  }
  // 画像的中心沿两列山脊错落排布，大小屏共享同一条墨线。
  function paint(changed) {
    const hills = find('.linHills');
    const nodes = steps().map((_, n) => [100 + (800 * n) / (steps().length - 1), n % 2 ? 114 : 42]);
    const stroke = nodes.slice(1).map(([x, y], n) => {
      const [u, v] = nodes[n];
      const mid = (u + x) / 2;
      return 'M' + u + ' ' + v + 'C' + mid + ' ' + v + ' ' + mid + ' ' + y + ' ' + x + ' ' + y;
    });
    if (changed) {
      hills.innerHTML =
        `
   <svg aria-hidden="true" viewBox="0 0 1000 180" preserveAspectRatio="none">
   <path class="linNext" d="${stroke.join(' ')}"/>
   <path class="linGone"/><g></g>
   </svg>` +
        steps()
          .map(([i, , kind, title], n) => {
            const p = people[i],
              [x, y] = nodes[n];
            const label = '第' + hanNumber(n + 1) + '折 · ' + p.title + ' · ' + title;
            return `<button data-ink="${n}" style="left:${x / 10}%;top:${y / 1.8}%" aria-label="${esc(label)}" title="${esc(label)}">
       <span class="linPortrait">${pic(i)}</span><b>${esc(p.title)}</b></button>`;
          })
          .join('');
    }
    const line = hills.querySelector('.linGone');
    const active = hills.querySelector('g');
    line.setAttribute('d', stroke.slice(0, Math.max(0, index - 1)).join(' ') || 'M0 0');
    active.innerHTML = index
      ? `<path class="linWriting" pathLength="1" d="${stroke[index - 1]}"/><path class="linSpark" pathLength="1" d="${stroke[index - 1]}"/>`
      : '';
    hills.querySelectorAll('button').forEach((b, n) => {
      b.setAttribute('aria-pressed', String(n === index));
      b.classList.toggle('linAhead', n > index);
    });
  }
  function counter() {
    return `<small class="linPlace">${esc(scrolls[chapter][0])}　${index + 1} / ${steps().length}</small>`;
  }
  function countDown() {
    counting = true;
    const first = entries(steps()[index - 1])[0],
      next = entries(leaf)[0];
    const span = (Date.parse(next.t.replace(' ', 'T')) - Date.parse(first.t.replace(' ', 'T'))) / 1000;
    find('.linSheet').innerHTML = `<article class="linClock">
 ${counter()}
 <h3>猜猜苏少改成了什么名</h3>
 <span>两笺相隔 ${span} 秒 · 五秒快放</span>
 <strong aria-hidden="true">${span}</strong>
 <div class="linWatch"><span>${first.t.slice(11)}</span><i></i><span>${next.t.slice(11)}</span></div>
 <button data-lin="reveal">揭晓新名字 ${icon('arrow')}</button>
 </article>`;
    find('.linReader').textContent = '苏少两笺相隔' + span + '秒，五秒后见新落款。';
    updateControls();
    const start = performance.now();
    clock = setInterval(() => {
      if (!modal.open) {
        stop();
        return;
      }
      const ratio = Math.min(1, (performance.now() - start) / 5000);
      find('.linClock strong').textContent = Math.ceil(span * (1 - ratio));
      if (ratio === 1) unveil();
    }, 45);
  }
  function unveil() {
    const revealFocus = document.activeElement === find('[data-lin="reveal"]');
    stop();
    const [i, , kind, title, note] = leaf;
    const p = people[i];
    const rows = entries(leaf);
    const day = rows[0].t.slice(5, 10);
    const oneDay = rows.length > 1 && rows.every((q) => q.t.slice(5, 10) === day);
    const heading = p.title + ' · ' + (p.abode || p.mountain);
    const signed = chapter === 5 && index >= 5;
    const signature = signed
      ? `<div class="linSignature"><small>${index === 7 ? '两日后署名' : '当时署名'}</small><b>${names[index === 6 ? 1 : 0]}</b>${newName() ? '<strong>两笺相隔 109 秒</strong>' : ''}</div>`
      : '';
    const relevant = rows
      .map(
        (q) => `<div class="linWord${oneDay ? ' linTimed' : ''}">
 ${inkTime(q.t, {short:true, showDate:!oneDay})}
 <blockquote>${esc(q.m)}</blockquote>
 </div>`
      )
      .join('');
    find('.linSheet').innerHTML = `<article class="linLetter">
 <div class="linHeading"><b>${kind}</b><h3>${title}</h3>${counter()}</div>
 <div class="linProvenance"><b>${esc(heading)}</b><span>${esc(rows[0].r)} · ${oneDay ? esc(day) + ' · ' : ''}原笺</span></div>
 ${signature}
 ${relevant}
 <div class="linNotes"><b>${end() ? '出师判语' : '观微批曰'}</b><p>${note}</p></div>
 </article>`;
    find('.linReader').textContent = [
      scrolls[chapter][0],
      '第' + hanNumber(index + 1) + '折',
      title,
      heading,
      ...rows.map((q) => q.r + ' ' + q.t + ' ' + q.m),
      '观微批曰，' + note
    ].join('。');
    updateControls();
    fitLetter();
    if (revealFocus) find('[data-lin="next"]').focus({ preventScroll: true });
    schedule();
  }
  window.JMLineage = {
    open(name) {
      if (!modal) make();
      if (!modal.open) {
        modal.showModal();
        document.addEventListener('visibilitychange', pause);
        media.addEventListener('change', pause);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      }
      const c = scrolls.findIndex(([label]) => label === name);
      turn(Math.max(0, c), 0, false, true);
    },
    close() {
      if (modal?.open) modal.close();
    }
  };
})();

;
/* scripts/simulator.js */
(() => {
  'use strict';

  // 六位依次为深情、嘴硬、隐身、忠诚、尊严、杰化。每折每项 0–4 分，结局按满分折算。
  // 情节、选项与评语均为戏作。实录只认名册中的永久引文编号。
  const traits = ['深情', '嘴硬', '隐身', '忠诚', '尊严', '杰化程度'];
  const chapters = [
    {
      place: '啸月台',
      name: '月下问心',
      art: 'tower',
      line: '今晚英子没怎么说话。刚在啸月台坐下，就轻轻叹了口气。换你当杰哥，第一句说什么？',
      choices: [
        ['别难过了', '安慰得很稳。英子点了点头，问你今日值守山门，这四个字已经说了几回？', '100141', 'soft', '460'],
        [
          '刷一发火箭',
          '纸火箭上了天，账房长舒一口气。你这一招，先哄好了管钱的。',
          '200322',
          'rocket',
          '107263',
          '纸上财神'
        ],
        [
          '你别慌，大不了我们从头再来',
          '她才叹了口气，你借着劝人的工夫，就把两个人合称「我们」了。',
          '400444',
          'pair',
          '413',
          '两字成双'
        ],
        [
          '主人晚安　汪汪汪',
          '人家才叹了口气，你连物种都选好了。守夜的师兄收了梆子，今晚打更就靠你了。',
          '300404',
          'bark',
          '90',
          '一吠入门'
        ],
        [
          '披上隐身衣，先看看再说',
          '你在屏风后头急得直转圈。只记得隐去身形，忘了地上那条摇来摇去的影子。',
          '224333',
          'hide',
          '103673'
        ]
      ]
    },
    {
      place: '水牛渡',
      name: '再添一字',
      art: 'tea',
      line: '昨天你托牛姐给英子送了杯咖啡。今天照旧，连捎的话也差不多，只多了一个字。你填哪个？',
      puzzle: '372',
      choices: [
        ['没', '你这杯咖啡是来赔礼的，还是来讨清白的？牛姐看了三遍，请你先统一口径。', '140131', 'ink', '372'],
        [
          '又',
          '一杯咖啡能瞒过姓名，一个「又」字却交代了前科。牛姐不必报你名号，照读即可。',
          '412424',
          'again',
          '372',
          '一字露馅'
        ],
        ['才', '说昨晚才惹的。牛姐翻开昨日那张单子，问你前一杯算不算预付。', '230232', 'cup', '372'],
        [
          '也',
          '一个「也」字，牛姐停了笔。昨晚还有哪位同门？你这封赔罪书，怎么写出了个同案犯？',
          '124211',
          'hide',
          '372'
        ]
      ]
    },
    {
      place: '无影阁',
      name: '此地无人',
      art: 'veil',
      line: '你隐着身，在贵宾席上坐了两个时辰。忽然听人说，这儿连个人影都没有。你打算怎么证明席上有人？',
      choices: [
        [
          '举手作证，譬如在下',
          '你一开口，所有人都信了，刚才确实有人隐身。可惜现在没了。',
          '234424',
          'hand',
          '111946',
          '隐身自首'
        ],
        [
          '一声不响，把屏风扶稳',
          '十年磨一剑，出鞘竟无声。此法天下第一，唯一的遗憾是没人见过你使。',
          '114341',
          'hide',
          '103673',
          '举世无名'
        ],
        [
          '先说我不隐身了，再说一遍',
          '头一句让她看见你。第二句让她看清你没隐身。阁下修的原来是显形术。',
          '241313',
          'ink',
          '787'
        ],
        [
          '问她，你怎么知道我在？',
          '藏了两个时辰，原来就在等这一刻。满堂无人认得，偏有一人认得。',
          '423434',
          'pair',
          '554',
          '独你知我'
        ]
      ]
    },
    {
      place: '落霞渡',
      name: '镜里山河',
      art: 'sky',
      line: '半边天都让晚霞映红了，英子还低着头，一封接一封地读信。你借来一面千里镜，想让她看看什么？',
      choices: [
        [
          '看看我，新练的剑舞',
          '好剑法！第一招叫长河落日。等你收剑，太阳果然已经下山了。',
          '110141',
          'star',
          '110076'
        ],
        [
          '先看风景，再看看自己',
          '好一面镜子。正着照，能夸这满山的霞光。翻过来，下一句夸谁都不用你开口。',
          '400444',
          'sun',
          '1204',
          '借景藏情'
        ],
        [
          '看看榜一，拿他打趣',
          '榜一送了三发火箭，没能让她抬头。你拿榜一开了句玩笑，她倒抬头笑了。榜一问你，咱俩这算不算合送？',
          '142233',
          'ink',
          '1737'
        ],
        [
          '我躲到镜外，替她挡风',
          '你藏得真好。半边身子都在画外，手还在画里给人遮风。',
          '414433',
          'hide',
          '118845'
        ]
      ]
    },
    {
      place: '灵兽堂',
      name: '尾巴归谁',
      art: 'dog',
      line: '灵兽堂点名。堂主翻开名册，发现右下角多了只小狗。他朝你这边喊了声「过来」。你怎么答？',
      choices: [
        [
          '谁家的？我替他问问',
          '查来查去，狗牌是自己的。你赶紧把牌翻过来，背面还刻着「试探」。',
          '242213',
          'ink',
          '1582'
        ],
        ['先把右下角那只去掉吧', '右下角空了，左上角贵宾席还有一只。你这一手，叫挪窝。', '144223', 'hide', '364'],
        [
          '认领。顺便把我的名字也改了',
          '旁人改名只换三个字。你改个名字，连户主都一并填上了。',
          '300414',
          'bark',
          '20',
          '自带狗牌'
        ],
        [
          '汪汪汪！明日再来当值',
          '养一只寻常小狗还得管饭。你这只会自己记账，到点下值，还给明日排了班。',
          '400404',
          'bark',
          '232',
          '按时摇尾'
        ]
      ]
    },
    {
      place: '闭关洞',
      name: '封心大典',
      art: 'ink',
      line: '你当众宣布，从今往后，温柔模式一律关掉。封条上的朱砂还没干，帘后有人叹了口气。怎么办？',
      choices: [
        [
          '不许叹气',
          '四个字，半句命令，半句心疼。那张封条倒没白写，撕下来正好给人扇风。',
          '440424',
          'ink',
          '460',
          '铁嘴棉心'
        ],
        [
          '替她把明日要办的事理好，悄悄放下',
          '温柔果然没开口。它连夜做了一张表，还知道把要紧的排在头一行。',
          '424443',
          'hide',
          '118823'
        ],
        [
          '我说到做到，封到明早',
          '牛姐把你那张封条抄下来，贴到了茶寮门上。反正你俩都是今晚打烊，明早照常开张。',
          '140142',
          'cup',
          '1077'
        ],
        ['请个道友替我驱散魅惑', '法师问你中了多久。你说先别驱，让我再待一会儿。', '220212', 'star', '56']
      ]
    },
    {
      place: '山门外',
      name: '去而复返',
      art: 'snow',
      line: '入了夜，外头只有九度。你跟英子说了句「我走了」。才过十三秒，手又摸到了传音符。还要写点什么吗？',
      choices: [
        [
          '都走到这儿了，就不写了',
          '说走就走，脚下生风。正道仙门连夜来函，问你肯不肯转个门派。',
          '004141',
          'hide',
          '491',
          '真能走啊'
        ],
        [
          '夜里凉，跳完早些歇',
          '人还在下山，叮嘱已经上山了。守门的拦住你，刚才跑回去那位，用的也是你的腰牌啊。',
          '410442',
          'soft',
          '411'
        ],
        [
          '你慢慢跳，我走了',
          '十三秒，一去一回。论轻功你排第二，第一是你说完「我走了」便飞回来的心。',
          '340414',
          'pair',
          '492',
          '十三秒轻功'
        ],
        [
          '没走，我在研究宇宙',
          '这理由好大。观微借你的千里镜看了一眼，漫天星斗都暗着，独有啸月台一盏灯。',
          '244223',
          'star',
          '119499'
        ]
      ]
    },
    {
      place: '问星台',
      name: '一生之运',
      art: 'sky',
      line: '天快亮了。司命翻开命簿，说你这辈子的运气只剩最后一点了。留着抽签，还是另有用处？',
      choices: [
        [
          '留给自己，明日还要过日子',
          '难得。别人来问情，你来问明日几时开饭。山门的米缸总算有人惦记了。',
          '100141',
          'cup',
          '117706',
          '人间清醒'
        ],
        [
          '运气早就用在遇见某个人了',
          '司命找遍三界的姻缘簿，没找到那个人的姓名。你把「某」字念得太轻，满座却都听明白了。',
          '412444',
          'fate',
          '223',
          '一运倾城'
        ],
        [
          '不求签，只愿她天天开心',
          '人家求签总要问个归期。你把签筒轻轻一放，只替她求了个好天气。',
          '404444',
          'sun',
          '118922',
          '无字上签'
        ],
        [
          '当然是抽签。顺便问问她睡了没',
          '司命只许你问一件事。你把签推了回去，先问她那件。',
          '341323',
          'soft',
          '119513'
        ]
      ]
    }
  ];
  const cn = '一二三四五六七八九十';
  const badges = chapters.flatMap((c) => c.choices.map((o) => o[5]).filter(Boolean));
  const awards = progressSlot('jiemen.sim.v1');
  const record = { best: 0, medals: [] };
  let saved = true;
  function readAwards() {
    awards.sync((old) => {
      record.medals = Array.isArray(old?.medals) ? badges.filter((b) => old.medals.includes(b)) : [];
      record.best = Number.isFinite(old?.best) ? Math.min(100, Math.max(0, old.best)) : 0;
    });
  }

  const dlg = document.createElement('dialog');
  dlg.id = 'jmSim';
  dlg.setAttribute('aria-label', '杰学模拟器');
  const tower = archive.heroines.find((s) => s.place === '啸月台')?.preview || 'assets/啸月台.png';
  dlg.style.setProperty('--tower', 'url("' + new URL(jmAsset(tower), document.baseURI).href + '")');
  document.body.append(dlg);
  const history = [];
  let turn = 0;
  // 回目进度与成就分开，重开一局不抹掉旧勋章。turn 用于区分揭晓中与已翻页。
  const progress = progressSlot('jiemen.sim.progress.v1');
  const edition = progressVersion(chapters.map((c) => c.choices.map(([label, , points, , id]) => [label, points, id])));
  let progressSaved = true;
  function restore(old) {
    turn = history.length = 0;
    if (
      old?.edition === edition &&
      Array.isArray(old.ids) && old.ids.length <= chapters.length &&
      Number.isInteger(old.turn) && old.turn >= 0 &&
      (old.ids.length === old.turn || old.ids.length === old.turn + 1) &&
      old.ids.every((id, i) => Number.isInteger(id) && id >= 0 && id < chapters[i].choices.length)
    ) {
      history.push(...old.ids);
      turn = old.turn;
    }
  }
  function saveProgress() {
    progressSaved = progress.save(history.length ? { edition, turn, ids: history } : null);
  }
  const entries = () => history.map((n, i) => chapters[i].choices[n]);
  const scores = () => {
    const choices = entries();
    return traits.map((_, i) =>
      Math.round((100 * choices.reduce((sum, c) => sum + Number(c[2][i]), 0)) / (4 * chapters.length))
    );
  };
  const earned = () =>
    entries()
      .map((c) => c[5])
      .filter(Boolean);
  function graduate() {
    readAwards();
    record.best = Math.max(scores()[5], record.best);
    record.medals = [...new Set([...record.medals, ...earned()])];
    saved = awards.save(record);
  }
  function verdict([heart, mouth, cloak, loyal, dignity, level]) {
    if (level >= 97) return ['一代杰帝', '此后山门不必再刻碑，拓下你的手书便是。'];
    if (level >= 80) return ['半步杰帝', '只差半步便能飞升。你说不急，等她道过晚安。'];
    if (cloak >= 55) return ['无影真君', '隐去一身容易，隐去一句关心很难。'];
    if (mouth >= 52) return ['铁嘴仙尊', '嘴上封山风雪横，心头偏有一灯明。'];
    if (loyal >= 75 && dignity < 55) return ['护山灵犬', '任他剑气扫千军，摇尾迎人独有君。'];
    if (heart >= 60) return ['问情真人', '半句相思寄晚霞，满山红到那人家。'];
    if (dignity >= 75) return ['清醒散仙', '满堂摇尾讨人欢，独坐清风整道冠。'];
    return level >= 45
      ? ['入室杰徒', '心法新抄墨未干，杯边添「又」已不难。']
      : ['山外过客', '清风两袖过溪桥，半点相思不肯招。'];
  }
  function original(id) {
    const q = getRef('0-' + id);
    return inkQuote('杰哥 · 原笺', q.r, q.t, q.m, 'jsmRecord');
  }
  function sceneLine(scene) {
    let intro = scene.line;
    if (turn === 2 && history[0] === 4)
      intro = '从啸月台到无影阁，你一路都隐着身。现在有人说，贵宾席上压根儿就没人。你怎么证明自己一直都在？';
    if (turn === 4 && history[0] === 3)
      intro = '你在啸月台叫的那三声，灵兽堂也听见了。堂主指着名册右下角的小狗问，画的是你吧？';
    if (turn === 5 && history[1] === 1)
      intro = '牛姐把那个「又」字念得格外响。你下定决心，要把这颗心封起来。封条上的朱砂还没干，帘后就传来一声叹息……';
    if (turn === 7 && history[6] === 0)
      intro = '你还真就一句话也没再写。出了山门，司命问你，这辈子剩下的最后一点运气，你想拿来换什么？';
    const puzzle = scene.puzzle
      ? `<p class="jsmBlank">${esc(getRef('0-' + scene.puzzle).m).replace('又', '<b aria-label="空缺一字">？</b>')}</p>`
      : '';
    return `<p class="jsmIntro">${intro}</p>${puzzle}`;
  }
  const artWords = {
    soft: '莫愁',
    pair: '同心',
    hide: '隐',
    bark: '汪',
    again: '又',
    cup: '茶',
    ink: '落笔',
    hand: '在下',
    star: '星',
    sun: '晴',
    fate: '缘',
    rocket: '冲霄'
  };
  function flourish(effect, word) {
    const paw = `<svg viewBox="0 0 40 40" fill="currentColor"><ellipse cx="6" cy="17" rx="4" ry="6" transform="rotate(-20 6 17)"/><ellipse cx="15" cy="10" rx="4.5" ry="6.5"/><ellipse cx="25" cy="10" rx="4.5" ry="6.5"/><ellipse cx="34" cy="17" rx="4" ry="6" transform="rotate(20 34 17)"/><path d="M8 28Q20 7 32 28Q37 40 22 35Q20 34 18 35Q3 40 8 28"/></svg>`;
    const rocket = `<svg viewBox="0 0 64 110" fill="currentColor"><path fill="#c45232" d="M22 45 11 66V83L32 70 53 83V66L42 45Z"/><path d="M32 5Q52 29 42 68H22Q12 29 32 5Z"/><path fill="#c45232" d="M32 5Q39 13 42 24H22Q25 13 32 5Z"/><circle cx="32" cy="38" r="7" fill="#173b3f" stroke="#c45232" stroke-width="3"/><path class="jsmJet" d="M23 73Q23 86 32 104Q41 86 41 73Z" fill="#ef9c39"/><path d="M28 73Q28 85 32 92Q36 85 36 73Z" fill="#ffffb5"/></svg>`;
    const sparks = Array.from(
      { length: 12 },
      (_, j) => `<i style="--a:${j * 30}deg;--d:${(j % 3) * 65}ms"></i>`
    ).join('');
    const symbol = effect === 'rocket' ? rocket : effect === 'bark' ? paw.repeat(3) : word;
    return `<div aria-hidden="true" class="jsmSpell jsm-${effect}"><div class="jsmFlare"></div><div class="jsmSparks">${sparks}</div><strong>${symbol}</strong></div>`;
  }
  function stage(scene, choice) {
    let mark = '',
      name = scene.name,
      note = scene.place;
    if (choice) {
      const effect = choice[3];
      const word = scene.puzzle ? choice[0] : effect === 'pair' && turn === 0 ? '我们' : artWords[effect];
      mark = flourish(effect, word);
      name =
        choice[5] ||
        {
          ink: '落笔成章',
          hide: '隐去身形',
          star: '星河一转',
          soft: '春风入帘',
          cup: '杯中有戏',
          pair: '心意相通'
        }[effect] ||
        '尘埃落定';
      note = choice[5] ? '此行成就' : scene.place + ' · 后话';
    }
    return `<div class="jsmStage jsm-bg-${scene.art}${choice ? ' jsmAfter' : ''}"><div class="jsmStageText"><small>${note}</small><h2 tabindex="-1">${name}</h2></div>${mark}</div>`;
  }
  function question(scene) {
    return (
      stage(scene) +
      `<div class="jsmBody">${sceneLine(scene)}
      <div class="jsmChoices${scene.puzzle ? ' jsmChars' : ''}">${scene.choices.map(([label], i) => `<button data-sim-choice="${i}"><span>${'甲乙丙丁戊'[i]}</span>${label}${scene.puzzle ? '' : icon('arrow')}</button>`).join('')}</div>
      <p class="jsmHint">本局纯属戏作，不会发言或送礼</p></div>`
    );
  }
  function response(scene, choice) {
    let text = choice[1];
    if (turn === 4 && history[0] === 3 && history[4] === 2)
      text = '啸月台报了三声到，灵兽堂又补了姓名。如今风吹狗牌响，满山都知道你在。';
    if (turn === 6 && history[2] === 0 && history[6] === 2)
      text = '隐身时自己报到，告辞时自己挽留。你一个人坐在席上，硬是凑齐了主客双方。';
    const before = turn === 1 && history[turn] === 1 ? '308' : turn === 6 && history[turn] === 2 ? '491' : null;
    const after = choice[4] === '111946' ? '111947' : null;
    return (
      stage(scene, choice) +
      `<div class="jsmBody">
      <p class="jsmChosen"><span>${scene.puzzle ? '你填' : '你选'}</span>${choice[0]}</p>
      <div class="jsmVerdict"><h3>观微批曰</h3><p>${text}</p></div>
      ${before ? original(before) : ''}${original(choice[4])}${after ? original(after) : ''}
    </div>`
    );
  }
  function finale() {
    const stats = scores(),
      [title, comment] = verdict(stats),
      medals = earned();
    return `<div class="jsmStage jsm-bg-sky jsmFinal">
       <div class="jsmStageText"><small>${cn[chapters.length - 1]}折修行 · 获封</small><h2 tabindex="-1">${title}</h2></div>
       <div class="jsmGrade"><strong>${stats[5]}</strong><span>杰化程度</span></div>
     </div><div class="jsmBody"><p class="jsmIntro">${comment}</p>
       <div class="jsmStats">${traits.map((trait, i) => `<div><div>${trait}<b>${stats[i]}</b></div><span><i style="--result:${stats[i]}%"></i></span></div>`).join('')}</div>
       <h3>此行成就 <small>· 本机最高杰化 ${record.best}</small></h3>
       <div class="jsmMedals">${medals.map((m) => `<span>${m}</span>`).join('') || '这回没拿到成就，下次试试别的选项。'}</div>
       <details><summary>成就簿　${record.medals.length} / ${badges.length}</summary>
         ${chapters
           .map(
             (scene, i) =>
               `<div class="jsmLedger"><strong>${scene.name}</strong><div>${scene.choices
                 .filter((c) => c[5])
                 .map((c) => `<span>${record.medals.includes(c[5]) ? '◆ ' + c[5] : '◇ 待寻'}</span>`)
                 .join('')}</div></div>`
           )
           .join('')}
         <p class="jsmHint">${saved ? '成就与最高分记在本机，重开仍在。' : '未能保存成就与最高分。'}</p>
       </details>
       <details><summary>回顾这${cn[chapters.length - 1]}折</summary>
         ${entries()
           .map(
             (choice, i) =>
               `<div class="jsmReview"><h3>${chapters[i].name} · ${choice[0]}</h3>${original(choice[4])}</div>`
           )
           .join('')}
         <p class="jsmHint">每一折都给六项表现打分，每项最多四分。最后换算成百分制。「杰化程度」越高，说明你越像杰哥。</p>
       </details>
       <div class="jsmSaveMsg" role="status"></div>
     </div>`;
  }
  function draw() {
    const done = turn === chapters.length,
      scene = chapters[turn],
      choice = done ? null : scene.choices[history[turn]];
    const panel = done ? finale() : choice ? response(scene, choice) : question(scene);
    const restart = !done && history.length
      ? `<details class="jsmRestart"><summary>重新开始<span>${progressSaved ? '进度已存于本机' : '进度仅在本页保留'}</span></summary>
          <button data-sim-retry>清空本局，从第一折重来 ${icon('arrow')}</button></details>`
      : '';
    const foot = done
      ? `<button data-sim-retry>再玩一局</button><button class="jsmAction" data-sim-save>下载战绩海报</button>`
      : choice
        ? `<span>杰化程度 <b>${scores()[5]}</b></span><button class="jsmAction" data-sim-next>${turn === chapters.length - 1 ? '揭晓称号' : '下一折'} ${icon('arrow')}</button>`
        : '';
    dlg.innerHTML = `<div class="jsmTop"><strong>${icon('cast')}杰学模拟器</strong><span>${done ? '修行结算' : `第${cn[turn]}折 / 共${cn[chapters.length - 1]}折`}</span><button data-sim-close aria-label="关闭杰学模拟器">${icon('cross')}</button></div>
      <div class="jsmTrack" aria-hidden="true"><i style="width:${(100 * history.length) / chapters.length}%"></i></div>
      <div class="jsmPage">${panel}${restart}</div>
      ${foot ? `<div class="jsmFoot">${foot}</div>` : ''}`;
    dlg.querySelector('h2').focus({ preventScroll: true });
  }
  dlg.addEventListener('click', (e) => {
    e.stopPropagation();
    const button = e.target.closest('button');
    if (!button) return;
    const d = button.dataset;
    if ('simClose' in d) return dlg.close();
    if ('simSave' in d) return exportPoster(button);
    if (progress.sync(restore)) {
      readAwards();
      draw();
      const notice = document.createElement('p');
      notice.className = 'jsmHint';
      notice.setAttribute('role', 'status');
      notice.textContent = '另一页已更新本局，请从新进度继续。';
      dlg.querySelector('.jsmPage').prepend(notice);
      return;
    }
    if ('simRetry' in d) {
      turn = history.length = 0;
    } else if ('simChoice' in d && turn === history.length) {
      history.push(Number(d.simChoice));
    } else if ('simNext' in d && turn < history.length) {
      turn++;
      if (turn === chapters.length) graduate();
    } else return;
    saveProgress();
    draw();
  });
  dlg.addEventListener('keydown', (e) => {
    e.stopPropagation();
  });
  dlg.addEventListener('close', () => {
    document.dispatchEvent(new CustomEvent('jm:end', { detail: 'sim' }));
  });
  window.JMSim = {
    open() {
      if (dlg.open) return;
      progress.sync(restore);
      readAwards();
      draw();
      dlg.showModal();
      dlg.querySelector('h2').focus({ preventScroll: true });
    }
  };

  // 全部用本地路径、文字与形状作画，离线打开时也能导出无跨域污染的 PNG。
  function paintPoster() {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1520;
    const c = canvas.getContext('2d');
    const gold = '#f0c480',
      cream = '#fff2d0',
      green = '#97d9c6';
    const fonts = getComputedStyle(document.documentElement);
    const song = fonts.getPropertyValue('--serif').trim();
    const kai = fonts.getPropertyValue('--kai').trim();
    const stats = scores(),
      [title, comment] = verdict(stats);
    const labels = earned();
    function write(value, x, y, size, ink = cream, align = 'left', family = song, width = 870) {
      c.fillStyle = ink;
      c.textAlign = align;
      c.font = `600 ${size}px ${family}`;
      c.fillText(value, x, y, width);
    }
    function rect(x, y, w, h, ink) {
      c.fillStyle = ink;
      c.fillRect(x, y, w, h);
    }
    function ring(x, y, r, ink) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fillStyle = ink;
      c.fill();
    }
    function stroke(points, ink, line = 1) {
      c.strokeStyle = ink;
      c.lineWidth = line;
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    }
    const sky = c.createLinearGradient(0, 0, 0, 610);
    sky.addColorStop(0, '#081b23');
    sky.addColorStop(0.46, '#234748');
    sky.addColorStop(0.74, '#be9463');
    sky.addColorStop(1, '#091f22');
    rect(0, 0, 1080, 1520, sky);
    for (let i = 0; i < 145; i++) ring((i * 761) % 1080, (i * 317) % 393, 1 + (i % 3) * 0.4, '#fff5ba65');
    const halo = c.createRadialGradient(816, 260, 60, 816, 260, 385);
    halo.addColorStop(0, '#ebad60b3');
    halo.addColorStop(1, '#f2bc6700');
    rect(0, 0, 1080, 670, halo);
    ring(816, 260, 161, '#f1be78');
    ring(816, 260, 155, '#ffe4a6');
    for (let i = 0; i < 12; i++) {
      const x = 663 + ((i * 39) % 216),
        y = 184 + i * 17;
      rect(x, y, 124 + (i % 3) * 49, 3, '#f0b97558');
    }
    for (let j = 0; j < 5; j++) {
      const x = 852 - j * 46,
        y = 204 + (j % 3) * 19 + j * 9;
      stroke(
        [
          [x - 21, y - 8],
          [x - 6, y - 4],
          [x, y + 1],
          [x + 6, y - 6],
          [x + 16, y - 9]
        ],
        '#402c20',
        3 - j * 0.26
      );
    }
    const ridges = [
      [281, 345, 290, 355, 337, 369, 334, 366, 307, 343, 287, 353, 306, 337, 247, 290, 240],
      [412, 379, 347, 395, 348, 424, 389, 410, 376, 419, 396, 372, 317, 347, 313, 289, 317],
      [389, 436, 414, 457, 408, 468, 450, 475, 429, 434, 477, 430, 396, 366, 407, 324, 355],
      [429, 488, 472, 499, 475, 512, 549, 510, 532, 501, 540, 493, 508, 470, 423, 461, 401]
    ];
    ridges.forEach((ridge, i) => {
      c.beginPath();
      c.moveTo(0, 640);
      for (let x = 0; x <= 1080; x += 2) {
        const t = (x * 16) / 1080,
          j = Math.floor(t);
        const y =
          ridge[j] +
          ((ridge[j + 1] ?? ridge[j]) - ridge[j]) * (t - j) +
          7 * Math.sin(0.09 * x + i) +
          4 * Math.cos(0.27 * x + 2 * i) +
          3 * Math.sin(9 * x);
        c.lineTo(x, y);
      }
      c.lineTo(1080, 640);
      c.closePath();
      const shade = c.createLinearGradient(0, 270 + 54 * i, 0, 533 + 25 * i);
      shade.addColorStop(0, ['#766249', '#344340', '#173436', '#091f22'][i]);
      shade.addColorStop(1, ['#f6d797', '#93a597', '#4d756c', '#091f22'][i]);
      c.fillStyle = shade;
      c.fill();
    });
    c.strokeStyle = '#d2ad69';
    c.lineWidth = 2;
    c.strokeRect(36, 36, 1008, 1448);
    c.lineWidth = 1;
    c.strokeRect(46, 46, 988, 1428);
    for (const x of [0, 1080])
      for (const y of [0, 1520]) {
        c.save();
        c.translate(x, y);
        c.scale(x ? -1 : 1, y ? -1 : 1);
        stroke(
          [
            [36, 111],
            [73, 111],
            [73, 73],
            [111, 73],
            [111, 36]
          ],
          gold,
          3
        );
        c.restore();
      }
    write('杰 门   /   问 心 录', 111, 139, 34, gold);
    write(title, 97, 273, 105, cream, 'left', kai, 530);
    write(comment, 540, 584, 36, cream, 'center', kai, 885);
    const right = 946;
    stats.forEach((score, i) => {
      const x = i % 2 ? 578 : 134,
        y = 700 + 108 * Math.floor(i / 2);
      const shade = i === 5 ? gold : green;
      write(traits[i], x, y, 33, i === 5 ? gold : cream);
      write(String(score), x + 366, y, 45, shade, 'right');
      rect(x, y + 20, 366, 7, '#9abaab35');
      rect(x, y + 20, 3.66 * score, 7, shade);
    });
    stroke(
      [
        [134, 993],
        [right, 993]
      ],
      '#bca36aa0'
    );
    const best = entries().reduce((a, b) => (Number(b[2][5]) >= Number(a[2][5]) ? b : a));
    const ref = getRef('0-' + best[4]);
    write('祖 师 原 话', 540, 1061, 29, gold, 'center');
    write('「' + ref.m + '」', 540, 1134, 40, cream, 'center', kai, 900);
    write(`${ref.r}   ·   ${ref.t}`, 540, 1196, 27, '#b4cdc5', 'center');
    const medals = labels.length ? labels : ['风过无痕'];
    for (let i = 0; i < medals.length; i += 4) {
      write(
        medals.slice(i, i + 4).join('　·　'),
        540,
        (labels.length > 4 ? 1279 : 1307) + i * 14,
        35,
        gold,
        'center',
        song,
        874
      );
    }
    rect(309, 1400, 74, 2, '#d2ad69');
    rect(696, 1400, 74, 2, '#d2ad69');
    write('杰学模拟器 · 戏作', 540, 1411, 28, '#c8b696', 'center');
    return { canvas, title };
  }
  async function exportPoster(button) {
    const msg = dlg.querySelector('.jsmSaveMsg');
    button.disabled = true;
    try {
      const { canvas, title } = paintPoster();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('PNG export failed');
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.download = `杰学模拟器-${title}.png`;
      dlg.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      msg.textContent = '战绩海报已生成，可在浏览器下载中查看。';
    } catch {
      msg.textContent = '此浏览器无法导出图片，可截图保存战绩。';
    } finally {
      button.disabled = false;
      msg.scrollIntoView({ block: 'nearest' });
    }
  }
})();

;
/* scripts/clouds.js */
// 一座随镜头移动的纸上山城。远近山体分别绘制，光点、鹤翼与水影依时间重算。
(() => {
  const { PI, sin, cos, pow, sqrt } = Math,
    tau = 2 * PI;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  function ease(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }
  function seed(s) {
    return () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
  }
  function bitmap(w, h, draw) {
    const el = document.createElement('canvas');
    el.width = Math.ceil(w);
    el.height = Math.ceil(h);
    draw(el.getContext('2d'), w, h);
    return el;
  }
  function stops(g, colors) {
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function fade(c, y, y2, ...colors) {
    return stops(c.createLinearGradient(0, y, 0, y2), colors);
  }
  function glow(c, x, y, r, color, d = 1) {
    c.save();
    c.translate(x, y);
    c.scale(1, d);
    c.fillStyle = stops(c.createRadialGradient(0, 0, 0, 0, 0, r), [color, color.slice(0, 7) + '00']);
    c.fillRect(-r, -r, 2 * r, 2 * r);
    c.restore();
  }
  function dot(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  }
  function line(c, x, y, X, Y, color, d = 1) {
    c.lineWidth = d;
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(X, Y);
    c.stroke();
  }
  function path(c, d, f, s, w = 1) {
    const p = new Path2D(d);
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (s) {
      c.lineWidth = w;
      c.strokeStyle = s;
      c.stroke(p);
    }
  }
  function pine(c, x, y, h, R, ink) {
    c.save();
    c.translate(x, y);
    c.scale(h / 100, h / 100);
    let slope = R() * 25 - 13;
    c.fillStyle = ink;
    path(c, 'M-3 3 L-1 -44 L' + slope + ' -100 L3 -43 L3 3Z', ink);
    for (let i = 0; i < 15; i++) {
      let k = R() * 0.85 + 0.15,
        y = -99 * k,
        dx = slope * Math.max(0, 2 * k - 1);
      const X = dx + (1.14 - k) * 36 * (i % 2 ? 1 : -1) * (1 + R()),
        Y = y - 8 - R() * 11;
      line(c, dx, y, X, Y, ink, 1.7);
      for (let j = 0; j < 12; j++) {
        let x = X + (R() - 0.5) * 25;
        c.beginPath();
        c.ellipse(x, Y + R() * 4 - 4, 4 + R() * 6, R() * 5 + 3, R() * 0.4 - 0.2, 0, tau);
        c.fill();
      }
    }
    c.restore();
  }
  function temple(c, x, y, s, floors = 4, light = true) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    const dark = '#10212a',
      rim = '#e4ad59';
    c.fillStyle = dark;
    c.fillRect(-54, -6, 108, 8);
    for (let k = 0; k < floors; k++) {
      let a = 1 - k * 0.1;
      c.save();
      c.translate(0, -k * 31);
      c.scale(a, 1);
      c.fillStyle = dark;
      c.fillRect(-42, -32, 84, 32);
      for (let i = -3; i < 4; i++) {
        c.fillStyle = light ? (i % 3 ? '#ffca6a' : '#ffeaaa') : '#715139';
        c.fillRect(i * 10.3 - 4.5, -22, 8, 15);
        c.fillStyle = '#965131';
        c.fillRect(i * 10.3, -22, 1.1, 15);
      }
      for (let i = -1; i <= 1; i += 2) {
        c.fillStyle = '#9a4d34';
        c.fillRect(i * 40 - 2, -26, 4, 26);
        line(c, i * 61, -32, i * 61, -18, dark, 1);
        dot(c, i * 61, -20, 3.4, '#ff9142');
        if (light) glow(c, i * 61, -20, 11, '#ff8f4977');
      }
      path(
        c,
        'M-74 -42 Q-60 -26 -18 -48 Q-7 -53 0 -63 Q7 -53 18 -48 Q60 -26 74 -42 L63 -30 Q39 -24 0 -26 Q-39 -24 -63 -30Z',
        dark
      );
      path(
        c,
        'M-74 -42 Q-60 -26 -18 -48 Q-7 -53 0 -63 Q7 -53 18 -48 Q60 -26 74 -42 M-67 -30 Q0 -24 67 -30 M-50 -4 H50',
        null,
        rim,
        1.6
      );
      for (let i = -4; i <= 4; i++) line(c, i * 4, -45, i * 9, -32, '#ddb47480', 1);
      if (light) glow(c, 0, -13, 66, '#ff92353e', 0.35);
      if (k === floors - 1) {
        line(c, 0, -58, 0, -91, rim, 2);
        dot(c, 0, -75, 4, rim);
      }
      c.restore();
    }
    c.restore();
  }
  function mountain(c, x, y, b, h, R, color, form = 0) {
    const n = 88;
    let a = 0,
      rim = [];
    for (let i = 0; i <= n; i++) {
      const k = (i / n) * 2 - 1;
      a = a * 0.74 + (R() - 0.5) * 0.058;
      let yy = y + h * (pow(Math.abs(k), form ? 1.3 : 0.65) + a + 0.025 * sin(16 * k));
      if (form) yy = y + h * (pow(Math.abs(k), 2.4) + a * 0.75 + 0.03 * sin(24 * k));
      rim.push([x + k * b, yy]);
    }
    c.save();
    c.beginPath();
    c.moveTo(x - b, y + h + 80);
    for (const p of rim) c.lineTo(...p);
    c.lineTo(x + b, y + h + 80);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    c.clip();
    for (let i = 0; i < 130; i++) {
      let k = 1 + Math.floor(R() * (n - 1)),
        [u, v] = rim[k],
        dir = (u - x) / b;
      let len = (0.1 + R() * 0.9) * h,
        drift = b * dir * 0.43 + b * (R() - 0.58) * 0.36;
      c.fillStyle = R() < 0.55 ? '#0115221b' : '#f0d59413';
      c.beginPath();
      c.moveTo(u, v - 9);
      for (let j = 1; j <= 6; j++) c.lineTo(u + (drift * j) / 6 + (R() - 0.5) * b * 0.088, v + (len * j) / 6);
      c.lineTo(u + b * 0.055, v);
      c.fill();
    }
    for (let i = 0; i < 600; i++) {
      c.fillStyle = R() < 0.6 ? '#06182422' : '#ead59925';
      c.fillRect(x + (R() - 0.5) * 2 * b, y + h * R(), 1 + R() * 3, 1 + R() * 5);
    }
    c.restore();
    for (let i = 1; i < rim.length; i++) {
      const [u, v] = rim[i];
      if (i > 1 && R() < 0.7) line(c, ...rim[i - 1], u, v, '#ffe6a17a', R() * 1.4 + 0.3);
      if (i % 4 === 1 && R() > 0.38) pine(c, u, v + 3, Math.min(72, b * (0.02 + R() * 0.16)), R, color);
    }
  }
  function crane(c, x, y, s, t, roll = 0, far = false) {
    c.save();
    c.translate(x, y);
    c.rotate(roll);
    c.scale(s, s);
    const white = far ? '#223b40' : '#fff8ce',
      blue = far ? '#223b40' : '#243842';
    const wing = (d, k) => {
      const v = -sin(t + k) * 0.68 - 0.22;
      const X = -104 + d * 14,
        Y = 138 * v + 14 * d;
      const jointX = -45,
        jointY = 64 * v - 24 + 10 * d;
      c.fillStyle = white;
      c.beginPath();
      c.moveTo(-14, 3);
      c.quadraticCurveTo(-5, jointY, jointX, jointY);
      c.quadraticCurveTo(-85, jointY + 7, X, Y);
      c.lineTo(X - 13, Y + 17);
      c.quadraticCurveTo(-75, jointY + 43, -20, 10);
      c.fill();
      for (let i = 0; i < 9; i++) {
        const f = i / 9,
          ix = -42 - 42 * f,
          iy = jointY + (Y - jointY) * f;
        const endX = ix - 36 - 15 * f,
          endY = iy + 19 + 11 * cos(t + k) * f;
        c.fillStyle = i > 3 ? blue : far ? blue : '#d6d1ac';
        c.beginPath();
        c.moveTo(ix + 9, iy + 4);
        c.quadraticCurveTo(ix - 9, iy + 8, endX, endY);
        c.quadraticCurveTo(ix - 10, iy + 1, ix - 3, iy + 2);
        c.closePath();
        c.fill();
      }
    };
    wing(-1, 0.24);
    line(c, -12, 4, -99, 16, blue, 2.6);
    line(c, -12, 5, -96, 21, blue, 2);
    path(
      c,
      'M-68 8 Q-27 -11 -4 -4 Q22 -5 32 -9 C55 -14 59 -21 72 -16 L73 -10 Q53 -11 43 -6 Q25 3 10 3 Q-20 21 -47 8Z',
      white
    );
    path(c, 'M-65 12 Q-41 -4 -23 1 L-42 11Z M35 -8 Q58 -22 69 -18 L76 -12 Q45 -10 35 -8', blue);
    path(c, 'M69 -17 L115 -20 L72 -12Z', far ? blue : '#e6af58');
    dot(c, 66, -18, 3.8, far ? blue : '#d94226');
    dot(c, 71, -15, 1.4, blue);
    wing(1, 0);
    c.restore();
  }
  function paper(c, x, y, s, r = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(s, s);
    path(c, 'M-52 -31 H52 V31 H-52Z', '#f8d793', '#8d5935', 1.5);
    path(c, 'M-52 30 L-3 -8 L52 30 M-52 -31 L0 6 L52 -31', '#ffedc0', '#bf894e', 1.5);
    dot(c, 0, 4, 10, '#af3521');
    c.textAlign = 'center';
    c.fillStyle = '#ffdd9d';
    c.font = '15px brush,serif';
    c.fillText('杰', 0, 9);
    c.restore();
  }
  function scenery(W, H) {
    const deep = W / H < 1.05,
      R = seed(201609),
      U = Math.min(W, H),
      G = H * 0.748;
    const paint = (f, w = W, h = H) => bitmap(w, h, f);
    const sky = paint((c) => {
      c.fillStyle = fade(c, 0, G, '#020e1c', '#0a2536', '#225566', '#74a49a', '#fed59b');
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 340; i++) {
        let x = R() * W,
          y = R() * G;
        if (i % 30 === 0) glow(c, x, y, 30 + R() * 200, '#bfdcd915', 0.31);
        dot(c, x, y, 0.3 + R() * 1.2, '#fef1c68a');
      }
    });
    const moon = paint(
      (c, w, h) => {
        const r = w / 2;
        dot(c, r, r, r, '#ffebbd');
        c.globalCompositeOperation = 'source-atop';
        for (let i = 0; i < 1800; i++) {
          const x = R() * w,
            y = R() * h;
          dot(
            c,
            x,
            y,
            R() * R() * r * 0.27,
            sin((17 * x) / w + 5 * cos((3 * y) / h)) + sin((13 * y) / h) > 0 ? '#ad6c3912' : '#fffff31d'
          );
        }
        glow(c, 1.23 * r, 0.45 * r, 1.7 * r, '#fff9d994');
      },
      420,
      420
    );
    const fog = paint(
      (c, w, h) => {
        for (let i = 0; i < 220; i++) {
          const x = w * (0.15 + 0.7 * R()),
            y = h * (0.32 + R() * 0.4);
          glow(c, x, y, w * (0.025 + R() * 0.14), '#cff0dc20', 0.08 + R() * 0.22);
        }
      },
      770,
      160
    );
    const layers = [];
    for (let i = 0; i < 4; i++) {
      const color = ['#7a9992', '#466e70', '#254b56', '#0c2b37'][i];
      layers.push(
        paint((c) => {
          for (let k = 0; k < 15; k++) {
            let x = ((k + R()) / 15) * W,
              edge = Math.min(1, Math.abs(x / W - 0.53) * 2),
              y = H * (0.35 + i * 0.092 + (R() - 0.46) * 0.22 + (0.19 - edge * 0.3) * (i / 3));
            mountain(c, x, y, W * (0.05 + R() * 0.14), G - y + 14, R, color, i > 1);
          }
          c.fillStyle = fade(c, H * 0.4, G, '#abcabb00', i === 3 ? '#70abb13d' : '#b7d7caaa');
          c.fillRect(0, H * 0.4, W, H);
        })
      );
    }
    const city = paint((c) => {
      for (let j = 0; j < 2; j++) {
        const cx = W * (j ? 0.875 : 0.135),
          cy = H * (j ? 0.55 : 0.62),
          m = U / 900;
        mountain(c, cx, cy, W * 0.23, H * 0.38, R, '#102d36', 1);
        for (let k = 0; k < 4; k++) {
          let dir = j ? 1 : -1;
          const x = cx + (k - 1.2) * m * 74 * dir,
            y = cy + (k === 1 ? 0 : 41) * m;
          temple(c, x, y, m * (k === 1 ? 1.26 : 0.59), k === 1 ? 5 : 3);
        }
        for (let i = 0; i < 26; i++)
          pine(c, cx + (R() - 0.5) * W * 0.22, cy + R() * 57 + 17, m * (13 + R() * 24), R, '#102f37');
        for (let i = 0; i < 76; i++) {
          let u = cx + (R() - 0.5) * W * 0.22,
            v = cy + R() * 90;
          dot(c, u, v, m * (0.6 + R() * 2), '#ffcf79');
          glow(c, u, v, 14, '#ffc65944');
        }
      }
    });
    const foreground = paint((c) => {
      for (let j = 0; j < 2; j++) {
        let x = (j ? 0.98 : 0.03) * W,
          y = (j ? 0.85 : 0.78) * H;
        mountain(c, x, y, W * (j ? 0.37 : 0.25), H * 0.38, R, '#051620', 1);
        for (let i = 0; i < 8; i++)
          pine(
            c,
            x + (j ? -1 : 1) * R() * U * 0.18,
            y + R() * H * 0.06 + U * 0.032,
            30 + R() * U * 0.26,
            R,
            '#071821'
          );
      }
    });
    const v = paint((c) => {
      c.fillStyle = stops(
        c.createRadialGradient(W * 0.5, H * 0.45, U * 0.15, W * 0.5, H * 0.45, Math.max(W, H) * 0.69),
        ['#00071300', '#00061013', '#01070ee1']
      );
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < (W * H) / 300; i++) {
        c.fillStyle = R() > 0.5 ? '#ffeea321' : '#0213211e';
        c.fillRect(W * R(), H * R(), R() * 2, 1);
      }
    });
    const river = paint((c) => {
      c.fillStyle = fade(c, G, H, '#7c9e99', '#29525a', '#12333c', '#031723');
      c.fillRect(0, G, W, H);
      for (let i = 0; i < 2100; i++) {
        let x = R() * W,
          y = G + R() * (H - G);
        line(c, x, y, x + R() * W * 0.055, y, '#fffcdd13', 1);
      }
    });
    return (c, t, travel = 0, mode = 0) => {
      const x = W * (0.57 - 0.069 * travel),
        y = H * (0.34 - 0.108 * travel + 0.022 * cos(t * 0.2)),
        r = U * (0.138 + 0.05 * travel);
      const layer = (image, depth) => {
        const zoom = 1.07 + (1 - travel) * depth;
        c.drawImage(
          image,
          -(zoom - 1) * W * 0.48 + W * depth * sin(t * 0.26) * 0.06,
          -(zoom - 1) * H * 0.63,
          W * zoom,
          H * zoom
        );
      };
      c.drawImage(sky, 0, 0, W, H);
      glow(c, x, y, r * 2.55, '#f6c57392');
      glow(c, x, y, r * 1.15, '#fffac1de');
      c.drawImage(moon, x - r, y - r, r * 2, r * 2);
      function mist(i, Y, a) {
        c.globalAlpha = a;
        for (let k = -1; k < 2; k++)
          c.drawImage(
            fog,
            ((t * (i % 2 ? 12 : -13) + W * (0.31 * i) + W * 10) % (W * 1.4)) + k * W * 1.4 - W * 0.33,
            Y,
            W * 1.55,
            H * 0.15
          );
        c.globalAlpha = 1;
      }
      mist(1, H * 0.19, 0.37);
      mist(4, H * 0.28, 0.42);
      for (let j = 0; j < 4; j++) {
        layer(layers[j], 0.04 + j * 0.078);
        mist(j + 3, H * (0.39 + j * 0.075), 0.59);
      }
      layer(city, 0.32);
      mist(6, H * 0.62, 0.55);
      c.drawImage(river, 0, 0, W, H);
      c.save();
      c.translate(0, G * 2);
      c.scale(1, -1);
      c.beginPath();
      c.rect(0, G - (H - G), W, H - G);
      c.clip();
      c.globalAlpha = 0.45;
      layer(city, 0.32);
      c.restore();
      glow(c, W * 0.5, G, W * 0.52, '#f8ecc54f', 0.055);
      for (let i = 0; i < 110; i++) {
        let z = i / 110,
          p = sin(i * 145.1 + t * 1.24) + sin(i * 35.3 - t * 0.5),
          X = x + r * p * 0.47 * (0.4 + z),
          Y = G + (H - G) * z;
        line(c, X, Y, X + (sin(i * 18 + 2 * t) + 1.6) * (6 + 24 * z), Y, '#ffdf8e68', 0.8 + z);
      }
      mist(7, H * 0.687, 0.39);
      layer(foreground, 0.65);
      c.drawImage(v, 0, 0, W, H);
      if (mode) {
        c.fillStyle = mode;
        c.fillRect(0, 0, W, H);
      }
    };
  }
  window.JMInk = { ease, clamp, seed, fade, glow, dot, line, path, temple, crane, paper, scenery, bitmap };
})();

;
/* scripts/prologue.js */
(() => {
  const { clamp, ease, glow, dot, line, fade, crane, scenery, paper, seed } = JMInk;
  const { sin, cos, PI } = Math;
  function create(W, H) {
    const sky = scenery(W, H),
      U = Math.min(W, H),
      vertical = H > W,
      K = U / 900;
    const rand = seed(1224),
      stars = Array.from({ length: 162 }, () => [rand(), rand(), rand(), rand()]);
    const font = getComputedStyle(document.documentElement).getPropertyValue('--kai').trim();
    function flight(t) {
      const k = clamp((t - 3.6) / 5.3);
      return [
        W * (-0.18 + 1.41 * k),
        H * (0.51 + 0.16 * cos(k * PI * 2) - 0.04 * sin(4 * k * PI)),
        K * (0.62 + 0.6 * sin(k * PI)),
        -0.34 * sin(k * PI * 2) - 0.09
      ];
    }
    function label(c, str, x, y, size, gap, a, col = '#ffeac0', family = font) {
      if (a < 0.005) return;
      c.save();
      c.globalAlpha = clamp(a);
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.font = size + 'px ' + family;
      c.shadowBlur = size * 0.34;
      c.shadowColor = '#00080c';
      c.fillStyle = col;
      [...str].forEach((s, i) => c.fillText(s, x + (size + gap) * (i - 0.5 * (str.length - 1)), y));
      c.restore();
    }
    function draw(c, t) {
      const travel = ease(t / 12),
        party = ease((t - 5) / 3),
        curtain = ease((t - 8.1) / 1.1);
      sky(c, t, travel);
      const shade = fade(c, 0, H, '#020b1666', '#06242900', '#00051008', '#02121bd0');
      c.fillStyle = shade;
      c.fillRect(0, 0, W, H);
      for (let j = 0; j < 6; j++) {
        let x = W * (0.06 + t * 0.062 + j * 0.063);
        crane(
          c,
          x,
          H * (0.325 + 0.045 * sin(j * 4.7) - 0.009 * t),
          (0.12 + 0.025 * sin(j)) * K,
          t * 3.7 + j * 0.81,
          -0.1,
          true
        );
      }
      if (t > 3.4 && t < 10) {
        for (let j = 0; j < 3; j++) {
          c.beginPath();
          for (let k = 0; k < 92; k++) {
            const q = t - 1.55 + (1.55 * k) / 91;
            let [x, y] = flight(q);
            c.lineTo(x - 25 * K, y + sin(q * 6 + j * 1.5) * 12 * K * (1 - k / 91));
          }
          const end = flight(t)[0],
            g = c.createLinearGradient(end - W * 0.48, 0, end, 0);
          g.addColorStop(0, '#ffda7100');
          g.addColorStop(1, '#ffe3a7bb');
          c.lineWidth = K * (1 + j * 0.7);
          c.strokeStyle = g;
          c.stroke();
        }
        for (let i = 0; i < stars.length; i++) {
          let [u, v, w, z] = stars[i],
            p = (u + t * 0.64) % 1,
            [x, y] = flight(t - p * 1.5);
          c.globalAlpha = 1 - p;
          dot(c, x + (z - 0.6) * 32 * K, y + (v - 0.5) * 90 * p * K, w * 3 * K, '#fff0a5');
        }
        c.globalAlpha = 1;
        const [x, y, s, r] = flight(t);
        glow(c, x, y, U * 0.22, '#ffd79959');
        crane(c, x, y, s, t * 4, r);
        c.save();
        c.translate(x, y);
        c.rotate(r);
        paper(c, s * 109, -s * 8, s * 0.34, 0.1 * sin(t * 6));
        c.restore();
      }
      if (t < 5.24) {
        const a = ease((t - 0.24) / 0.7) - ease((t - 4.25) / 0.86);
        c.save();
        c.globalAlpha = a;
        glow(c, W * 0.5, H * 0.65, U * 0.55, '#03101dde', 0.35);
        c.restore();
        const q = people[0].qs[0];
        label(c, '「' + q[3] + '」', W * 0.5, H * 0.636, Math.min(U * 0.056, W / 16), 2 * K, a);
        label(c, '杰哥　·　' + q[1].slice(5, 16), W * 0.5, H * 0.703, U * 0.027, K * 3, a, '#ffda92');
      }
      c.fillStyle = 'rgba(2,12,21,' + 0.45 * curtain + ')';
      c.fillRect(0, 0, W, H);
      for (let i = 0; i < 18; i++) {
        const [u, v, w, z] = stars[i],
          a = clamp(t - 5.8 - u * 2.08),
          scale = K * (0.45 + w * 0.55);
        if (a <= 0) continue;
        const x = W * (0.027 + i * 0.0546 + 0.016 * sin(t * 0.73 + v * 13)),
          y = H * (0.9 - 0.033 * (t - 5.8) * (0.78 + v) - 0.3 * z);
        c.save();
        c.globalAlpha = a * (1 - curtain * 0.3);
        c.translate(x, y);
        c.scale(scale, scale);
        c.rotate(0.1 * sin(t + i));
        glow(c, 0, 0, 42, '#ff9327ad');
        c.fillStyle = fade(c, -14, 12, '#ec7b28', '#ffb331', '#fff6b0');
        c.beginPath();
        c.moveTo(-8, -14);
        c.lineTo(9, -14);
        c.lineTo(7, 9);
        c.lineTo(-6, 9);
        c.closePath();
        c.fill();
        line(c, -6, 9, 7, 9, '#9b341e', 2);
        c.restore();
      }
      for (const [u, v, w, z] of stars) {
        const x = W * u + sin(t * 0.61 + z * 80) * 16 * K,
          y = H * (1 - ((v + t * 0.018 * (0.43 + w)) % 1));
        const a = 0.32 + 0.27 * sin(t * 2.6 + z * 57) + 0.36 * party;
        c.globalAlpha = a;
        if (z > 0.82) glow(c, x, y, 11 * K, '#ffa63369');
        dot(c, x, y, (0.6 + 2 * w) * K, '#ffdc87');
      }
      c.globalAlpha = 1;
      if (t > 8.3) {
        const k = ease((t - 8.3) / 1.22);
        c.save();
        c.globalAlpha = k;
        glow(c, W * 0.5, H * 0.478, U * 0.74, '#010a10f8', 0.36);
        c.restore();
        const S = U * (vertical ? 0.155 : 0.171),
          Y = H * 0.455,
          chars = '杰门群英录';
        label(c, '丙 午　·　冬', W * 0.5, Y - S * 0.92, U * 0.025, 4 * K, ease((t - 9) / 0.7), '#f5ca82');
        for (let i = 0; i < 5; i++) {
          const a = ease((t - 8.5 - i * 0.215) / 0.66);
          let x = W * 0.5 + (i - 2) * S * (1.036 + (1 - a) * 0.18);
          const gold = fade(c, Y - 0.46 * S, Y + 0.5 * S, '#ffe8aa', '#fff8d9', '#fccb74');
          label(c, chars[i], x, Y + (1 - a) * S * 0.19, S * (1 + 0.36 * (1 - a)), 0, a, gold, 'brush,' + font);
        }
        const poemY = Y + S * 0.89;
        label(c, '一语出无名', W * 0.5 - U * 0.159, poemY, 0.041 * U, 0.01 * U, ease((t - 9.96) / 1.35));
        label(c, '万山皆有声', W * 0.5 + U * 0.159, poemY, 0.041 * U, 0.01 * U, ease((t - 11.8) / 1.25));
        if (t > 12.06) {
          const a = ease((t - 12.06) / 0.42);
          c.save();
          c.globalAlpha = a;
          c.translate(W * 0.5, poemY + U * 0.094);
          c.rotate(-0.08);
          c.scale(K * (2.2 - a * 1.2), K * (2.2 - a * 1.2));
          c.fillStyle = '#a13320';
          c.fillRect(-24, -30, 48, 60);
          c.strokeStyle = '#ffc992';
          c.lineWidth = 1.6;
          c.strokeRect(-21, -27, 42, 54);
          label(c, '贰', 0, -11, 24, 0, a);
          label(c, '卷', 0, 12, 24, 0, a);
          c.restore();
        }
      }
      if (t > 5.25 && t < 8.8)
        label(
          c,
          '谁知，满山都学会了。',
          W * 0.5,
          H * 0.832,
          U * 0.042,
          U * 0.006,
          Math.min(ease((t - 5.25) / 0.47), ease((8.8 - t) / 0.53))
        );
      let alpha = 1 - ease(t / 0.53) + ease((t - 14.52) / 0.48);
      if (alpha > 0) {
        c.fillStyle = 'rgba(3,13,20,' + alpha + ')';
        c.fillRect(0, 0, W, H);
      }
    }
    return draw;
  }
  window.JMOpening = { create };
})();

;
/* scripts/songs.js */
// 三阕独立分镜，时间来自曲目播放位置。寻拍、拖动、暂停均不依赖前一帧。
(() => {
  const { sin, cos, PI, abs, min, max, round, sqrt, floor, pow } = Math,
    tau = PI * 2;
  // 各版本按本地音轨低频起音估算的拍速与相位。题字据意，不逐字追唱。
  const tales = [
    ['慢半拍的某个人', '月下双笺', [103.05, 0.55], [103, 0.54], 164],
    ['主人晚安，汪汪汪', '灵犬传功', [111, 0.08], [110.1, 0.4], 166],
    ['温柔模式 OFF！', '封心一剑', [117.8, 0.37], [116.25, 0.16], 218]
  ];
  const palettes = {
    dawn: ['#4862a2', '#e69293', '#ffd999', '#dc9e94', '#985c69', '#432d4a', '#ffe2a1'],
    dusk: ['#251e4c', '#a45371', '#ffa66b', '#b76b74', '#624467', '#2f2449', '#ffe39b'],
    night: ['#071231', '#193f61', '#76bfb9', '#417c8a', '#214761', '#102544', '#fff0cd'],
    jade: ['#0c4051', '#61a59f', '#ffe3af', '#88bdaa', '#3d8384', '#105362', '#ffea97'],
    peach: ['#e8765e', '#ffa659', '#ffeabc', '#df884e', '#a34f44', '#6b3641', '#fff6c4'],
    ember: ['#260f2d', '#88213a', '#ff753d', '#992939', '#47142b', '#1a0e25', '#ffbf5c'],
    ice: ['#050a22', '#12557d', '#9ae4f9', '#3c85a4', '#164572', '#0e2043', '#d3f8ff'],
    snow: ['#344467', '#7499b6', '#fdcfae', '#909cbd', '#576392', '#28335c', '#fff6de']
  };
  const frac = (x) => x - floor(x);
  const lerp = (a, b, x) => a + (b - a) * x;
  const strokes = new Map();
  const font = getComputedStyle(document.documentElement).getPropertyValue('--kai').trim();
  const cyan = '#bbeeff',
    light = '#ffedbe',
    amber = '#efad55',
    red = '#c64036',
    dark = '#182036',
    white = '#fff8e5';
  function create(index, W = 1600, H = 900) {
    const { dot, glow, fade, temple, paper, crane, ease, clamp, seed } = window.JMInk;
    const story = tales[index];
    let c, t, beat, pulse, u, part, phase, palette;
    const tween = (a, b) => ease((u - a) / (b - a));
    const wave = (speed = 1, delay = 0) => sin(tau * (beat * speed - delay));
    function place(x, y, s, angle, fn, sy = s) {
      c.save();
      c.translate(x, y);
      if (angle) c.rotate(angle);
      c.scale(s, sy);
      fn();
      c.restore();
    }
    function alpha(a, fn) {
      if (a <= 0) return;
      c.save();
      c.globalAlpha *= min(1, a);
      fn();
      c.restore();
    }
    function fill(x, y, w, h, ink) {
      c.fillStyle = ink;
      c.fillRect(x, y, w, h);
    }
    function oval(x, y, w, h, ink, rot = 0, stroke = null, lw = 2) {
      c.beginPath();
      c.ellipse(x, y, w, h, rot, 0, tau);
      if (ink) {
        c.fillStyle = ink;
        c.fill();
      }
      if (stroke) {
        c.lineWidth = lw;
        c.strokeStyle = stroke;
        c.stroke();
      }
    }
    function ring(x, y, r, ink, w = 2) {
      oval(x, y, r, r, null, 0, ink, w);
    }
    function trace(d, ink, stroke = null, lw = 2) {
      let p;
      if (typeof d === 'string') {
        p = strokes.get(d);
        if (!p) {
          p = new Path2D(d);
          strokes.set(d, p);
        }
      } else p = d;
      if (ink) {
        c.fillStyle = ink;
        c.fill(p);
      }
      if (stroke) {
        c.lineWidth = lw;
        c.strokeStyle = stroke;
        c.stroke(p);
      }
    }
    function line(x, y, X, Y, ink, lw = 2) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      c.strokeStyle = ink;
      c.lineWidth = lw;
      c.stroke();
    }
    function words(s, x, y, size, ink = white, maxWidth = 1460, align = 'center') {
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.fillStyle = ink;
      c.font = 'bold ' + size + 'px ' + font;
      c.fillText(s, x, y, maxWidth);
    }
    function star(x, y, r, color = white, angle = 0) {
      place(x, y, r / 20, angle, () => trace('M0 -21 Q2 -2 16 0 Q2 1 0 22 Q-2 2 -16 0 Q-2 -2 0 -21Z', color));
    }
    function ribbon(x, y, dx, dy, thick, hue, offset = 0) {
      const k = sin(t * 3 + offset),
        l = cos(t * 3.8 + offset);
      const p = new Path2D();
      p.moveTo(x, y);
      p.bezierCurveTo(x + dx * 0.31, y + 65 * k, x + dx * 0.55, y + dy - 76 * l, x + dx, y + dy + 32 * l);
      p.bezierCurveTo(
        x + dx * 0.58,
        y + dy - 72 * l + thick * 0.8,
        x + dx * 0.33,
        y + 62 * k + thick,
        x,
        y + thick * 0.4
      );
      trace(p, hue);
    }
    const rand = seed(4721);
    const motes = Array.from({ length: 145 }, () => [
      rand() * 1750,
      rand() * 1030,
      0.18 + rand() * 0.82,
      rand() * tau
    ]);
    function floating(kind, count = 66, rate = 1) {
      for (let i = 0; i < count; i++) {
        const [x, y, z, r] = motes[i];
        const snow = kind === 'snow',
          flower = kind === 'flower',
          spark = kind === 'spark';
        const X = ((x + rate * t * (18 + z * 33) + 35 * sin(t * 1.7 + r)) % 1750) - 60;
        const Y = ((y + (snow || flower ? 1 : -1) * rate * t * (21 + z * 86) + 103000) % 1030) - 62;
        if (flower) {
          const a = t * 0.97 + r;
          oval(X, Y, z * 12 + 3, abs(7 * z * cos(t * 2.2 + r)) + 0.8, i % 3 ? '#ffd1c5d6' : '#f08483c2', a);
        } else if (spark) {
          line(X, Y, X - 11 * z * rate, Y + 12 * z * rate, i % 2 ? '#ff9044b8' : '#ffe48bcf', 2.7 * z);
        } else if (snow) dot(c, X, Y, 1 + 4 * z, '#effcffbf');
        else star(X, Y, max(0.4, 5 * (1 + sin(r + 2 * t))) * z, '#ffe78fe0', r / 4);
      }
    }
    // 两层山脊、第三层江岸与水面各自沿镜头方向运动。
    const ridges = [0, 1, 2].map((i) => {
      const p = new Path2D(),
        ridge = new Path2D();
      p.moveTo(-320, 1000);
      let n = 0;
      for (let x = -320; x <= 1920; x += 6) {
        const dx = x - 800;
        n = n * 0.81 + (rand() - 0.5) * 15;
        const y =
          590 +
          i * 84 -
          Math.abs(dx) * 0.16 +
          n +
          62 * cos(x * 0.012 + 3 * i) +
          39 * sin(x * 0.027 + i * 4) +
          22 * sin(0.073 * x + i);
        p.lineTo(x, y);
        if (x === -320) ridge.moveTo(x, y);
        else ridge.lineTo(x, y);
      }
      p.lineTo(1920, 1000);
      p.closePath();
      return [p, ridge];
    });
    function sky(hue, moonX = 1120, moonY = 264, r = 163) {
      const p = (palette = palettes[hue]);
      fill(-200, -200, 2000, 1300, fade(c, 0, 727, ...p.slice(0, 3)));
      for (const [x, y, z, a] of motes) {
        dot(c, x, y * 0.42, z * (2 + sin(t * 2 + a)), '#fff9ddbf');
      }
      glow(c, moonX, moonY, r * 2.6, p[6] + '80');
      dot(c, moonX, moonY, r, p[6]);
      ring(moonX, moonY, r + 10, p[6] + '80');
      ring(moonX, moonY, r + 23, p[6] + '52');
      for (let i = 0; i < 13; i++) {
        const [x, y, z, a] = motes[i];
        glow(
          c,
          ((x + t * (8 + z * 22) + i * 47) % 2100) - 240,
          150 + y * 0.45 + sin(t * 0.4 + a) * 9,
          230 + z * 195,
          '#ffd8b44d',
          0.035 + 0.055 * z
        );
      }
    }
    function valley(hue = 'night', focus = 1, lake = false, city = true) {
      const moonX = focus === 0 ? 800 : 800 + focus * 360 + 55 * (u - 0.5);
      sky(hue, moonX, 270 + 23 * cos(PI * u), hue === 'dusk' ? 200 : 152);
      for (let i = 0; i < 3; i++) {
        place((0.5 - u) * (50 + 62 * i), 0, 1, 0, () => {
          trace(ridges[i][0], palette[i + 3]);
          trace(ridges[i][1], null, palette[6] + '68', 1.7);
        });
        if (i === 1 && city) {
          for (let j = 0; j < 2; j++) {
            const x = (j ? 1423 : 207) + 60 * (0.5 - u),
              y = j ? 518 : 563;
            place(
              x,
              y,
              j ? -1.3 : 1,
              0,
              () => {
                trace(
                  'M-360 60 L-146 12 -116 20 -100 3 -66 -7 66 -7 78 11 102 13 125 76 145 92 159 124 208 178 220 313 -355 320Z',
                  palette[5]
                );
                trace('M-116 20 L-100 3 -66 -7 66 -7 78 11 102 13 125 76', null, palette[6], 2);
                trace('M-56 -4 L23 1 38 55 9 124 6 59Z M42 1 L77 17 103 84 72 55Z', '#ffedbc2b');
                for (let k = 0; k < 6; k++) {
                  const X = -179 + k * 23,
                    Y = 22 - 16 * sin(k),
                    h = 44 + 26 * sin(k * 3);
                  const p = new Path2D();
                  p.moveTo(X, Y - h);
                  p.lineTo(X + 17, Y);
                  p.lineTo(X - 17, Y);
                  trace(p, palette[5]);
                }
              },
              1
            );
            temple(c, x, y, j ? 1.76 : 1.48, j ? 4 : 5);
          }
        }
        if (i < 2) glow(c, 705 + 95 * i, 550 + i * 73, 1120, palette[2] + '79', 0.116);
      }
      if (lake) {
        fill(-150, 646, 1900, 500, fade(c, 647, 940, palette[4], palette[5], dark));
        glow(c, moonX, 662, 393, palette[6] + '66', 0.17);
        for (let i = 0; i < 108; i++) {
          const z = i / 108,
            k = sin(109 * i + t) + cos(t * 2 + i * 3);
          const x = moonX + (z + 0.5) * k * 70;
          line(
            x,
            646 + z * 255,
            x + 13 + z * 32 + 16 * sin(t * 3 + i),
            647 + z * 255,
            palette[6] + '80',
            1 + z * 2
          );
          line(motes[i][0], 646 + z * 255, motes[i][0] + 45 + 40 * sin(i + t * 2), 646 + z * 255, '#dff9ff31', 2);
        }
      }
    }
    function portico(tone = dark, floorY = 713) {
      fill(-200, floorY, 2000, 350, fade(c, floorY, 947, '#694036', '#170f21'));
      for (let i = -6; i < 7; i++) line(800 + i * 175, floorY, 800 + i * 246, 960, '#ffdb8838', 3);
      for (let i = 0; i < 5; i++) line(-100, floorY + 9 * i * i, 1700, floorY + 9 * i * i, '#ffb9732e', 3);
      for (let i = 0; i < 12; i++) {
        const x = i * 152 - 36;
        fill(x, 597, 15, floorY - 595, tone);
        fill(x - 6, 584, 27, 14, tone);
        line(x - 3, 584, x + 19, 584, amber, 2);
      }
      fill(-100, 621, 1800, 13, tone);
      fill(-100, 664, 1800, 8, tone);
      line(-100, 621, 1700, 621, amber, 1.4);
      for (const x of [44, 1508]) {
        fill(x, -50, 48, floorY + 50, tone);
        fill(x + 7, -40, 7, floorY + 35, '#fed99649');
        fill(x - 17, floorY - 40, 81, 40, tone);
        line(x - 17, floorY - 40, x + 63, floorY - 40, amber, 4);
      }
    }
    function lantern(x, y, s, sw = 0) {
      place(x, y, s, sw, () => {
        line(0, -650, 0, 0, '#392322', 4);
        glow(c, 0, 70, 184, '#ffb44971');
        oval(0, 70, 59, 67, fade(c, 6, 138, '#c43d29', '#ffae47', '#be271d'), 0, '#fbc269', 3);
        oval(0, 70, 34, 65, null, 0, '#ae4534', 2);
        line(0, 4, 0, 140, '#a6382e', 2);
        fill(-29, -2, 58, 13, dark);
        fill(-29, 131, 58, 11, dark);
        for (let i = -2; i <= 2; i++) line(0, 140, 5 * i, 217, amber, 4);
        dot(c, 0, 157, 9, red);
      });
    }
    function frameHall() {
      for (let i = 0; i < 2; i++) {
        lantern(170 + 1260 * i, -10, 0.93, 0.13 * sin(t * 1.5 + i));
        lantern(283 + 1034 * i, -20, 0.62, 0.17 * sin(t * 1.6 + i));
      }
      fill(0, -10, 1600, 49, dark);
      fill(0, 38, 1600, 4, amber);
    }
    function lotus(x, y, s, z) {
      place(x, y, s, z, () => {
        for (let i = -2; i <= 2; i++) oval(i * 14, -5, 10, 27, i % 2 ? '#ff8d8a' : '#ffc5a8', i * 0.51);
        dot(c, 0, 2, 14, '#ffe89d');
        glow(c, 0, 0, 66, '#fff7a587');
      });
    }
    function lens(x, y, r, angle) {
      place(x, y, r / 210, angle, () => {
        line(0, 183, 0, 384, amber, 25);
        for (let j = 0; j < 12; j++) {
          const a = (j * tau) / 12;
          dot(c, 212 * cos(a), 212 * sin(a), 10, amber);
        }
        ring(0, 0, 204, '#73382c', 24);
        ring(0, 0, 211, amber, 5);
        ring(0, 0, 193, light, 4);
        dot(c, 0, 0, 190, '#d6f7f62c');
        trace('M-159 88 Q-134 -105 57 -154 Q-150 -190 -159 88Z', '#ffffff66');
      });
    }
    function cup(x, y, s, label = '又', angle = 0) {
      place(x, y, s, angle, () => {
        glow(c, 0, -45, 182, '#fcd7715b');
        oval(0, 12, 147, 24, '#eee0bd', 0, '#874836', 5);
        oval(0, 9, 117, 13, null, 0, '#508e8e', 4);
        trace('M88 -116 C182 -147 167 -45 62 -28', null, light, 22);
        trace(
          'M-102 -128 Q-100 13 -35 9 H35 Q100 13 102 -128Z',
          fade(c, -130, 15, white, '#f6e7c3', '#c6b497'),
          '#8c553c',
          4
        );
        oval(0, -128, 103, 23, white, 0, '#b4894f', 5);
        oval(0, -125, 93, 16, '#653124');
        oval(0, -126, 72, 8, null, 0, '#e8a566', 3);
        trace('M-92 -77 Q-67 -90 -47 -50 Q-75 -54 -92 -77 M92 -77 Q67 -90 47 -50 Q75 -54 92 -77', '#317c81');
        ring(0, -58, 37, '#317c81', 3);
        words(label, 0, -56, 56, '#9b3b2b', 62);
        for (let i = -1; i <= 1; i++) {
          const p = new Path2D();
          p.moveTo(i * 44, -150);
          for (let j = 0; j <= 52; j++)
            p.lineTo(i * 44 + (5 + j * 0.47) * sin(j * 0.146 + t * 2 + i * 3), -149 - j * 3.9);
          trace(p, null, fade(c, -155, -350, '#ffffe9b1', '#ffffee00'), 6);
        }
      });
    }
    function sigil(x, y, r, angle, hue) {
      place(x, y, r / 230, angle, () => {
        for (const j of [151, 187, 193, 222, 230]) ring(0, 0, j, hue, j === 222 ? 4 : 2);
        for (let i = 0; i < 36; i++) {
          place(0, 0, 1, (i * tau) / 36, () => {
            line(0, 199, 0, 214, hue, i % 3 ? 1.8 : 6);
            if (i % 6 === 0) {
              trace('M0 -177 L145 87 L-145 87Z', null, hue, 1.1);
              star(0, -170, 16, hue);
            }
          });
        }
      });
    }
    function burst(x, y, k, ink = light, r = 360) {
      if (k < 0 || k > 1) return;
      alpha(1 - k, () => {
        ring(x, y, k * r + 3, ink, 11 * (1 - k) + 1);
        for (let i = 0; i < 25; i++) {
          const a = (tau * i) / 25,
            v = r * sqrt(k) * (0.55 + 0.75 * motes[i][2]);
          line(
            x + v * cos(a),
            y + v * sin(a),
            x + v * 1.32 * cos(a),
            y + v * 1.32 * sin(a),
            ink,
            1 + 4 * motes[i][2]
          );
        }
      });
    }

    // 一对虚构的镜中仙，衣色、发饰与飘带为镜头中的辨识标记。
    function sword(x, y, s, a, hot = false) {
      place(x, y, s, a, () => {
        const blade = hot ? '#ffad44' : '#85f4ff';
        line(-61, 0, 21, 0, '#54262a', 13);
        for (let i = -55; i < 0; i += 9) line(i, -6, i - 3, 6, amber, 3);
        trace('M22 -14 L268 -9 315 0 268 9 22 14Z', white, blade, 3);
        trace('M24 0 H309 L258 9 22 14Z', blade);
        trace('M38 -39 L25 -12 40 0 25 12 38 39 6 19 0 0 6 -19Z', amber, '#843e29', 2);
        dot(c, 18, 0, 8, hot ? red : '#216587');
        star(268, 0, 14 + 10 * pulse, white);
      });
    }
    function hero(x, y, s, face = 1, girl = false, pose = {}) {
      const {
        dance = false,
        delay = 0,
        strike,
        fly = 0,
        letter = false,
        lean = 0,
        bow = 0,
        reach = false,
        hot = false
      } = pose;
      const high = girl ? '#fff3d6' : '#48607e',
        mid = girl ? '#8ad3c3' : '#263852',
        low = girl ? '#358985' : '#141d36';
      const silk = girl ? '#f2887a' : '#e14b36',
        skin = '#ffd4ad',
        hair = '#111729';
      const step = dance ? sin(PI * (beat - delay)) : 0,
        raise = dance ? max(0, wave(0.5, delay * 0.5)) : 0;
      place(
        x,
        y,
        s * face,
        0,
        () => {
          // 双足交替承重，袖、肩与头各有自己的节拍。
          for (const dir of [-1, 1]) {
            const X = dir * (31 + 17 * step) - fly * (dir === 1 ? 0 : 92),
              Y = -4 - 31 * max(0, dir * step) - fly * (dir === 1 ? 60 : 120);
            line(dir * 16, -136, X, Y - 14, low, 24);
            line(X - 11, Y - 4, X + 24, Y - 4, dark, 17);
            line(X - 15, Y + 2, X + 28, Y + 2, amber, 3);
          }
          place(0, -168 - abs(step) * 7, 1, lean - 0.035 * step, () => {
            const hem = fly * 102;
            ribbon(-20, -122, -181 - 100 * fly, 38 - 65 * fly, 36, hair, 2.2);
            if (girl) ribbon(-10, -162, -124, 212, 67, hair, 1);
            const skirt = new Path2D();
            skirt.moveTo(-29, -39);
            skirt.lineTo(-92 - hem, 116 - hem * 0.94);
            skirt.quadraticCurveTo(-11 - hem, 149 - hem * 0.36, 72, 123 - hem * 0.53);
            skirt.lineTo(28, -39);
            trace(skirt, fade(c, -43, 135, mid, low), amber, 2);
            trace('M-22 -38 Q-26 62 -62 113 L-13 117 6 7 33 114 58 110 26 -38Z', high);
            trace('M-38 -133 Q-20 -152 14 -148 L39 -125 27 -33 -31 -33Z', mid, light, 2);
            trace('M-8 -157 L27 -111 35 -132 18 -159Z', skin);
            trace('M-24 -147 L20 -104 30 -116 29 -95 4 -52 -16 -49 13 -97Z', high, light, 2);
            fill(-34, -49, 65, 21, low);
            line(-34, -45, 31, -45, amber, 3);
            dot(c, 10, -38, 7, amber);
            ribbon(-19, -38, -175, 114 - fly * 90, 14, silk, 1);
            function arm(a, elbow, near) {
              place(near ? -17 : 21, -112 - (near ? raise * 12 : 0), 1, a, () => {
                trace('M-15 -18 Q17 -29 72 -15 L83 25 46 61 Q-20 23 -15 -18Z', near ? mid : low, light, 1.5);
                place(63, 0, 1, elbow, () => {
                  line(34, 0, 79, 0, skin, 14);
                  trace('M-18 -15 L52 -23 61 40 -3 68 -27 9Z', near ? high : mid, light, 2);
                  trace('M46 -20 L54 41 -1 62', null, amber, 4);
                  dot(c, 74, 0, 9, skin);
                  if (near && strike !== undefined) sword(74, 0, 0.96, -0.13, hot);
                  if (near && letter) paper(c, 84, 0, 0.63, -a - elbow + 0.12);
                });
              });
            }
            arm(fly ? 2.99 : 1.13 + step * 0.8, fly ? 0.34 : -0.5, false);
            ribbon(-8, -145, -191 - 104 * fly, 80 - 79 * fly, 25, silk);
            ribbon(-1, -141, -171 - 127 * fly, 57 - 90 * fly, 16, girl ? '#fff0db' : '#ffc169', 2);
            trace('M-37 -132 Q3 -111 37 -138 L32 -152 -17 -149Z', silk);
            place(0, -174, 1, bow + step * 0.08 + sin(t * 1.26) * 0.035, () => {
              oval(-6, -10, 43, 46, hair);
              oval(-31, -44, 22, 19, hair);
              line(-56, -46, -7, -58, amber, 3);
              ribbon(-33, -40, -131, 25, 20, hair, 1.8);
              trace('M-19 -28 Q3 -45 29 -31 L36 -8 43 1 35 4 Q32 29 17 29 L-9 17 -21 -2Z', skin, '#955c45', 1);
              trace(
                'M-36 -6 Q-36 -61 12 -48 Q40 -42 48 -13 Q32 -17 20 -28 L23 -16 8 -25 Q-14 -9 -11 27 Q-32 8 -32 -10Z',
                hair
              );
              trace('M-26 -25 Q-10 -49 17 -37 M-43 -11 Q-27 0 -32 55', null, '#394157', 3);
              const blink = sin(t * 2.8 + delay) > 0.974 || bow > 0.24;
              if (!blink) {
                oval(21, -2, 3.8, 5.6, '#3e3032');
                dot(c, 22, -4, 1.4, white);
              }
              trace(blink ? 'M14 1 Q20 6 29 1' : 'M12 -5 Q19 -9 28 -5', null, hair, 2);
              trace('M25 13 Q28 16 33 12', null, '#a64138', 1.5);
              oval(12, 7, 7, 3, '#f6816e97');
              if (girl) {
                lotus(-27, -28, 0.47, 0.33);
                line(-17, -10, -18 + sin(t * 3) * 5, 22, amber, 2);
                dot(c, -18 + sin(t * 3) * 5, 22, 5, '#96ffdc');
              } else {
                trace('M-40 -37 H-10 L-13 -48 -31 -43 -42 -56Z', amber);
                star(-23, -41, 7, white);
              }
            });
            arm(
              strike !== undefined
                ? strike
                : reach
                  ? 0.34
                  : dance
                    ? 1.1 - raise * 1.87
                    : 1.05 + sin(t * 1.2) * 0.1,
              strike !== undefined ? 0.14 : reach ? -0.76 : dance ? -0.72 : -1.34,
              true
            );
          });
        },
        s
      );
    }
    const fur = ['#eb923e', '#8e5d48', '#eac88e', '#6f8292', '#ebac8a'];
    function pup(x, y, s, id = 0, mood = 'happy', jump = 1) {
      const color = fur[id % fur.length],
        edge = '#5a2b23',
        milk = '#fff4d5',
        hide = mood === 'sleep';
      const spring = hide ? 0 : jump * max(0, sin(PI * frac(beat - 0.063 * id)));
      const bark = mood === 'bark';
      place(x, y - 52 * s * spring, s, 0.025 * wave(0.5, id / 10), () => {
        place(54, -70, 1, 0.42 * sin(t * 10 + id), () => {
          trace('M-8 25 Q87 7 54 -52 Q25 -95 -19 -44 Q31 -54 11 -15Z', color, edge, 4);
          trace('M10 -61 Q-6 -59 -19 -44 Q30 -52 14 -15 Q48 -38 10 -61Z', milk);
        });
        oval(0, -81, 73, 81, color, 0, edge, 4);
        oval(0, -61, 57, 56, milk);
        for (const j of [-1, 1]) {
          oval(j * 46, -16, 34, 23, milk, j * 0.28, edge, 4);
          line(j * 53, -12, j * 54, -4, edge, 2);
          line(j * 43, -12, j * 44, -4, edge, 2);
          const lift = hide ? 0 : bark ? 49 * spring : 25 * (1 + wave(0.5, 0.2 * j));
          oval(j * (65 + 0.45 * lift), -70 - lift, 24, 30, milk, 0.2 * j, edge, 4);
          oval(j * (65 + 0.45 * lift), -63 - lift, 10, 8, '#f2977d');
        }
        trace('M-74 -139 Q0 -91 74 -139 L62 -100 Q0 -66 -62 -100Z', red, edge, 3);
        dot(c, 0, -92, 19, amber);
        ring(0, -92, 16, '#a65526', 2);
        words('杰', 0, -92, 22, edge);
        place(0, -199 - (hide ? 0 : 6 * wave(1, id / 10)), 1, hide ? 0.16 : 0.11 * wave(0.25, id / 8), () => {
          for (const j of [-1, 1]) {
            place(
              j * 61,
              -41,
              j,
              0.2 * j * spring,
              () => {
                trace('M-40 -10 Q40 -96 47 -78 Q67 -38 48 49Z', color, edge, 5);
                trace('M-4 -22 L37 -55 38 5Z', '#fa9582');
              },
              1
            );
          }
          trace(
            'M-101 -27 Q-70 -93 0 -88 Q83 -91 103 -25 L121 20 111 19 Q122 69 50 83 Q-30 103 -90 60 L-120 25 -112 24Z',
            color,
            edge,
            5
          );
          trace('M-112 19 Q-64 43 -16 2 L0 -15 18 2 Q54 38 110 20 Q93 87 0 84 Q-99 77 -112 19Z', milk);
          for (const j of [-1, 1]) {
            const X = j * 48;
            oval(j * 70, 31, 18, 8, '#ff957e');
            if (hide || sin(t * 3 + id) > 0.97 || bark) {
              place(X, 0, j, hide ? PI : 0, () => trace('M-15 4 Q0 -13 15 4', null, edge, 6), 1);
            } else {
              oval(X, 0, 12, 16, '#311f26');
              dot(c, X - 4, -5, 4.9, white);
            }
            oval(j * 44, -26, 13, 5, milk, j * 0.17);
          }
          oval(0, 14, 15, 10, '#41252a');
          if (bark) {
            oval(0, 45, 20, 11 + 13 * pulse, edge);
            oval(0, 50 + 7 * pulse, 12, 6 + 6 * pulse, '#f86f6b');
          } else trace('M-25 28 Q-14 42 0 27 Q14 42 25 28', null, edge, 4);
          star(0, -48, 13, light);
          if (id % 3 === 1) {
            fill(-63, -86, 126, 13, '#2a4154');
            fill(-35, -116, 70, 39, '#2a4154');
            star(0, -92, 15, amber);
          }
          if (id % 3 === 2) lotus(-49, -74, 0.75, -0.55);
        });
      });
    }
    function paw(x, y, s, a, hue) {
      place(x, y, s, a, () => {
        for (let i = 0; i < 4; i++)
          oval((i - 1.5) * 14, i === 0 || i === 3 ? -10 : -19, 6, 9, hue, (i - 1.5) * 0.29);
        trace('M-19 9 Q0 -23 19 9 Q27 31 2 22 Q-25 30 -19 9Z', hue);
      });
    }
    function disciple(x, y, s, id, convert) {
      const k = ease(convert * 5);
      if (k < 1)
        place(x, y, s, -0.1 * sin(beat * PI + id), () => {
          const coat = [red, '#347781', '#4b4574', '#ab793d'][id % 4];
          oval(0, -80, 72, 82, coat, 0, dark, 6);
          trace('M-52 -114 L17 -62 55 -112 M-53 -49 H53', null, light, 11);
          for (let j of [-1, 1]) {
            oval(j * 49, -13, 28, 14, dark);
            line(j * 51, -94, j * 93, -94 - 43 * pulse, coat, 43);
            dot(c, j * 99, -94 - 43 * pulse, 18, '#ffc59b');
          }
          dot(c, 0, -288, 37, dark);
          fill(-36, -280, 72, 10, amber);
          oval(0, -202, 113, 95, dark);
          oval(0, -184, 90, 77, '#ffdab1');
          trace('M-94 -163 Q-79 -182 -19 -218 Q10 -185 89 -202 L61 -261 H-75Z', dark);
          for (const j of [-1, 1]) oval(j * 43, -177, 8, 13, dark);
          oval(0, -144, 12, 7 + 9 * pulse, '#762f34');
        });
      if (k > 0) pup(x, y, s * (0.6 + k * 0.4), id, 'bark', 0.68);
      if (convert > 0 && convert < 0.45) burst(x, y - 174 * s, convert / 0.45, light, 288 * s);
    }

    function flight(k = 1, n = 4) {
      for (let i = 0; i < n; i++) {
        const z = i / n;
        crane(
          c,
          (-176 + u * (2060 + 260 * z) - 168 * z) * k + (1 - k) * 800,
          284 + 140 * z + 53 * sin(u * tau + i),
          0.87 - 0.54 * z,
          t * 4 + i * 0.72,
          0.12 * cos(u * tau + i)
        );
      }
    }
    function envelope(x0, y0, x1, y1, h, s = 1.25) {
      const k = ease(u);
      for (let j = 0; j < 23; j++) {
        const v = k - 0.006 * j;
        if (v < 0) break;
        star(lerp(x0, x1, v), lerp(y0, y1, v) - h * sin(PI * v) + 7 * sin(j * 1.27), 9 - j * 0.34, light);
      }
      const x = lerp(x0, x1, k),
        y = lerp(y0, y1, k) - h * sin(PI * k);
      glow(c, x, y, 110 * s, '#ffcb6c8a');
      paper(c, x, y, s * (0.7 + 0.3 * sin(PI * u)), 0.26 * sin(3 * PI * u));
    }
    function countSteps(delay = 0) {
      const k = frac((beat - delay) / 4) * 4;
      for (let i = 0; i < 4; i++) {
        const size = max(0, 1 - abs(k - i - 0.24) * 2);
        const x = 560 + i * 160;
        dot(c, x, 166, 49 + 10 * size, '#141e3ccc');
        ring(x, 166, 49 + 10 * size, amber, 2);
        if (size > 0) glow(c, x, 168, 104 * size, '#fff5ae99');
        words('五六七八'[i], x, 168 - 14 * size, 51 + 32 * size, size ? light : '#efe8d9bf');
      }
    }
    function thread(x1, y1, x2, y2, k = 1) {
      const p = new Path2D();
      for (let i = 0; i <= round(160 * k); i++) {
        const z = i / 160,
          x = lerp(x1, x2, z),
          y = lerp(y1, y2, z) + (78 + 24 * sin(3 * t + tau * z)) * sin(PI * z);
        if (i === 0) p.moveTo(x, y);
        else p.lineTo(x, y);
        if (i % 20 === 0) star(x, y, 7, light);
      }
      trace(p, null, '#fc6042', 6);
      trace(p, null, '#ffd686', 2);
    }
    function closeHero(girl, s = 2.8, pose = {}) {
      hero(girl ? 939 : 667, 389 + 340 * s, s, girl ? -1 : 1, girl, pose);
    }
    function danceDuo(k) {
      portico();
      countSteps();
      for (let i = 0; i < 2; i++) {
        const x = 545 + 510 * i;
        oval(x, 725, 116, 14, '#020d2288');
        hero(x, 724, 1.13, i ? -1 : 1, !!i, { dance: true, delay: i ? 0 : k });
        const phase = frac(beat - (i ? 0 : k));
        oval(x, 727, 48 + phase * 106, 3 + phase * 12, null, 0, '#ffd98696', 3 * (1 - phase) + 0.4);
      }
      frameHall();
    }
    const duet = [
      [
        0,
        '',
        () => {
          valley('night', 1, true);
          for (let j = 0; j < 10; j++)
            lotus(180 + 150 * j + 23 * sin(t + j), 700 + (j % 3) * 59, 0.71 + (j % 4) * 0.22, sin(t + j) * 0.06);
          flight(1, 3);
          floating('light');
        }
      ],
      [
        0.043,
        '五年灯下练，一镜照春秋',
        () => {
          valley('night', -1);
          portico();
          for (let i = 0; i < 5; i++) lantern(276 + i * 262, -30, 0.6 + 0.11 * i, 0.08 * sin(t * 2 + i));
          hero(735 + 120 * sin(u * PI), 731, 1.39, 1, false, { dance: true });
          floating('light');
        }
      ],
      [
        0.093,
        '曲终灯已尽，足下尚留声',
        () => {
          valley('ice', 0, true, false);
          c.save();
          c.beginPath();
          c.arc(800, 415, 302, 0, tau);
          c.clip();
          fill(375, 56, 850, 718, '#1f3649bc');
          hero(793, 774, 1.36, 1, false, { dance: true, bow: 0.15 });
          c.restore();
          lens(800, 415, 327, 0.09 * sin(t));
          floating('snow', 42, 0.52);
        }
      ],
      [
        0.145,
        '隔着一方镜，也有人数着拍子',
        () => {
          valley('jade', 1);
          portico();
          hero(1228 - 185 * ease(u), 745, 1.29, -1, true, { dance: true });
          hero(396, 891, 1.65, 1, false, { bow: -0.08 });
          lens(1016, 442, 307, 0.18 * cos(t * 0.7));
          frameHall();
          floating('flower');
        }
      ],
      [
        0.197,
        '五六七八　你一笑我就慢半拍',
        () => {
          valley('dusk', 0);
          danceDuo(0.5 * tween(0.08, 0.24));
          floating('light');
        }
      ],
      [
        0.252,
        '我的运都用来遇到某个人了',
        () => {
          valley('night', -1, true);
          sigil(493, 334, 237 + 9 * wave(0.25), t * 0.14, '#fadd989e');
          for (let i = 0; i < 9; i++) {
            const a = (i * tau) / 9 + t * 0.82,
              r = (1 - tween(0.1, 0.86)) * 290;
            star(493 + r * cos(a), 334 + r * sin(a), 14 + 4 * sin(t * 6 + i), light, a);
          }
          closeHero(true, 2.1, { bow: 0.05 + 0.22 * tween(0.4, 0.7) });
          burst(493, 334, (u - 0.73) * 4);
          floating('light');
        }
      ],
      [
        0.309,
        '念到「某个人」，你怎么先笑了',
        () => {
          valley('dawn', 0, true, false);
          flight(1, 6);
          envelope(140, 610, 1460, 480, 275, 1.72);
          floating('flower', 34);
        }
      ],
      [
        0.356,
        '我也曾对着镜子练转身',
        () => {
          valley('jade', -1);
          portico();
          frameHall();
          for (let i = 3; i > 0; i--)
            alpha(0.105, () => hero(835 + 58 * i, 725, 1.4, -1, true, { dance: true, delay: i * 0.24 }));
          hero(834, 725, 1.4, -1, true, { dance: true });
          floating('flower', 84, 1.2);
        }
      ],
      [
        0.41,
        '牛姐又送来一杯咖啡',
        () => {
          valley('peach', -1);
          portico();
          frameHall();
          hero(1153, 862, 1.8, -1, true, { bow: 0.27, reach: true });
          fill(-60, 655, 1800, 256, '#623735');
          fill(-60, 651, 1800, 12, amber);
          cup(310 + 336 * tween(0.05, 0.64), 634, 1.56, '昨');
          envelope(80, 480, 905, 504, 226, 1.36);
        }
      ],
      [
        0.461,
        '听到那个「又」，我就知道是谁',
        () => {
          valley('dusk', 0, true);
          fill(-20, 643, 1680, 277, '#402139');
          cup(535, 638, 1.26, '昨');
          cup(996, 638 - 430 * (1 - tween(0.01, 0.26)), 1.7, '又');
          burst(990, 457, (u - 0.27) * 2.5, light);
          alpha(tween(0.26, 0.5), () => {
            glow(c, 965, 211, 209, '#d2531ee1');
            c.save();
            c.shadowColor = '#7d2810';
            c.shadowBlur = 15;
            words('又', 965, 222 + 8 * wave(0.25), 174 + 13 * pulse, light);
            c.restore();
          });
          floating('light');
        }
      ],
      [
        0.513,
        '整个直播间，属你最好找',
        () => {
          valley('night', 0);
          portico();
          alpha(0.22 + 0.56 * pow(sin(PI * u), 2), () =>
            hero(548, 727, 1.2, 1, false, { letter: true, bow: 0.22 })
          );
          const x = 451 + 96 * ease(u);
          fill(x - 90, 163, 275, 562, '#0b213663');
          line(x - 90, 163, x - 90, 722, amber, 8);
          line(x + 185, 163, x + 185, 722, amber, 8);
          hero(1249 - 143 * ease(u), 748, 1.31, -1, true, { reach: true, bow: -0.13 });
          for (let i = 0; i < 3; i++) star(555 + i * 65, 191 + 32 * sin(t * 3 + i), 17, light);
          frameHall();
          floating('light');
        }
      ],
      [
        0.562,
        '你叫我转过镜头看看晚霞',
        () => {
          valley('dusk', 1, true, false);
          flight(1, 4);
          hero(395, 960, 1.82, 1, true, { reach: true, bow: -0.15 });
          lens(968 + 155 * tween(0.03, 0.7), 401 - 81 * ease(u), 258 + 55 * ease(u), 0.17 + 0.15 * sin(t * 0.8));
          floating('flower');
        }
      ],
      [
        0.613,
        '自己却在弹幕里问我累不累呀',
        () => {
          valley('night', 1, true);
          closeHero(false, 2.82, { letter: true, bow: 0.16 + 0.06 * sin(t * 2) });
          envelope(843, 593, 1565, 239, 142, 1.65);
          floating('light');
        }
      ],
      [
        0.66,
        '你看晚霞　我看你看晚霞',
        () => {
          valley('dusk', 0, true, false);
          for (let i = 0; i < 8; i++)
            lotus(186 + 171 * i + 9 * sin(t + i), 720 + 43 * sin(i * 3), i % 2 ? 1 : 0.7, 0.14 * sin(t + i));
          hero(373, 781, 1.14, 1, false, { bow: -0.08 });
          hero(1084 + 73 * u, 772, 1.18, 1, true, { bow: -0.18 });
          flight(1, 2);
          floating('flower', 52);
        }
      ],
      [
        0.706,
        '说好只等这一口，竟等到两点半',
        () => {
          valley('night', 1);
          portico();
          frameHall();
          const a = -PI / 2 + tween(0.05, 0.75) * PI * 3;
          ring(540, 369, 206, light, 5);
          ring(540, 369, 219, amber, 2);
          for (let j = 0; j < 12; j++)
            dot(c, 540 + 185 * cos((j * PI) / 6), 369 + 185 * sin((j * PI) / 6), 6, light);
          line(540, 369, 540 + 158 * cos(a), 369 + 158 * sin(a), light, 8);
          line(540, 369, 540 + 112 * cos(a / 12 - 0.915), 369 + 112 * sin(a / 12 - 0.915), amber, 11);
          hero(1083, 732, 1.28, -1, false, { bow: 0.22 + 0.1 * wave(0.25) });
          cup(865, 707, 0.88, '等');
          floating('light');
        }
      ],
      [
        0.755,
        '以前总怕慢了，没人会等',
        () => {
          valley('snow', -1, true, false);
          hero(812 - 310 * u, 751, 1.18, -1, false, { dance: true, bow: 0.33 });
          floating('snow', 105);
          envelope(1550, 445, 701, 381, 183, 1.56);
        }
      ],
      [
        0.801,
        '今天我把第八拍，留给那个人',
        () => {
          valley('dawn', 1);
          portico();
          hero(1163, 731, 1.27, -1, true, { reach: true });
          hero(309 + 253 * tween(0.15, 0.89), 731, 1.27, 1, false, { reach: true });
          thread(1023, 394, 448 + 253 * tween(0.15, 0.89), 394, tween(0.02, 0.56));
          frameHall();
          floating('flower');
        }
      ],
      [
        0.855,
        '五六七八　这一次我们慢半拍',
        () => {
          valley('peach', 0);
          danceDuo(0.5 * (1 - tween(0.12, 0.57)));
          floating('flower', 92);
        }
      ],
      [
        0.91,
        '再数一遍　我们从头再来',
        () => {
          valley('night', 0, true);
          hero(597, 766, 1.12, 1, false, { reach: true });
          hero(1003, 766, 1.12, -1, true, { reach: true });
          thread(722, 461, 878, 461);
          flight(1, 3);
          floating('light', 110);
        }
      ],
      [
        0.962,
        '主播　早点睡吧',
        () => {
          valley('night', 0, true);
          for (let i = 0; i < 7; i++)
            lotus(214 + i * 204 + 49 * u, 720 + 19 * sin(t + i), 0.8 + (i % 2), 0.13 * sin(i + t));
          floating('light');
          envelope(633, 626, 823, 344, 112, 1.46);
        }
      ]
    ];

    function barkMarks(x, y, s) {
      const k = frac(beat / 4) * 4;
      for (let i = 0; i < 3; i++) {
        const z = clamp((k - i) * 3.9);
        if (!z) continue;
        const X = x + (i - 1) * 221 * s,
          Y = y + (i === 1 ? 0 : 62) + 13 * sin(beat * 3 + i);
        place(X, Y, z * s, (i - 1) * 0.24, () => {
          star(0, 0, 113, red, PI / 4);
          words('汪', 0, 0, 103 + 13 * pulse, light);
        });
      }
    }
    function litter(n, s, y, row = 0, turns = false) {
      for (let i = 0; i < n; i++) {
        const id = row * n + i,
          j = (i + 0.5) / n,
          x = 1600 * j;
        oval(x, y + 6, 103 * s, 14 * s, '#0b132644');
        if (turns) disciple(x, y, s, id, 1.9 * u - j - row * 0.17);
        else pup(x, y, s, id, 'bark', 0.8);
      }
    }
    function ledger(x, y, w, s1, s2 = '') {
      place(x, y, 1, 0.019 * wave(0.25), () => {
        fill(-w, -129, 2 * w, 258, '#ffebbc');
        fill(-w, -141, 2 * w, 9, amber);
        fill(-w, 132, 2 * w, 9, amber);
        for (const i of [-1, 1]) {
          fill(w * i - 19, -163, 38, 326, '#753536');
          fill(w * i - 15, -147, 30, 294, red);
          fill(w * i - 9, -146, 7, 292, amber);
        }
        words(s1, 0, s2 ? -39 : 0, 84, '#692d29', w * 1.83);
        if (s2) words(s2, 0, 54, 55, '#a64e30', w * 1.78);
      });
    }
    function trail(n, z) {
      for (let i = 0; i < n; i++) {
        const k = clamp((z * n - i) * 1.3);
        if (k) paw(94 + 150 * i, 537 + 57 * (i % 2) + 42 * sin(i), k * 1.35, 0.92, light);
      }
    }
    const comedy = [
      [
        0,
        '',
        () => {
          valley('peach', 1);
          portico();
          pup(1160, 733, 1.72, 0, 'happy', 0.63);
          frameHall();
          floating('flower');
        }
      ],
      [
        0.043,
        '今夜点卯，怎么多了一条尾巴',
        () => {
          valley('jade', 0);
          portico();
          for (let i = 0; i < 6; i++) disciple(192 + i * 240, 696, 0.88, i, -1);
          fill(-10, 685, 1620, 256, '#602e32');
          pup(308 + 953 * u, 913 - 136 * sin(PI * u), 1.27);
          frameHall();
        }
      ],
      [
        0.095,
        '堂主问，右下角是谁家的小狗',
        () => {
          valley('peach', -1);
          portico();
          ledger(669, 347, 461, '灵 兽 名 册', '右下角，报上名来');
          pup(1286, 823 - 144 * ease(u), 1.1, 0, 'happy', 0.42);
          frameHall();
        }
      ],
      [
        0.145,
        '名字未改，狗牌先到了',
        () => {
          sky('peach', 800, 437, 301);
          sigil(800, 418, 325, t * 0.45, '#ffec98df');
          place(800, 403, 1 + 0.1 * pulse, 0.16 * wave(0.33), () => {
            line(-91, -535, 0, -161, red, 19);
            line(91, -535, 0, -161, red, 19);
            ring(0, -155, 33, '#8b4326', 16);
            dot(c, 0, 0, 153, '#a9472b');
            ring(0, 0, 147, amber, 14);
            ring(0, 0, 132, light, 4);
            words('杰', 0, 0, 186, light);
            star(99, -94, 31 + 13 * pulse, white);
          });
          paw(300, 395, 3, 0.4 * sin(t), light);
          paw(1300, 395, 3, -0.4 * sin(t), light);
        }
      ],
      [
        0.19,
        '此法不难，听为师数到三',
        () => {
          valley('night', 0);
          portico();
          hero(449, 749, 1.35, 1, false, { reach: true });
          pup(1078, 720, 1.09, 0, 'happy', 0);
          for (let i = 0; i < 3; i++) {
            const j = frac(beat / 4) * 4;
            if (j > i) words('一二三'[i], 828 + i * 177, 212, 116 + 12 * pulse, '#f7784a');
          }
          frameHall();
          floating('light');
        }
      ],
      [
        0.24,
        '主人晚安　汪汪汪',
        () => {
          valley('peach', 0);
          portico();
          barkMarks(800, 177, 1.2);
          pup(800, 768, 1.34, 0, 'bark');
          pup(342, 733, 0.83, 1);
          pup(1258, 733, 0.83, 2);
          frameHall();
        }
      ],
      [
        0.294,
        '传功第一式　隐去身形',
        () => {
          valley('night', 1);
          portico();
          trail(10, u);
          alpha(1 - 0.89 * tween(0.06, 0.3), () => pup(196 + 1170 * ease(u), 765, 1.16));
          frameHall();
          floating('light');
        }
      ],
      [
        0.341,
        '隐得了身，藏不住尾巴',
        () => {
          valley('jade', -1);
          portico();
          pup(758 + 24 * wave(0.15), 733, 1.6, 0, 'bark', 0.2);
          fill(259, 133, 558, 618, '#69373b');
          fill(275, 147, 526, 600, '#ffdeb1');
          fill(289, 159, 498, 574, '#235867');
          words('隐', 539, 451, 238, light);
          paw(538, 633, 1.7, 0.09, amber);
          for (let j = 0; j < 3; j++) star(1178, 352 + j * 83, 20 + 8 * wave(1, j / 3), light);
          frameHall();
        }
      ],
      [
        0.387,
        '传功第二式　按时下值',
        () => {
          valley('peach', 1);
          portico();
          ledger(600, 324, 404, '今日已到额度', '明日继续');
          pup(1221, 740, 1.15, 1, 'happy', 0.47);
          for (let i = 0; i < 5; i++) {
            const x = 153 + i * 149;
            const k = ease(2.5 * u - i * 0.32);
            dot(c, x, 656 + 265 * k, 51, '#ffc864');
            ring(x, 656 + 265 * k, 42, '#cb682c', 5);
            words('翅', x, 656 + 265 * k, 49, '#7b3029');
          }
          frameHall();
        }
      ],
      [
        0.441,
        '传功第三式　只说走，不说去哪儿',
        () => {
          valley('jade', 1);
          portico();
          pup(760 + 936 * sin(PI * u), 737, 1.19, 0, 'happy', 1.44);
          for (let i = 0; i < 2; i++) if (u > i * 0.56) ledger(327 + i * 434, 253 + i * 263, 218, '我走了');
          frameHall();
          floating('flower');
        }
      ],
      [
        0.49,
        '十三秒后，还是这只',
        () => {
          valley('night', 1, true);
          sigil(800, 374, 253, -t * 0.42, '#ffe9989e');
          words(String(13 - floor(13 * tween(0, 0.58))), 800, 368, 157, light);
          pup(801, 1160 - 425 * tween(0.47, 0.68), 1.45, 0, 'bark');
          burst(800, 396, (u - 0.55) * 3);
          floating('light');
        }
      ],
      [
        0.539,
        '祖师只教了三声',
        () => {
          sky('peach', 800, 358, 258);
          for (let i = 0; i < 28; i++) {
            const a = (tau * i) / 28;
            line(
              800 + 353 * cos(a),
              399 + 353 * sin(a),
              800 + 950 * cos(a),
              399 + 950 * sin(a),
              '#ffdb7f99',
              6 + pulse * 5
            );
          }
          pup(800, 849, 1.83, 0, 'bark', 0.4);
          barkMarks(800, 173, 0.96);
        }
      ],
      [
        0.589,
        '前排已经会了',
        () => {
          valley('dawn', 0);
          portico();
          litter(5, 0.94, 710, 0, true);
          frameHall();
          barkMarks(800, 168, 0.93);
          floating('light');
        }
      ],
      [
        0.641,
        '后山听说不点名，全来了',
        () => {
          valley('night', -1, true);
          flight(1, 3);
          for (let i = 0; i < 4; i++) {
            const x = -220 + ease(u) * (1280 + i * 129) + i * 405;
            const y = 590 - i * 91 + 24 * wave(0.25, i / 5);
            const X = x - 330;
            sword(X, y, 1.2, -0.14);
            pup(X + 153, y - 28, 0.46 + i * 0.03, i, 'bark', 0.36);
          }
          floating('light');
        }
      ],
      [
        0.69,
        '长老拍案　成何体统',
        () => {
          valley('peach', -1);
          portico();
          frameHall();
          disciple(763, 779, 1.71, 1, -1);
          fill(-40, 662, 1680, 294, '#5a3029');
          fill(-30, 661, 1680, 10, amber);
          cup(1053, 647 - 38 * pulse, 1.18, '静', 0.06 * wave());
          burst(576, 662, frac(beat / 2), light, 171);
        }
      ],
      [
        0.735,
        '案还没落，长老也学会了',
        () => {
          valley('dawn', 1);
          portico();
          disciple(759, 774, 1.33, 1, u - 0.15);
          frameHall();
          barkMarks(786, 172, 0.91);
          floating('flower');
        }
      ],
      [
        0.784,
        '一声传前殿，两声过山梁',
        () => {
          valley('jade', 0);
          portico();
          litter(9, 0.54, 468, 0, true);
          litter(7, 0.73, 601, 1, true);
          litter(5, 0.95, 773, 2, true);
          frameHall();
          floating('light');
        }
      ],
      [
        0.834,
        '第三声，全宗门都姓杰了',
        () => {
          valley('peach', 0);
          portico();
          litter(9, 0.53, 512);
          litter(6, 0.78, 635, 1);
          litter(3, 1.12, 793, 2);
          barkMarks(800, 149, 0.85);
          frameHall();
          floating('flower', 112, 1.7);
        }
      ],
      [
        0.89,
        '掌灯的也困了，今晚就到这里',
        () => {
          valley('night', 1);
          portico();
          frameHall();
          for (let i = 0; i < 4; i++) pup(363 + i * 288, 750, 0.96, i, 'sleep', 0);
          lantern(800, 43 + 33 * wave(0.14), 1.53, sin(t) * 0.096);
          floating('light');
        }
      ],
      [
        0.949,
        '主人晚安　汪汪汪',
        () => {
          valley('night', 0, true);
          pup(800, 733, 1.09, 0, 'sleep', 0);
          for (let i = 0; i < 3; i++) {
            const f = frac(t * 0.25 + i / 3);
            alpha(1 - f, () => words('汪', 972 + 166 * f, 476 - 318 * f, 65 - 21 * f, light));
          }
          for (let i = 0; i < 6; i++) lotus(130 + i * 255 + 58 * u, 782 + 25 * sin(i + t), 0.87, 0);
          floating('light');
        }
      ]
    ];

    // 脊骨依波相连续弯曲，鳞与背鳍顺切线转动。颚、须、鬃毛独立摆动。
    function dragon(x, y, s, dir = -1, fire = false, tilt = 0) {
      const main = fire ? '#912d32' : '#1e5575',
        rim = fire ? '#ff9744' : '#84e8ff',
        horn = fire ? light : '#d6fdff';
      place(
        x,
        y,
        dir * s,
        tilt,
        () => {
          const spine = (a) => [-a * 1180, 119 * sin(PI * 3.4 * a - t * 2.4) * sin(PI * a) + 121 * a];
          for (let i = 39; i >= 0; i--) {
            const a = i / 40,
              [X, Y] = spine(a),
              [b, d] = spine(a + 0.0125);
            place(X, Y, 1 - a * 0.8, Math.atan2(Y - d, X - b), () => {
              trace('M-44 -30 L-68 -91 14 -46 27 -12Z', rim);
              oval(0, 0, 52, 53, main, 0, rim, 2);
              trace('M-31 21 Q-12 63 35 33 L40 46 Q-12 69 -34 40Z', horn);
              trace('M-7 -41 L4 -17 22 -11 -1 -4 -11 17 -21 -18Z', rim);
            });
          }
          place(0, 0, 1, 0.1 * sin(t * 3), () => {
            for (const sign of [-1, 1]) {
              place(-59, -31, 1, 0.42 * sign, () => {
                trace('M21 22 Q-114 8 -150 -102 L-68 -48 -74 -95 -34 -27 34 -8Z', horn, main, 4);
              });
              ribbon(-69, -7, -284, sign * 110, 73, rim, sign);
            }
            trace('M-116 -42 Q-60 -98 36 -50 L86 -9 145 -9 Q169 11 140 30 L43 25 -37 48 -114 19Z', main, rim, 5);
            place(-22, 24, 1, 0.2 + 0.33 * abs(wave(0.5)), () => {
              trace('M0 0 Q58 21 160 17 Q139 56 49 51 L-7 21Z', main, rim, 4);
              trace('M119 21 L123 -9 141 19Z', white);
            });
            trace('M68 27 L81 62 93 27 M31 31 L46 55 56 28', white);
            trace('M-65 -40 L5 -27 38 -7 -13 -12Z', horn);
            dot(c, 7, -19, 8, dark);
            glow(c, 0, -25, 52, fire ? '#ffd179bf' : '#93feffb5');
            trace('M-91 -65 L-18 -45 30 -27 -15 -57Z', rim);
            dot(c, 131, 3, 7, dark);
            ribbon(133, 7, -302, 87, 7, horn, 1.4);
            ribbon(138, 3, -273, -83, 6, horn, 2.6);
          });
        },
        s
      );
    }
    function ice(x, y, r, k = 0) {
      place(x, y, r / 244, 0, () => {
        for (let i = 0; i < 12; i++) {
          const a = (tau * i) / 12;
          const d = k * (220 + 144 * motes[i][2]);
          place(d * cos(a), d * sin(a) + k * k * 245, 1, a + k * ((i % 3) - 1) * 2.1, () => {
            trace(
              'M0 0 L80 -3 98 -29 231 -62 262 -12 216 58 99 22 66 27Z',
              i % 2 ? '#49ccffc2' : '#99def8be',
              '#cefdff',
              2
            );
            trace('M71 27 L160 -43 231 -62 131 40Z', '#deffff8c');
          });
        }
        if (k < 0.2)
          alpha(1 - k * 5, () => {
            ring(0, 0, 174, white, 3);
            words('温柔', 0, 0, 105, dark);
          });
      });
    }
    function volley(n, angle, hot = false) {
      for (let i = 0; i < n; i++) {
        const [x, y, z, a] = motes[i];
        const k = frac(beat * 0.18 + a);
        const X = ((x + 700 * k * cos(angle) + 2020) % 2000) - 200,
          Y = -242 + 1370 * k;
        line(X, Y, X - 210 * cos(angle), Y - 210 * sin(angle), hot ? '#ff9c4e8e' : '#a7f6ffad', 2 + z * 5);
        sword(X, Y, 0.23 + z * 0.26, angle, hot);
      }
    }
    function slash(x, y, r, k, hot = false) {
      if (k < 0 || k >= 1) return;
      const p = new Path2D(),
        a = -2.25 + k * 4.8;
      p.arc(x, y, r, a - 1.8, a);
      p.arc(x, y, r - 55 * sin(PI * k), a, a - 1.8, true);
      trace(p, hot ? '#ffcb53b0' : '#9ceaffb9', white, 3);
      star(x + r * cos(a), y + r * sin(a), 49, white, a);
    }
    function lines(k) {
      for (let i = 0; i < 70; i++) {
        const [x, y, z, a] = motes[i],
          X = 800 + cos(a) * 1380,
          Y = 431 + sin(a) * 860;
        const f = 0.4 + frac(z + t * 1.1) * 0.5;
        line(lerp(800, X, f), lerp(431, Y, f), X, Y, i % 3 ? '#efe9ff42' : '#ffd3954f', z * k * 6);
      }
    }
    function duel(hot = false, hit = 0.54) {
      const k = tween(0.12, hit),
        ret = tween(hit, 0.95),
        a = sin(PI * k);
      const x = 219 + 521 * k - 388 * ret;
      valley(hot ? 'ember' : 'ice', 0, true, false);
      dragon(1360 - 315 * k + 290 * ret, 395 + 117 * cos(PI * u), 1.06, -1, !hot, -0.13 + 0.22 * ret);
      hero(x, 686 - a * 214 + 44 * ret, 1.04, 1, false, {
        fly: 0.7 * a,
        strike: -1.14 + 0.92 * k + ret * 0.7,
        hot,
        lean: 0.28 * a
      });
      slash(x + 22, 396 - a * 197, 381, (u - hit + 0.23) * 2.4, hot);
      burst(964, 333, (u - hit) * 3.1, hot ? light : cyan, 489);
      floating(hot ? 'spark' : 'snow', 92, 1.6);
      lines(a);
    }
    const saga = [
      [
        0,
        '',
        () => {
          valley('ice', 1, true);
          hero(1160, 736, 1.27, 1, false, { strike: 0.56, bow: 0.24 });
          floating('snow', 128);
        }
      ],
      [
        0.034,
        '今日封心，立雪为誓',
        () => {
          valley('snow', -1);
          portico();
          hero(783, 739, 1.54, 1, false, { strike: 1.21 - tween(0.14, 0.74) * 2.28, bow: 0.22 * (1 - u) });
          sigil(844, 413, 262 + 91 * ease(u), t * 0.25, '#cbf8ff9a');
          floating('snow', 126);
        }
      ],
      [
        0.079,
        '所以以后　不会再温柔模式了',
        () => {
          valley('ice', 0, true, false);
          sigil(800, 420, 351, -t * 0.3, '#c4faffce');
          ice(800, 420, 239 * tween(0, 0.25) + 9 * pulse);
          burst(800, 420, (u - 0.19) * 2.7, cyan);
          floating('snow', 135, 1.7);
        }
      ],
      [
        0.125,
        '诀起，万剑归鞘',
        () => {
          valley('ice', 0, true);
          for (let i = 0; i < 15; i++) {
            const a = (tau * i) / 15 + t * 0.28,
              r = 440 - 211 * ease(u);
            sword(800 + r * cos(a), 414 + r * sin(a), 0.82, a);
          }
          hero(800, 710, 1.12, 1, false, { strike: -1.19, bow: 0.16 });
          floating('snow');
        }
      ],
      [
        0.165,
        '偏有一念，不肯受封',
        () => {
          sky('ember', 1117, 273, 225);
          dragon(1340 - 621 * u, 359 + 84 * sin(t * 1.7), 1.73, -1, true, 0.16 * cos(t * 2));
          floating('spark', 124, 2);
          lines(0.48);
        }
      ],
      [0.207, '山河动，第一剑斩牵挂', () => duel(false, 0.56)],
      [
        0.252,
        '剑入霜云，霜云化雨',
        () => {
          valley('night', 0, true, false);
          volley(37, 1.97);
          hero(703, 689 + 46 * wave(0.25), 1.16, 1, false, { fly: 1, strike: -0.47 + 0.43 * wave(0.25) });
          lines(0.6);
          floating('snow', 104, 2.45);
        }
      ],
      [
        0.292,
        '一封旧笺，竟比剑快',
        () => {
          valley('dusk', -1, true, false);
          hero(1134, 776, 1.31, -1, false, { reach: true, strike: 0.39 - tween(0.43, 0.87) * 0.92 });
          envelope(-73, 508, 932, 388, 242, 1.94);
          floating('spark', 47);
        }
      ],
      [
        0.334,
        '拆，还是不拆',
        () => {
          valley('night', 1, true);
          closeHero(false, 2.69, { letter: true, bow: 0.11 + 0.19 * tween(0.15, 0.72) });
          glow(c, 1058, 635, 191, '#efd88285');
          floating('light');
        }
      ],
      [
        0.371,
        '不拆。起第二阵',
        () => {
          sky('ice', 800, 388, 212);
          sigil(800, 406, 373, t * 0.6, '#edfbffe7');
          sword(800, 649, 1.73, -PI / 2);
          for (let i = 0; i < 8; i++) {
            const a = (tau * i) / 8 - t * 0.54;
            star(800 + 285 * cos(a), 405 + 285 * sin(a), 18 + 14 * pulse, white, a);
          }
          floating('snow', 138, 2);
          burst(800, 404, frac(beat / 6), cyan, 312);
        }
      ],
      [
        0.414,
        '第二剑斩惦念',
        () => {
          valley('ember', -1, true, false);
          dragon(512 + 128 * sin(t * 1.6), 331 + 78 * cos(t), 1.17, 1, true);
          hero(1344 - 336 * ease(u), 677 - 224 * sin(PI * u), 1.1, -1, false, {
            strike: -0.4 + wave(0.125),
            fly: 0.88,
            lean: 0.35
          });
          slash(946, 351, 330, frac(beat / 4));
          floating('spark', 104, 2.4);
          lines(0.72);
        }
      ],
      [
        0.457,
        '念若能断，何来回声',
        () => {
          valley('night', 0, true, false);
          const k = tween(0.05, 0.63);
          for (let i = 0; i < 8; i++)
            oval(
              800,
              662,
              25 + 410 * frac(k + i / 8 + t * 0.2),
              2 + 48 * frac(k + i / 8 + t * 0.2),
              null,
              0,
              '#cff7ff85',
              2.6
            );
          sword(800, 60 + k * 356, 1.03, PI / 2);
          floating('light');
          burst(800, 655, (u - 0.53) * 2.7, cyan);
        }
      ],
      [
        0.493,
        '九霄降雪，炉火未熄',
        () => {
          valley('ice', 0, true);
          dragon(372 + 324 * ease(u), 358 + 97 * sin(t * 1.6), 0.92, 1, true);
          dragon(1231 - 321 * ease(u), 386 + 92 * cos(t * 1.6), 0.96, -1, false);
          sigil(800, 427, 160 + 31 * wave(0.25), t * 0.74, light);
          floating('snow');
          floating('spark', 95, 1.68);
        }
      ],
      [
        0.539,
        '第三剑，斩谁',
        () => {
          valley('ember', 0);
          closeHero(false, 2.34, {
            hot: true,
            strike: -0.72 + 0.66 * tween(0.1, 0.7),
            bow: 0.23 - 0.35 * ease(u)
          });
          floating('spark', 122, 2);
          lines(0.35);
        }
      ],
      [0.582, '我这一剑，先开天门', () => duel(true, 0.47)],
      [
        0.627,
        '万人听令，退至山门之外',
        () => {
          valley('ember', 0, true);
          for (let i = 0; i < 5; i++) {
            const k = frac(t * 0.19 + i / 5);
            sword(-390 + 2430 * k, 649 - 433 * sin(PI * k) + 41 * i, 0.83 + i * 0.17, -0.3, true);
          }
          volley(13, 1.17, true);
          floating('spark', 126, 1.8);
        }
      ],
      [
        0.674,
        '只留一人，守住封印',
        () => {
          sky('ice', 800, 329, 269);
          ice(800, 404, 301);
          hero(438 + 131 * u, 781, 1.37, 1, false, { strike: -0.8 + 0.68 * ease(u), hot: true });
          floating('snow', 122, 1.41);
          floating('spark', 39);
        }
      ],
      [
        0.718,
        '阵外忽然有人叹了口气',
        () => {
          valley('night', -1, true);
          hero(921, 750, 1.35, -1, false, {
            bow: 0.17 * tween(0.27, 0.57),
            strike: -1.04 + 1.2 * tween(0.24, 0.69)
          });
          for (let i = 0; i < 4; i++) {
            const k = frac(u * 1.2 + i * 0.25);
            alpha(1 - k, () => ring(-31, 413, k * 1313, light, 9 * (1 - k)));
          }
          floating('snow', 66, 0.47);
        }
      ],
      [
        0.76,
        '不许叹气',
        () => {
          sky('ember', 800, 426, 321);
          sigil(800, 419, 359, -t * 0.41, light);
          for (let i = 0; i < 4; i++) {
            const k = ease((u - 0.083 * i) * 8);
            if (k > 0) words('不许叹气'[i], 422 + i * 254, 420, k * 213, dark);
          }
          burst(800, 412, (u - 0.36) * 2.1);
          lines(0.8);
          floating('spark', 99, 2);
        }
      ],
      [
        0.796,
        '话音未落，冰封先破',
        () => {
          valley('ice', 0, true, false);
          ice(800, 422, 261, tween(0.16, 0.85));
          sword(196 + 448 * tween(0, 0.25), 422, 1.39, -0.07, true);
          slash(639, 451, 298, tween(0.05, 0.65), true);
          burst(800, 399, (u - 0.21) * 2.15, light, 620);
          floating('snow', 105, 1.91);
        }
      ],
      [
        0.841,
        '原来最难斩的，是这一声惦记',
        () => {
          valley('dawn', -1, true, false);
          flight(1, 4);
          hero(991, 731, 1.12, -1, false, { strike: 0.26 + tween(0.02, 0.78) * 0.67, bow: 0.24 });
          floating('flower', 99);
        }
      ],
      [
        0.882,
        '收剑。下山',
        () => {
          valley('jade', 1);
          portico();
          frameHall();
          hero(268 + 825 * u, 739, 1.12, 1, false, { dance: true });
          lantern(1290, 137, 1.42, 0.13 * sin(t));
          floating('flower', 64);
        }
      ],
      [
        0.921,
        '山下茶寮，照常开门',
        () => {
          valley('peach', -1);
          portico();
          frameHall();
          ledger(1125, 322, 304, '牛 姐 茶 寮');
          hero(437, 846, 1.63, 1, false, { letter: true, bow: 0.2 });
          fill(723, 579, 962, 325, '#713d2b');
          fill(723, 577, 962, 12, amber);
          cup(1095, 555, 1.14, '又');
          floating('light');
        }
      ],
      [
        0.96,
        '牛姐…今天有咖啡了吗',
        () => {
          valley('dusk', 1, true, false);
          fill(0, 640, 1600, 370, '#412734');
          fill(0, 636, 1600, 11, amber);
          sword(415, 679, 2.15, -0.027);
          cup(796, 589, 2.1, '又');
          floating('light');
          frameHall();
        }
      ]
    ];

    const cuts = [duet, comedy, saga][index];
    let lastDuration = 0,
      bpm,
      offset,
      marks;
    function setTrack(duration) {
      lastDuration = duration;
      const second = index === 0 ? duration < story[4] : duration > story[4];
      [bpm, offset] = story[second ? 3 : 2];
      const pair = 120 / bpm;
      marks = cuts.map(([ratio], i) => (i ? offset + pair * round((duration * ratio - offset) / pair) : 0));
      marks.push(duration);
    }
    function credits(opening, caption) {
      fill(0, 0, 1600, 900, fade(c, 655, 902, '#03091a00', '#060d239d', '#020a19ed'));
      if (opening) {
        fill(0, 0, 1600, 900, fade(c, 0, 900, '#040c1e70', '#060e2429', '#070c224d'));
        const shift = 46 * (1 - tween(0.03, 0.46));
        glow(c, 520, 433, 642, '#030e24eb', 0.52);
        words('杰 门 琴 歌   ·   ' + story[1], 509, 309 + shift, 40, light, 676);
        line(261, 350 + shift, 747, 350 + shift, amber, 2);
        star(506, 350 + shift, 15, light);
        words(story[0], 512, 457 + shift, 113, white, 848);
        const hint = ['双镜隔云海，两心同一拍', '今夜三声起，明朝满座同', '长剑封心易，一杯忘情难'][index];
        words(hint, 510, 573 + shift, 43, light, 729);
      } else if (caption) {
        const last = part === cuts.length - 1;
        alpha((0.24 + 0.76 * tween(0, 0.1)) * (last ? 1 : 1 - 0.8 * tween(0.93, 1)), () => {
          const y = last ? 769 : 786;
          c.save();
          c.shadowColor = '#030a1b';
          c.shadowBlur = 13;
          c.shadowOffsetY = 3;
          words(caption, 800, y + 14 * (1 - tween(0, 0.11)), last ? 71 : 59, white, 1440);
          c.restore();
          if (last) {
            line(490, 836, 681, 836, amber, 1.6);
            line(919, 836, 1110, 836, amber, 1.6);
            words('终　曲', 800, 838, 31, light);
          }
        });
      }
      fill(0, 0, 1600, 23, '#030a15');
      fill(0, 877, 1600, 24, '#030a15');
    }
    return function drawFrame(ctx, seconds, duration) {
      const dur = Number.isFinite(duration) && duration > 12 ? duration : [168.96, 161.2, 196.92][index];
      if (lastDuration !== dur) setTrack(dur);
      t = clamp((Number(seconds) || 0) / dur) * dur;
      beat = ((t - offset) * bpm) / 60;
      pulse = pow((1 + cos(tau * beat)) * 0.5, 3);
      part = 0;
      while (part + 1 < cuts.length && marks[part + 1] <= t) part++;
      phase = t - marks[part];
      u = clamp(phase / max(0.001, marks[part + 1] - marks[part]));
      c = ctx;
      c.save();
      c.scale(W / 1600, H / 900);
      c.globalAlpha = 1;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.globalCompositeOperation = 'source-over';
      fill(0, 0, 1600, 900, '#061025');
      const zoom = 1.005 + 0.064 * (part % 2 ? u : 1 - u);
      const hit = index === 2 && [5, 14, 19].includes(part);
      const shake = hit ? 9 * pow(max(0, 1 - abs(u - 0.51) * 8), 2) : 0;
      c.save();
      c.translate(800 * (1 - zoom) + sin(76 * t) * shake, 450 * (1 - zoom) + cos(51 * t) * shake);
      c.scale(zoom, zoom);
      cuts[part][2]();
      c.restore();
      if (part > 0 && phase < 0.34) {
        alpha((1 - ease(phase / 0.34)) * 0.54, () => fill(0, 0, 1600, 900, index === 1 ? '#76362c' : '#061126'));
      }
      credits(part === 0, cuts[part][1]);
      c.restore();
    };
  }
  window.JMMusic = { create };
})();

;
/* scripts/film-index.js */
// 旧选录沿用名册中的公开位置。小戏补笺只供本回展示，不加入个人选录和灵签。
window.JMFilms = archive.films.map((film, index) => ({
  ...film,
  index,
  file: 'assets/留影' + String(index + 1).padStart(2, '0') + '.mp4',
  lines() {
    return film.refs.map(ref => {
      if (Array.isArray(ref)) return people[ref[0]].tags[ref[1]];
      const p = people.find(person => person.uid === ref.uid);
      return { p, type: '本人弹幕', t: ref.time, r: ref.room, m: ref.text };
    });
  }
}));

;
/* scripts/films.js */
(() => {
  document
    .querySelector('.hero')
    .insertAdjacentHTML(
      'beforeend',
      '<button data-stage="opening" class="jmPrologue"><i aria-hidden="true">▶</i>重映序章</button>'
    );
  const box = document.createElement('dialog');
  box.className = 'jmCinema';
  box.setAttribute('aria-label', '杰门留影阁');
  document.body.appendChild(box);
  const s = (sel) => box.querySelector(sel);
  const saved = 'jie.v2.opening',
    seen = 'jie.v2.seen',
    filmsSeen = 'jie.v3.films.seen',
    filmMuted = 'jie.v3.films.muted';
  const read = (key, d) => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? d;
    } catch {
      return d;
    }
  };
  const write = (key, v) => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {}
  };
  const historyList = (key) => new Set([].concat(read(key, [])).filter((n) => typeof n === 'string'));
  const button = (key, name, attrs = '') => '<button data-stage="' + key + '" ' + attrs + '>' + name + '</button>';
  const link = (file, name, body) =>
    '<a href="' + esc(file) + '" download="' + esc(name) + '" target="_blank" rel="noopener">' + body + '</a>';
  const duration = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const poster = (i) => jmAsset('assets/留影' + String(i + 1).padStart(2, '0') + '-封面.webp');
  const movieName = (i) => '第' + hanNumber(i + 1) + '回　' + JMFilms[i].title;
  const blurb = (text) => esc(text).replace(/[^。！？]+[。！？]?/g, '<span>$&</span>');
  const playMark = '<svg aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" d="M4 1.8 14 8 4 14.2Z"/></svg>';
  const paths = /^#?(opening|films|gallery|painting-\d+|movie-[1-9]\d?|mv-[1-3](?:-2)?|lineage|eggs|sim)$/;
  const other = {
    gallery: (places) => JMArt.open(0, places),
    lineage: () => JMLineage.open(),
    eggs: () => JMEgg.open(),
    sim: () => JMSim.open()
  };
  const panels = { gallery: 'jmGallery', lineage: 'jmLineage', eggs: 'jmEggBook', sim: 'jmSim' };
  function releaseOthers(key) {
    for (const [id, name] of Object.entries(panels)) {
      const panel = document.getElementById(name);
      if (id !== key && panel?.open) panel.close();
    }
    if ((other[key] || !paths.test(key)) && box.open) {
      cleanup();
      box.close();
    }
  }
  let active = '',
    teardown = () => {},
    last = 'films',
    preferMute = read(filmMuted, false) === true,
    returnEl;
  function cleanup() {
    teardown();
    teardown = () => {};
    if (box.contains(document.fullscreenElement)) document.exitFullscreen?.().catch(() => {});
    box.className = 'jmCinema';
    box.replaceChildren();
  }
  function close() {
    const hide = active;
    active = '';
    last = 'films';
    cleanup();
    if (box.open) box.close();
    window.JMNav?.closed('cinema');
    if (hide === 'opening') write(saved, true);
    if (returnEl?.isConnected) returnEl.focus({ preventScroll: true });
    returnEl = null;
  }
  function stopAudio() {
    window.stopSongs?.();
    window.JMEntrance?.skip();
    const key = document.getElementById('sound');
    if (key?.getAttribute('aria-pressed') === 'true') key.click();
  }
  function top(left, subtitle, skip = '收卷') {
    return (
      '<div class="jmFilmTop"><div>' +
      left +
      '<span>' +
      subtitle +
      '</span></div>' + (active === 'opening' ? '' : '<button class="jmLink" data-share-route>分享</button>') +
      '<button class="jmExit" data-film-exit>' +
      skip +
      '　×</button></div>'
    );
  }
  function library() {
    const watched = historyList(filmsSeen);
    const count = JMFilms.filter((m, i) => watched.has('movie-' + (i + 1))).length;
    const total = duration(JMFilms.reduce((sum, m) => sum + m.seconds, 0));
    box.classList.add('jmHall');
    const rows = JMFilms.map((m, i) => {
      const id = 'movie-' + (i + 1);
      const name = esc(movieName(i));
      const thumb = `<span class="jmCover">
        <img loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async" width="800" height="450" src="${esc(poster(i))}" alt="">
        <small>${playMark}${duration(m.seconds)}</small>${watched.has(id) ? '<i>已观</i>' : ''}
        </span><span class="jmMovieText">
          <small><em>第${hanNumber(i + 1)}回</em><span>${esc(m.cast)}</span></small>
          <b>${esc(m.title)}</b><span>${blurb(m.note)}</span>
        </span>`;
      return `<article class="jmReel">
        ${button(id, thumb, 'class="jmMovie"')}
        <div class="jmFilmLinks">
          <button data-f-proof="${id}" aria-label="查看${name}的原笺">${icon('book')}查看原笺 · ${m.refs.length} 条</button>
          ${i + 1 === JMFilms.length ? '' : '<button data-f-series="' + id + '" aria-label="从' + name + '连看至末回">从本回连看' + icon('chevron') + '</button>'}
        </div>
      </article>`;
    }).join('');
    const mv = archive.songs
      .map((song, i) =>
        button(
          'mv-' + (i + 1),
          '<img src="' +
            esc(jmAsset('assets/曲绘' + (i + 1) + '.jpg')) +
            '" loading="lazy" alt=""><span><small>琴歌　·　双版</small><b>' +
            esc(song.name) +
            '</b></span>',
          'class="jmMovie jmMovieMV"'
        )
      )
      .join('');
    box.innerHTML =
      top('<b>留影阁</b>', '一人灯下写相思，满座研墨拜为师。') +
      '<div class="jmFilmBody"><div class="jmBill"><div><small>配乐短片　·　全' +
      hanNumber(JMFilms.length) + '回</small><h2>祖师只写半行字，<wbr>满山弟子续成诗。</h2>' +
      '<p>' + blurb('看一回戏，翻几条原笺。最出人意料的那句，往往就是原话。') + '</p></div>' +
      '<div class="jmBillActions"><button data-f-series="movie-1">' + playMark + '从头连看　' + total + '</button>' +
      button('opening', '开卷序章<span> · 纯乐</span>　0:15') +
      '</div></div>' +
      '<div class="jmShelfLabel"><h3>宗门小戏</h3><span>已观 ' + count +
      ' / ' + JMFilms.length + '</span><a href="#jmMV">看琴歌 ↓</a></div><div class="jmReels jmStories">' +
      rows +
      '</div>' +
      '<div class="jmShelfLabel" id="jmMV"><h3>琴歌映画</h3><span>三首 · 六版</span></div><div class="jmReels jmMVs">' +
      mv +
      '</div><p class="jmNote">小戏据原笺演绎，片下可读当时的原话。</p></div>';
    s('.jmFilmBody').onclick = (e) => {
      const action = e.target.closest('[data-f-proof], [data-f-series]');
      if (!action) return;
      const { fProof, fSeries } = action.dataset;
      enter(fProof || fSeries, !!fSeries, false, false, fProof ? 'proof' : 'series');
    };
    s('a[href="#jmMV"]').onclick = (e) => {
      e.preventDefault();
      s('#jmMV').scrollIntoView({ block: 'start' });
    };
    if (last !== 'films') {
      const prev = s('[data-stage="' + last.replace(/^(mv-.)-2$/, '$1') + '"]');
      prev?.focus({ preventScroll: true });
      (prev?.closest('.jmReel') || prev)?.scrollIntoView({ block: 'nearest' });
    } else s('.jmExit').focus({ preventScroll: true });
  }
  function player(key, boot, fromClick, mode) {
    const intro = key === 'opening',
      mv = key.startsWith('mv-');
    const [, n, take] = key.split('-'), ver = take ? 1 : 0;
    let idx = +n - 1, story = mv || intro ? null : JMFilms[idx];
    const song = mv ? archive.songs[idx] : null;
    const title = intro ? '开卷序章 · 纯乐' : mv ? song.name : movieName(idx);
    const tall = intro && matchMedia('(max-aspect-ratio: 4/5)').matches;
    const canvasMode = tall || mv;
    const file = jmAsset(intro ? 'assets/序章.mp4' : mv ? song.takes[ver].file : story.file);
    const nextSong = mv && 'mv-' + (((idx + 1) % archive.songs.length) + 1);
    const stage = document.createElement(mv ? 'audio' : 'video');
    const frame = canvasMode ? document.createElement('canvas') : stage;
    stage.preload = 'metadata';
    stage.setAttribute('playsinline', '');
    stage.playsInline = true;
    if (!canvasMode) stage.poster = intro ? jmAsset('assets/剧照0.jpg') : poster(idx);
    let blocked = false, series = mode === 'series';
    stage.defaultMuted = stage.muted = story ? preferMute : boot;
    stage.volume = 0.92;
    const hidden = (s) => (s ? ' hidden' : '');
    box.classList.add(intro ? 'jmOpening' : 'jmMoviePane');
    if (story) box.classList.add('jmStoryPane');
    const version = mv
      ? song.takes
          .map((_, i) =>
            button(
              'mv-' + n + (i ? '-2' : ''),
              '第' + hanNumber(i + 1) + '版',
              'aria-pressed="' + (i === ver) + '"'
            )
          )
          .join('')
      : '';
    box.innerHTML =
      top(intro ? '' : button('films', '‹ 留影阁'), esc(title), intro ? '跳过' : '收卷') +
      '<div class="jmFilmBody"><div class="jmProjector"><div class="jmScreen" role="button" tabindex="0" aria-label="' +
      esc(title) +
      '，按空格播放或暂停"></div>' +
      '<button class="jmCenter"' +
      hidden(fromClick || boot) +
      '>▶　播放</button><div class="jmSubtle" hidden></div>' +
      '<div class="jmControls"><input type="range" min="0" value="0" max="100" step="0.1" disabled aria-label="播放位置"><div><button data-f-play>播放</button><time>00:00</time><button data-f-unmute></button><button data-f-wide>全屏</button></div></div>' +
      (intro ? '' : '<p class="jmTurnHint">横屏观看，字幕更清楚</p>') + '</div>' +
      (story
        ? '<div class="jmFilmAfter"></div>'
        : mv
          ? '<div class="jmFilmSwitch">' + version + button(nextSong, '下一曲 →') +
            '</div><p class="jmNote">两个版本用的是同一组画，镜头跟着歌走。</p>'
          : '') +
      '</div>';
    const projector = s('.jmProjector'),
      screen = s('.jmScreen'),
      center = s('.jmCenter'),
      range = s('input'),
      toggle = s('[data-f-play]'),
      volume = s('[data-f-unmute]'),
      wide = s('[data-f-wide]');
    let total = mv ? song.takes[ver].duration : intro ? '0:15' : duration(story.seconds);
    function storyInfo() {
      const last = idx === JMFilms.length - 1;
      const next = last ? 0 : idx + 1;
      const proof = JMRead.proof(story.lines(), {
        className: 'jmProof', title: '戏中原笺', interactive: false,
        tail: '<small>原笺随戏中情节排列。若问先后，请看各笺落款。</small>' +
          '<button data-f-watch>' + playMark + '播放本回</button>'
      });
      s('.jmFilmAfter').innerHTML =
        '<div class="jmFilmSwitch">' +
        link(jmAsset(story.file), movieName(idx) + '.mp4', '下载短片') +
        (last ? '' : '<button data-f-chain aria-pressed="' + series + '">连续播放</button>') +
        button('movie-' + (next + 1), last ? '重看首回' : '下一回' + icon('chevron')) +
        '</div>' + proof;
      const chain = s('[data-f-chain]');
      if (chain) chain.onclick = () => {
        series = !series;
        chain.setAttribute('aria-pressed', String(series));
      };
      s('.jmFilmSwitch [data-stage]').onclick = (e) => {
        e.stopPropagation();
        advance(next);
      };
      const proofBox = s('.jmProof');
      s('[data-f-watch]').onclick = () => {
        proofBox.open = false;
        s('.jmFilmBody').scrollTop = 0;
        screen.focus({ preventScroll: true });
        play();
      };
      proofBox.ontoggle = () => {
        if (proofBox.open && !dead && proofBox.isConnected) stage.pause();
      };
    }
    // 只换片源，保留全屏和声音选择。连看时后退一次仍回到片单。
    function advance(i) {
      idx = i;
      story = JMFilms[i];
      if (idx === JMFilms.length - 1) series = false;
      key = active = 'movie-' + (i + 1);
      window.JMNav?.go(key, 'cinema');
      total = duration(story.seconds);
      s('.jmFilmTop').outerHTML = top(button('films', '‹ 留影阁'), esc(movieName(i)));
      screen.setAttribute('aria-label', movieName(i) + '，按空格播放或暂停');
      storyInfo();
      s('.jmFilmBody').scrollTop = 0;
      showMessage('');
      range.disabled = true;
      range.value = 0;
      stage.poster = poster(i);
      stage.src = jmAsset(story.file);
      screen.focus({ preventScroll: true });
      play();
    }
    const showMessage = (msg) => {
      let node = s('.jmSubtle');
      if (node) {
        node.hidden = !msg;
        node.textContent = msg;
      }
    };
    let render = null,
      c = null,
      token = 0,
      lastTime = -1,
      dead = false,
      timer = 0;
    function draw(force = false) {
      if (!render || dead) return;
      let t = stage.currentTime;
      if (!force && Math.abs(lastTime - t) < 1 / 32) return;
      if (!Number.isFinite(stage.duration) && mv) return;
      if (!t && tall && stage.paused) t = 1.6;
      lastTime = t;
      c.save();
      render(c, t, stage.duration);
      c.restore();
    }
    if (canvasMode) {
      frame.width = tall ? 900 : 1600;
      frame.height = tall ? 1440 : 900;
      c = frame.getContext('2d', { alpha: false });
      render = tall ? JMOpening.create(900, 1440) : JMMusic.create(idx, 1600, 900);
      if (tall) screen.classList.add('jmTall');
      draw(true);
    }
    if (tall) {
      stage.style.cssText = 'position:absolute;width:1px;height:1px;pointer-events:none;left:0;top:0';
      stage.setAttribute('aria-hidden', 'true');
      screen.append(stage);
    }
    screen.append(frame);
    function animate() {
      token = 0;
      draw();
      if (render && !stage.paused && !dead && !document.hidden) token = requestAnimationFrame(animate);
    }
    function sync() {
      if (dead) return;
      volume.textContent = blocked ? '点按有声播放' : stage.muted ? (mv ? '开启声音' : '开启配乐') : '静音';
      volume.setAttribute('aria-pressed', String(!stage.muted));
      toggle.textContent = stage.ended ? '重播' : stage.paused ? '播放' : '暂停';
      // 读字幕时暂停，保留整幅画面。
      center.hidden = !stage.paused || (story && stage.currentTime > 0 && !stage.ended && !blocked);
      center.textContent = stage.ended ? '↺　重播' : story && !preferMute ? '有声播放' : '▶　播放';
      const d = stage.duration,
        t = stage.currentTime;
      if (Number.isFinite(d) && d > 0) {
        range.max = d;
        range.disabled = false;
        range.value = t;
      }
      const time = duration(t) + ' / ' + (Number.isFinite(d) ? duration(Math.round(d)) : total);
      s('time').textContent = time;
      range.setAttribute('aria-valuetext', time);
      projector.classList.toggle('jmPaused', stage.paused);
    }
    function wake() {
      clearTimeout(timer);
      box.classList.remove('jmRest');
      if (!stage.paused && !blocked && (!intro || !stage.muted))
        timer = setTimeout(() => {
          if (!dead && !stage.paused) box.classList.add('jmRest');
        }, 2800);
    }
    function play(trySound = true) {
      if (stage.ended) stage.currentTime = 0;
      if (!boot && on) document.getElementById('sound').click();
      if (story) {
        if (trySound && blocked) {
          blocked = false;
          stage.muted = preferMute;
        }
        showMessage('');
      }
      stage.play().catch((e) => {
        if (dead || e.name === 'AbortError') return;
        // 浏览器拒绝带声播放时先保留画面，明确给出恢复配乐的入口。
        // 只有观众主动静音才写入偏好。浏览器临时静音不影响下次点播。
        if (story && trySound && !preferMute && e.name === 'NotAllowedError') {
          blocked = true;
          stage.muted = true;
          sync();
          play(false);
          return;
        }
        if (boot && e.name === 'NotAllowedError') {
          stage.muted = false;
          sync();
          return;
        }
        sync();
        if (e.name !== 'NotAllowedError') showMessage('当前浏览器无法播放这段影片。请用 Chrome 或 Safari 打开。');
      });
    }
    function pause() {
      stage.paused ? play() : stage.pause();
    }
    toggle.onclick = center.onclick = pause;
    screen.onclick = () => {
      if (box.classList.contains('jmRest')) wake();
      else pause();
    };
    volume.onclick = () => {
      stage.muted = !stage.muted;
      if (story) {
        const retry = blocked;
        blocked = false;
        preferMute = stage.defaultMuted = stage.muted;
        write(filmMuted, preferMute);
        if (retry && !preferMute) play();
      }
      sync();
      wake();
    };
    const seek = (sec) => {
      if (Number.isFinite(stage.duration)) stage.currentTime = Math.min(stage.duration, Math.max(0, sec));
      wake();
    };
    range.oninput = () => {
      seek(+range.value);
      draw(true);
    };
    stage.addEventListener('timeupdate', sync);
    for (const e of ['loadedmetadata', 'seeked', 'loadeddata'])
      stage.addEventListener(e, () => {
        draw(true);
        sync();
      });
    stage.onplaying = () => {
      if (!dead) {
        sync();
        wake();
        if (render && !token) animate();
      }
    };
    stage.onpause = () => {
      if (!dead) {
        sync();
        wake();
      }
    };
    stage.onended = () => {
      if (dead) return;
      const storageKey = story ? filmsSeen : seen;
      const done = historyList(storageKey);
      done.add(key);
      write(storageKey, [...done]);
      if (intro) close();
      else if (story && series && idx + 1 < JMFilms.length && !document.hidden && !s('.jmProof').open)
        advance(idx + 1);
      else sync();
    };
    stage.onerror = () => {
      if (!dead) showMessage('此浏览器无法读取媒体，请检查本地素材或换用 Chrome。');
    };
    const full = () => document.fullscreenElement === projector || projector.classList.contains('useAll');
    const fit = () => {
      wide.textContent = full() ? '退出全屏' : '全屏';
      wake();
    };
    wide.onclick = async () => {
      if (document.fullscreenElement === projector) await document.exitFullscreen().catch(() => {});
      else if (projector.classList.contains('useAll')) projector.classList.remove('useAll');
      else {
        try {
          if (projector.requestFullscreen) await projector.requestFullscreen();
          else if (!canvasMode && stage.webkitEnterFullscreen && stage.webkitSupportsFullscreen !== false) {
            await stage.webkitEnterFullscreen();
          } else projector.classList.add('useAll');
        } catch {
          projector.classList.add('useAll');
        }
      }
      screen.focus({ preventScroll: true });
      fit();
    };
    const visibility = () => {
      if (document.hidden) stage.pause();
    };
    const keyboard = (e) => {
      if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Escape' && full()) {
        e.preventDefault();
        wide.click();
        return;
      }
      if (e.target === range) return;
      if ((e.code === 'Space' || (e.key === 'Enter' && e.target === screen)) && !e.target.closest('button,summary,a')) {
        e.preventDefault();
        pause();
      }
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        seek(stage.currentTime + (e.key === 'ArrowLeft' ? -5 : 5));
      }
      if (e.key.toLowerCase() === 'm') volume.click();
      if (e.key.toLowerCase() === 'f') wide.click();
    };
    document.addEventListener('visibilitychange', visibility);
    document.addEventListener('fullscreenchange', fit);
    window.addEventListener('pagehide', visibility);
    box.addEventListener('keydown', keyboard);
    projector.addEventListener('pointermove', wake);
    projector.addEventListener('focusin', wake);
    projector.addEventListener('pointerdown', wake);
    teardown = () => {
      dead = true;
      cancelAnimationFrame(token);
      clearTimeout(timer);
      stage.pause();
      stage.removeAttribute('src');
      stage.load();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', visibility);
      document.removeEventListener('fullscreenchange', fit);
      box.removeEventListener('keydown', keyboard);
      render = null;
    };
    // 窄屏只在首次静音开卷时用轻量片源。手动重映、下载始终保留原版。
    if (story) storyInfo();
    stage.src = intro && boot && matchMedia('(max-width: 800px)').matches ? jmAsset('assets/序章轻量.mp4') : file;
    sync();
    screen.focus({ preventScroll: true });
    if (mode === 'proof') {
      const summary = s('.jmProof summary');
      summary.click();
      summary.focus({ preventScroll: true });
      summary.scrollIntoView({ block: 'start', behavior: 'instant' });
    } else if (boot || fromClick) play();
  }
  function enter(key, click = false, boot = false, places = false, mode = '') {
    if (!paths.test(key) || (key.startsWith('movie-') && !JMFilms[+key.split('-')[1] - 1])) return;
    if (key.startsWith('painting-')) {
      const id = Number(key.slice(9));
      if (!archive.outings.some((a) => a.id === id)) return;
      stopAudio();
      if (pane.open) closePane();
      active = 'gallery';
      releaseOthers('gallery');
      JMArt.open(id);
      return;
    }
    if (!active) {
      returnEl = document.activeElement;
      if (key !== 'films') last = 'films';
    }
    if (active === 'opening') write(saved, true);
    if (active.startsWith('movie-') || active.startsWith('mv-')) last = active;
    if (key === 'opening') write(saved, true);
    if (!boot && !other[key]) window.JMNav?.go(key, 'cinema');
    if (other[key] && key !== 'gallery') window.JMNav?.go(key, key);
    stopAudio();
    if (pane.open) closePane();
    active = key;
    releaseOthers(key);
    if (other[key]) return other[key](places);
    cleanup();
    if (!box.open) box.showModal();
    if (key === 'films') library();
    else player(key, boot, click, mode);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-stage]');
    if (b) {
      e.preventDefault();
      enter(b.dataset.stage, true, false, b.hasAttribute('data-host-list'));
    }
  });
  box.addEventListener('keydown', (e) => e.stopPropagation());
  box.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  box.addEventListener('click', (e) => {
    if (e.target === box || e.target.closest('[data-film-exit]')) close();
  });
  document.addEventListener('jm:end', (e) => {
    if (active === e.detail && !document.getElementById(panels[e.detail])?.open) {
      active = '';
      if (e.detail !== 'gallery') window.JMNav?.closed(e.detail);
    }
  });
  window.JMStage = {
    open: enter,
    matches: key => paths.test(key),
    clear() {
      last = location.hash === '#films' && /^(movie|mv)-/.test(active) ? active : 'films';
      releaseOthers('');
      active = '';
      returnEl = null;
    }
  };
  if (!location.hash && !read(saved, false) && !document.documentElement.classList.contains('still') && !document.hidden) {
    // 只在首次从卷首进站时静音开卷，直达功能和减弱动态模式均可绕过。
    enter('opening', false, true);
  }
})();

;
/* scripts/encounters.js */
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

;
/* scripts/tribunal.js */
// 卷宗只索引站内的本人弹幕。堂上问答、拟罪与判词皆为戏作。
(() => {
  const docket = [
    {
      title: '咖啡无名案',
      seat: 0,
      plate: 1,
      refs: '0-308 0-371 0-372',
      hinge: 2,
      brief:
        '杰哥托牛姐给英子送杯咖啡。名字就不报了，提一句昨晚惹她生气的那个人，她就知道了。第二天中午，杰哥又点了一杯。这回捎的话，多了一个字。',
      ask: '这杯咖啡，当真没署名？',
      note: '头一杯，英子还得想想，昨晚谁惹我生气了？第二杯多了个「又」。连着两晚都惹她生气的，还能有谁？',
      rulings: [
        [
          '无名无姓，准他匿名',
          '客簿上大笔一挥，改作「昨晚那位」。牛姐抬眼道，昨晚哪一位？满堂齐答，还是前晚那一位。'
        ],
        ['传那个「又」上堂', '罚「又」字独坐一桌。凳子还没坐热，杰哥就推门来问，怎么只给它点了一杯，英子的呢？'],
        [
          '封「又」为祖师私印',
          '自此牛姐柜上不问贵姓，只问今日是「惹」还是「又惹」。祖师连夜托人，添了个「哄好」的选项。'
        ]
      ]
    },
    {
      title: '隐身自首案',
      seat: 0,
      plate: 1,
      refs: '0-103673 0-111946 0-197 0-554',
      hinge: 1,
      brief: '堂上有人问，贵宾席怎么空了？帘后传来一个声音，说贵宾也能隐身。好，那就请帘后这位举个例子。',
      ask: '隐身的人，能否出庭作证？',
      note: '贵宾席上没看见人，帘子后头倒开了堂课。杰哥，英子要是还认不出您，劳驾再讲一遍。',
      rulings: [
        ['只隐名帖，没说隐嘴', '准祖师继续隐身。衙役问散堂时可要替他留门，帘后飘出一行金字，留着吧，我在。'],
        ['罚他潜水一盏茶', '茶才沏上，水底便冒出一串泡泡。「诸位，开始潜了。」掌柜叹气，把水倒回壶里，重新烧。'],
        ['授隐身堂首座', '首堂课只教一个字，静。台下学得真快，至今只见先生一人连发七条，问大家听明白没有。']
      ]
    },
    {
      title: '三声超支案',
      seat: 0,
      plate: 1,
      refs: '0-232 0-234 0-419',
      hinge: 1,
      brief: '杰哥说，今天送礼的鱼翅花到自己定的数了，明天继续。账房刚合上账本，门外又响了三声。这三声往哪儿记？',
      ask: '鱼翅有上限，三声汪算哪一项？',
      note: '刚叫完三声，才过了八十一秒，杰哥就反问大家，当小狗很享受吗？两天后，他说要替串子补一下弹幕记录。怎么补的？又叫了三声。',
      rulings: [
        ['嗓门自带，免记此账', '账房说这三声不收，原路退回。杰哥一回到啸月台，看见英子，原封不动又送出去了。'],
        ['明日只准用一个汪', '祖师领命。次日晚间打出一个「汪」，后头的波浪号从啸月台一直摇到了白发台。'],
        ['列作本门独传口令', '往后入山须对暗号。守门人只喊了半声「主」，山上滚下来三声回音，还有一声抢了拍。']
      ]
    },
    {
      title: '一枕排骨案',
      seat: 0,
      plate: 1,
      refs: 'jm1-20261218180226 jm1-20261218180304 jm1-20261218180516 jm1-20261218181801 jm1-20261218182021',
      hinge: 1,
      brief: '杰哥在英子直播间跟大家打了声招呼，说要去眯半小时，有事再叫他。弟子刚替他带上门，一回头，杰哥又坐下了。',
      ask: '说好眯半小时，谁偷了他这一觉？',
      note: '三十八秒后，杰哥改口，等看完英子吃饭再睡。看着看着，他也想点份糖醋排骨了。这一觉没睡成，倒是把馋虫给叫醒了。',
      rulings: [
        ['判糖醋排骨勾人', '传菜的师傅说冤。他进门时，祖师已经看了好一会儿。堂上改判，排骨只算后来居上。'],
        ['补足余下二十九分二十二秒', '枕头放好，帘子拉严。里面伸出一只手，悄悄把手机架到了枕头的另一边。'],
        ['授夜巡御膳使', '从此啸月台有两份菜单。英子点一份，另一份不必写，隔半条街自有人照抄。']
      ]
    },
    {
      title: '温柔封印案',
      seat: 0,
      plate: 1,
      refs: '0-1077 0-1203 0-1403',
      hinge: 1,
      brief: '晚上十点，杰哥在英子那儿放了话，以后再也不开温柔模式了。三个钟头后，他又跟英子提起了那回让她把镜头转过去的事。',
      ask: '让她翻转镜头，算不算私开温柔模式？',
      note: '杰哥说，让英子停下来转个镜头，是想让她看看风景。隔了快一天，他还叮嘱英子别忘了。看来封住的，只有「温柔」两个字。',
      rulings: [
        ['风景无主，准他借看', '山水自己入了镜，如何怪得祖师？堂下山神不服，山在这儿住了几千年，头一回有人催它去哄姑娘。'],
        ['没收嘴硬开关一枚', '拆开一瞧，正面刻着「关」，背面连着晚霞。师傅来回拨了三次，天边红了三回。'],
        ['准立晚霞一派', '门规只留两行。世人举镜看山河，偏有一人看你看山河。']
      ]
    },
    {
      title: '二十息守密案',
      seat: 4,
      plate: 5,
      refs: '4-104911 4-104912',
      hinge: 1,
      brief: '温华，也就是徐哥，说文文的直播间里有个人想当她夫君。谁呀？徐哥说他知道，可他不能说。堂上还没来得及追问，他自己又开了口。',
      ask: '从「我不能说」到「我问心有愧」，这秘密守住了么？',
      note: '徐哥确实守口如瓶。二十秒过去了，硬是一个名字也没提。倒是那个「我」，前前后后出现了三次。',
      rulings: [
        ['并未点名，算他守口', '命书记把姓名一栏留白。徐哥伸头一看，低声问道，这一格，能不能也替我藏好？'],
        ['罚他替鼠鼠看一夜粮仓', '衙役次晨去查，粮仓一粒未少。门闩上刻满了「我不能说」，落款倒是工工整整。'],
        ['封他做守密司掌印', '上任头一日，他把卷宗封了七层。第八层贴了一行字，倘若诸位果真想知道呢？']
      ]
    },
    {
      title: '谷主求官案',
      seat: 3,
      plate: 4,
      refs: '3-134 3-138 3-139',
      hinge: 1,
      brief: '烟皇跑到留灯渡，问大鹅能不能给他个房管。堂上备好了纸笔，就等他报个名字。上任头一天，先封谁？',
      ask: '不打算封人，干吗非要当房管？',
      note: '从「我不封人」到「我是防封」，只隔了二十五秒。整座焚香谷最需要保护的人，原来就是谷主。',
      rulings: [
        ['准领一顶纸帽', '谷主试戴半晌，嫌纸帽太浅。大鹅替他往下一拉，恰好盖住了嘴。好，这下谁也封不着他了。'],
        ['罚抄「防封」到墨干', '抄至半夜，满纸都是「防风」。大鹅门前果然多了道屏风，背后还藏着半个举笔的人。'],
        ['封他做护身房管', '印信只许向内用。他一抬手护住自己，另一只手倒先伸出去，替渡口那盏灯挡了风。']
      ]
    },
    {
      title: '四令一丸案',
      seat: 5,
      plate: 6,
      refs: '5-7769 5-7770 5-7771 5-7772 5-7773',
      hinge: 4,
      brief:
        '阿绿在暖妹屋里教大家学杰哥说话。喊到「立刻」，将士们披上了铠甲。喊到「马上」，连马都牵来了。就等他发最后一道令了。',
      ask: '第四道令下来，到底谁该动身？',
      note: '从「我命令你！」到「去吃药！」，一共十四秒。将士们把马牵了回去。闹了半天，阿绿是催暖妹吃药。',
      rulings: [
        ['请掌柜收令，众将回营', '众将散了，阿绿还站在帐前。问他等什么，他说，等暖妹回个「好」，好收兵。'],
        [
          '罚传功堂主一句说完',
          '他张口试了三回。第四回倒真是一句，只是「暖妹天天开心」连写五遍，中间没打句号。'
        ],
        ['封一字千军大将军', '新军旗正面绣令，背面绣暖。风往哪头吹都不要紧，反正将军的马只认倾云阙。']
      ]
    },
    {
      title: '江湖再见案',
      seat: 6,
      plate: 7,
      refs: '6-102976 6-338 jm7-20261208204053',
      hinge: 1,
      brief: '八月底，CS哥跟暖妹告了别，说往后江湖再见。到了十一月，巡山弟子在暖妹门前瞧见一顶帐篷。掀开一看，里头那把戒尺怎么这么眼熟？',
      ask: '说好江湖再见，他这江湖方圆几里？',
      note: '八月说江湖再见，十一月把帐篷搬进暖妹屋里，十二月就怕降温了。观微想在地图上圈出他的江湖。笔尖刚点在暖妹门前，就全盖住了。',
      rulings: [
        ['江湖很大，恰好绕回', '准他路过。衙役量了量地上的脚印，报说这位过客绕得颇圆，连帐篷绳都没走出去。'],
        ['罚他重写「再见」', 'CS哥提笔把「再见」改成了「明天见」。想了想，又把「明天」划掉，改成「待会儿」。'],
        ['授倾云阙常驻游侠', '别的游侠仗剑天涯，他在帐内只仗一床棉被。堂前送来一匹快马，问能不能换个暖炉。']
      ]
    },
    {
      title: '五金提亲案',
      seat: 12,
      plate: 13,
      refs: 'yang-8 yang-9 yang-10 yang-11',
      hinge: 1,
      brief:
        '一哥要去羊羊家提亲。媒人问他，金首饰买三件还是五件？一哥把「五金」两个字一念，知道该上哪家店了。',
      ask: '照一哥的买法，礼盒里该放什么？',
      note: '从「三金还是五金」到「五金店小意思」，一哥只挑了一分零八秒。他还让人捎句话给罡哥和屠门哥，说他找到家了。四分零六秒后，一哥又来报信。等着随份子的那两位，一个也找不着了。',
      rulings: [
        ['准带一把同心锁', '锁归羊羊，钥匙归他。开张头日他便来换货，问有没有两把钥匙都交给她的。'],
        [
          '罚去五金店寻那两位',
          '掌柜从柜台底下递出两把扳手。人没拧回来，门前那块「我找到家了」倒是拧得格外牢。'
        ],
        ['授栖铃汀营造使', '新居图纸只有一张。问他宅子朝南还是朝北，他说先别急着定，得看羊羊站哪儿。']
      ]
    },
    {
      title: '第一深情案',
      seat: 1,
      plate: 2,
      refs: '1-2052 1-2904',
      hinge: 1,
      brief: '罡哥请木匠做块匾，上书「斗鱼第一深情」。木匠记得，上回罡哥说起这几个字，底下还得刻个人名。这回刻谁的？',
      ask: '这块「第一深情」的匾，该往哪座山上挂？',
      note: '上个礼拜，罡哥说起斗鱼第一深情，只认点哥。这礼拜，他让大伙儿看看自己的名字。木匠想了想，工钱还是一周一结吧。',
      rulings: [
        ['暂寄山门，来者皆见', '匾一挂上，过路人都以为在夸自己。罡哥很满意，省下了挨家解释的工夫。'],
        ['罚他亲写十封专一书', '十封书只差抬头。先生看完说，副族长这手字，数「唯一」两个字写得最熟。'],
        ['赐一柄随身折扇', '十根扇骨，面面深情。旁人问哪一面是真，他啪地一合，指着扇柄说，握着它的这位。']
      ]
    },
    {
      title: '财神欠声案',
      seat: 17,
      plate: 18,
      refs: '17-116982 17-116983 17-116984',
      hinge: 2,
      brief: '苏少在暖妹屋里学杰哥，连新名字都想好了，叫暖子的小狗。学到「小狗很欣慰」，还挺像。再往下，苏少停笔了。',
      ask: '苏少连名字都想好了，欠下的三声怎么算？',
      note: '「小狗很欣慰」这几个字，苏少打得挺顺。过了十二分零二秒，他说那几声汪实在叫不出口。账房搁下算盘。财神爷，这笔欠账得拿耳朵收。',
      rulings: [
        ['准以尾巴抵账', '衙役请他摇三下。他问可否先在袖里摇，暖姐笑时再拿出来验收。'],
        ['罚向祖师借一声', '祖师说借一还三。大尊默默拨了半宿算盘，头回觉得自己不大适合管钱。'],
        ['封守口如金使', '库门从此改用声锁。外头的人进不来，里头的大尊也出不去，最后只好请杰哥路过一趟。']
      ]
    }
  ];
  // 续案只往后添。以 UID 查当事人，旧案号和旧判帖仍用原来的位置。
  const more = [
    {
      uid: '2650126',
      title: '橘子求译案',
      plate: 40,
      refs: '18-23087 18-23088 18-23089 18-23092',
      hinge: 3,
      brief: '文文屋里聊起寄橘子的事，苏州哥连问两遍，还请人来翻译。先生抱着一摞方言辞书赶到。一听要译的是「橘子」，把书全放下了。',
      ask: '两个字，还请先生跑一趟，苏州哥冤不冤？',
      note: '大伙儿都在猜，送橘子到底有什么讲究？三分四十二秒过去了，苏州哥自己想出一种可能。万一人家就是爱吃橘子呢？',
      rulings: [
        ['准他当水果吃', '通译剥了一只，分给堂下诸位。众人齐说好甜。苏州哥举手，先生，这个「甜」也照字面解吗？'],
        ['留堂逐瓣译完', '每吃一瓣，须交一行译文。前九行都是「甜」，第十行写了「酸」。满堂凑过来问，谁酸了？'],
        ['封为橘案通译', '上任头一天，文文递来一筐橘子。苏州哥提笔译作「一筐橘子」。先生看罢长叹，这俸禄原来这么好挣。']
      ]
    },
    {
      uid: '19835248',
      title: '头回来的熟客案',
      plate: 41,
      refs: '19-20191 19-20199 19-20200',
      hinge: 2,
      brief: '帅宝说，已经两天没听文文讲寄橘子的事了，能不能再讲一遍？苏州哥纳了闷，连他这个不常来的都听过，到底讲过多少遍了？帅宝说等一下，他去拿把瓜子。',
      ask: '这位客人，该请他去新客席，还是送回老座？',
      note: '刚才还说「两天没听」，八分四十七秒后就成了「第一次来」。帅宝出去一趟，把瓜子带回来了。记性落外头了。',
      rulings: [
        ['新客入座，瓜子另算', '准帅宝头回来。茶童照例问新客贵姓，他还没答，后排的苏州哥便喊，帅宝，老位子给你留着呢。'],
        ['罚他从头讲一遍', '帅宝刚起了个头，文文端着瓜子坐到了第一排。她也说是头回来，请先生从橘子还没结果那年讲起。'],
        ['封为迎新使', '次日山门前排起长队，熟面孔一个接一个。帅宝拱手道，诸位昨日初来，今日初来，明日也请趁早。']
      ]
    },
    {
      uid: '1988007',
      title: '永远分身案',
      plate: 42,
      refs: 'jm21-20261222202508 jm21-20261222202630',
      hinge: 1,
      brief: '隐灾在小冉屋里讲了件往事。他去小哈尼那儿，说要「永远支持」她。堂上正要把这四个字刻上石碑，隐灾说，还有一件事。',
      ask: '一位隐灾，两份永远。这石碑怎么刻？',
      note: '隐灾先说的是「我永远支持哈尼」。一分二十二秒后，他又提起一句「我永远支持虎姐」。刻碑的师傅先刻了「我永远支持」。后头的名字，还是做成能换的吧。',
      rulings: [
        ['准刻在碑的两面', '哈尼和虎姐各看一面，果然都对。两人绕到侧面，还看见一行小字，隐灾叮嘱刻工，替小冉留着。'],
        ['罚他亲自扛碑', '隐灾肩头扛着两份永远，见了人只好点头。众人第一次见他话这么少，赶紧又抬来一块空碑备用。'],
        ['封为长久司掌印', '从此谁来问永远有多远，他都亲自带路。从哈尼那里一路走到小虎门前，顺便拐去小冉那儿讲给她听。']
      ]
    },
    {
      uid: '1229036',
      title: '含蓄改名案',
      plate: 44,
      refs: 'jm22-20261029183431 jm22-20261029183506 jm22-20261029184130 jm22-20261029184141',
      hinge: 2,
      brief: '那会儿，充电宝还叫电玩哥。他在小冉屋里说想换个名字，隐灾和腿哥都来帮他出主意。写名帖的先生只问他，客官，你这点心思，想让人看出来几分？',
      ask: '最后挂出「小冉家的充电宝」，算不算够含蓄？',
      note: '刚说完「还是含蓄点」，才过了三十五秒，他又嫌「太含蓄了」，怕人看不出他是谁家的。好容易改好了，十一秒后，他自己倒先害羞了。',
      rulings: [
        ['准用此名，算他含蓄', '小冉家的什么，毕竟没让人一眼猜中。过了些日子，门外传来三声喵。先生听罢点头，果然还藏了一手。'],
        ['罚他当众报三遍', '头一遍报完「小冉家的」，后排已经替他喊完了。先生又试了两遍，记下判词，全堂都会背，当事人仍只会半句。'],
        ['封为名帖司掌印', '新客来求个含蓄的名字。掌印先铺一张纸，恭恭敬敬问道，客官，您想叫人一眼看出是谁家的？']
      ]
    },
    {
      uid: '99322652',
      title: '烤肠催单案',
      plate: 47,
      refs: 'jm23-20261215135116 jm23-20261215135136 jm23-20261215135158 jm23-20261215135318 jm23-20261215235843',
      hinge: 2,
      brief: '牛姐的摊子前来了个急客。奶嘴先问，这算烤肠吗？接着报了个名字，小田。记账的老伯才写完一个「田」字，跑堂的来报，客官已经到小田那儿了。',
      ask: '夜里快十二点了，这个摊子还等谁来收？',
      note: '从问牛姐算不算，到跟小田说中了，一共四十二秒。等他问出「你的烤肠吃了没」，已经是夜里十一点五十八分。老伯望着那点炭火犯了愁。今儿这摊，是收还是不收？',
      rulings: [
        ['收摊，替他留盏灯', '老伯把招牌一翻，写着「明日请早」。奶嘴借了笔，往底下添一行小字。要是吃了，今晚说也行。'],
        ['罚他看着沙漏烤一根', '小田来取，见炉上有两根，问怎么多了一根？老伯说，那是他的午饭。你不来，他也忘了吃。'],
        ['授他一面报喜锣', '往后摊上谁中了奖，都由奶嘴跑去报喜。锣给他一面就够了。另一面挂在小田门口，吃完敲一下，好叫他睡觉。']
      ]
    },
    {
      uid: '16950700',
      title: '偏旁认亲案',
      plate: 49,
      refs: 'jm24-20261225113343 jm24-20261225113359 jm24-20261225113422 jm24-20261225113718 jm24-20261225123854',
      hinge: 2,
      brief: '学堂上考偏旁部首。泰妍才读到「偏旁」，先朝旁边看一眼，摇了摇头。先生犯了难，今天这题，得认字，还是得认人？',
      ask: '泰妍这四个字，该给几分？',
      note: '从「偏旁是不熟吗」到「偏旁部首 是 旁边不熟 呗😅」，三十九秒。一个多钟头后，这位谁都不熟的，又在替旁人举荐长老了。',
      rulings: [
        ['准他另开一门课', '门牌上写着「识字班」。头一堂，泰妍请大家把桌子稍稍拉开。挨得太近，怕诸位坐熟了，第一题就答不对了。'],
        ['罚抄一个「从」字', '泰妍照着写，两个「人」隔了半张纸。先生问怎么还不交卷？他说，等他俩熟一点。'],
        ['封他做山门长老', '先生把官印递过去，泰妍忙往旁边一让，说自己举荐的是旁边那位。先生问，哪位？泰妍答不上来了。']
      ]
    },
    {
      uid: '955310',
      title: '猫鸭争席案',
      plate: 55,
      refs: 'jm25-20261213012331 jm25-20261213012343 jm25-20261213012827 jm25-20261213012907 jm25-20261213012926',
      hinge: 3,
      brief: '糯糯有人陪着聊天，聚拢告了个假，说去陪猫。没到五分钟，猫的影像就送来了。门房照例要记一笔，问他带了几位客人。',
      ask: '照聚拢的口供，门房该备两碗鱼，还是领路去池塘？',
      note: '聚拢说「两只鸭」。十九秒后补上名姓，一只暹罗，一只橘猫。门房只好把刚写好的「鸭」字圈起来。两位客人都没意见，池塘里可吵起来了。',
      rulings: [
        ['准「鸭」作语气词', '门房认了，端出两碗鱼。聚拢问，怎么还有第三碗？门房指着池塘。方才我喊得太响，真来了一只。'],
        ['罚他给两位客人画像', '聚拢画好，橘猫抬爪按了个印。门房总算放心了。印子里有肉垫，没蹼。'],
        ['授糯香坞通译', '客人们各叫一声，聚拢提笔，两声都译作「想你」。糯糯问，倒像是你的话。橘猫把纸扯过去，补了个「鱼」字。']
      ]
    },
    {
      uid: '30245649',
      title: '梦中成亲案',
      plate: 58,
      refs: 'jm26-20261117011444 jm26-20261117015125 jm26-20261117023213 jm26-20261117024126',
      hinge: 1,
      brief: '凌晨一点十四分，爱宝跟小晴说睡了。守夜的小燕子领了差事，天亮再叫他。刚把头埋进翅膀里，就听隔壁圆圆那儿有人要办喜事。',
      ask: '这位新郎官，算睡着了没有？',
      note: '说完「睡了晴宝」，三十六分四十一秒后，爱宝跟圆圆说要去晴宝那儿结婚。过了两点半，他又怪这出戏耽误了睡觉。小燕子把喜帖翻过来，落款正是告假的那位。',
      rulings: [
        ['准作一场好梦', '小燕子给喜帖盖了枚「梦」字印。爱宝低声提醒，劳驾也给圆圆送一份，我出门都得跟她说的。'],
        ['罚他守下一更', '燕子终于可以睡了。刚闭眼，爱宝在檐下轻轻唤它。你睡了吗？你替我去说一声，我还得晚点回去。'],
        ['封他做两房更夫', '圆圆这头敲一下，小晴那头敲一下。问他打到几更了？他从怀里掏出两张纸。您先说，问哪一头。']
      ]
    }
  ];
  for (const file of more) {
    const person = people.find((p) => String(p.uid) === file.uid);
    if (person && file.refs.split(' ').every((id) => archive.idx[id]?.[0] === person.i))
      docket.push({ ...file, seat: person.i });
  }
  const size = hanNumber(docket.length);
  const types = ['开释', '留堂', '加封'];
  const titles = ['春风堂主', '铁面掌刑使', '满山封官使'];
  const slot = 'court.v1';
  const picks = new Map();
  const valid = (v) => Number.isInteger(v) && v >= 0 && v < types.length;
  for (const [i, file] of docket.entries()) {
    file.n = i + 1;
    file.key = 'court-' + file.n;
    file.name = file.seat === 4 ? '徐哥' : people[file.seat].title;
    file.proof = file.refs.split(' ').map(getRef);
    file.art = archive.outings.find((a) => a.id === file.plate);
  }
  // 各案各自落印。别页新判的案子也要并入本次判卷。
  function readPicks() {
    const past = JMFun.load(slot, {});
    picks.clear();
    for (const { n } of docket) if (valid(past?.[n])) picks.set(n, past[n]);
  }
  let stored = true;
  function heading() {
    const counts = types.map((_, i) => [...picks.values()].filter((k) => k === i).length);
    const best = Math.max(...counts);
    if (!best) return '新任掌印';
    if (counts.filter((n) => n === best).length > 1) return '端水大宗师';
    return titles[counts.indexOf(best)];
  }
  function next(start) {
    for (let i = 0; i < docket.length; i++) {
      const item = docket[(start + i) % docket.length];
      if (!picks.has(item.n)) return item;
    }
    return docket[start % docket.length];
  }
  const stamp = (label) => '<span class="jcStamp"><b>杰门</b><b>' + label + '</b></span>';
  const count = (file) => '第' + hanNumber(file.n) + '案';
  const meta = (file) => count(file) + '　·　' + esc(file.name);
  const art = (file) =>
    '<img loading="lazy" decoding="async" alt=""' +
    jmReadingSource('assets/' + file.art.thumb, 'auto, (max-width:580px) 90vw, min(48vw,540px)') + '>';
  function list() {
    readPicks();
    const all = picks.size === docket.length;
    return (
      '<section class="jmPlay jmCourt"><div class="jcMast">' +
      '<button data-wonder="paw" title="盖印">' + stamp('刑堂') + '</button>' +
      '<div><small>戒律堂 · 公案' + size + '卷</small><h2>今日，你来断案</h2><p>只审嘴硬几分，不问真心几两。</p></div></div>' +
      '<div class="jcStats"><span><b>' +
      heading() +
      '</b><small>已判 ' +
      picks.size +
      ' / ' +
      docket.length +
      ' 案' +
      (stored ? '' : ' · 本页暂存') +
      '</small></span>' +
      '<button class="jpBtn primary" data-jc-file="' +
      next(0).n +
      '">' +
      (all ? '重审首案' : picks.size ? '接着判' : '升堂') +
      ' ' +
      icon('arrow') +
      '</button></div>' +
      (all
        ? '<p class="jcSummary">' + size + '案毕。' +
          types
            .map((label, i) => label + ' ' + [...picks.values()].filter((x) => x === i).length + ' 案')
            .join('，') +
          '。<button data-jc-report>复制掌印战报</button></p>'
        : '') +
      '<div class="jcShelf">' +
      docket
        .map((file) => {
          const decided = picks.get(file.n);
          return (
            '<button data-jc-file="' +
            file.n +
            '"><span><small>' +
            meta(file) +
            '</small><b>' +
            file.title +
            '</b></span>' +
            (valid(decided) ? '<i>' + types[decided] + '</i>' : icon('arrow')) +
            '</button>'
          );
        })
        .join('') +
      '</div><p class="jcFine">先读当事人的原笺，再挑一种判法。案情、判词皆为戏作，旧案也能重审。</p></section>'
    );
  }
  function notes(file, from, to) {
    return inkQuotes(file.proof.slice(from, to).map(q => ({
      uid: q.type === '本人弹幕' ? q.p.uid : undefined, room: q.r, time: q.t, text: q.m
    })), {className:'jcSlip'});
  }
  const shelfBtn = '<button class="jcShelfBtn" data-jc-index>‹ ' + size + '案</button>';
  function banner(file) {
    return (
      '<div class="jcScene">' +
      art(file) +
      '<div>' +
      shelfBtn +
      '<small>' +
      meta(file) +
      '</small><h2>' +
      file.title +
      '</h2></div></div><p class="jcBrief">' +
      file.brief +
      '</p>'
    );
  }
  function evidence(file) {
    return (
      '<section class="jcNotes" aria-label="本案原笺"><div class="jcMin">' +
      author(people[file.seat]) +
      '<span>本人原笺 · 共 ' +
      file.proof.length +
      ' 条</span></div>' +
      notes(file, 0, file.hinge) +
      '<button class="jcReveal" data-jc-reveal>再传余下' +
      hanNumber(file.proof.length - file.hinge) +
      '条原笺　' +
      icon('book') +
      '</button></section>'
    );
  }
  function choices(file) {
    return (
      '<section class="jcOptions"><small>升堂 · 三选一</small><h3 tabindex="-1">' +
      file.ask +
      '</h3>' +
      file.rulings
        .map(
          ([label], k) =>
            '<button data-jc-pick="' +
            k +
            '"><i>' +
            types[k] +
            '</i><b>' +
            label +
            '</b>' +
            icon('arrow') +
            '</button>'
        )
        .join('') +
      '</section>'
    );
  }
  function hear(file, replace) {
    const last = picks.get(file.n);
    focusId = -1;
    openPane(
      '<article class="jmPlay jmCourt" data-jc-open="' +
        file.n +
        '" data-jc-prior="' + (last ?? '') + '">' +
        banner(file) +
        evidence(file) +
        (valid(last)
          ? '<p class="jcFormer"><button data-jc-view="' +
            last +
            '">上回判了「' +
            file.rulings[last][0] +
            '」<span>看判帖 ' + icon('arrow') + '</span></button></p>'
          : '') +
        '<p class="jcFine">原笺传齐，便可断案。判得不尽兴，还能重审。</p></article>',
      '杰门刑堂',
      replace,
      file.key
    );
  }
  function reveal(root, file, b) {
    b.outerHTML = '<div class="jcExtra">' + notes(file, file.hinge) + '</div>';
    root.querySelector('.jcNotes').insertAdjacentHTML('afterend', choices(file));
    root.querySelector('h3').focus({ preventScroll: true });
    const extra = root.querySelector('.jcExtra');
    if (root.querySelector('.jcOptions').getBoundingClientRect().bottom > inner.getBoundingClientRect().bottom)
      inner.scrollTop += extra.getBoundingClientRect().top - inner.getBoundingClientRect().top - 16;
  }
  function follow(key, value, label, kind = '') {
    return '<button data-' + key + '="' + value + '">' +
      (kind ? '<small>' + kind + '</small>' : '') +
      '<span>' + esc(label) + '</span>' + icon('arrow') + '</button>';
  }
  function related(file) {
    if (file.uid) {
      const scene = archive.drama.findIndex((a) => a.seat === file.seat + 1);
      if (scene >= 0)
        return follow('dp', scene, '猜' + file.name + '的下一句');
    }
    const line = { 0: 1, 3: 2, 4: 3, 5: 4, 6: 4, 12: 5 }[file.seat];
    if (file.n === 1) return follow('fun', 'translate-3', '替祖师写杯套');
    if (line) return follow('fun', 'romance-' + line, '续写' + archive.heroines[line - 1].place + '番外');
    return follow('fun', 'mirror', '照心鉴 · 你像谁');
  }
  function verdict(file, k, replace, justRuled = false) {
    const [label, ending] = file.rulings[k];
    const yours = picks.get(file.n) === k;
    const path = file.key + '-' + (k + 1);
    focusId = -1;
    openPane(
      '<article class="jmPlay jmCourt" data-jc-open="' +
        file.n +
        '" data-jc-chosen="' +
        k +
        '"><div class="jcReturn">' +
        shelfBtn +
        '<span>' +
        meta(file) +
        '</span></div><section class="jcVerdict">' +
        stamp(types[k]) +
        '<small>' +
        file.title +
        ' · ' +
        (justRuled ? '当堂落印' : yours ? '重阅判帖' : '来帖呈堂') +
        '</small><h2>' +
        label +
        '</h2><p>' +
        ending +
        '</p></section>' +
        '<p class="jcComment"><b>观微批曰</b>' +
        file.note +
        '</p>' +
        '<div class="jcActions"><button class="jpBtn primary" data-jc-file="' +
        next(file.n).n +
        '">' +
        (picks.size === docket.length ? '再审一案' : '下一案') +
        ' ' +
        icon('arrow') +
        '</button><button class="jpBtn" data-jc-retry>' +
        (yours ? '改判此案' : '我来判') +
        '</button><button class="jpBtn" data-jc-save>存判帖</button><button class="jpBtn" data-share-route="' +
        path +
        '">分享判帖</button></div>' +
        (!stored ? '<p class="jcFine">进度未能保存，本页仍可继续断案。</p>' : '') +
        '<details class="jcReview"><summary>查看原笺 · ' +
        esc(file.name) +
        ' · ' +
        file.proof.length +
        ' 条</summary>' +
        notes(file, 0) +
        '</details>' +
        '<div class="jcFoot">' +
        follow('plate', file.plate, file.art.title, '同游图') +
        related(file) +
        follow('person', file.seat, '访' + file.name) +
        '</div>' +
        '<p class="jcFine">杰门刑堂 · 原笺为证，判词供诸君一笑。</p></article>',
      '杰门刑堂',
      replace,
      path
    );
  }
  function open(key = 'court') {
    if (key === 'court') {
      focusId = -1;
      openPane(list(), '杰门刑堂', false, key);
      return true;
    }
    const match = /^court-([1-9]\d?)(?:-([123]))?$/.exec(key);
    const file = match && docket[Number(match[1]) - 1];
    if (!file) return false;
    readPicks();
    if (match[2]) verdict(file, +match[2] - 1, false);
    else hear(file, false);
    return true;
  }
  // 以原文字宽折行，不截断判词。判帖不包含答题历史、账号或外部图源。
  function printCard(file, k) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const face = getComputedStyle(document.documentElement).getPropertyValue('--serif').trim();
    const [title, text] = file.rulings[k];
    function lines(value, max, font) {
      ctx.font = font;
      const rows = [];
      let line = '';
      for (const ch of value) {
        if (ctx.measureText(line + ch).width > max && !/[。，？！、」]/.test(ch)) {
          rows.push(line);
          line = '';
        }
        line += ch;
      }
      if (line) rows.push(line);
      return rows;
    }
    const bodyFont = '46px ' + face,
      noteFont = '39px ' + face;
    const body = lines(text, 820, bodyFont),
      note = lines(file.note, 800, noteFont);
    canvas.width = 1080;
    canvas.height = 905 + body.length * 79 + note.length * 67;
    const h = canvas.height,
      ink = '#202f2a',
      seal = '#a53d2c',
      bronze = '#947348';
    const paper = ctx.createLinearGradient(0, 0, 100, h);
    paper.addColorStop(0, '#f2dfb9');
    paper.addColorStop(0.42, '#fff6dc');
    paper.addColorStop(1, '#e5d5b0');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1080, h);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#688c8540', '#355b5433', '#193b393b'][i];
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= 1080; x += 3)
        ctx.lineTo(
          x,
          h -
            120 +
            i * 38 -
            26 * Math.cos(x / 130 + 2 * i) -
            20 * Math.cos(x / 70 + i) -
            9 * Math.sin(x / 18 + i)
        );
      ctx.lineTo(1080, h);
      ctx.fill();
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.strokeRect(32, 32, 1016, h - 64);
    ctx.strokeStyle = bronze;
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 46, 988, h - 92);
    const write = (s, x, y, f, c = ink, max = 870) => {
      ctx.fillStyle = c;
      ctx.font = f;
      ctx.fillText(s, x, y, max);
    };
    write('杰 门 刑 堂　·　判 帖', 110, 151, 'bold 46px ' + face);
    write(count(file) + '　 /　' + file.title, 110, 235, '39px ' + face, bronze);
    ctx.save();
    ctx.translate(885, 190);
    ctx.rotate(-0.1);
    ctx.fillStyle = seal;
    ctx.fillRect(-77, -77, 154, 154);
    ctx.strokeStyle = '#f8e6c5';
    ctx.strokeRect(-70, -70, 140, 140);
    write('杰门', -59, -8, 'bold 58px ' + face, '#fff2cc');
    write(types[k], -59, 54, 'bold 58px ' + face, '#fff2cc');
    ctx.restore();
    ctx.fillStyle = bronze;
    ctx.fillRect(108, 305, 864, 2);
    write('堂 下  ·  ' + file.name, 110, 388, '37px ' + face, seal);
    write(title, 106, 496, 'bold 68px ' + face);
    let y = 604;
    for (const s of body) {
      write(s, 110, y, bodyFont);
      y += 79;
    }
    ctx.fillStyle = bronze;
    ctx.fillRect(108, y - 21, 864, 2);
    write('观 微 批 曰', 110, y + 52, 'bold 38px ' + face, seal);
    for (const s of note) {
      y += 67;
      write(s, 110, y + 52, noteFont);
    }
    ctx.textAlign = 'center';
    write('杰门群英录　·　宗门戏作，博君一笑', 540, h - 119, '32px ' + face);
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = '杰门判帖_' + file.name + '_' + file.title + '.png';
    a.target = '_blank';
    a.rel = 'noopener';
    a.click();
  }
  function report() {
    return [
      '【杰门刑堂 · ' + heading() + '】',
      ...docket.map((file) => file.name + '《' + file.title + '》　' + file.rulings[picks.get(file.n)][0]),
      size + '案毕，散堂吃饭。你来可会改判？'
    ].join('\n');
  }
  inner.addEventListener('jm:resume', () => {
    if (currentPane?.route === 'court') inner.innerHTML = list();
  });
  inner.addEventListener('click', (e) => {
    const root = e.target.closest('.jmCourt');
    const b = e.target.closest('button');
    if (!root || !b) return;
    const d = b.dataset;
    readPicks();
    if ('jcFile' in d) {
      const file = docket[+d.jcFile - 1];
      const replace = !!root.dataset.jcOpen;
      if (!replace && valid(picks.get(file.n))) verdict(file, picks.get(file.n), false);
      else hear(file, replace);
      return;
    }
    if ('jcIndex' in d) {
      if (frames[frames.length - 1]?.route === 'court') backPane();
      else openPane(list(), '杰门刑堂', true, 'court');
      return;
    }
    if ('jcReport' in d && picks.size === docket.length) return JMFun.copy(report(), b);
    const file = docket[+root.dataset.jcOpen - 1];
    if (!file) return;
    if ('jcRetry' in d) hear(file, true);
    if ('jcReveal' in d) reveal(root, file, b);
    if ('jcView' in d) verdict(file, +d.jcView, true);
    if ('jcPick' in d && valid(+d.jcPick)) {
      const latest = picks.get(file.n);
      if (valid(latest) && String(latest) !== root.dataset.jcPrior) {
        verdict(file, latest, true);
        toast('另一页已判此案。若要改判，请再升堂');
        return;
      }
      picks.set(file.n, +d.jcPick);
      stored = JMFun.save(slot, Object.fromEntries(picks));
      verdict(file, +d.jcPick, true, true);
    }
    if ('jcSave' in d) {
      try {
        printCard(file, +root.dataset.jcChosen);
      } catch {
        toast('此浏览器未能存图，仍可分享判帖链接');
      }
    }
  });
  window.JMCourt = { open, count: docket.length };
})();

;
/* scripts/translation.js */
// 所有译句都在浏览器中拼成。只从公开选录读原话和评语，草稿不进地址、存储。
(() => {
  'use strict';
  // 每个编号永久对应一条例句及一条原笺。分隔号依次隔开起句、转折和第二种答法。
  // 只认整句话。单独提了「咖啡」或「想你」，还不能断定要请客或告白。
  const pieces = [
    [
      '我想你了', /^(?:想你了?|好想你|想见你|想念你|我好想你|我想见你|我想念你)$/u, '0-115379',
      '他听出英子有点鼻音了。明明可以直接问一声，偏要先解释自己没想她。',
      '谁想你了？你有点鼻音。｜你问昨天有没有？昨天没有。前天也没有。｜就想了九秒。再往前算，那叫研究宇宙。',
      '今天运气真好。｜刚想起某个人，耳机里就有她的声音了。｜好几次点开你的名字。也没什么事，就想听你应一声。',
      '我来过吗？没有吧。｜我都隐身了。怎么你一问谁想你了，我还举手啊。｜想偷偷看你一眼。你看，这不又多打了十几个字。',
      '刚才一直忍着没喊你。｜你一说「喂」，尾巴把水杯扫下去了。｜先说好，想你的是我。右下角那只小狗只是替我摇尾巴。'
    ],
    [
      '早点睡，晚安', /^(?:早点睡|早些睡|晚安|睡个好觉|早点休息|早点睡晚安|赶紧睡觉|早点睡觉|快睡|好梦|睡吧)$/u, '0-411',
      '平时他比谁都放在心上的事，这会儿统统叫「乱七八糟」。先让英子放下心，好好睡一觉。',
      '晚安就说一遍啊。｜底下那句晚安是替明天的我说的。万一明天你肯早睡呢。｜我都说完了。还在这儿干嘛？等你说完啊。',
      '乖乖睡一觉吧。｜明天要从头再来，也得等你睡醒了。我们一起。｜今天不顺的事就算到今天。明早睁眼，咱俩重新算。',
      '你先睡，我也下了。｜怎么还剩一个人？等你这边的灯灭了，我就走。｜我把名字藏起来了。你看不见，就不用再陪我说一次晚安。',
      '主人晚安。汪，汪。｜少一声？刚才打到第三个字，听见你打哈欠了。｜尾巴不摇了，铃铛也摘了。明早那声汪，等你先醒。'
    ],
    [
      '对不起，又惹你生气了', /^(?:对不起|对不住|抱歉|我错了|我又错了|又惹你生气了|别生气了|向你道歉|给你赔个不是)$/u, '0-372',
      '第一天，他让牛姐写「昨晚惹她生气的水友」。第二天，咖啡还是给她的，落款多了一个「又」。',
      '牛姐，还是昨天那杯。｜杯套就写一个「又」吧。她认得。｜咖啡照旧。落款少写点，昨天那一长串，念完她又想起我干嘛了。',
      '昨晚那句话，我想收回来。｜咖啡凉了可以再点。你难过的那一小会儿，拿什么赔啊。｜这杯你慢慢喝。你要说我哪儿做错了，我也慢慢听。',
      '麻烦做一杯匿名的。｜牛姐你别看我。你一看我，她就知道又是谁了。｜名字别写，那个「又」也擦掉。……算了，留着吧，怕她不知道我来认错了。',
      '这回是我不对。｜咖啡放门口了，小狗也在门口。你先拿咖啡，小狗可以等。｜昨晚是我惹的。今天小狗自己来，右下角空着，留给你写罚几声。'
    ],
    [
      '给你点杯咖啡吧', /^(?:请你喝咖啡|给你点咖啡|给你点杯咖啡|给你买杯咖啡|我请你喝咖啡|请你喝杯咖啡|我给你点杯咖啡)$/u, '0-96',
      '这回请她喝咖啡，下回让她请奶茶。牛姐那儿两张单子都写了英子的名，轮到奶茶，杰哥先把自己填上了。',
      '我请咖啡，你请奶茶。｜得分两天请。一天结清，明天拿什么开口？｜牛姐，一杯就行啊。刚才那句是我说的，这句也是。先别做两杯！',
      '今天的咖啡我请。｜你要记得还我啊。哪天有空，坐下来陪我喝那杯奶茶。｜先问了牛姐今天有没有，又想起来，得先问你。今天想喝什么？',
      '那杯是我点的，别念名字。｜牛姐，下次杯套上能不能也替我开一下隐身？｜我人还在隐身。杯子先我一步，顶着名字上楼了。',
      '咖啡到了，记得取。｜杯套有点皱，店里给了两个提手，小狗只有一张嘴。｜杯套上有个爪印，别嫌弃。送到门口才想起，没手敲门。'
    ],
    [
      '记得好好吃饭', /^(?:好好吃饭|记得吃饭|按时吃饭|别忘了吃饭|先吃饭|快去吃饭|记得按时吃饭)$/u, 'jm1-20261218182021',
      '刚说要去睡觉，看了会儿英子吃饭，他也去点了一份糖醋排骨。隔着两张桌子，倒吃上了同一道菜。',
      '你先吃，我不饿。｜糖醋排骨吗？……哪家店啊，我就看看。｜我问好吃吗，又没说我要吃。等下，外卖到了。',
      '你慢慢吃。｜同一家店送不到我这儿，同一道菜倒是能点。今天也算同桌了。｜你夹第一筷子，我这边刚好开饭。隔着这么远，今天赶上了。',
      '你吃你的，我去眯半小时。｜刚才问「好吃吗」的那位？可能说梦话了。｜我本来只想悄悄陪个饭。谁知道肚子开了麦。',
      '主人先吃，别给我留。｜排骨我自己点。你把盘子往镜头前挪两寸，馋一下我就行。｜你问我怎么知道你还没吃？右下角这只小狗，盯空盘子盯了半天啦。'
    ],
    [
      '今天累了就歇一歇', /^(?:累了就休息|累了就歇歇|休息一下|歇一歇|歇会儿|歇会|别太累|辛苦了|辛苦啦|今天辛苦了)$/u, '0-1736',
      '先劝英子停下来看看风景。十来秒后，杰哥又替她想了个散心的法子，拿榜一开玩笑。',
      '停一下，镜头反过来。｜我看风景。你趁这会儿歇一歇，省得人家说我心疼你。｜我已经替你问过山了。明天还在，不着急。',
      '走到这儿就很好了。｜今天这一路，你净顾着把好看的指给我们了。自己看了没？｜你把手放下来。今天最好看的那一段，留给你一个人看。',
      '你歇会儿，我给你看着。｜有人来了我就说你在忙。坏了，第一位客人就把我隐身破了。｜这次我安静点。你不用回头数我在不在，我替你数星星。',
      '主人辛苦了，手放下来。｜正好放我头上。你歇手，我蹭两下，谁也没吃亏。｜今天不催你扔球。我把球叼过来，给你垫垫脚。'
    ],
    [
      '下雨了，出门记得带伞', /^(?:带伞|记得带伞|出门带伞|出门记得带伞|下雨了带伞|下雨了记得带伞|别忘了带伞)$/u, '0-491',
      '临走还特地报了气温。外头只有九度，他连说不冷、挺好，像是怕人挂心。',
      '出门记得带伞。｜天气软件自己跳过去的。我也不知道它怎么管你那儿叫「家」。｜我哪有天天查你那边的天气。刚好今天下雨，昨天晴，前天九度。',
      '下雨了，出门别忘了伞。｜我这儿天还晴着，倒是你那一小片云，让我先听见了雨。｜你到屋檐底下再回我。两只手，一只撑伞，另一只好好揣兜里。',
      '我隐身了，你撑好伞。｜伞沿一直朝你那边歪？风的问题。我左边袖子本来就湿。｜你往旁边让一点。雨地里怎么有两双脚印，待会儿再解释。',
      '今天出门得带伞。｜一只手撑伞，一只手牵我。你看，小狗连位置都替你算好了。｜小狗进门先甩了甩耳朵。你看，替你去门口试过雨了。'
    ],
    [
      '我先走了', /^(?:走了|我走了|我走啦|我先走啦|先走了|先撤了|我先撤了|我先溜了|我撤了|告辞|拜拜|再见|回头见|下了)$/u, '0-145',
      '杰哥跟英子说，该说的都说完了。三十四分多钟后，在大舅哥那儿又接上了话。隔壁的事，可还没说呢。',
      '我走了，这回真走。｜刚才回来了一趟，怕你喊我留下，我走太快没听见。｜下面那句「明天见」不算回来。我在门外说的。',
      '我先走啦。｜你说了句明天见，我就想把今天剩下的几个钟头都借给明天。｜门我替你轻轻带上。明天来，还是坐今天这个位子吧。',
      '我下了啊，头像已经灰了。｜等会儿要是还有人回你，那是我打字比我人走得慢。｜贵宾席先走了，我再送它一程。',
      '主人，我走了。｜你别喊我名字啊。门槛不高，尾巴已经在这儿绊了三回了。｜小狗已经到楼下了。你刚才那个「哎」，是叫我上去吗？'
    ],
    [
      '我一直都在', /^(?:我在|还在|我还在|我一直在|我没走|我都在|我陪你|我就在这|我在呢|我们都在)$/u, '0-554',
      '杰哥说自己隐着身，英子也知道他在。他这一说，连原先不知道的人也知道了。',
      '在啊，刚来。｜前面那首歌第二遍副歌忘词的事，我听人说的。｜从什么时候开始在的？这我哪记得。反正你当时还没开灯。',
      '我一直在。｜不一定每句话都接得上。你忽然不说话的那一会儿，也有人陪。｜刚才你问还有没有人。等会儿再问一遍也行，我还答这三个字。',
      '我都隐身了，你怎么还知道我在？｜刚才就打了个空格。空格也有口音啊？｜本来没打算说话。你一找我，我这手自己就举起来了。',
      '我在，没跑。｜隐身只能藏住头像，右下角那条尾巴，麻烦帮我按一按。｜右下角那只小狗怎么不动了？动一下你就知道是我了。'
    ],
    [
      '别难过了，开心一点', /^(?:别难过|别难过了|开心点|开心一点|要开心|别哭了|别伤心|笑一笑|不要难过|别不开心|别不高兴)$/u, '0-118922',
      '他想哄英子开心，一时找不到笑话，就把自己往前递了递。',
      '不许叹气了。｜非得叹的话，往我这边叹。正好把我这点嘴硬吹散。｜谁说我会哄人了？给你看个好笑的。等下，我开个前置。',
      '难过就先难过一会儿。｜别急着笑给别人看。等你真觉得好笑了，我再陪你笑。｜我这儿攒了几个笑话。你哪天想听了，挑我最丢人的那个讲。',
      '想逗个隐身的玩玩？｜名单上找不着我？等一下，我自己出来排队。｜别问笑话是谁写的。写的人站在帘子后面，等着听你笑呢。',
      '主人，我会个新把戏。｜我说我再也不学狗了。……汪。笑了吧？｜摸摸小狗就能开心，真的。你一伸手，我这头已经见效了。'
    ],
    [
      '你今天真好看', /^(?:真好看|你真好看|你好漂亮|你真漂亮|你真美|你今天好漂亮|你好美|好漂亮|好可爱|你笑起来真好看)$/u, '0-56',
      '看得入了迷，嚷着请人来解法术。至于真有人来，他肯不肯走，那就难说了。',
      '我好像中了魅惑，来个人驱散一下。｜先别驱。她刚换了个发型，我得看清是什么技能。｜我练习生出身，看造型很专业的。评语？……好看。让我再看一眼。',
      '你今天真好看。｜刚才还劝你把镜头转过去看风景。怪我，把风景转走了。｜他们在等日落。我刚才已经看到今天最好看的那一眼了。',
      '本来想隐身夸你一句。｜一着急，发成了「我中了魅惑」。这下都知道是谁了。｜好看的话我就悄悄说。你也小点声笑，别让他们顺着笑声找过来。',
      '好看是好看。｜能不能提前说一声再笑？桌上的东西贵，我这尾巴赔不起。｜只许夸三个字？好看。汪。正好。'
    ],
    [
      '路上慢点，到了告诉我', /^(?:路上慢点|到了告诉我|到了说一声|到家告诉我|到家说一声|路上小心|一路平安|注意安全|到了报个平安|路上注意安全)$/u, 'jm1-20261014180847',
      '从日用品说到出门带的东西，杰哥又想起那张表。换作旁人，劝一句别急就行了。他得把表再看一遍。',
      '路上慢点，到了吱一声。｜别误会，表格最后一格叫「平安到达」，空着我关不了表。｜我就核对一下行李。二十双袜子，一个吹风机。还有，带它们出门的那个人，到了没？',
      '慢慢来，到了告诉我。｜一路上的事不急着讲。听到你说「到了」，这头的灯就能关了。｜不忙回消息。你把箱子放下，坐稳了，再告诉我。',
      '到了给我丢个句号就行。｜我隐身等，省得你觉得我催。刚才那一排「到了没」我都删了。｜我在终点等你。找不着？看那块举得最高的接站牌。',
      '路上慢点，到了叫我。｜袜子带了二十双，小狗只有一只。你看看哪个箱子还能匀点地方。｜我耳朵一直竖着。你那边钥匙一响，这边就能睡了。'
    ],
    [
      '加油，我支持你', /^(?:加油|给你加油|我支持你|我相信你|你可以的|你一定行|你能行|你一定可以的|给你打气|冲呀)$/u, '0-119512',
      '她想停的时候，他劝她看看风景。她要往前跑，他就在旁边喊加油。',
      '放手去做，我可没偏心。｜裁判问我支持几号。我说她还没抽，你等会儿。｜别问我谁能赢，我很客观的。先告诉我，你在哪一队？',
      '你往前跑，我给你加油。｜跑第一我在终点接你，想从头再来，我就把花带回起点。｜跑累了也没事。走慢一点，你就听得清我在喊什么了。',
      '我隐身给你打气。｜全场都喊了一遍就停了，怎么还有回声？哦，我这边没停。｜座位上没人？那面写着你名字的旗子快挥断了，往那儿看。',
      '主人往前冲。｜加油喊成汪了也别笑。四条腿里，已经有两条在给你鼓掌了。｜终点有只小狗。你往前一步，它就忍不住也往前迎一步。'
    ],
    [
      '想听你唱首歌', /^(?:唱首歌|给我唱首歌|唱首歌吧|想听你唱歌|我想听你唱歌|来一首|给我唱首歌吧|唱两句)$/u, 'jm1-20261222144624',
      '杰哥一边帮英子找歌，一边催她看路。说完要把会员借给她，四十七秒后，催她抓紧，还剩十分钟。',
      '随便唱两句，我听听音准。｜我练习生出身，规矩多。副歌得听三遍，晚安得清唱。｜随便唱，唱什么都行。我单曲循环的那个版本，得你现场录。',
      '想听你唱首歌。｜原唱那版我都快会背了。你忘了词笑出来那一小段，别处没得听。｜绿钻借你，随便挑歌。等你唱的时候，记得把原唱关一下。',
      '我在后台听，别报我名字。｜绿钻可以借你。那个叫「她随口哼的」的歌单，麻烦别点开。｜点歌那一栏我没署名。怎么一看「再来一遍」你就猜到了？',
      '主人，起个调吧。｜我只负责最后三个和声。汪、汪、汪。头一声没跟上，再来一遍？｜你刚才停了半拍，是不是在等我？下回我提前摇尾巴打拍子。'
    ],
    [
      '生日快乐', /^(?:生辰快乐|生日快乐呀|生日快乐啊|生快|祝你生日快乐|生日快乐哟|祝你生辰快乐)$/u, 'jm1-20261125235430',
      '大家忙着给英子过生日，他还惦记着她妈妈。让家里也看看，有这么多人陪着她呢。',
      '生日快乐，刚好零点。｜谁调闹钟了？我在研究宇宙，地球刚好转到你生日。｜我就是路过。十二点整路过，怎么了？',
      '生日快乐呀。｜愿你明年数蜡烛，多一支。数陪你吹蜡烛的人，一个也不少。｜阿姨要是还醒着，也给她看看。你看，今天连站在最后一排的人都在笑。',
      '生日快乐，我就不占前排了。｜合影边上留个空吧。以后你指着那儿说，那年他也来了。｜蜡烛全灭了，还有个小亮点？刚才有人叫我，举手的时候把隐身关了。',
      '主人生日快乐。｜许愿的时候先把小狗耳朵捂上。不然我听见了，会抢在老天爷前头去办。｜蜡烛你自己吹。小狗离远一点，今天这尾巴风大。'
    ],
    [
      '你放心，我来帮你', /^(?:我来帮你|交给我|这事交给我|我帮你|你放心|有我在|让我来|我来处理|我来替你)$/u, '0-118845',
      '他肯让大伙儿拿自己逗乐。人群往他这边一转，英子就能缓口气。',
      '这事交给我。｜我过去挨两句。大伙儿一乐，就想不起来刚才在说你什么了。｜我哪会救场。正好有个现成的笑话，姓杰。',
      '你放心，咱俩分一分。｜好听的那一半留给你，不好听的那一半，让我来接。｜刚才你一个人扛了半天。换个肩膀吧，我这边还空着。',
      '本来想隐身到明天的。｜等会儿，得先把名字亮出来，才好让他们冲我来。｜你往后站站。帘子借我拉开一下，今天得让他们看清我。',
      '主人你歇着，我去门口。｜平常叫得轻是怕吵着你。你听听，这回是不是很有底气。汪！｜今天右下角那只小狗往前挪一挪。你往它身后站。'
    ],
    [
      '谢谢你，辛苦啦', /^(?:谢谢|谢谢你|谢谢啦|多谢|谢谢你啦|谢谢你了|谢啦|辛苦你了|有你真好|感谢你)$/u, '0-37',
      '他乐意替英子当一回解压玩偶。只要她别再用手揉自己的脸，换他来挨两下也行。',
      '谢谢啊，这个人情我记下了。｜先别说两清。我好不容易才排到请你喝奶茶。｜报答的事明天谈。我把明天跟你说的第一句话先订了。',
      '今天多亏你了。｜那会儿还在愁没运气，原来都攒到这一刻，让我碰上了你。｜你说举手之劳。我这边天都晴了。',
      '偷偷说句谢谢。｜刚才隐身谢了三遍，才想起来你听不见。那我再当面说一遍。｜这句得让你知道是谁说的。隐身关一下，等你看完再开。',
      '谢谢主人。｜能不能再帮个小忙？手伸过来。对，就放头顶上，揉两下。｜本来想鞠个躬。你一摸头，翻了个肚皮。'
    ],
    [
      '我喜欢你', /^(?:喜欢你|我爱你|爱你|我好喜欢你|我很喜欢你|我心里有你|喜欢上你了|我心动了)$/u, '0-223',
      '他把最近手气不好归到一件好事上。遇见某个人，那就值得把好运全用光。',
      '有个人我挺喜欢的。｜你别回头。我好不容易才说到这儿，你一笑，我又得从运气讲起。｜某个人问我某个人是谁。你说，除了她，谁还敢这么问？',
      '遇见你那天，我就动心了。｜后来每逢手气不好，我都想，那天这笔买卖真划算。｜要是能重抽一次，我还用全部的运气，换那天再见你一面。',
      '喜欢你这件事，我也开了隐身。｜能藏住落款，藏不住你叫我时那一声「哎」。｜你刚问谁喜欢你。隐身的能举手吗？',
      '我挺喜欢你的。｜教小狗装睡那招，你能不能换个人试？一听见你笑，我就醒了。｜你先别答。尾巴快摇掉了，我腾只手按一下。'
    ],
    [
      '你在干嘛呢', /^(?:在干嘛|在干嘛呢|你干嘛呢|你在干嘛|你在忙什么|你在吗|在吗|你在做什么|干啥呢|忙吗|有空吗|你在干啥)$/u, '0-119499',
      '先说研究宇宙，过了两秒就赶回来劝人别急。天大的事也得往后排一排。',
      '你在干嘛呢？我在研究宇宙。｜主要研究同一个地球上，你那一分钟怎么比我这儿长。｜没事，我随口问问。刚才那条撤回的？也是随口问问。',
      '你在忙吗？｜今天攒了件很小的事，跟谁说都嫌小，留到你来就刚刚好。｜我看见一朵特别好看的云。想发给你，又想先听听你今天过得怎么样。',
      '在吗？刚顺路来看看。｜你问我一天顺几趟？等会儿，我把来访记录关一下。｜小点声问一句。明明隐身的是我，怎么找了半天，找的是你。',
      '主人，有空吗？｜路过门口，没打算敲门。你听见的动静，是尾巴在敲。｜你慢慢忙。小狗已经把「在吗」叼到门口了，等你先开门。'
    ],
    [
      '别念出来，给我留点面子', /^(?:别念了|别读出来|别念出来|不要念出来|给我留点面子|别念|别说出去|替我保密|保密啊)$/u, 'jm1-20261221183011',
      '给英子看是一回事。听英子当着一屋子人，带着感情读出来，又是另一回事。',
      '你看就行，别读出来。｜尤其括号里那个「试探」，我写的时候没加重音！｜我说「串一串更健康」，没说要配原声啊！！！',
      '这句留给你一个人看吧。｜藏了半天的那点心思，经你一念，满屋子都替我脸红。｜你看到最后一个字的时候笑了。嗯，到这儿就够了。',
      '别念了，我隐身还来得及吗？｜他们说来得及。还说回放已经剪好了。｜我藏得挺好的。你才念半句，满屋子的人开始帮你报我名字。',
      '主人，后半句别念。｜我自己汪是一回事。你替我汪，楼下三只狗都以为我出息了。｜你念到「主人」的时候能不能停一下？我好提前把耳朵捂住。'
    ],
    [
      '睡不着？讲个故事给你听', /^(?:讲个故事|讲个睡前故事|睡不着|我睡不着|哄我睡觉|讲故事|说个故事|睡前故事)$/u, '18-18103',
      '苏州哥给糯糯讲睡前故事。拖鞋参选，橘子当选，袜子还在数票。想捋清这桩公案，恐怕得先入梦。',
      '没哄你睡，我在查一桩悬案。｜一只袜子去给橘子数票了。另一只呢？你翻个身看看。｜故事很短。拖鞋跑了，袜子追了，橘子赢了。还有问题？明晚开庭。',
      '给你讲个很短的故事。｜从前有个人，等到你睡着了才肯睡。后来呢？后来他悄悄把灯关了。｜故事先讲到这儿。等你呼吸慢下来，最后一句说给月亮听。',
      '今晚隐身讲故事。｜你只管睡。梦里有双拖鞋踮着脚走过，那就是我。｜听完不用答到。你没出声，我就当这回换你隐身了。',
      '数羊睡不着？换个法子。｜我去把羊赶回来，你听小狗的脚步声。慢慢走，等你先睡。｜第一只羊跳过去了，第二只也跳过去了。小狗把它们赶回来，又够讲一遍。'
    ],
    [
      '在这儿也能讲杰学吗', /^(?:能讲杰学吗|能聊杰学吗|讲杰学|聊聊杰学|教我杰学|讲讲杰学)$/u, '19-20226',
      '帅宝想在徐不快乐这儿也讲两句杰学。先探探口风，这堂课能平安讲到下课吗？',
      '杰学？只听过一点。｜扇子借你看看。正面是目录，背面那一百八十行是随手记的。｜头一回听说杰学。你想从咖啡那章听，还是从括号那章听？',
      '讲杰学，先学说晚安。｜学会了就早点回去。至于舍不得走，留到明晚再讲。｜第一课讲「我们」。遇到难处，别光教人家从头再来，记得加上这两个字。',
      '这里能讲杰学吗？｜能讲我就出来。不能讲，劳烦把帘子拉上，咱们小点声。｜先教隐身。坐最后一排那位，举手了就不算了啊。',
      '主人，今天借这里讲一堂杰学。｜旁的课要带书，这堂带耳朵。第一声我示范，后两声一起。｜今日听写，三个字。汪汪汪。后排那位，别偷看小狗的嘴。'
    ],
    [
      '过来坐坐，人多热闹', /^(?:过来坐坐|来坐坐|人多热闹|来聊聊天|过来聊聊|一起聊聊|来凑个热闹)$/u, 'jm21-20261225000202',
      '隐灾在小冉那儿喊爱哥来聊天。平日点名像要审案，这回只想多添一双筷子。',
      '空着也是空着，过来坐吧。｜没特地等你。你面前这杯茶，我也就换过两次热水。｜给你留位置？这椅子自己跑到我旁边的。',
      '来坐坐吧。｜大家笑到一半，总觉得少了点什么。刚才有人学你接了一句，才想起来少了你。｜刚才那个笑话，我们给你留着最后半句。少了你接，谁说都差点儿意思。',
      '过来坐吧，靠窗还有空。｜那张看起来没人的凳子别坐。我先往旁边挪挪。｜你先来，人数不用愁。光隐身的就能再凑一桌。',
      '门口那位快进来。｜我在凳子上给你占座。拍了两下，没收住爪，凳子归你，木匠归我。｜小狗在门口迎客。别人来了摇两下，你来了，得先把茶杯挪远点。'
    ],
    [
      '能摸摸我的下巴吗', /^(?:摸摸我的下巴|摸下巴|摸摸下巴|挠挠下巴|想被摸下巴|挠下巴)$/u, 'jm22-20261223213724',
      '隐灾问小猫想不想蹭蹭。过了四十二秒，充电宝跟小冉讲清楚了。想让她摸摸下巴。',
      '也没多想让你摸。｜就是下巴正好路过你的手，迷路了，又路过一回。｜我只是想做自己。正好今天的自己是一只猫。',
      '可以摸摸我的下巴吗？｜今天的事有点多，等你伸手这一小会儿，倒觉得整天都很好。｜你动半寸就够了。余下这半寸，我自己往前凑。',
      '看不见我也没事。｜手往左一点，再往下一点。对，听见呼噜声的地方就对了。｜名字没露，头像没露。先把下巴探出去一点点。',
      '主人，摸下巴这堂课我也报了名。｜前排那只猫说小狗不能来。我刚学会喵，麻烦再验一次。｜我排在那只猫后面。轮到我的时候，能不能从下巴一直摸到耳朵？'
    ],
    [
      '别叹气啦', /^(?:别叹气|不许叹气|不许叹气了|别叹气了|别再叹气了)$/u, '0-460',
      '他给啸月台添了条规矩，连叹气都不许。真要罚，那口气怕是得由他替她叹。',
      '不许叹气。｜上回说「不许叹气了」，你没听。这回把「了」没收了。｜是，新门规。别人不用背，你一个人记住就行。',
      '刚才那一声，我听到了。｜你先缓一缓。想说的时候，从让你叹气的那件事说起吧。｜这口气要是一直堵在心里，就讲给我听。今晚我有空。',
      '刚才谁叹气了？｜我就问一句。问完继续隐身。……你还好吧？｜我躲在最后一排，连你那声「唉」都听得见。要不要过来坐会儿？',
      '主人，别叹气啦。｜你呼一口气，我就得跑过去接一趟。今天已经绕桌子三圈了。｜你看我，刚才那口气把耳朵吹歪了。帮我扶一下好不好？'
    ],
    [
      '我们从头再来', /^(?:从头再来|重头再来|再试一次|再来一次|咱们重新开始|重新开始|我们重新来过|一起再试试)$/u, '0-412',
      '劝她重新来过之前，先把自己算了进去。开头两个字，把一个人的难事分成了两份。',
      '重来就重来。｜我刚才特意少走了一步，省得你回头找不到队友。｜我没输。刚才那一局叫练习，练习生我有经验。',
      '我们，从头再来。｜开头两个字先约好。后面的路，慢一点商量。｜你回头看一眼。我已经在起点了，还给你占了个靠窗的座。',
      '重开的时候，等一下。｜队里那个空位别急着补。我把隐身关了就满了。｜你先点准备。旁边那个灰头像，跟你一起亮。',
      '主人，重头来过。｜你往起点一指，我跑得比刚才冲终点还快。｜头一回没接着球不要紧。这回我先跑到你那边，咱俩一块儿接。'
    ],
    [
      '做你自己就好', /^(?:做自己就好|做你自己|别勉强自己|你就是你|做自己|你不用变成别人)$/u, '0-29',
      '不用学别人怎么说话，怎么讨人喜欢。她原本的样子就很好。',
      '学别人干嘛，麻烦。｜你学得太像，我还得挨个找，刚才那个你去哪儿了。｜我在这儿听了半天。你最像自己的那一句，最好听。',
      '你做自己就好。｜我把那么多运气用来遇见你，可没打算拿你换别人。｜你问哪种样子最好。刚才你忘了在问这个问题，笑出声的样子。',
      '你不用跟谁学。｜我换了几个角落听，还是你自己说话时，最好认。｜你就照自己的意思讲。后排有个没署名的，举双手赞成。',
      '你就做你自己吧。｜这屋里已经有一个忙着学小狗的了。｜你不用跟人比。刚才那么多人喊我，我就认得你那声。'
    ],
    [
      '我先眯半小时', /^(?:先眯一会|我眯一会|我先眯一会|我去睡会|我先去睡会|我去眯一会|我去睡一会|我睡会儿)$/u, 'jm1-20261218180226',
      '说好眯半小时，有事再喊。三十八秒后，没人喊他，英子一顿饭把他叫回来了。',
      '半小时，谁都别叫我。｜等下，你碗里那个，是糖醋排骨吗？｜我没改主意。刚才那三十八秒算试睡，正式的半小时从现在开始。',
      '我眯半小时。｜你慢慢吃。等我醒了，记得告诉我，今天那道菜合不合口。｜你说等你吃完再走？那我先把闹钟往后拨一拨。',
      '我先眯一会儿。｜你看，头像都灰了。刚才问好吃吗的那个，是头像做的梦。｜挂个隐身去睡觉。等一下，睡之前先把你那句晚安听清楚。',
      '主人，小狗请半个钟头的假。｜头埋下去了。耳朵留一只，你叫我还有用。｜别拿排骨试我。你一掀锅盖，半小时就只剩三十八秒了。'
    ],
    [
      '答错了也没关系', /^(?:答错也没关系|做错了也没关系|错了也没关系|答错了没事|考砸了没关系|别怕答错)$/u, 'jm1-20261029233451',
      '英子少答对几题，杰哥开通「超帝」的钱也许就省下了。他索性夸她，连做错题都在替他省钱。',
      '这几题你肯定会。｜故意写错的吧？知道我这边要掏钱。懂了，respect。｜试卷借我一下。这道题我给你改成多选，咱们俩都能对。',
      '这题错了也不扣分。｜你做题那会儿，皱一下眉，我这边已经把标准答案改了三遍。｜考卷我只看了最后一页。你认真写到最后一题了，那就很好。',
      '我悄悄看了眼排名。｜第四十二。谁查了三遍？你看得到我啊？｜我没替你改卷子。就把红笔偷偷拿走了一会儿。',
      '主人，这题不算错。｜卷子递给我。问起来，就说小狗踩的。｜小狗把打叉那一页叼跑了。追不追？先说好，我跑得很慢。'
    ],
    [
      '别急，我等你', /^(?:别急|不着急|你慢慢来|慢慢来|我等你|不急我等你|慢慢来我等你|别着急)$/u, '0-119500',
      '刚才还说在研究宇宙。只过两秒，先顾上了眼前等消息的人。',
      '不急，我研究会儿宇宙。｜你来了啊？没等多久，地球都没转完一圈呢。｜我没看钟。刚才那两秒，纯粹是顺手数的。',
      '你慢慢来，我在。｜路上看到好看的，停一停也行。等会儿讲给我听。｜来早来晚都行。你坐下那会儿，正好开场。',
      '我隐身等你。｜不用盯着时间。你一来，我就把头像点亮。｜看不见我就当我还没到。等你到了，咱们一起说刚来。',
      '主人，慢慢来。｜我就在门边趴会儿。尾巴那么响？它不归我管。｜我不催。你看，球都放下了，耳朵还在门上贴着。'
    ],
    [
      '整理好了，记得看消息', /^(?:记得看消息|发给你了|发你了|看下消息|看眼消息|看下信息|整理好了)$/u, '0-118823',
      '他说放心时，手头的事已经替她办完了。末尾还补了个「嗷」，把公事说得软乎乎的。',
      '整理好了，发你了。｜我顺手弄的。别看修改时间，看最后那句「放心吧嗷」。｜表格不长，往下翻。再翻。最后一行才是我想说的。',
      '给你理好了，有空再看。｜最麻烦的那一段我先走了一遍。你从第二页开始就行。｜写给你看的那份只有一页。反复改过的十来页，留在我这儿就好。',
      '消息发过去了，不署名。｜坏了，结尾那个「嗷」忘删了。｜我刚把文件里的名字擦了。你一打开，旁边还站着我的头像。',
      '主人，东西都理好了。｜最后那个「嗷」留着有用。你念一遍，我就过来。｜先看正事，最后一行的爪印算签收。别问，按早了。'
    ],
    [
      '这杯先存着', /^(?:先存着|存着吧|咖啡先存着|这杯留到下次|下回再喝|下次再喝)$/u, 'jm1-20261223155839',
      '小茉莉和杰哥都想请英子喝咖啡，两处的消息差了一步。杰哥在牛姐那儿把这一杯先记下，留到下回。',
      '这杯先存着。｜我不是天天来。明天还得问问牛姐，昨天那杯存上没。｜寄杯不收利息吧？收的话，明天多给她加点奶。',
      '这杯先留着吧。｜下次你说想喝，牛姐就能告诉你，早有人替你点好了。｜今天有人请你，真好。那我把这一次，留给你下一次想喝的时候。',
      '牛姐，记账，先别写名字。｜写「上回没写名字的那位」。……怎么还是认得？｜杯子存这儿，人先隐身。有需要你喊一声，两个一起到。',
      '主人，这杯咱存起来。｜我来守着。咖啡凉不了，爪子先麻了。｜我在杯套上按个爪印。下回凭爪领，一只爪只领一次。'
    ],
    [
      '你开心就好', /^(?:你开心就行|只要你开心|你高兴就好|你高兴就行|开心就好)$/u, '0-1525',
      '他把送礼的人名轻轻带过，想听的只有一句，她收到以后高不高兴。',
      '谁送的真不重要。｜你就说她笑了没有。笑了几回？哪一回是看见我送的？｜我就随口一问，没别的事。她是先看见杯子笑的，还是先看见落款？',
      '你开心就好。｜名字写不写在杯套上都行。你捧着杯子笑的那一会儿，我看见了。｜你刚才那一笑，比店家回我那句「已送达」管用。',
      '名字隐掉吧。｜把她说「开心」的那两秒，替我留着。｜你数一数，今天来了多少人。多出来那声笑，是我没忍住。',
      '主人开心就好。｜你一笑我就摇尾巴。刚才摇了三回，账对得上。｜小狗不领功。你再笑一次，算给我发奖了。'
    ],
    [
      '拿我开玩笑吧', /^(?:拿我开玩笑|拿我打趣|你串我吧|随便串我|逗我玩吧|开我的玩笑吧)$/u, 'jm1-20261222185935',
      '昨天杰哥还急着喊她别念了。今天怕她接不上话，自己给自己派了个差事，随时供她打趣。',
      '你随便串我，没事的。｜等下，昨天那段别念。……谁把书翻得这么快？｜我同意拿我开玩笑，没同意全班齐读啊。',
      '没话说就说我吧。｜大家笑的那一会儿，你正好喘口气。｜你不用临时想个笑话哄大家。这事有我呢，现成的。',
      '我隐身了，放心讲。｜挑个好笑的。实在想不起，我出来给你提词。｜有人问当事人在不在，就说不在。别指我啊！',
      '主人，今天拿我逗个乐。｜笑话讲到一半忘了词？我知道。汪汪汪。｜书上那三声别自己念。你抬一下手，我现场来。'
    ],
    [
      '我就露个面', /^(?:我露个面|冒个泡|出来冒个泡|我来报个到|冒泡|我来打个招呼|打个招呼)$/u, '0-111946',
      '杰哥举起手，亲自证明隐身的人也在。难处在于，这一举手，大家都看见他了。',
      '我就露个面。｜贵宾是能隐身的。比如我。……这句话现在撤回还来得及吗？｜别数我，我是特意出来告诉你我没来的。',
      '我来跟你打个招呼。｜怕你数着空位子，真以为今天少了个人。｜你照常往前走，回头这一眼，我得让你看见。',
      '我举个例子。｜其实有人一直隐身坐在这儿，比如……哎，手举早了。｜刚才一闪是我。你说看见了，我就放心藏回去了。',
      '主人，小狗来报到。｜只露个脸。尾巴怎么进来的？它听见你喊我了。｜门缝开小点，我就探个头。你别摸，一摸我就进来了。'
    ],
    [
      '陪我看看风景吧', /^(?:看看风景|一起去看风景|去看风景|陪我看风景|一起看风景|陪我散散步|出去走走吧)$/u, '0-1204',
      '他让英子转一转镜头。山水她看见了，还有一个人他也想让她看见，就是她自己。',
      '镜头转过去，我看看风景。｜哎，转过了。往回一点。对，就刚才有你的那一格。｜我说看看风景，谁让你躲开了？你挡着的那块我最爱看。',
      '陪我看看风景吧。｜你把山指给我，把晚霞指给我。现在轮到我了，你看看镜头里的你。｜这一段山路你走得好辛苦。停一停，看看自己已经走了多远。',
      '我在画外陪你看。｜镜头往左，往左。坏了，玻璃上怎么还有个我。｜这一程不用找我。你拍的每一张晚霞，画外都有个点头的人。',
      '主人，带我去看风景。｜你看山，我看水。你一回头，我就装作刚才没在看你。｜山路太长就歇一歇。我把牵引绳放松点，等你先迈下一步。'
    ]
  ];
  // 依情境选句，顺序与分享编号分开。缺了一条原笺时，后面的链接也不移位。
  const sections = [
    ['见面与告别', [19, 23, 35, 9, 8, 2]],
    ['一点小心思', [1, 18, 11, 14, 15, 36]],
    ['惦记日常', [5, 7, 12, 28, 30, 31]],
    ['哄人宽心', [6, 10, 25, 26, 27, 29]],
    ['咖啡与人情', [3, 4, 32, 33, 17, 16]],
    ['逗个乐子', [20, 21, 22, 24, 34, 13]]
  ];
  const available = pieces.flatMap(([, , id], i) => Object.hasOwn(archive.idx, id) ? [i] : []);
  if (!available.length) return;

  // 另两种写法借祖师原笺的口气，自己的话在中间，称呼、时间、否定与换行照留。
  const schools = [
    ['嘴硬派', '辩', [
      ['0-110076', '练习生那会儿我都没练这么勤。', '就这几个字，我对着发送键排练了一晚上。'],
      ['0-119499', '别多想，我在研究宇宙。', '打这行字的时候，地球又转了一点。怎么还没转到你回我消息啊。'],
      ['0-1077', '从今天起，温柔模式关了啊。', '……刚才那句你小点声念，我好不容易才立住的人设。'],
      ['jm1-20261221183011', '给你发句话，千万别念。', '你怎么连我在输入框里删掉的语气都念出来了？']
    ]],
    ['深情派', '念', [
      ['0-1525', '落款就先免了吧。', '我在意的是你看到这句话的那一刻，嘴角有没有往上抬那么一点点。'],
      ['0-223', '我的运气都用来遇见某个人了。', '你要是回个「嗯」，那我还剩一点。'],
      ['0-1203', '你先看看风景，我有句话想说。', '好了，转回来吧。我也想看看我的风景。'],
      ['0-110961', '刚才写了好长一段，删到只剩这一句。', '删掉的那些，照老规矩，统一译成「姐姐，想你了」。']
    ]],
    ['隐身派', '隐', [
      ['0-111946', '先把贵宾席藏起来。', '我都隐身了，怎么你一念到这句，前排还是有人答了声「到」？'],
      ['0-554', '这封没有落款，来猜猜。', '怎么又认出来了？我都特意把中间那两个空格删了。'],
      ['0-103673', '隐身二十三小时五十九分。最后一分钟，借我说句话。', '好，明天的全勤也不要了。等个回音。'],
      ['0-197', '我隐身出去一趟，临走放一句在这儿。', '你念到这句的时候记得停一停。嗯，我在。']
    ]],
    ['小狗派', '汪', [
      ['0-90', '主人，小狗今天学会说人话了。', '这一句练得最好。再往后就只剩三个字了。汪汪汪。'],
      ['0-1582', '主人，借你耳朵用一下（试探', '没听清？那我凑近一点。尾巴你帮忙按住，太响。'],
      ['0-364', '右下角那只小狗有话要说。', '话带到了。小狗还不走，说是快递要本人摸头签收。'],
      ['0-419', '这句劳驾你先念。后半截留给我。', '汪汪汪。好了，后半截才是我的拿手戏。']
    ]]
  ];
  const sample = (s) => s.replace(/[。．！!，、,.？?～~…\s]/gu, '');
  // 不从半句里猜意思。「今天不想喝咖啡」就不能套进请客的故事里。
  function lesson(text) {
    const word = sample(text);
    const exact = available.find((i) => sample(pieces[i][0]) === word);
    if (exact !== undefined) return exact;
    const phrase = word.replace(/[呀啊啦吧哦呢嘛哟]+$/u, '');
    return available.find((i) => pieces[i][1].test(word) || pieces[i][1].test(phrase)) ?? -1;
  }
  const finish = (s) => /[。．.!…！？?~～」”）)\p{Extended_Pictographic}\uFE0F]$/u.test(s)
    ? s : s + (/(吗|么|嘛|哪|呢|咋|谁|干啥|好不好|在不在|怎么样)$/.test(s) ? '？' : '。');
  const clearWords = [
    ['0-145', '不用猜反话，这句就照字面读。', '这回说的和想的一样。', '没藏后半句。', '不加括号，说到这儿。'],
    ['0-29', '这回照自己的心意说。', '这一句，想好才写下的。', '这几个字，按原样递给你。', '把心里那句写清楚，就够了。'],
    ['0-800', '这次不隐身，明明白白地说。', '这句放在明处。', '名字可以藏，这句话得让你看清。', '关掉隐身，只为把这句说清楚。'],
    ['0-364', '尾巴收好，这句是认真的。', '小狗也知道，这会儿该安静。', '小狗退到右下角，这句话留在正中间。', '这回不添那三声了。']
  ];
  function translate(text, style, turn, example) {
    const line = finish(text);
    const index = example >= 0 ? example : lesson(text);
    if (index >= 0 && turn < 2) {
      const scene = pieces[index];
      const [intro, tail, again] = scene[4 + style].split('｜');
      // 自填句子只接下文，绝不把它换成相近例句。
      const first = example >= 0 && !turn ? intro : line;
      return { text: first + '\n' + (turn ? again : tail), ref: scene[2] };
    }
    if (index < 0 && /不|别|拒绝|没[有想]|请勿|到此为止|算了|免了|住手|停止|离[我远]|分手|拉黑|放过|谢绝|请回|够了|打住/.test(text)) {
      // 谢绝、否定照原意落笔，不把拒绝翻成欲迎还拒。
      const lines = clearWords[style];
      return { text: line + '\n' + lines[1 + turn], ref: lines[0] };
    }
    const forms = schools[style][2];
    const form = index < 0 ? turn : (index + turn - 2) % forms.length;
    const [ref, head, tail] = forms[form];
    return { text: head + '\n' + line + '\n' + tail, ref };
  }
  function source(id) {
    return Object.hasOwn(archive.idx, id) ? getRef(id) : null;
  }
  const sealArt =
    '<svg class="jtMountains" viewBox="0 0 290 92" fill="currentColor" aria-hidden="true">' +
    '<circle cx="215" cy="32" r="22" fill="#bc5733" opacity=".55"/>' +
    '<path opacity=".55" d="M0 92 56 73 83 72 119 50 125 56 134 50 152 60 196 33 211 50 226 57 237 46 252 58 263 54 290 66V92Z"/>' +
    '<path d="M36 92 104 80 145 65 151 66 178 57 201 70 213 68 228 74 275 42 290 49V92Z"/>' +
    '<path stroke="currentColor" stroke-width="1.5" fill="none" d="M117 35q9-1 14 4 2-7 12-9m10-14q5 1 9 5 4-5 10-6m-84 34q6 0 10 4 1-4 7-6"/>' +
    '</svg>';
  const buttons = (labels, attr) => labels.map((label, i) =>
    '<button type="button" data-jt-' + attr + '="' + i + '">' + label + '</button>').join('');
  function markup() {
    return '<section class="jmPlay jmTranslate" aria-label="杰语翻译器">' +
      '<div class="jtTop"><strong>一笺两读</strong><div role="group" aria-label="翻译方向">' +
      buttons(['写句杰语', '读懂原话'], 'mode') + '</div></div>' +
      '<div class="jtTools"><select aria-label="挑选例句"></select>' +
      '<button type="button" data-jt-random>抽一句</button><button type="button" data-jt-clear>自己写</button></div>' +
      '<div class="jtWriting"><textarea rows="2" maxlength="160" aria-label="写一句心里话" spellcheck="false" autocomplete="off" autocorrect="off" placeholder="写句话试试，比如「等你到家」"></textarea>' +
      '<div class="jtHint"><span>只在本页改写，分享不带你写的话</span><small></small></div></div>' +
      '<div class="jtStyles" role="group" aria-label="杰语流派">' + buttons(schools.map(([name]) => name), 'style') + '</div>' +
      '<div class="jtReading" hidden><small></small><blockquote></blockquote></div>' +
      '<article class="jtPaper" aria-live="polite" aria-atomic="true">' + sealArt + '<div class="jtInk"></div></article>' +
      '<div class="jtActions"><button class="jpBtn" type="button" data-jt-again></button>' +
      '<button class="jpBtn primary" type="button" data-jt-copy>' + icon('copy') + '复制译文</button></div>' +
      '<div class="jtSource"><div class="jtRecord"><b></b><button type="button" data-jt-original>查看原笺 ' +
      icon('arrow') + '</button></div><blockquote></blockquote><div class="jtGloss"></div></div></section>';
  }
  function open(key = 'translate') {
    const route = /^translate(?:-([1-9]\d{0,2}))?$/.exec(key);
    if (!route) return false;
    const id = route[1] ? Number(route[1]) : available[0] + 1;
    let reverse = id > 100;
    let n = id - (reverse ? 101 : 1);
    if (!available.includes(n)) return false;
    focusId = -1;
    openPane(markup(), '杰语翻译器', false, key);
    const root = inner.querySelector('.jmTranslate');
    const find = (s) => root.querySelector(s);
    const draft = find('textarea');
    const picker = find('select');
    const again = find('[data-jt-again]');
    const copy = find('[data-jt-copy]');
    const src = find('.jtSource');
    const ink = find('.jtInk');
    let style = 0, turn = 0, current, example = n, activeKey = key;
    draft.value = pieces[n][0];
    function mark() {
      const next = reverse ? 'translate-' + (101 + n) : example < 0 ? 'translate' : 'translate-' + (1 + example);
      if (activeKey !== next) {
        activeKey = next;
        window.JMNav?.panel(next, true);
      }
    }
    function render(typing = false) {
      ink.classList.toggle('jtTyping', typing);
      const [, , ref, meaning] = pieces[n];
      const line = draft.value.trim();
      current = reverse ? { text: meaning, ref } : line ? translate(line, style, turn, example) : null;
      const q = current && source(current.ref);
      root.querySelectorAll('[data-jt-style]').forEach((b) =>
        b.setAttribute('aria-pressed', String(+b.dataset.jtStyle === style)));
      find('.jtHint small').textContent = draft.value.length + ' / ' + draft.maxLength;
      const clear = find('[data-jt-clear]');
      clear.textContent = example >= 0 ? '自己写' : '清空';
      clear.title = example >= 0 ? '清空例句，写自己的话' : '清空输入';
      again.disabled = copy.disabled = !current;
      again.textContent = reverse ? '下一条原笺' : '换个说法';
      copy.lastChild.textContent = reverse ? '复制试解' : '复制译文';
      src.hidden = !q;
      if (!current) {
        ink.innerHTML = '<p class="jtEmpty">先写一句，再挑口吻。想听他怎么说「我想你了」，也可以从例句里挑。</p>';
        return;
      }
      const [name, stamp] = schools[style];
      const tag = reverse ? '观微试解' : name + ' · 戏拟　' + (turn + 1) + '/4';
      ink.innerHTML = '<b aria-hidden="true">' + (reverse ? '解' : stamp) + '</b><small>' + tag + '</small><p dir="auto"></p>';
      ink.querySelector('p').textContent = current.text;
      if (!q) return;
      const label = q.p.title + '原笺';
      find('.jtReading small').textContent = label;
      find('.jtReading blockquote').textContent = reverse ? q.m : '';
      find('.jtRecord b').textContent = label + ' · ' + q.r + ' · ' + q.t.slice(5, 10);
      find('.jtRecord b').title = q.t;
      // 搜杰语只收祖师原笺。同门的原话、时辰与批语在各自小传里。
      find('[data-jt-original]').firstChild.textContent = q.p.i ? '访' + q.p.title + ' ' : '查看原笺 ';
      find('.jtSource blockquote').textContent = reverse ? '' : q.m;
      find('.jtSource blockquote').hidden = reverse;
      const note = q.gloss?.note || window.JMQuotes?.top(q)?.note;
      find('.jtGloss').textContent = note ? '观微批曰　' + note : '';
      find('.jtGloss').hidden = !note;
    }
    function refreshMode() {
      root.querySelectorAll('[data-jt-mode]').forEach((b) =>
        b.setAttribute('aria-pressed', String(+b.dataset.jtMode === +reverse)));
      find('.jtReading').hidden = !reverse;
      for (const e of root.querySelectorAll('.jtWriting,.jtStyles,[data-jt-clear]')) e.hidden = reverse;
      find('[data-jt-random]').textContent = reverse ? '抽一条' : '抽一句';
      picker.setAttribute('aria-label', reverse ? '挑选原笺' : '挑选例句');
      picker.innerHTML = '<option value="">挑' + (reverse ? '原笺' : '例句') + ' ' + available.length + (reverse ? ' 条' : ' 则') + '</option>' +
        sections.map(([group, numbers]) => {
          const options = numbers.filter((no) => available.includes(no - 1)).map((no) => {
            const [s, , id] = pieces[no - 1];
            const q = source(id);
            const text = reverse ? q.p.title + ' · ' + q.m : s;
            return '<option value="' + (no - 1) + '">' + esc(text) + '</option>';
          }).join('');
          return options && '<optgroup label="' + group + '">' + options + '</optgroup>';
        }).join('');
      render();
    }
    function choose(index) {
      n = index;
      turn = 0;
      if (!reverse) {
        example = n;
        draft.value = pieces[n][0];
      }
      picker.value = '';
      mark();
      render();
    }
    function onDraft() {
      example = -1;
      turn = 0;
      mark();
      render(true);
    }
    function nextTurn() {
      if (reverse) return choose(available[(available.indexOf(n) + 1) % available.length]);
      if (!draft.value.trim()) return;
      turn = (turn + 1) % 4;
      render();
    }
    picker.addEventListener('change', () => {
      if (picker.value !== '') choose(+picker.value);
    });
    draft.addEventListener('input', onDraft);
    draft.addEventListener('keydown', (e) => {
      if (!e.isComposing && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        nextTurn();
      }
    });
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const d = b.dataset;
      if ('jtMode' in d && +d.jtMode !== +reverse) {
        reverse = !reverse;
        if (reverse) {
          const exact = available.find((i) => sample(source(pieces[i][2]).m) === sample(draft.value));
          const found = lesson(draft.value);
          n = exact ?? (found >= 0 ? found : n);
        } else if (example >= 0) {
          // 从原话翻回例句，仍读眼前这一则。自拟句则始终保留原稿。
          example = n;
          draft.value = pieces[n][0];
          turn = 0;
        }
        mark();
        refreshMode();
      } else if ('jtRandom' in d) {
        const jump = 1 + Math.floor(Math.random() * (available.length - 1));
        choose(available[(available.indexOf(n) + jump) % available.length]);
      } else if ('jtClear' in d) {
        draft.value = '';
        onDraft();
        draft.focus({ preventScroll: true });
      } else if ('jtStyle' in d) {
        style = +d.jtStyle;
        turn = 0;
        render();
      } else if ('jtAgain' in d) nextTurn();
      else if ('jtCopy' in d && current) window.JMFun.copy(current.text, b);
      else if ('jtOriginal' in d && current) {
        const q = source(current.ref);
        if (q?.p.i) profile(q.p.i);
        else if (q) window.JMQuotes.open(current.ref);
      }
    });
    refreshMode();
    return true;
  }
  window.JMTranslate = { open, count: available.length };
})();

;
/* scripts/mirror.js */
// 九镜题与签词均为演义。签下原笺只按已公开的固定引文号查取。
(() => {
  'use strict';
  const scenes = [
    ['啸月台', 3, '英子刚叹了口气，满堂都在等人哄她。你先做什么？', [
      '挨着坐一会儿，替她挡挡风。',
      '学三声小狗。她若笑了，算我赢。',
      '翻旧卷，查上回是谁哄好的。',
      '喊上师兄弟！今日满山都许提前下课。'
    ]],
    ['水牛渡', 2, '牛姐又送来一杯咖啡。念到「昨晚又惹她生气」时，特意咬重了一个字。', [
      '先验账。这两杯可都记在我头上？',
      '请教牛姐，送前一杯的那位，如今可好？',
      '接过杯子，把少冰的那杯推给她。',
      '拿朱笔圈住「又」字，传给后排。'
    ]],
    ['无影阁', 3, '隐身符刚贴上，台上就问你来了没有。', [
      '赶紧发一句「我没来」。',
      '屏住气，等她真有事再现身。',
      '提笔记下，隐身符失灵，今夜第三回。',
      '托隔壁代答，说我还在路上。'
    ]],
    ['山门前', 2, '祖师开坛，跟前只剩一只蒲团。师兄弟们把你围住了。', [
      '先坐下，再问要捐几座山头。',
      '不抢座。喊师父，喊到他认我为止。',
      '退到扫帚旁，那里听得最清楚。',
      '抬条长凳来，都往旁边挤一挤。'
    ]],
    ['藏经阁', 4, '祖师刚落笔，转眼就把纸揉成一团。你只瞥见一个「爱」字。', [
      '替他补全，末尾照例添一句晚安。',
      '先辨字迹。看清了，是「爱」还是「受」？',
      '把纸摊开，折架纸飞机送去隔壁。',
      '把帘子放下。那半句留给她一个人看。'
    ]],
    ['倾云阙', 2, '阿绿和CS哥同一秒写下「暖妹天天开心」。两人都说自己快，你怎么判？', [
      '且看谁落款工整。先拿戒尺来。',
      '我也跟一句，好事成三。',
      '翻旧卷，查查他们上回差了几秒。',
      '谁先都成，开心归她便好。'
    ]],
    ['子墨楼', 3, '新来的同门问路去子墨楼。半炷香后，他第三次从你眼前经过。', [
      '我带你去。真巧，我也正好顺路。',
      '收一文引路钱，再迷路包退。',
      '一拍醒木，开讲山路十八弯。',
      '借他一只传音螺，走错了就喊我。'
    ]],
    ['落霞渡', 2, '英子正要合窗，天边却烧起一片极好的晚霞。', [
      '请她抬头看一眼，信明天再读。',
      '不催。天黑以前，替她留一盏灯。',
      '画下来。年月日、时辰，一样不能少。',
      '领全堂汪三声，恭送太阳下山。'
    ]],
    ['封心关', 4, '你当众立誓封心。才过一更，啸月台又亮了灯。', [
      '牛姐，今日还有咖啡么？',
      '悄悄入座，誓书折好垫在茶杯底下。',
      '翻到末条。只说封心，没说封眼。',
      '把师兄们都叫起来，见证我破戒。'
    ]]
  ];
  // 签谱依次为斗鱼 UID、九镜取向、签名、签诗、判词、相契同门 UID、合批与原笺号。
  // 以 UID 相认，名册改称谓、增减席位不挪签。执笔人只写记录者一面。
  const lots = [
    ['989610', 'ACABADAAA', '封心留缝', '三重门闩锁青山，偏放飞笺问晚安。',
      '你亲手给山门上了三道闩，又在门上凿了个小洞。说是透气，大小正好够递一杯咖啡。',
      '5941343', '一人把晚安写到三更，一人把炉火留到天明。', '0-94'],
    ['1959059', 'DAAACBCDD', '令到人先到', '五色旌旗未出关，报功快马已回山。',
      '杰哥刚说「要不咱们……」，你已经带着五路人马办完了事，回来问这一趟的飞机给不给报销。',
      '132461678', '他一拍醒木，你就交卷。先生还得追着你把题念完。', '1-3194'],
    ['1873302', 'CDCCBCCCC', '提笔留声', '满座听完笑断肠，谁将更漏记笺旁？',
      '你往案前一坐，整座山就有了记性。杰哥一觉醒来，先来问你，昨晚他到底说了什么，怎么满山的狗都会背了？',
      '1264107', '你记下原话，他改掉错字。两份都得留着，不然这笑话就讲不明白了。', null],
    ['5941343', 'ACBCDDDBB', '炉火犹温', '人去香残更漏长，炉中犹有半分光。',
      '你在大鹅那儿说，明天再问眼子。茶童刚把水烧开，你已经在找眼子了。从「明天」到「能不能摊牌啊」，焚香谷的这一天只过了三分二十秒。',
      '989610', '他说一万句宽心话，你把其中最要紧的一句留下。', '3-671'],
    ['142202974', 'ACDCADABC', '偏说顺路', '只说浮云任去留，千山绕尽又登楼。',
      '你说出门随便走走。罗盘一听文文来了，干脆往袖子里一躺。去子墨楼这条路，你闭着眼都认得。',
      '1509183', '他负责指路，你负责解释为什么绕了三座山还叫顺路。', '4-166'],
    ['28478604', 'DDADCBCAD', '一言四令', '四道军书一阵风，三军齐候药炉红。',
      '你连下四道急令，满堂以为要出兵。合起来一读，原来是催暖妹吃药。她若说药苦，你怕是还得补上第五道，问她吃不吃糖。',
      '1264107', '你教句式，他管大写。两人同秒落笔，连时辰都对仗。', '5-7774'],
    ['1264107', 'CDCDBACBC', '朱笔点情', '一横一竖辨分明，还替情书校字形。',
      '满堂都在揣摩一句话里有几分真心，你先把开头那个小写的 j 扶正。真轮到自己写，三个字就够了。',
      '28478604', '他负责把一句话拆成四行，你负责让四行都合规矩。', '6-6091'],
    ['32137528', 'DDDDCBDAB', '隔海传声', '万里关山夜夜风，一声螺响两边通。',
      '话到了你手里，就长出一双翅膀。别人传功先问心法，你先问这一声「做自己」该带哪一郡的口音。',
      '1220511', '一个放飞笺，一个吹海螺。天涯再远，也总有一份送到。', '7-170'],
    ['132461678', 'DBCDBBCDD', '一拍开坛', '惊雷一响满山来，昨日门生今上台。',
      '你刚说完「学会了」，转身就开了班。茶还没凉，前排已坐满，讲义上只写了五个字，烟皇好好学。',
      '16536', '你说开课，他自带点名钟。门外听着，还以为到了下课时辰。', '8-116'],
    ['1012229', 'BAABABDDA', '三响迎宾', '客在山门未上堂，迎宾先送三声汪。',
      '你不爱让人冷场。钱包里的鱼翅有定数，嗓子里的三声却从不赊账。等客人开口，你已替他把气氛暖好了。',
      '989610', '祖师负责写晚安，你负责把末尾那三个字唱出声。', '9-3259'],
    ['16536', 'BBABBBCDD', '五鹿叩山', '五鹿衔花过野亭，一声师父满山听。',
      '求师这件事，你讲究个先声夺人。旁人还在写拜帖，你已把祖师的名字一连喊了五遍，一声牵来一头鹿。',
      '140713931', '你把师父喊到堂前，他把师父的心法问到手。', '10-41'],
    ['140713931', 'CBABBCDAC', '追问到底', '铃响三回夜未央，半句如何算一章？',
      '祖师说「此事说来话长」，满座都懂得告退。只有你往前挪了挪蒲团，又给他续上满满一壶茶。',
      '16536', '他喊一声师父，你追一句下文。祖师今夜恐怕得讲通宵。', '11-168'],
    ['3089539', 'AADCABABA', '听潮寻羊', '书声未歇出门墙，潮水初生去找羊。',
      '你说自己是外门弟子。可别人还在学怎么说想念，你刚跟暖妹说完想羊羊，三十八秒后就已经告辞了。外门最大的好处，出门快。',
      '142202974', '一个总说顺路，一个只说路过。渡口艄公早把两张回程票备齐了。', 'yang-1'],
    ['1509183', 'DBDDDDAAC', '一窍通途', '雾锁千峰路渺茫，袖中一转见南方。',
      '旁人遇见心事，总想从天上求一支签。你替他摊开地图，指出山下还有条近路。签上只说有缘相见，你补了句，走这边，少爬三百级台阶。',
      '142202974', '他把一条路走成了相思，你把相思标成了常去地点。', '13-61'],
    ['1489865', 'CDBCCCACB', '袖里藏风', '阶前只扫落花红，耳畔收来四面风。',
      '你在人群边上扫地，笑得比人群正中间的还早。旁人追问是谁先起的哄，你把扫帚往肩上一扛，光明正大地认了。',
      '21679303', '你听见风声，他看守扫帚。满山最热闹的地方原来在墙根。', '14-19'],
    ['1220511', 'CDDCCBDCD', '飞笺去还', '纸翼乘风去复还，一声珍重未离关。',
      '你告辞时总有几分远行的气势。临走说好这个月不拿人打趣了。送行的茶还没凉，纸飞机又探进了窗缝。谁让今天是月底，再过一刻就换月呢。',
      '32137528', '一人折纸，一人借风。传道出关，就差给飞笺办张通关文牒。', 'jm16-20260930234642'],
    ['21679303', 'AABCDABCC', '锁尘留风', '千般旧事锁尘中，独留门缝好通风。',
      '宝帚收好了，阁门也锁好了。你刚说诸位散了吧，又从门缝里递出一道题，猜中还有彩头。于是满堂谁也没走。',
      '1489865', '雪绒把新鲜事扫到门口，你把它们编成灯谜。', 'jm17-20260831011741'],
    ['51542735', 'DACADABBA', '算盘拨到五点', '千金过手算分明，漏算窗前一夜星。',
      '你平常四点睡。今夜看到了五点，才想起明天还要上班。账房递来一张领工钱的单子。多看这一个钟头，东家肯算加班么？',
      '1959059', '他出门办事，你坐堂核账。报销条上写得最勤的是「又」。', '17-116229'],
    ['2650126', 'BDADCCCDC', '三点成洲', '檐前细雨落苏州，门外书童急借舟。',
      '少施施跟前，两张名帖一叠，你把「苏」和「洲」凑成了一家。书童一看，去时明明走的是陆路，怎么添了三点水，回来还得雇条船？',
      '19835248', '你添了水，他带了扇。船家刚说今日无风，你俩齐声答，有。', '18-24182'],
    ['19835248', 'CBDAACBDA', '席间问扇', '谈兵一席定江东，偏爱军师扇底风。',
      '苏阿灿席上说三国，讲到诸葛亮舌战群儒，你听得两眼放光。有人替你挪开茶壶，好让你看清舆图。你把舆图也挪开了，挡着看扇子。',
      '2650126', '他点七星灯，你摇回风羽扇。半夜里两人商量好，一个坐帐里，一个坐帐外。', '19-7642'],
    ['1988007', 'CDDDCACDC', '一呼百应', '案上惊堂震九垓，原来只等一人来。',
      '你在小冉席上问了一遍，充电宝在吗？一分零九秒后，你把醒木往桌上一拍。「呼叫充电宝！」后排忙举起十几只充电宝。你摆摆手，要那只会说话的。',
      '1229036', '你说他会反扑，他说他会撒娇。两位当面演了一遍，居然都对。', 'jm21-20261224191959'],
    ['1229036', 'ACBADDDAA', '一曲回春', '檐下铜铃响两回，分明旧曲又来催。',
      '你一进门，小冉就把歌簿合上了。你还没点呢！她把封皮翻过来。六天前你点的那首歌，连叹号都在上头。今儿还照旧么？你照着封皮又写了一遍，连叹号都没动。',
      '1988007', '他替你鸣堂，你替他伴奏。醒木一响，铜铃一响，再来三声喵，正好收场。', 'jm22-20261209231650'],
    ['99322652','BCAACDDBC','午后报晓','日已西斜才问早，炊烟袅袅上眉梢。',
      '你说愿意背锅，倒是灶前的人先笑了。谁家背锅还特意带两根红绸？怕路上颠着锅，也怕她瞧不见。',
      '16950700','你把五个惊叹号包进书名号里，他拆开来，一颗也没少。','jm23-20261223171839'],
    ['16950700','DCBDBACAB','初见如故','一枚金印落名边，幸好相逢只半天。',
      '你说幸好不熟，观微替你拉开座椅。还好你自己提了个长老，不然案上剩下的空缺是替报晓真人刷锅。',
      '99322652','你管生熟，他管火候。合伙开个摊子，头一单先给小田烤根肠。','jm24-20261225123854'],
    ['955310', 'ACBDDDCBB', '明日再会', '客散三更酒未残，门前又有人敲环。',
      '你说散了吧，明天再集合。守夜人把椅子全摞起来，才坐下歇口气，你又来敲门了。他指着天上那轮月亮说，怎么还没走？你指着日历说，怎么还没翻？',
      '99322652', '他刚说退休，你就来接班。过了零点，两个人挨着打了卡。', 'jm25-20261127235323'],
    ['30245649', 'DADACBADA', '归燕送信', '一纸家书短又轻，劳君亲送到门庭。',
      '你说要捎句话给圆圆。驿卒问，这封信往哪儿送？你领着他拐进一条巷子，跨进院门，揭开门帘，亲口告诉圆圆，今晚不回家了。驿卒问，那我呢？',
      '16950700', '你开口，他落笔。六秒一张喜帖，誊得比你念得还快。', 'jm26-20261103005156']
  ];
  const members = new Map(people.map((p) => [String(p.uid), p]));
  const signs = lots.map(([uid, code, name, verse, note, friend, bond, ref]) =>
    ({ uid, code, name, verse, note, friend: members.get(friend), bond, ref, person: members.get(uid) })
  ).filter((s) => s.person);
  const count = scenes.length;
  const total = scenes.reduce((sum, q) => sum + q[1], 0);
  const slot = 'mirror.v1';
  const letters = 'ABCD';
  const marks = '甲乙丙丁';
  let answers = '', cursor = 0, stored = true;

  function persist() {
    stored = JMFun.save(slot, { answers, cursor });
  }
  function read() {
    const old = JMFun.load(slot, null);
    if (!old || typeof old.answers !== 'string' || old.answers.length > count || /[^ABCD]/.test(old.answers) ||
        !Number.isInteger(old.cursor) || old.cursor < 0 || old.cursor > old.answers.length) {
      answers = '';
      cursor = 0;
      return;
    }
    answers = old.answers;
    cursor = old.cursor;
  }
  // 先数相合题的权重，再看相合题数、从末题往前的取舍。最后同分依签谱先后。
  function bestMatch() {
    if (answers.length !== count) return null;
    return signs.map((sign) => {
      let score = 0, mask = 0;
      const hits = [];
      for (let i = 0; i < count; i++) {
        if (sign.code[i] !== answers[i]) continue;
        score += scenes[i][1];
        mask |= 1 << i;
        hits.push(i);
      }
      return { sign, score, mask, hits };
    }).sort((a, b) => b.score - a.score || b.hits.length - a.hits.length || b.mask - a.mask)[0];
  }

  function render(content, key, replace) {
    openPane(`<section class="jmPlay jmMirror">${content}</section>`, '照心鉴', replace, key);
    inner.querySelector('.jmMirror h3, .mxIdentity h2')?.focus({ preventScroll: true });
  }
  function question(replace) {
    const [place, weight, ask, opts] = scenes[cursor];
    const editing = answers.length === count;
    const steps = scenes.map((q, i) =>
      `<button data-mr-to="${i}" aria-label="第${i + 1}问，${q[0]}${answers[i] ? '，已选' + marks[letters.indexOf(answers[i])] : ''}"
        ${i === cursor ? 'aria-current="step"' : ''} ${i > answers.length ? 'disabled' : ''}>${hanNumber(i + 1)}</button>`
    ).join('');
    const choices = opts.map((text, i) =>
      `<button data-mr-pick="${i}" aria-pressed="${letters[i] === answers[cursor]}"><i>${marks[i]}</i><span>${text}</span>${icon('arrow')}</button>`
    ).join('');
    render(`<div class="mxTop"><div><small>九镜问心　·　宗门戏作</small>
      <h2 tabindex="-1">测测你是杰门中的谁</h2></div><i aria-hidden="true">${numeral(cursor)}</i></div>
      <div class="mxSteps" role="group" aria-label="已答各题可回看">${steps}</div>
      <div class="mxClue"><b>${place}</b>第 ${cursor + 1} / ${count} 问　·　${weight} 分</div>
      <h3 tabindex="-1">${ask}</h3><div class="mxChoices">${choices}</div>
      <div class="mxTools"><span>${editing ? '改选一项，即可重新开签。' : answers.length ? '点上方题号，可回头改选。' : '没有标准答案，凭直觉选就好。'}</span>
      ${editing ? '<button class="jpBtn" data-mr-finish>回看签文</button>' : cursor ? `<button class="jpBtn" data-mr-to="${cursor - 1}">上一问</button>` : ''}</div>
      <p class="mxQuiet">${stored ? '答案只存在本机。分享签文时，别人看不到你的选择。' : '浏览器无法保存进度，刷新后需要重答。'}</p>`, 'mirror', replace);
  }

  function original(sign) {
    if (!sign.ref || archive.idx[sign.ref]?.[0] !== sign.person.i) return '';
    const q = getRef(sign.ref);
    if (q?.type !== '本人弹幕') return '';
    return inkQuote(q.p.title + ' · 原笺', q.r, q.t, q.m, 'mxOriginal');
  }
  function breakdown(match) {
    const { score, hits } = match;
    const notes = scenes.map(([name, weight, , choices], i) => {
      const n = letters.indexOf(answers[i]);
      return `<button data-mr-to="${i}"><small>${name}　${hits.includes(i) ? '相合 +' + weight : '另有妙招'}</small>
        <span>${marks[n]}　${choices[n]}</span>${icon('arrow')}</button>`;
    }).join('');
    return `<div class="mxScore" data-mr-score="${score}">
       <b>相合 ${hits.length} / ${count} 问</b><span>${score} / ${total} 分</span>
       <progress max="${total}" value="${score}" aria-label="签谱相合分"></progress></div>
       <details class="mxLedger"><summary>逐题回看与改选　·　仅本机可见</summary>
       <p>观微照着门人的故事，给每人拟了一份答卷。每答一题，选项相同的门人便加上此题的分数。总分相同，先比相合题数，再从末题往前看谁先与你选到一处。还分不出，就按签谱次序。点题目可改选。</p>
       ${notes}</details>`;
  }
  function result(sign, replace) {
    const { person: p, friend } = sign;
    const own = bestMatch();
    const mine = own?.sign === sign;
    const key = 'mirror-' + sign.uid;
    const title = esc(p.title);
    const partner = friend ? `<button class="mxPartner" data-person="${friend.i}">${pic(friend.i)}<span>
      <small>最佳同门</small><strong>${esc(friend.title)}</strong>
      <span>${sign.bond}</span></span>${icon('arrow')}</button>` : '';
    const play = answers.length
      ? `<button class="jpBtn primary" data-mr-return>${own ? '看我的签' : '继续作答'}</button>`
      : '<button class="jpBtn primary" data-mr-new>我也测测</button>';
    render(`<div class="mxResult" data-mr-uid="${sign.uid}">
       <div class="mxIdentity">
         <div class="mxGlass">${pic(p.i)}</div>
         <div><small>${mine ? '鉴中人与你最相似' : '同门签谱'} · 戏作</small>
           <h2 tabindex="-1">${title}</h2>
           <p>${p.dao && p.dao !== p.title ? '<span>' + esc(p.dao) + '</span>' : ''}<span>${esc(p.pos)}</span></p>
           <b>${sign.name}</b>
         </div>
       </div>
       <div class="mxPoem">${sign.verse.replace('，', '，<wbr>')}</div>
       <p class="mxNote">${sign.note}</p>
       ${mine ? breakdown(own) : ''}
       <div class="mxButtons">${mine ? '' : play}
         <button class="jpBtn${mine ? ' primary' : ''}" data-share-route="${key}">分享此签 ${icon('arrow')}</button>
         <button class="jpBtn" data-person="${p.i}">访${title}</button>
         ${mine ? '<button class="jpBtn" data-mr-new>再照一次</button>' : ''}</div>
       <p class="mxQuiet">${mine ? (stored ? '只分享人物签文，不带分数和选项。' : '本机没能保存结果，记得先分享签文。') : '签文是照着宗门故事写的。分享的人选了什么，只有他自己知道。'}</p>
       ${partner}${original(sign)}
      </div>`, key, replace);
  }
  function show(replace) {
    if (cursor === count) result(bestMatch().sign, replace);
    else question(replace);
  }
  inner.addEventListener('click', (e) => {
    const b = e.target.closest('.jmMirror button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (!('mrPick' in d || 'mrTo' in d || 'mrNew' in d || 'mrFinish' in d || 'mrReturn' in d)) return;
    // 旧页的选择不能代答新题，也不能清掉另一页刚改好的签文。
    const previous = answers, position = cursor;
    read();
    if (answers !== previous || cursor !== position) {
      show(true);
      toast('另一页已更新答卷，已为你接上进度');
      return;
    }
    if ('mrPick' in d) {
      if (cursor >= count || !letters[+d.mrPick]) return;
      answers = answers.slice(0, cursor) + letters[+d.mrPick] + answers.slice(cursor + 1);
      cursor = answers.length === count ? count : cursor + 1;
    } else if ('mrTo' in d && +d.mrTo <= answers.length && scenes[+d.mrTo]) {
      cursor = +d.mrTo;
    } else if ('mrNew' in d) {
      cursor = 0;
      answers = '';
    } else if ('mrFinish' in d && answers.length === count) cursor = count;
    else if ('mrReturn' in d) {
      if (answers.length === count) cursor = count;
    } else return;
    persist();
    show(true);
  });
  window.JMMirror = {
    open(key = 'mirror') {
      read();
      const requested = signs.find((sign) => key === 'mirror-' + sign.uid);
      if (requested) result(requested, false);
      else if (key === 'mirror' && signs.length) show(false);
    }
  };
})();

;
/* scripts/romances.js */
// 情缘番外只写演义。原笺沿用名册编号，问心戏里的补笺按戏号、席次和时刻查回。
(() => {
  const fork = (title, art, body, refs, a, b) => ({ title, art, body, refs, choices: [a, b] });
  const end = (title, art, body, refs, poem) => ({ title, art, body, refs, poem });
  // 图号正数为同游图，负数为问心戏，零为本境原画。各层依甲、乙顺序排，选项不会随机换位。
  const books = [
    {
      title: '今夜不留名', cast: '杰哥与英子', plate: 1, emblem: '月', color: '#edbd85',
      hook: '一杯咖啡，两种落款。人能隐身，尾巴能不能？',
      steps: {
        '': fork('牛姐借你一支笔', 1,
          '十二月十五日，水牛渡的铃响了。隔了三十三秒，又响一回。牛姐把两张单子并排递给你。一个字也不差，都是替英子点一杯咖啡。|你在第一张上写了个「杰」字，帘后立刻伸出一只手，把笔尖按住了。掌心里一道隐身符，一枚狗爪印。挑哪个都行，别写他名字。',
          '0-94 0-95', '替他贴上隐身符', '给杯套盖个狗爪印'),
        '0': fork('帘外无人，杯上添字', 0,
          '符一贴，帘后果然空了。十月他就夸过口，自己一天能隐上十二个时辰。你正想算算这道符能撑多久，当夜，差十六秒就到子时正，英子那儿先收到了他的行踪。他要隐身出去一趟，人还在直播间。|第二天午后，牛姐又收到了给英子的单子。这回笔自己站了起来，在杯套上写下「昨晚」两个字。再往下写，隐身符怕是白贴了。',
          '0-103673 0-197 0-308', '照写昨晚惹她生气的事', '翻到背面，讨一份回礼'),
        '1': fork('此印一落，满座认亲', 1,
          '你给杯套盖上狗爪印。啸月台有个弟子眼尖，一瞧就喊了声师父。英子好奇，把杯子转了半圈。这下满座都看见了。|隔了两夜，帘后那只手才伸过来，使劲往右下角指，想让你把小狗抹掉。晚了，这枚印早就干透了。快给这枚爪印编个来历吧。',
          '0-20 0-364', '说这是本门新收的灵犬', '说是给英子的生日贺卡'),
        '00': fork('今日还差一个字', 1,
          '十六日的咖啡照样送上了楼。十七日中午，牛姐刚听见一声问好，就替来客把杯套写妥了。照抄昨天那句，昨晚惹英子生气的水友送的。|来客从帘后伸出一根指头，点了点那个「惹」字。牛姐一愣。难道今天换人了？',
          '0-308 0-371', '补一个「又」字', '把字全抹了，连人也藏好'),
        '01': fork('这杯换下回', 0,
          '你替杰哥把那半句「昨晚」揭了过去。既然英子收了咖啡，不妨讨点回礼。他想了想，挑件她顺手就能办的事吧。|这笔回礼欠到二十日傍晚。街角的奶茶铺刚亮起灯。楼上的英子举着手机，背后是满天晚霞。她一直盯着屏幕，还没顾上回头。',
          '0-790', '下回换她请奶茶', '请她转过镜头看一眼'),
        '10': fork('三声汪，谁来叫', 1,
          '既然是杰门新收的小狗，今晚总该会跟主人道一声晚安吧？二十二日午后，杰哥先练一遍。写到「辛苦了 主人」，笔往旁边一拐，拖出半个括号。|你替他磨了半天的墨，等来括号里两个字。「试探」|隔壁桌，苏少也带着一份抄本。两人都写到了狗，纸上却静得很。',
          '0-1582 17-116983', '让杰哥亲自叫三声', '请苏少替杰哥叫三声'),
        '11': fork('生辰席上还有一张空椅', -3,
          '你给爪印添了几笔，描成一朵梅花。牛姐笑了，从柜台底下翻出一本旧册。上个月给英子过生日，贺卡上画的也是这朵花。|翻开十一月二十五日那一页，满堂的贺客又在眼前了。杰哥说「我们都在」。四十秒后，他却喊了一声「等下！」隔了六秒，又是一声。说是给节目组争取时间。你把席面再数一遍。人都在，怎么还空着一把椅子？',
          'drama-3:1:20261125235219 drama-3:1:20261125235259 drama-3:1:20261125235305 jm1-20261125235311', '留给祖师，坐下念贺词', '朝着镜头摆，留给远方一人')
      },
      endings: [
        end('又是阁下', 1,
          '你挨着「惹」字补了个「又」。牛姐懂了，还是昨天那位。客人没换，惹她生气的事倒是新添了一桩。|英子还没喝上这杯咖啡，牛姐已经在托人刻个「又」字章了。杰哥明天再来，蘸点印泥就行。',
          '0-308 0-371 0-372', '两盏相思一样香，只凭一字认檀郎。'),
        end('屏风开口', 0,
          '你把杯套擦干净，又把杰哥藏到第三扇屏风后头。到了十九日，英子隔着屏风也能找到他。你不信，要再试一回。|午后，牛姐在楼下收杯子。楼上第三扇屏风忽然问，英子的咖啡是不是还搁在下面？|满堂的人齐刷刷回过头。只有英子没回头。她端了杯子来，一早就坐在第三扇屏风旁。',
          '0-554 0-588', '三叠屏风遮客身，一声轻问识来人。'),
        end('只欠下回', 1,
          '你在杯套背面写下奶茶两个字，牛姐说，那两杯就相抵了吧。杰哥一把按住她的笔。|牛姐翻到十五日那一页。那天第二声铃响过一分五十六秒，杰哥就开口讨过奶茶，原来一直没舍得销账。这回他请英子，下一回英子请他。',
          '0-95 0-96', '账上偏留一盏茶，明朝好再过君家。'),
        end('山色也让座', 0,
          '你喊英子把镜头转过去。远山、晚霞，一齐到了眼前。满堂弟子争着说哪一朵云好看，杰哥却还在等。|英子把镜头转回来，看见屏幕里的自己，也跟着笑了。他这才点头。看看风景，看看自己。两样都看到了。',
          '0-1203 0-1204 0-1736', '落日熔金满渡头，镜中人比晚霞柔。'),
        end('汪声从哪儿来', 1,
          '还没等你教，杰哥就翻出了十五日的旧帖。前一张，小狗很欣慰，三声汪。后一张，主人晚安，又是三声汪。你请他照着后一张念。|满殿听得清清楚楚。守山人提灯找了一圈，连根狗毛也没找着，只好回头请教，今夜给谁挂狗牌？|你才写了个小写的 j，CS哥的戒尺就从隔壁伸了过来。',
          '0-74 0-90 6-6090 6-6091', '提灯寻遍旧回廊，祖师窗下又闻汪。'),
        end('只欠最后一声汪', 1,
          '苏少接过抄本，提笔把英梓的小狗改成暖子的小狗，再把「小狗很欣慰」写得端端正正。你拿来祖师的原帖一对，末尾还缺三声。|等了十二分零两秒，苏少又提笔了。头一个字是汪，第二个字也是汪。你正要夸他，低头一看，后面跟着五个字。|「汪汪难以启齿啊」',
          '0-20 0-74 17-116982 17-116983 17-116984', '照着师门抄两行，临收笔处欠声汪。'),
        end('寿星点了加演', -3,
          '你把杰哥按在空椅子上。寿星要听贺词，你偏偏把戏本翻得太快，一下翻到了十二月。也罢，生辰宴散了，借后来的事加演一场。|先念「串一串更健康」。听到有人跟读，杰哥还要认领，说那是他写的。等英子接过册子，祖师却一把捂住了书。|十六秒，拦了两回，五个叹号。第二天，他又肯了，随便串。寿星把笔递给你。都记上，明年还有得念。',
          'jm1-20261221182502 jm1-20261221182955 jm1-20261221183011 jm1-20261221183027 jm1-20261222185935', '满座争传纸上欢，偏逢她念便来拦。'),
        end('给阿姨留一盏灯', -3,
          '你把空椅子转向镜头。杰哥没坐，反倒往旁边让了让。刚才那句「我们都在」，原来还想说给一个人听。|他这一让，满堂的灯火，陪英子过生日的每一个人，全都进了画面。阿姨要是还没睡，隔着屏幕也能看见，今晚有这么多人陪着女儿。|椅子就空着吧。留给妈妈，坐在家里也看得见的头一排。',
          'drama-3:1:20261125235219 jm1-20261125235430', '满堂灯火映窗纱，借取一灯捎到家。')
      ]
    },
    {
      title: '渡头借一把火', cast: '烟皇与大鹅', plate: 4, emblem: '灯', color: '#ffab7c',
      hook: '焚香谷主过江，身上只许带一件行李。',
      steps: {
        '': fork('末班船的规矩', 0,
          '留灯渡起了风，大鹅还在对岸练功。烟皇赶上末班船，左手拿着一枚房管印，右手提着一盏长明灯。|船夫只许他带一件。你替他掂量了半天，他想起的却是第三件。大鹅今天出门，包里装护腰了没有？',
          '3-112035', '带房管印，先保住自己', '带一盏焚香谷的长明灯'),
        '0': fork('新房管的第一桩案', 4,
          '烟皇捧着印上了岸，头一张状纸就递到了跟前。有人在大鹅跟前话太多，眼看要被禁言。|烟皇越读越轻。你凑近一瞧，被告的名字怎么跟新房管一模一样？再翻一张，是月初烟皇写的旧案。头两个字是豆包，问的却是眼子的心思。两桩案子，先办哪桩？',
          '3-134 3-112037 jm4-20261101041700', '先给自己盖个章', '替大鹅问问眼子的心思'),
        '1': fork('灯下有两道影子', 0,
          '你把长明灯放到练功台边。大鹅把同一招练了三遍，烟皇跟着在岸边兜了三圈。每回她想从头再来，他都要数给她听，方才哪几处练得好。|眼看夜深了，烟皇嫌灯太亮，怕大鹅舍不得歇。刚要拨灯芯，又扭头看了看街口的夜宵摊。',
          '3-659 3-671', '替她把灯挑暗些', '提灯去买一份夜宵')
      },
      endings: [
        end('第一道赦令', 4,
          '烟皇对准自己的名字，端端正正盖了一印。你凑过去一读，印上两个字，防封。|你翻开案卷，想看看这案子有多急。从他开口讨房管，到喊自己马上要被封，前后还不到半分钟。船夫要是再多问两句，今晚就得看他打手势了。',
          '3-134 3-112037 3-138 3-139', '朱印新开气势雄，头桩大事是防封。'),
        end('隔夜话，当夜问', 4,
          '烟皇把月初那张旧案摊开。头一遍问豆包，对方这样算不算暗恋？隔了两分四十秒，又问一遍，连「暗」字也去了。最后一行倒痛快。「算了 明天直接问眼子吧」|船夫摘下斗笠，往炉子上搁了壶水。刚过两分三十六秒，「眼子在吗」。再过四十四秒，「眼子 能不能摊牌啊」。|壶里的水还没开，焚香谷的明天先到了。',
          'jm4-20261101041700 jm4-20261101041940 jm4-20261101042203 drama-12:4:20261101042439 jm4-20261101042523', '说待明朝问个真，茶还未沸已敲门。'),
        end('焚香谷头一回熄灯', 0,
          '你才把灯芯拨低，烟皇索性一口吹灭了。大鹅收了招。他回到渡口，又等到她窗前最后一点亮光也熄了。|守火的弟子急坏了。焚香谷的长明灯，哪有说灭就灭的？烟皇痛快地认了罚。临走只打听了一句，明晚这盏灯还归我管吗？',
          'jm4-20261025123330 jm4-20261025123410 jm4-20261025123432', '万山灯火一时收，好梦随潮入小楼。'),
        end('逛了两趟，空车回去', 0,
          '十一月那两趟超市，烟皇逛完一趟又一趟，车里空得能把灯笼横着搁。他说最贵的是看直播。你往空车里瞧了半天，哪件这么贵？|过了三十来分钟，他举起手机，想请大鹅给他充点流量。好家伙，车里什么都没装，倒一路把人家带在手上。|十二月，他又问大鹅零食够不够吃。你赶紧去扶车。看来还有第三趟。',
          'jm4-20261107221828 drama-13:4:20261107222122 3-110524 3-980', '长街灯下转两回，空车还载月光归。')
      ]
    },
    {
      title: '剑君有口难言', cast: '徐哥与文文', plate: 5, emblem: '墨', color: '#b9d8d1',
      hook: '一柄剑守得住门，守得住嘴么？',
      steps: {
        '': fork('今夜又来加班', 5,
          '温华，大伙儿都叫他徐哥。今晚他把剑寄在你这儿，说好来加班，守着子墨楼就行，绝不上楼。|文文刚露面，徐哥一只脚就迈上了台阶。你喊他回来取剑。他摆摆手，剑不着急，先替他想个上楼的由头。',
          '4-166 4-101605', '说楼里有人想当文文的夫君', '说天色有变，送把伞上去'),
        '0': fork('只许问一句', 0,
          '你说楼里有人想当文文的夫君。徐哥立刻点头，文文的老公粉，他确实知道一个。至于是谁，他不能说。|楼上用绳子吊下一面小铜镜。你替他接在手里。照一照，总不算说吧？',
          '4-104911', '举起镜子照徐哥', '拿棋盘挡脸，改聊金铲铲'),
        '1': fork('桥头半滴雨也没有', 5,
          '你刚递上伞，天边最后一朵乌云就散了。徐哥抬头问下雨了吗，自己又答，没下雨啊。手倒没停，啪的一声把伞撑开了。|桥上风大，楼里却闷得很。文文倚窗摇扇子。徐哥低头看了看自己手里的伞，又抬头看了看她手里的扇。',
          'jm5-20261015032246', '没下雨也去接人', '替她扇风，再算算房钱')
      },
      endings: [
        end('镜里那位怎么说', 5,
          '你把镜子转向徐哥。他看了镜中人二十秒，忽然念起一句台词。「倘若我问心有愧呢」|你刚想把案子结了，徐哥不服。原话两头明明带着引号，怎么就算自首？|你把笔递给他。行，那你替我把引号里那位请出来。咱们当面对一对。',
          '4-104911 4-104912', '镜里无须问姓名，借人一句诉衷情。'),
        end('棋盘背后', 0,
          '徐哥拿棋盘挡着脸，刚念到「倘若我问心有愧」，恰好有人说起《金铲铲》还蛮好玩。五十秒前还问心有愧的人，这会儿已经聊上了新赛季。|能选的阵容确实多，徐哥拿着棋子比画了七八套。文文伸手指了指，怎么每换一套，你这颗棋子都得摆在子墨楼门口？',
          '4-104912 4-104913', '满盘棋子任君收，留下一枚守此楼。'),
        end('无雨也撑伞', 5,
          '从说没下雨到答应去接文文，徐哥只用了十五秒。再过六秒，他撂下两个字，「等着」。你赶紧抱上剑，一路追到桥头。徐哥正把伞横过来。|桥上的风把徐哥的衣袖吹得笔直。再看伞的另一边，文文鬓边那朵小花，连颤都没颤一下。',
          'jm5-20261015032246 jm5-20261015032301 drama-7:5:20261015032307', '月照长桥水向东，一柄斜伞半桥风。'),
        end('心疼的是哪一笔', 0,
          '你才给文文扇了两下，徐哥就劝她回客栈吹空调。这么贵的房钱，屋子白白空着，他心疼。|你把账本一合，请他去掉房钱再说一遍。七分四十四秒后，徐哥交了第二稿。文文要是流一滴汗，他就要屠一座城。|你把账本又推了回去。还是算房钱吧，全城人都谢谢你。',
          'jm5-20260830002922 jm5-20260830003706', '才嫌一室费纹银，又为香汗惊四邻。')
      ]
    },
    {
      title: '一封信，两个落款', cast: '阿绿、CS哥与暖妹', plate: 6, emblem: '云', color: '#ffa9bc',
      hook: '两堂合写一封信。阿绿催得急，CS哥改得细。',
      steps: {
        '': fork('今夜谁先动笔', 0,
          '暖妹刚在倾云阙露面，阿绿和CS哥就各搬来一张桌子，都要给她写信。你摸了摸口袋，只剩一个信封。|阿绿说他最懂祖师的句式，蘸足了墨，先在草稿上写了个 jered。CS哥默默拿出戒尺。你把信纸铺平，这支笔先递给谁？',
          '5-7769 6-6090', '阿绿先写，传一道令', 'CS哥先写，改一个字'),
        '0': fork('令箭上桌', 6,
          '阿绿说，学杰哥写信，头一条就得有气势。提笔四个字，「我命令你！」接下来十秒，连催两声。「立刻！」「马上！」|你赶紧问，这么急，哪座城要守？阿绿朝楼上一指，暖妹有点不舒服。刚要落笔，楼下又有人端着个碗，点名叫阿绿下去。',
          '5-7769 5-7770 5-7771 5-7772', '先顾楼上的暖妹', '先应楼下的点名'),
        '1': fork('一把戒尺量两行字', 7,
          'CS哥拿戒尺点了点阿绿的草稿，写了个 Jered。一秒后，阿绿照着改好。又过九秒，CS哥的训话才到，「第一个要大写」。|第二天下午，你到案前收信，瞥见一张「jered 暖」。谁写的？你看了眼落款，默默把这张压到砚台底下。|CS哥这里还有两封旧信，一封要跟暖妹告辞，一封要搬来长住。你替他寄哪一封？',
          '5-7769 6-6090 5-7774 6-6091 6-6216', '照第一稿，辞别江湖', '照第二稿，搬来长住'),
        '00': fork('令出，谁去跑腿', 6,
          '阿绿一口气写完了最后三个字，「去吃药！」CS哥伸手把纸抽过去，把三天前想好的法子添在底下。|他问暖妹嘴还痛吗，要找人给她呼呼。你把这一行从头读了两遍。出主意的是CS哥，出力的怎么另有其人？',
          '5-7773 6-134272', '照CS哥写的，派阿绿去', '扣下令箭，换句软话'),
        '01': fork('今晚谁请猪脚饭', 6,
          '阿绿接过空碗，以为自己总算抽中了猪脚饭。一翻碗底，写着「请客」两个字。|你替他翻遍两只袖子，只摸出一部手机和一本抽奖簿。上月二十一日那页写着，两个月没中过。这个月五日，三个月。十八日，四个月。你拿碗沿在日历上比了一圈。二十七天，阿绿是怎么饿出两个月来的？',
          'jm6-20261121030235 jm6-20261205235451 jm6-20261218140551', '打开手机，送份大礼', '翻开饭簿，找人作证'),
        '10': fork('山门外三十三息', 7,
          'CS哥要去看心上主播的首秀了。你才把告别信递给暖妹，他便朝大伙儿一拱手，留下一句江湖再见，潇潇洒洒出了山门。|隔了三十三秒，门外又响起他的声音。「金印王」|阿绿提灯一照，人还蹲在路牌底下。你手里正好有把戒尺，要量量这趟远游走了多远吗？',
          '6-102976 6-102977', '量一量他走了多远', '让阿绿也写一句道别'),
        '11': fork('何处安营', 7,
          '信还没拆，CS哥就连人带帐篷一起搬进了倾云阙。明天就要降温，今晚才刮了阵风，帐篷里的戒尺都在打颤。|阿绿来劝他换个地方住。CS哥从被窝里摸出一把算盘。既然要在这儿长住，先算房钱，还是先算饭钱？',
          '6-338 jm7-20261208204053', '把帐篷换作一间房', '先算算明年的伙食')
      },
      endings: [
        end('笔下两人，跑腿一人', 6,
          '阿绿捧着信，从「我命令你」一路念到「去吃药」，一声比一声响。读到下一行，忽然没了动静。|你朝楼下招了招手。CS哥举起戒尺，把信上「阿绿给你呼呼」的两个「呼」字挨个儿点了一遍。少呼一声，都不算交差。',
          '5-7770 5-7771 5-7772 5-7773 6-134272', '两堂合写一封书，一把戒尺两声呼。'),
        end('令箭改成平安帖', 6,
          '你把连催了四遍的信纸折成一只纸鹤。阿绿看了好一会儿，提笔往翅膀底下添了一行字。|「暖宝宝健康完赛就好」|纸鹤落在暖妹窗台上。阿绿轻轻收了令箭。那两句「立刻」「马上」，就让它们在翅膀里再睡一会儿吧。',
          '5-7771 5-7772 5-1333 5-46', '月移花影上雕栏，纸鹤无声报平安。'),
        end('一指散尽万贯财', 6,
          '阿绿点开礼物，郑重地按下赠送，随即把手机往桌上一扣。整套动作一气呵成，连CS哥也挑不出毛病。|账房提笔来登记这份厚礼。阿绿只好把手机翻过来。屏幕上四个大字，余额不足。|四十三秒后，阿绿也递来一张字条。上头三个字，力竭了。',
          '5-7102 5-7103 5-7104', '袖底分明无一钱，挥金手势倒周全。'),
        end('猪脚饭另有其人', 7,
          '你把抽奖簿摊开，请CS哥给阿绿作证。证人翻到十二月二十一日凌晨，指给你看，两个人同时写了两个字。阿绿写「疲惫」，CS哥写「拿下」。|七十二秒后，证人又添了一行。|「谢暖姐 终于有钱吃猪脚饭了」|阿绿默默把证人请了出去。翻到二十四日那页，还是四个月。想了想，又在旁边圈了个日子。|一月四日。到时候，千万别请这位来作证。',
          'jm6-20261218140551 drama-11:6:20261221000404 drama-11:7:20261221000404 6-5962 jm6-20261224010305', '敲罢空盘侧耳听，同门又在报菜名。'),
        end('江湖止于门槛', 7,
          '你拿戒尺从门槛量到路牌，只量了半尺。CS哥怕你量短了，又往外挪了半尺。|这下够一尺了。你请他在告别信后头补个去处。他把信翻过来，念了一遍「江湖再见」，当即跨回门里。约都约好了，总得见一面吧。',
          '6-102976 6-102977', '一尺门前路已穷，别书犹在袖囊中。'),
        end('两支笔，同一刻', 0,
          '阿绿写了一张，CS哥也忍不住补了一张。你把两张纸叠起来，迎着灯一照，连个重影都没有。说好的道别呢？|你把两封信翻过来，连落款的时辰都一样。十二月二十一日凌晨两点零分四十三秒。连字母大小写都要争一争的两个人，偏在这一秒写下了一模一样的六个字。|「暖妹天天开心」',
          '5-7561 6-6026', '两笔灯前落字齐，两笺叠作一笺题。'),
        end('买屋先借装修钱', 7,
          '先前CS哥刚说过非刚需不买房。如今要替暖妹买，他请你代写一张借条，先跟暖妹借笔装修钱。|阿绿扛着乔迁用的红绸出了门。才走了一分五十一秒，身后飞来一张五个字的急帖。|「装修跑路了」|他把红绸抖开，想了想，转身又挂回了帐篷门口。',
          '6-338 drama-9:7:20261210140713 jm7-20261220134541 drama-9:7:20261220134732', '新居未见一间房，借据先铺半面墙。'),
        end('两千万与一碗饭', 7,
          '算盘珠子一响，CS哥跟侯爷提起明年的两千万流水，说有他一份。你把账本翻回十二月十六日。他正问暖姐，没钱吃饭了，能抽个猪脚饭吗？|再往后翻五天，有着落了。CS哥回来谢过暖姐。你提笔替他做账。明年那一份，暂且空着。今夜进的，够吃猪脚饭。',
          '6-4226 6-4877 6-5962', '纸上千金铺满堂，眼前唯盼饭飘香。')
      ]
    },
    {
      title: '家住哪儿，两个字', cast: '一哥与羊羊', plate: 13, emblem: '铃', color: '#efce85',
      hook: '一哥想把家搬到羊羊那儿。写地址时，他只报了两个字。',
      steps: {
        '': fork('听澜峰来了一尾金鱼', 0,
          '听澜峰的一哥，自称羊羊的小金鱼。刚跟暖妹说想羊羊了，三十八秒后便坐不住了，这就要去看她。|谁料又过了一分三十五秒，他还在小哈尼那儿问羊羊排第几。你在栖铃汀等得墨都快干了。忽听扑通一声，金鱼尾巴甩上来两张纸。一张要改籍贯，一张要备礼。你才重新蘸好墨，鱼尾巴又甩了一下。得，两张纸各湿了半边。',
          'yang-1 yang-2 yang-3', '先填籍贯', '先看礼单'),
        '0': fork('墨未干，家已搬', 13,
          '头一张纸是十二月四日从小晴那儿捎来的。一哥报给罡哥的是江西，你照着填进籍贯那一栏。才过十二秒，「西」字还没干，一哥又把家搬走了。|「羊羊在哪我家就在哪，我决定了」|你重新铺了张纸，还是只给他留了两个字的地方。你替他留个地名，还是干脆填个人名？',
          'yang-4 yang-5', '写羊羊，走哪儿算哪儿', '留江西，另请师父指路'),
        '1': fork('金匣里咔嚓一声', 13,
          '听说提亲得备首饰，一哥打听是三金还是五金。一分零八秒后，五金店的箱子到了。你把盖子掀开一道缝，先看见两只钳子。|一哥还托人给罡哥和屠门哥捎了句「我找到家了」。也不知谁提了句随份子，再一抬头，要找的那两个人呢？',
          'yang-8 yang-9 yang-10 yang-11', '拉开匣盖，数清五金', '端去灶前，添一碟醋')
      },
      endings: [
        end('此处即吾乡', 13,
          '你在籍贯那一栏写下羊羊两个字。渡口的小吏摊开地图，从东找到西，找了一夜也没找着这个地方。|远处铃铛一响，一哥笑着替他合上地图。|「我找到家了」|小吏找了一夜的地方，他听一声就认得。',
          'yang-4 yang-5 yang-7', '不须展卷问家乡，铃响人归水一方。'),
        end('问路问到祖师门', 13,
          '你照一哥原先说的，留下江西两个字。二十三日傍晚，一哥跟羊羊告了个假，去学杰学。才过半个多钟头，又在羊羊这儿感叹，「比族长差的太远了」。|晚上七点零七分，他在门外敲了敲旧书。「杰哥，该更新语录了」|八点十二分，才想起正经事。「族长我来学习了」|拜师的帖子迟了一个多钟头。催稿的倒是早就递进去了。',
          '12-846 12-103635 12-859 12-861', '才到山门已问新，催书倒比拜师勤。'),
        end('随身带了家五金店', 13,
          '两把钳子、一把锤子、两把螺丝刀，正好五件，件件锃亮。你正要解释，媒人说的五金是金首饰，一哥已经把五金店的招牌挂上去了。|那两个要随份子的人没回来。倒有三户邻居叩门，问这儿给不给配钥匙。',
          'yang-8 yang-9 yang-11', '三金五金费思量，匣子一翻便开张。'),
        end('两只钳子会横行', 13,
          '醋碟才摆好，那两只钳子就从箱子里横着走了出来。好大一只梭子蟹！一哥赶紧问羊羊爱不爱吃。十五秒后，礼单成了请帖。|「改天请美羊羊吃梭子蟹」|你再低头，梭子蟹已经从容爬回了箱子里。它也识得「改天」两个字。',
          'yang-11 yang-12 yang-13', '横将双螯压请笺，圈来圈去是改天。')
      ]
    }
  ];

  const total = books.reduce((n, book) => n + book.endings.length, 0);
  const depth = (book) => Math.log2(book.endings.length);
  const binary = (book, ending) => (ending - 1).toString(2).padStart(depth(book), '0');
  const key = (index, ending = 0) => 'romance-' + (index + 1) + (ending ? '-' + ending : '');
  const marks = ['壹', '贰', '叁', '肆', '伍'];
  const slot = 'romance';
  const checkpoints = new WeakMap();
  const catalogPositions = new WeakMap();
  let transient = false;

  function read() {
    const saved = JMFun.load(slot, null);
    return books.map((book, i) => {
      const raw = saved?.[i];
      const path = typeof raw?.path === 'string' && Object.hasOwn(book.steps, raw.path) ? raw.path : '';
      const seen = Array.isArray(raw?.seen) ? [...new Set(raw.seen.filter((n) =>
        Number.isInteger(n) && n > 0 && n <= book.endings.length))] : [];
      return { path, seen };
    });
  }

  function picture(book, art) {
    const place = archive.heroines[book];
    if (!art) return {
      src: place.preview || 'assets/' + place.place + '.png',
      original: 'assets/' + place.place + '.png',
      caption: place.place + ' · ' + place.who
    };
    if (art < 0) {
      const a = archive.drama[-art - 1];
      return {
        src: a.preview || 'assets/' + a.image,
        original: 'assets/' + JMAlbums.playArt(a),
        caption: a.title
      };
    }
    const plate = archive.outings.find((p) => p.id === art);
    return { src: 'assets/' + plate.thumb, original: 'assets/' + plate.art, caption: plate.title };
  }

  function artTag(img, lazy = false, sizes = '') {
    return `<img width="780" height="520" decoding="async" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'}
      ${jmReadingSource(img.src, sizes)} alt="${esc(img.caption)}">`;
  }

  function shelf(index, state) {
    const book = books[index];
    return `<button type="button" class="rxTile" style="--rx:${book.color}" data-rx-enter="${index}">
      <span class="rxCover">${artTag(picture(index, 0), index > 0)}<i>${book.emblem}</i></span>
      <span class="rxLabel">
        <small>${esc(archive.heroines[index].place)} · <span>${book.cast}</span></small>
        <b>${book.title}</b><span>${book.hook}</span>
        <em>${state.seen.length} / ${book.endings.length} 局　 <strong>${state.path ? '续读第' + hanNumber(state.path.length + 1) + '折' : '开始读'} →</strong></em>
      </span></button>`;
  }

  function collection(i, state) {
    const book = books[i];
    // 卷名旁已有进度。只排可重读的结局，沿用原局号，未读的题目不剧透。
    if (!state.seen.length) return '';
    return `<div class="rxStamps" aria-label="${book.title}结局册">` +
      book.endings.map((item, j) => state.seen.includes(j + 1)
        ? `<button data-rx-review="${i}-${j + 1}"><i>${hanNumber(j + 1)}</i>${item.title}</button>`
        : '').join('') + '</div>';
  }

  function ledgerRow(book, i, state) {
    const count = state.seen.length;
    const size = book.endings.length;
    const slots = book.endings.map((_, n) =>
      state.seen.includes(n + 1) ? '<i class="lit"></i>' : '<i></i>').join('');
    return `<div class="rxVolume" style="--rx:${book.color}">
      <button class="rxBookName" data-rx-enter="${i}" aria-label="${marks[i]} · ${book.title}，已点亮 ${count} / ${size} 局">
        <span class="rxMark">${marks[i]}</span><b>${book.title}</b>
        <span class="rxSlots" aria-hidden="true">${slots}</span>
        <span class="rxScore">${count} / ${size}</span>${icon('arrow')}
      </button>${collection(i, state)}
    </div>`;
  }

  function catalog(saves) {
    const sum = saves.reduce((n, v) => n + v.seen.length, 0);
    const all = sum === total;
    return `<header class="rxPreface">
      <div><small>五境异闻　·　宗门演义</small>
      <h2>一念两途，落笔成缘</h2></div>
      <button data-rx-ledger class="rxCount"><b>${sum} <small>/ ${total}</small></b>${all ? '全部集齐' : '看结局册'} ↓</button>
      <p>挑一卷，替故事里的人拿个主意。每到岔路，选法不同，结局也不同。想知道这出戏从哪儿来，翻开折末的原笺便知。</p>
    </header>
    <div class="rxTiles">${books.map((_, i) => shelf(i, saves[i])).join('')}</div>
    <section class="rxLedger" tabindex="-1">
      <h3>${all ? '五境题遍，授君「掌缘使」' : '结局册'}　<small>${sum} / ${total}</small></h3>
      <p>${all ? '五个故事你都试遍了。要不再替杰哥送一杯咖啡，看看这次能不能瞒过牛姐？' : '自己走完一条线，就能点亮一个结局，随时重读。打开别人分享的结局不会计入进度。'}</p>
      ${books.map((book, i) => ledgerRow(book, i, saves[i])).join('')}
    </section>`;
  }

  function evidence(refs, expanded, index) {
    const lines = refs.split(' ').map(key => {
      if (archive.idx[key]) return getRef(key);
      const [play, seat, stamp] = key.split(':');
      return JMRead.library().docs.get(play)?.refs.find(q =>
        q.i + 1 === Number(seat) && q.time.replace(/\D/g, '') === stamp);
    }).filter(q => q && (q.type === '本人弹幕' || Number.isInteger(q.i)));
    const tail = `<button class="jpBtn" data-story-start data-river="${index}">问情列传 · ${esc(archive.heroines[index].place)} ↗</button>`;
    return JMRead.proof(lines, {className:'rxProof', title:'本折原笺', open:expanded, tail});
  }

  function choices(book, state, path, step) {
    return `<div class="rxChoices" role="group" aria-label="选择接下来的举动">${step.choices.map((choice, i) => {
      const count = 2 ** (depth(book) - path.length - 1);
      const remain = count - state.seen.filter((n) => binary(book, n).startsWith(path + i)).length;
      return `<button data-rx-choice="${i}"><i>${'甲乙'[i]}</i><span>${choice}</span>
        ${state.seen.length ? `<small>${remain ? '余' + hanNumber(remain) + '局' : '已阅'}</small>` : icon('arrow')}</button>`;
    }).join('')}</div>`;
  }

  // 分享地址只指向公开结局。浏览来信不写入收集册，也不挤掉本机断点。
  function page(i, ending, state) {
    const book = books[i];
    const path = ending ? binary(book, ending) : state.path;
    const item = ending ? book.endings[ending - 1] : book.steps[path];
    const img = picture(i, item.art);
    const known = state.seen.includes(ending);
    const preview = ending && !known;
    const branch = i === 3 && path ? (path.startsWith('0') ? '阿绿下令' : 'CS哥改字') : book.cast;
    const plate = i === 3 && path.startsWith('1') ? 7 : book.plate;
    const trail = Array.from(path, (choice, j) => book.steps[path.slice(0, j)].choices[+choice]);
    const steps = depth(book);
    const room = archive.heroines[i];
    const badge = ending ? `${preview ? '分享预览' : '结局'} · ${hanNumber(ending)}` : '第' + hanNumber(path.length + 1) + '折';
    return `<article style="--rx:${book.color}" data-rx-volume="${i + 1}" data-rx-path="${path}" data-rx-ending="${ending}" data-rx-refs="${esc(item.refs)}">
      <nav class="rxRail" aria-label="番外卷次"><button data-rx-home>‹ 五境</button>
        <b>${esc(room.place)}　·　${badge}</b>
        <button data-rx-ledger>${state.seen.length}/${book.endings.length} 局 ↓</button></nav>
      <div class="rxSpread">
        <figure class="rxPainting">
          <a href="${esc(jmAsset(img.original))}" target="_blank" rel="noopener" aria-label="看原图，${esc(img.caption)}">
            ${artTag(img, false, '(max-width:740px) 88vw, min(41vw,488px)')}<i>${book.emblem}</i><span>看原图 ↗</span>
          </a>
          <figcaption><b>${book.title}</b><span>${branch}</span></figcaption>
        </figure>
        <section class="rxWords">
          <div class="rxProgress" aria-label="共${steps}折">${Array.from({length:steps},(_,n)=>`<i class="${n <= path.length ? 'lit' : ''}"></i>`).join('')}<small>${branch} · 演义</small></div>
          <h2>${item.title}</h2>
          ${path ? `<p class="rxLast">${ending ? '此路所选　' + trail.join(' → ') : '上一步　' + trail[trail.length - 1]}</p>` : ''}
          ${item.body.split('|').map(t=>`<p>${t}</p>`).join('')}
          ${ending ? `<div class="rxPoem">${item.poem.replace('，','，<br>')}</div>
          <span class="rxGet">${preview ? '这是分享预览。自己选到这个结局，才能点亮它。' : '已收进结局册　·　' + state.seen.length + ' / ' + book.endings.length}</span>` : choices(book,state,path,item)}
        </section>
      </div>
      <div class="rxBelow">
        <div class="rxActions">
          ${path && !preview ? '<button class="jpBtn" data-rx-undo>回上一步</button>' : ''}
          ${ending && state.path ? '<button class="jpBtn" data-rx-resume>续读本卷</button>' : ''}
          ${path ? '<button class="jpBtn' + (ending ? ' primary' : '') + '" data-rx-restart>从头入戏</button>' : ''}
          ${ending ? '<button class="jpBtn" data-share-route="' + key(i, ending) + '">分享结局</button>' : ''}
          ${JMAlbums.bookLink(room.room, img.original.slice('assets/'.length))}
          <button class="jpBtn" data-plate="${plate}">翻同游图 ↗</button>
          ${room.room === '8727436' ? '<button class="jpBtn" data-gate>放大方印</button>' : ''}
        </div>
        ${evidence(item.refs, ending, i)}
        <section class="rxLedger" tabindex="-1">
          <h3>本卷结局册　<small>${state.seen.length} / ${book.endings.length}</small></h3>
          ${collection(i,state) || '<p>亲自走完一条路，结局就会记在这里。</p>'}
          <div class="rxActions"><button class="jpBtn" data-rx-home>五境总目</button>
          <button class="jpBtn" data-rx-enter="${(i+1)%books.length}">另赴${esc(archive.heroines[(i+1)%books.length].place)} →</button></div>
        </section>
      </div>
    </article>`;
  }

  function draw(index, ending, replace, saves = read(), source) {
    // 换折时沿用本卷的入口。总目会重绘进度，按入口相对卷窗的位置找回新按钮。
    const previous = inner.querySelector('[data-rx-volume]');
    let position = replace && catalogPositions.get(previous);
    if (source && !previous) {
      const selector = source.hasAttribute('data-rx-review') ? `[data-rx-review="${source.dataset.rxReview}"]` :
        `.${source.matches('.rxTile') ? 'rxTile' : 'rxBookName'}[data-rx-enter="${index}"]`;
      position = { selector, offset: source.getBoundingClientRect().top - inner.getBoundingClientRect().top };
    } else if (index >= 0 && index + 1 !== Number(previous?.dataset.rxVolume)) {
      position = null;
    }
    const content = index < 0 ? catalog(saves) : page(index, ending, saves[index]);
    const route = index < 0 ? slot : key(index, ending);
    focusId = -1;
    openPane((index < 0 ? JMAlbums.navigation('romance') : '') + '<div class="jmPlay jmRomance">' + content +
      '<p class="rxNote">' + (transient ? '这次进度只保存在当前页面，刷新后会重来。' : '进度只存于本机。') +
      '　原笺照录，故事为演义。</p></div>', '情缘番外', replace, route);
    if (index >= 0) {
      const article = inner.querySelector('[data-rx-volume]');
      checkpoints.set(article, saves[index]);
      if (position) catalogPositions.set(article, position);
    } else if (replace && previous) {
      const origin = position && inner.querySelector(position.selector);
      const target = origin || inner.querySelector(`.rxTile[data-rx-enter="${previous.dataset.rxVolume - 1}"]`);
      if (origin) inner.scrollTop = origin.getBoundingClientRect().top - inner.getBoundingClientRect().top - position.offset;
      if (!origin || position.offset >= inner.clientHeight || position.offset <= -target.offsetHeight) {
        target.scrollIntoView({ block: 'nearest' });
      }
      target.focus({ preventScroll: true });
    }
  }

  function open(route = slot) {
    if (route === slot) return draw(-1, 0, false);
    const match = /^romance-([1-5])(?:-([1-8]))?$/.exec(route);
    if (!match) return;
    const index = +match[1] - 1;
    const ending = +(match[2] || 0);
    if (ending <= books[index].endings.length) draw(index, ending, false);
  }

  inner.addEventListener('click', (event) => {
    const b = event.target.closest('.jmRomance button');
    if (!b || !inner.contains(b)) return;
    const d = b.dataset;
    if ('rxHome' in d) return draw(-1, 0, true);
    if ('rxLedger' in d) {
      const node = inner.querySelector('.rxLedger');
      node.focus({preventScroll:true});
      node.scrollIntoView({block:'start'});
      return;
    }
    if ('rxEnter' in d) return draw(+d.rxEnter, 0, true, read(), b);
    if ('rxReview' in d) {
      const [i,n] = d.rxReview.split('-').map(Number);
      return draw(i, n, true, read(), b);
    }
    const el = b.closest('[data-rx-volume]');
    if (!el) return;
    const i = +el.dataset.rxVolume - 1;
    if ('rxResume' in d) return draw(i, 0, true);
    if (!('rxChoice' in d || 'rxUndo' in d || 'rxRestart' in d)) return;
    const book = books[i], path = el.dataset.rxPath;
    const saves = read(), state = saves[i];
    // 赏卷时所见结局并非本机断点。只比对打开此卷时的进度，不影响同时在读的别卷。
    const previous = checkpoints.get(el);
    if (previous && (state.path !== previous.path || state.seen.join() !== previous.seen.join())) {
      draw(i, 0, true, saves);
      toast('另一页已更新本卷，已接上最新一折');
      return;
    }
    let ending = 0, unlocked = false;
    if ('rxChoice' in d) {
      const next = path + d.rxChoice;
      if (next.length === depth(book)) {
        ending = parseInt(next, 2) + 1;
        if (!state.seen.includes(ending)) {
          state.seen.push(ending);
          unlocked = true;
        }
        state.path = '';
      } else state.path = next;
    } else if ('rxUndo' in d) state.path = path.slice(0, -1);
    else if ('rxRestart' in d) state.path = '';
    else return;
    transient = !JMFun.save(slot, saves);
    draw(i, ending, true, saves);
    if (unlocked) inner.querySelector('.rxGet').classList.add('rxNew');
  });
  window.JMRomance = {open};
})();

;
/* scripts/chapters.js */
// 目录只做索引，入口共用原卷的路由、收藏和进度。
(() => {
  const classicTitle = '杰哥经典语录';
  const classicLabel = classicTitle + ' · 镇宗十句';
  const topicIndex = /^(?:观微手记(?:\s*·\s*(?:全部专题|专题目录))?|回?(?:全部专题|专题目录)|专题)$/;
  const groups = [
    [
      '杰语',
      '杰语与心法',
      [
        ['quotes', classicTitle, '镇宗十句与点评', '观微真人 观微批曰 名言 十大 语录'],
        ['sayings', '语录阁', '搜原笺，查出处', '筛选 原笺 传音 弹幕 眉批 日期 房间'],
        ['saved', '收藏的杰语', '看本机收藏的杰语', '书签 我的收藏 收藏夹'],
        ['translate', '杰语翻译器', '一句话换四种说法', '翻译 说情话'],
        ['library', '藏经阁', hanNumber(archive.books.length) + '卷秘籍与口诀', '功法'],
        ['lessons', '传灯课目', '共' + courseCount + '课，跟门人学杰语', '传功 手札 课目']
      ]
    ],
    [
      '人物',
      '门人与山河',
      [
        ['roster', '门人名录', '查' + hanNumber(people.length) + '位门人的小传', '斗鱼 昵称 UID 人物 ID'],
        ['portraits', '门人写照', '看画像，读门中旧事', '人物画册 性格 弹幕分析 原话 角色'],
        ['photo', '门人群像', '看同门合影与海报', '合照 羁绊 历次合影 下载 ' +
          archive.companions.map(photo => photo.title + ' ' + photoNames(photo)).join(' ')],
        ['map', '宗门图', '访门人驻地与女君仙境', '地图 仙境 山头 宗门驻地 看师承'],
        ['tree', '师承架构', '看堂口与辈分', '组织 关系 树'],
        ['lore-1', '诸峰掌故', '游' + hanNumber(JMLore.places.length) + '处，读山中趣事', '地点 别院 掌故 读掌故'],
        ['rules', '杰门十约', '查宗门守则', '规矩 戒律'],
        ['lineage', '传承大典', '追溯六脉杰语', '源流']
      ]
    ],
    [
      '互动',
      '试炼与奇遇',
      [
        ['trial', '入门试炼', '认杰哥的梗，接他的下半句', '考试 一盏茶 入门卷 亲传卷 同席卷 寻踪卷 猜下句 错题 杰哥 咖啡 隐身'],
        ['draw', '抽一支杰签', '看签文与出处', '抽签'],
        ['mirror', '照心鉴', '测你像谁', '测测你是杰门中的谁 测试 性格'],
        ['court', '杰门刑堂', '读原笺，猜谁该背锅', '审案 断案'],
        ['rank', '风云榜', '风云擂台、猜榜首', '擂台 排行榜'],
        ['sim', '杰学模拟器', '替门人接话', '模拟 弹幕'],
        ['eggs', '机缘簿', '集暗印、寻卷外奇遇', '彩蛋 线索']
      ]
    ],
    [
      '故事',
      '故事与实录',
      [
        ['threads', '故事串读', '从头读或按人物找故事', '串读 咖啡 橘子 充电宝 小茉莉'],
        ['parallel', '山外对读', '查猪与杰哥的心事', '查猪 查理斯 阿雅 Chalice 杰哥 英梓 爱惨了还是窒息'],
        ['records', '传功实录', hanNumber(stories.length) + '回门中旧事', '故事 回目 ' + stories.map(t => t.title).join(' ')],
        ['night-1', '五更外传', '两张咖啡单，查了一整夜', '故事 初更']
      ]
    ],
    [
      '影音',
      '听曲与赏画',
      [
        ['films', '留影阁', '看短片、下载视频', '动画 电影 视频 MV 下载'],
        [
          'arts',
          '听曲赏画',
          hanNumber(archive.songs.length) + '首歌，' + hanNumber(archive.songs.reduce((n,s) => n + s.takes.length,0)) + '个版本',
          '音乐 歌曲 试听 下载 ' + archive.songs.map((s) => s.name).join(' ')
        ],
        [
          'artwork',
          '长图画卷',
          '放大阅读与下载',
          '长卷 海报 丹青 ' + archive.artworks.map((a) => a.name).join(' ')
        ],
        ['opening', '重映序章', '重看开场动画', '视频 片头'],
        ['mv-1', '琴歌首映', archive.songs[0].name, '音乐 MV']
      ]
    ],
    [
      '问情',
      '问情谱',
      [...JMAlbums.sections.map(([key, title, note, , words]) => [key, title, note, words]),
        ['letters', '灯下别传', '按门人读来访趣事', '问情别传 灯下别传 ' + letterSeats.map(i => people[i].title).join(' ')]]
    ],
    [
      '天机',
      '天机阁',
      [
        ['gazette', '听风楼', '读最新一期杰门邸报', '宗门头条 江湖奇闻 道心异动 邸报长图'],
        ['gazette-quiz', '邸报五问', '猜本期的五桩趣事', '听风楼 弹幕 游戏'],
        ['gazette-index', '历期杰语', '查各期原笺与朱批', '听风楼 邸报'],
        ['gazette-book', '往期邸报', '按人名查往期报道', '听风楼 个人动态'],
        ['ledger','万言簿','查原笺总数、看夜行榜','统计 发言量 原笺数 归心榜 夜行榜 单日榜 传音榜 云游榜 金句榜 勤修榜 惜字榜'],
        ['duel','同门斗法','任选两位比一比','PK 比较 对决 海报 阿绿 CS哥'],
        ['peaks','诸峰香火','查门人去过的房间','房间 主播 足迹'],
        ['peaks-pairs','同日同游','查同日到访的房间','相逢 同框 同场'],
        ['guess','天机竞猜','每日五问','游戏 每日揭榜 答题'],
        ['ming-989610','天机命簿','按日期查原笺数','日历 时辰 个人 弹幕量']
      ]
    ]
  ];
  // 沿用已有分类编号恢复历史记录，显示顺序与分享地址不依赖编号。
  const kinds = { 故事:'stories', 人物:'people', 杰语:'quotes', 问情:'love', 影音:'arts', 互动:'play', 天机:'stats', 诸峰:'peaks' };
  const aliases = {
    quotes: ['经典语录', '读经典语录', '经典杰语', '杰哥经典', '杰哥语录', '十句', '镇宗十句', classicLabel],
    sayings: ['原笺', '查原笺', '搜原笺', '查弹幕', '搜弹幕', '查原话', '搜原话', '传音'],
    draw: ['抽签', '抽杰签', '抽一只杰签'],
    lessons: ['祖师手札', '杰学传灯', '杰学传灯 · 课目', '传灯二十六课', '全部二十六课'],
    photo: [hanNumber(people.length) + '人群像', '杰门' + hanNumber(people.length) + '人群像', '群像海报'],
    roster: [$('#rosterSize').textContent, hanNumber(people.length) + '人列传', '全部门人', '人物小传', '门人小传'],
    threads: ['从头读故事', '从头读', '串读书架'],
    letters: ['问情别传', '别传'],
    love: ['问情谱', '女君列传'],
    artwork: ['丹青长卷'],
    gallery: ['新绘同游图', '全部同游图'],
    rank: ['天机阁', '风云擂台', '猜榜首'],
    gazette: ['杰门邸报', '邸报'],
    'gazette-quiz': ['本期五问', '邸报竞猜'],
    'gazette-index': ['听风楼新录', '历期原笺']
  };
  const fullLabels = new Set(Object.values(aliases).flat().map(norm));
  function isClassics(query) {
    const label = norm(query);
    return label === classicTitle || aliases.quotes.includes(label);
  }
  const albums = JMAlbums.shelfOrder.map(i => {
    const s = archive.heroines[i];
    if (!s) return JMAlbums.standalone(i);
    return [
      'river' + (i + 1),
      JMAlbums.host(i),
      s.place + ' · ' + JMAlbums.count(i) + ' 幅',
      [s.who, s.title, s.lead, JMAlbums.keywords(i), fates[i]?.aliases, ...s.cast.map((id) => people[id].title), s.room, '问情谱 女主播 画像 插画 插图 画册 故事 原图 图片 列传'].join(' '),
      s.mini || s.preview
    ];
  });
  const members = people.map((p) => ['member-' + p.uid, p.title, p.dao && p.dao !== p.title && p.dao !== '待定' ? p.dao : p.pos, p.words, p.face]);
  function group([, name, entries], i) {
    return (
      '<section data-index="' +
      i +
      '"><h3>' +
      esc(name) +
      '</h3><div>' +
      entries
        .map(
          ([key, title, detail, , preview]) =>
            '<button data-dest="' +
            esc(key) +
            '">' +
            (preview
              ? '<img loading="lazy" decoding="async" alt="" src="' + esc(jmAsset(preview)) + '">'
              : '') +
            '<b>' +
            esc(title) +
            '</b><small>' +
            esc(detail) +
            '</small></button>'
        )
        .join('') +
      '</div></section>'
    );
  }
  // 专题仍走原生链接。整页命中时从头读，带梗或片中人物的检索直接到相应一节。
  function issueSearch(results) {
    const issues = document.createElement('div');
    issues.className = 'jmIssues';
    issues.setAttribute('role', 'group');
    issues.setAttribute('aria-label', '专题');
    issues.innerHTML = JMTopics.cards(JMTopics.all);
    results.before(issues);
    const clean = text => norm(text).replace(/[《》「」“”?!,。×·|]/g, '');
    const entries = JMTopics.all.map(({lead, words = '', scenes = [], locate}, i) => {
      const link = issues.children[i];
      const title = link.querySelector('b');
      const original = title.textContent;
      const base = clean('观微手记 专题 ' + link.textContent + words).replaceAll(' ', '');
      const chapters = scenes.map(([id, label, extra]) =>
        [id, label, base + (/-q\d+$/.test(id) ? '' : clean(label).replaceAll(' ', '')) +
          extra.split('\n').map(v => clean(v).replaceAll(' ', '')).join('\n')]);
      return {link, title, original, base, chapters, locate, intro:base + clean(lead).replaceAll(' ', '')};
    });
    return (query, show) => {
      // “icon和老三”“聚拢的门规”“糯糯洗衣房”都能用同一份分节索引。
      const terms = jmTerms(clean(query).replace(/(阿雅|查理斯|查猪|猪哥|chalice|冷少icon|icon|冷少|谢天宇|天哥|迪士尼(?:o-o|o)?|老三|糯糯的超聚拢|超聚拢|聚拢|长明真人|爱了爱了228|爱宝|归家真人|归燕渡|未眠台|糯糯p?)(?:\s*[和跟与的])?/g, ' $1 '));
      let count = 0;
      // 单搜已有专刊的主人公时保留主刊，加第二个关键词再匹配公屏选段。
      let echo;
      for (const {link, title, original, base, chapters, locate, intro} of entries) {
        const match = jmMatches(base, terms);
        const section = !match && (locate?.(clean(query)) || chapters.find(([, , words]) => jmMatches(words, terms)));
        link.hidden = !show || (!terms.length && (count >= JMTopics.featured.length || !!query.trim())) ||
          !(match || section || jmMatches(intro, terms));
        if (link.hidden) continue;
        const isEcho = link.matches('.echoIssue');
        if (isEcho) echo = link;
        const kind = isEcho && JMClips.stories.find(s => s.kind === query.trim().replace(/^杰门/, ''))?.kind;
        link.hash = kind ? 'kind-' + JMClips.stories.find(s => s.kind === kind).id : section ? section[0] : '';
        title.textContent = kind ? '公屏旧事 · ' + kind : section ? section[1] : original;
        count++;
      }
      if (echo && terms.length === 1 && count > 1 && jmAliases.has(norm(query))) {
        echo.hidden = true;
        count--;
      }
      issues.hidden = !count;
      return count;
    };
  }
  // 跨卷玩法仍归原卷。「互动」同时列出它们，全部目录和搜索结果不重复。
  const moreGames = new Set(['translate', 'drama', 'romance', 'gazette-quiz', 'duel', 'guess']);
  const games = groups.findIndex(([name]) => name === '互动');
  const playShelf = ['互动', '互动奇遇', [
    ...groups[games][2],
    ...groups.flatMap(([, , entries]) => entries.filter(([key]) => moreGames.has(key)))
  ]];
  // 故事分类按读法串起分散在各卷的入口。沿用原卷标题、检索词和地址。
  const storiesKind = groups.findIndex(([name]) => name === '故事');
  const entriesByKey = new Map(groups.flatMap(([, , entries]) => entries.map(row => [row[0], row])));
  // 历期杰语也能从「杰语」分类找到。「全部」只保留天机阁下的一条入口。
  const quotesKind = groups.findIndex(([name]) => name === '杰语');
  const [quotesName, quotesTitle, quoteEntries] = groups[quotesKind];
  const quoteShelf = [quotesName, quotesTitle, [...quoteEntries, entriesByKey.get('gazette-index')]];
  const storyShelves = [
    ['顺着事读', ['threads','records','night-1','parallel']],
    ['跟着人读', ['love','letters','portraits','lore-1']],
    ['看画与接话', ['gallery','folios','drama','romance']]
  ].map(([title, keys]) => ['故事', title, keys.map(key => entriesByKey.get(key))]);
  // 歌名、画名允许省略书名号、标点和空格。普通搜词仍能去整架浏览。
  const titleKey = text => norm(text).replace(/[\s《》·,。!?]/g, '');
  const works = new Map();
  archive.songs.forEach((song, i) => {
    const entry = ['影音', 'song-' + (i + 1), '听曲赏画 · 选版本试听', song.name];
    works.set(titleKey(song.name), entry);
    if (song.korean) works.set(titleKey(song.korean), entry);
  });
  archive.artworks.forEach((art, i) => {
    works.set(titleKey(art.name), ['影音', 'scroll-' + (i + 1), '长图画卷 · 展卷细读', art.name]);
  });
  function open(initial = '', kind = '') {
    const peaks = window.JMPeaks?.directory() || [];
    const shelves = [...groups, ['诸峰', '诸峰小志 · ' + peaks.length + ' 处', peaks]];
    const catalog = [...shelves, ['问情', '主播画册', albums], ['', '人物小传', members]];
    const mountain = groups.length;
    const order = Object.keys(kinds).map(label => shelves.findIndex(([name]) => name === label));
    focusId = -1;
    openPane(
      `<div class="jmDirectory">
      <div class="jmIndexHead"><label>${icon('search')}<input id="jmFind" type="search" enterkeyhint="search" maxlength="90" autocomplete="off" aria-label="搜索全站目录" placeholder="搜人名、房间、故事或原笺"></label>
      <div role="group" aria-label="目录分类">${[-1, ...order].map(i => '<button data-kind="' + i + '" aria-pressed="' + (i < 0) + '">' + (shelves[i]?.[0] || '全部') + '</button>').join('')}</div></div>
      <div class="jmDirect" hidden></div>
      <div class="jmPairDoor" hidden></div>
      <div class="jmMatchSummary" hidden><span role="status"></span><button data-dest="lookup">去语录阁搜原笺 →</button></div>
      <a class="jmAllTopics" href="${esc(jmAsset('topics.html'))}">${icon('book')}观微手记 · 专题目录${icon('arrow')}</a>
      <div class="jrFind" hidden></div>
      <div class="jmSections">${[...order, shelves.length, shelves.length + 1].map(i => group(catalog[i], i)).join('')}</div>
      <p role="status" hidden><span>试试别名、房间号，或少输几个字。</span><button data-kind="-1" hidden>在全部分类中搜索 →</button></p></div>`,
      '全站目录',
      false,
      'directory'
    );
    const search = $('#jmFind');
    const menu = inner.querySelector('.jmDirectory');
    const direct = menu.querySelector('.jmDirect');
    const summary = menu.querySelector('.jmMatchSummary');
    const results = menu.querySelector('.jrFind');
    const filterIssues = issueSearch(results);
    const searchTerms = ([kind, name, entries]) =>
      entries.map(entry => norm([kind, name, ...entry.slice(0, 4), ...(aliases[entry[0]] || [])].join(' ')).replaceAll(' ', ''));
    const index = catalog.map(searchTerms);
    const sections = menu.querySelector('.jmSections');
    const albumEntry = document.createElement('button');
    albumEntry.dataset.showCategory = '问情';
    albumEntry.innerHTML = '<b>主播画册 · ' + albums.length + ' 位</b><small>按主播选画册 →</small>';
    sections.querySelector('[data-dest="love"]').parentElement.append(albumEntry);
    const original = [...sections.children];
    const extraTerms = new Map();
    function sectionFor(shelf, kind) {
      const template = document.createElement('template');
      template.innerHTML = group(shelf, kind);
      const section = template.content.firstElementChild;
      extraTerms.set(section, searchTerms(shelf));
      return section;
    }
    const special = new Map([
      [quotesKind, [sectionFor(quoteShelf, quotesKind)]],
      [games, [sectionFor(playShelf, games)]],
      [storiesKind, storyShelves.map(shelf => sectionFor(shelf, storiesKind))]
    ]);
    const category = () => +menu.querySelector('.jmIndexHead [aria-pressed=true]').dataset.kind;
    // 名称精确命中时把入口移到结果前面。原话、同画人物等仍可继续查。
    let restoreDirect;
    function shortcut(selected) {
      const label = norm(search.value);
      const latest = JMRead.threads[JMRead.threads.length - 1];
      const saved = JMRead.resumeTarget();
      const spot = label.length >= 2 && JMLore.places.find(p =>
        norm(p.name).startsWith(label) || norm(p.peak + ' ' + p.name) === label);
      const routes = {
        全部故事: ['故事', '', '按事件、人物或画面选故事'],
        故事新卷: ['故事', latest.key, latest.title],
        接着读: ['故事', saved?.key || 'threads', saved?.label || '还没有进度，去书架选一卷'],
        互动奇遇: ['互动', '', '查看全部 ' + playShelf[2].length + ' 个玩法'],
        主播画册: ['问情', '', '按主播选画册'],
        本期杰语: [selected === quotesKind ? '杰语' : '天机', 'gazette-quotes', '听风楼 · 最新一期原笺与朱批'],
        传音榜: ['天机', 'ledger-burst', '万言簿 · 单日最高条数', '单日榜'],
        单日榜: ['天机', 'ledger-burst', '万言簿 · 单日最高条数'],
        问情榜: ['天机', 'rank-love', '风云榜 · 问情榜'],
        传功榜: ['天机', 'rank-teach', '风云榜 · 传功榜']
      };
      // 「十句」默认读杰语专卷。明确要看风云榜或限定天机分类时才去榜单。
      const rank = label.replace(/[ ·]/g, '');
      if (/^风云榜(?:镇宗)?十句$/.test(rank) || (shelves[selected]?.[0] === '天机' && /^(?:镇宗)?十句$/.test(rank)))
        routes[label] = ['天机', 'rank-ten', '风云榜 · 镇宗十句'];
      const route = spot
        ? [selected === storiesKind ? '故事' : '人物', spot.route, spot.peak + ' · ' + people[spot.i].title + ' · 诸峰掌故', spot.name]
        : works.get(titleKey(label)) || (Object.hasOwn(routes, label) && routes[label]);
      if (!route) return false;
      const [kind, key, note, title = label] = route;
      if (selected >= 0 && shelves[selected][0] !== kind) return false;
      const button = document.createElement('button');
      if (key) button.dataset.dest = key;
      else button.dataset.showCategory = kind;
      button.innerHTML = '<b>' + esc(title) + '</b><small>' + esc(note) + '</small><span>打开 →</span>';
      direct.replaceChildren(button);
      direct.hidden = false;
      restoreDirect = () => { direct.replaceChildren(); direct.hidden = true; };
      return true;
    }
    const artTerm = word => ['小像','四时小像','画像','插画','插图','画册','列传'].includes(word);
    function promote(terms) {
      if (!terms.length) return;
      const names = terms.flat();
      const named = (...labels) => labels.some(s => s && names.includes(norm(s)));
      const person = people.find(p => named(p.title, p.n, p.uid, p.dao, p.a, ...p.former));
      // 明确找画时也认直播间别名。单搜「老三」等专题主角仍按原来的顺序查找。
      const albumQuery = names.some(artTerm);
      const book = archive.heroines.findIndex((s,i) => named(JMAlbums.host(i), s.room, s.place) ||
        (albumQuery && named(...fates[i].aliases.split(/\s+/))));
      const room = peaks.find(p => p[5].some(value => norm(value) === norm(search.value)));
      const candidates = [
        person && 'member-' + person.uid,
        /^\d+$/.test(search.value.trim()) && room?.[0],
        book >= 0 ? 'river' + (book + 1) : albums.find(([key, name]) =>
          key.startsWith('album-') && named(name, key.slice(6)))?.[0],
        room?.[0]
      ].filter(Boolean);
      const visible = [...menu.querySelectorAll('section:not([hidden]) [data-dest]:not([hidden])')];
      const exact = visible.find(b => {
        const labels = [b.querySelector('b').textContent, ...(aliases[b.dataset.dest] || [])];
        return labels.some(label => norm(label) === norm(search.value));
      });
      const hit = candidates.map(k => visible.find(b => b.dataset.dest === k)).find(Boolean) || exact;
      if (!hit) return;
      const parent = hit.parentElement, section = hit.closest('section');
      const next = hit.nextSibling;
      const river = hit.dataset.dest.startsWith('river');
      const season = names.includes('小像') || names.includes('四时小像');
      const picture = river && book >= 0 && (season || names.includes('画像')) && JMAlbums.portraitEntry(book, season);
      const biography = river && book >= 0 && names.includes('列传');
      const type = biography ? '读列传' : picture ? (season ? '看小像' : '看画像') :
        river || hit.dataset.dest.startsWith('album-') ? '看画册' :
        hit.dataset.dest.startsWith('member-') ? '读小传' : hit.dataset.dest.startsWith('peak-') ? '读小志' : '打开';
      const img = hit.querySelector('img');
      const original = img?.getAttribute('src');
      const old = person?.former.find(n => norm(n) === norm(search.value));
      const detail = hit.querySelector('small');
      const previous = detail.textContent;
      if (old && hit.dataset.dest === 'member-' + person.uid)
        detail.textContent = '曾用名 · ' + old + '　查当时的原笺';
      if (biography) {
        hit.dataset.picture = hit.dataset.dest + '-1';
        detail.textContent = archive.heroines[book].title;
      } else if (picture) {
        hit.dataset.picture = picture.route;
        if (img) img.src = jmAsset(picture.mini);
      } else if (river && book >= 0 && names.some(w => ['插画', '插图', '画册'].includes(w))) {
        hit.dataset.picture = JMAlbums.shelfRoute(book + 1);
      }
      const action = document.createElement('span');
      action.textContent = type + ' →';
      hit.append(action);
      direct.replaceChildren(hit);
      direct.hidden = false;
      section.hidden = !parent.querySelector('button:not([hidden])');
      restoreDirect = () => {
        action.remove();
        detail.textContent = previous;
        if (picture && img) img.src = original;
        delete hit.dataset.picture;
        parent.insertBefore(hit, next);
        direct.hidden = true;
      };
    }
    function filterMenu(selected, pages) {
      restoreDirect?.();
      restoreDirect = null;
      const terms = jmTerms(JMAlbums.hostQuery(search.value, true));
      const pair = window.JMPeaks?.pairInfo(search.value);
      menu.classList.toggle('searching', !!terms.length);
      const stories = groups[selected]?.[0] === '故事';
      const browse = menu.querySelector('.jmAllTopics');
      browse.hidden = !(selected === -1 || stories) || (!!terms.length && !topicIndex.test(search.value.trim()));
      let total = filterIssues(search.value, stories || (selected === -1 && terms.length));
      if (!browse.hidden) total++;
      for (const button of menu.querySelectorAll('.jmIndexHead [data-kind]'))
        button.setAttribute('aria-pressed', +button.dataset.kind === selected);
      const view = special.get(selected) || original;
      if (sections.firstElementChild !== view[0]) sections.replaceChildren(...view);
      // 从「全部故事」来，先看到各卷的读法；带词检索继续优先显示命中。
      if (stories && !terms.length) browse.before(sections);
      else if (sections.previousElementSibling !== results) results.after(sections);
      albumEntry.hidden = selected !== -1 || !!terms.length;
      sections.querySelectorAll('[data-index]').forEach(section => {
        const i = +section.dataset.index;
        const [kind, , entries] = catalog[i];
        const show = kind === shelves[selected]?.[0] || (!kind && shelves[selected]?.[0] === '人物') ||
          (selected === -1 && (i < groups.length || terms.length));
        if (i === mountain) section.classList.add('jmPeakIndex');
        if (!show) {
          section.hidden = true;
          return;
        }
        let count = 0;
        section.querySelectorAll('[data-dest]').forEach((button, j) => {
          const match = i === mountain && pair
            ? pair.seats.every(seat => entries[j][6].includes(seat))
            : jmMatches((extraTerms.get(section) || index[i])[j], terms);
          button.toggleAttribute('hidden', !match);
          if (i === mountain) {
            const together = pair?.common === entries[j][0];
            button.toggleAttribute('data-most-visited', together);
            const note = button.querySelector('small');
            const label = together ? '最常同游 · 同日留笺 ' + pair.days + ' 天' : entries[j][2];
            if (note.textContent !== label) note.textContent = label;
          }
          if (match) count++;
        });
        if (i === mountain)
          section.querySelector('h3').textContent = pair ? '两人都留过笺 · ' + count + ' 处' : '诸峰小志 · ' + count + ' 处';
        total += count;
        section.hidden = !count;
      });
      if (terms.length && shortcut(selected)) total++;
      else if (!pair && (terms.length === 1 || fullLabels.has(norm(search.value)) ||
        terms.at(-1)?.some(artTerm))) promote(terms);
      results.innerHTML = terms.length && (selected === -1 || groups[selected]?.[0] === '故事')
        ? JMRead.search(search.value, pages) : '';
      results.hidden = !results.childElementCount;
      const status = menu.querySelector('p[role="status"]');
      status.hidden = !!total || !results.hidden;
      status.querySelector('[data-kind]').hidden = selected === -1;
      summary.hidden = !terms.length || (!direct.hidden && total === 1 && results.hidden);
      const statusLine = summary.querySelector('span');
      statusLine.replaceChildren();
      for (const block of results.children) {
        const jump = document.createElement('button');
        jump.dataset.jump = block.dataset.jrGroup;
        jump.textContent = block.querySelector('summary').textContent;
        statusLine.append(jump);
      }
      if (!results.childElementCount) statusLine.textContent = total ? '找到 ' + total + ' 个入口' : '未找到入口';
      const door = menu.querySelector('.jmPairDoor');
      door.hidden = !pair || !(stories || selected === -1);
      door.replaceChildren();
      if (!door.hidden) {
        const members = pair.seats.map(i => people[i]);
        const link = 'threads-' + members.map(p => p.uid).join('-');
        const room = peaks.find(row => row[0] === pair.common);
        // 旧邸报的双幅画各署一位主角，但两个人都列在题名里。
        const {docs} = JMRead.library();
        const plates = archive.outings.filter(plate => pair.seats.every(i =>
          docs.get('painting-' + plate.id).cast.has(i) || norm(plate.title).includes(norm(people[i].title))));
        door.innerHTML = '<b>' + members.map(p => esc(p.title)).join(' × ') + '</b>' +
          (room ? '<button data-dest="' + pair.common + '">' + esc(room[1]) + ' · 同日留笺 ' + pair.days + ' 天</button>' : '') +
          '<button data-dest="' + link + '">两人共同篇目</button>' +
          JMTopics.pairLink(members.map(p => p.uid)) +
          (plates.length ? '<details><summary>同游图 · ' + plates.length + ' 幅</summary>' +
            plates.map(plate => '<button data-dest="painting-' + plate.id + '">' + esc(plate.title) + '</button>').join('') +
            '</details>' : '');
      }
      summary.querySelector('[data-dest]').hidden = selected !== -1;
      search.placeholder = selected < 0 ? '搜人名、房间、故事或原笺' : '在「' + shelves[selected][0] + '」中搜索';
      inner.scrollTop = 0;
    }
    const remembered = history.state?.jm?.key === 'directory' ? history.state.directory : null;
    search.value = remembered?.text ?? initial;
    const selected = remembered?.kind ?? shelves.findIndex(([name]) => name === kind);
    filterMenu(selected, remembered?.pages);
    const rememberCategory = () => JMNav.rememberList('directory', {kind:category(), text:search.value});
    // 分类分享链接先由行卷恢复为目录，再保存分类供刷新使用。
    if (!remembered && selected >= 0) queueMicrotask(rememberCategory);
    if (remembered?.paintings && menu.querySelector('.jmPairDoor details'))
      menu.querySelector('.jmPairDoor details').open = true;
    const restored = JMNav.restoreList(remembered);
    const pageState = () => Object.fromEntries([...results.children].map(block => [
      block.dataset.jrGroup, { page: Number(block.dataset.jrPage), open: block.open,
        order:block.querySelector('[data-sort]')?.value, room:block.querySelector('[data-room]')?.value }
    ]));
    function refreshGroup(block, page, focus = 'summary') {
      const group = block.dataset.jrGroup;
      const pages = pageState();
      Object.assign(pages[group], {page, open:true});
      const box = document.createElement('div');
      box.innerHTML = JMRead.search(search.value, pages);
      const next = box.querySelector('[data-jr-group="' + group + '"]');
      block.replaceWith(next);
      summary.querySelector('[data-jump="' + group + '"]').textContent = next.querySelector('summary').textContent;
      next.querySelector(focus).focus({preventScroll:true});
      next.scrollIntoView({block:'start', behavior:'instant'});
    }
    menu.addEventListener('change', e => {
      if (e.target.closest('.jrOrder')) refreshGroup(e.target.closest('details'), 0,
        e.target.matches('[data-room]') ? '[data-room]' : '[data-sort]');
    });
    menu.addEventListener('click', (e) => {
      const jump = e.target.closest('[data-jump]');
      if (jump) {
        const block = results.querySelector('[data-jr-group="' + jump.dataset.jump + '"]');
        block.open = true;
        block.querySelector('summary').focus({preventScroll:true});
        block.scrollIntoView({block:'start',behavior:'instant'});
        return;
      }
      const page = e.target.closest('[data-read-page]');
      if (page) return refreshGroup(page.closest('details'), Number(page.dataset.readPage));
      const b = e.target.closest('[data-kind],[data-show-category],[data-dest],[data-read],.jmIssue,.jmAllTopics,.jmClipLink');
      if (!b) return;
      if (b.dataset.showCategory) {
        search.value = lastText = '';
        const target = shelves.findIndex(([name]) => name === b.dataset.showCategory);
        filterMenu(target);
        rememberCategory();
        menu.querySelector('.jmIndexHead [aria-pressed=true]').focus({preventScroll:true});
        return;
      }
      if (b.dataset.dest || b.dataset.read || b.matches('.jmIssue,.jmAllTopics,.jmClipLink')) {
        // 篇目和原话各自翻页，恢复这两组之后再定位到所选入口。
        const pages = pageState();
        const paintings = !!menu.querySelector('.jmPairDoor details[open]');
        JMNav.rememberList('directory', {kind:category(), text:search.value, pages, paintings}, b);
        if (b.dataset.dest === 'lookup') {
          closePane();
          JMQuotes.openArchive(search.value.trim());
        } else if (b.dataset.dest) visit(b.dataset.picture || b.dataset.dest);
      } else {
        filterMenu(+b.dataset.kind);
        rememberCategory();
      }
    });
    let lastText = search.value;
    const onSearch = e => {
      if (e.isComposing || lastText === search.value) return;
      lastText = search.value;
      filterMenu(category());
    };
    search.addEventListener('input', onSearch);
    search.addEventListener('compositionend', onSearch);
    search.addEventListener('keydown', (e) => {
      if (e.isComposing || e.key !== 'Enter') return;
      if (!search.value.trim()) return search.blur();
      const selector = 'section:not([hidden]) [data-dest]:not([hidden])';
      const exact = Array.from(menu.querySelectorAll(selector)).find(b =>
        norm(b.querySelector('b').textContent) === norm(search.value));
      // 泛词依原目录顺序打开。明确搜专题主角、篇名或专属梗时，才让专题提前。
      const query = norm(search.value);
      // 同名上下篇一起展示，只搜总题名时回车从上篇读起。
      const issue = menu.querySelector(query === '圣诞夜' ? '.snowIssue:not([hidden])' : '.jmIssue:not([hidden])');
      const topic = issue && (norm(issue.querySelector('b').textContent) === query ||
        issue.hash === '#chayu' ||
        (issue.matches('.snowIssue, .snowAfterIssue') && /阿雅|查理斯|查猪|chalice|我爱你[,\s]*对不起|语音弹幕|四重人格|我只想诉苦|最后一问|最后一个问题|回不到的过去|99\s*分钟|^sc/.test(query)) ||
        (issue.matches('.echoIssue') && /公屏旧事|群聊实录|旧账簿|杰语流传|街霸|电工暖|斗地主|中了送飞船/.test(query)) ||
        (issue.matches('.lampIssue') && /再等五秒|门规|点歌案|棱镜|表情包|小鸡啄米|生菜|食堂|洗衣房|五息|回心诀|少蹦跶/.test(query)) ||
        /icon|冷少|老三|迪士尼|谢天宇|好困|困哥|典狱长|爱心滤镜|圣诞夜|圣诞特辑|专题/.test(query));
      const first = (topicIndex.test(query) && menu.querySelector('.jmAllTopics:not([hidden])')) ||
        direct.firstElementChild || exact ||
        (topic && issue) ||
        results.querySelector('details[open] .jrLinks [data-read]') ||
        menu.querySelector(selector + '[data-most-visited]') ||
        menu.querySelector(selector + '[data-dest^="member-"]') ||
        menu.querySelector(selector + '[data-dest^="peak-"]') || menu.querySelector(selector) ||
        menu.querySelector('.jrFind details:not([open]) summary') ||
        issue ||
        menu.querySelector('p:not([hidden]) button:not([hidden])') ||
        menu.querySelector('.jmMatchSummary:not([hidden]) [data-dest]:not([hidden])');
      if (first) first.click();
      else search.blur();
    });
    if (!restored && matchMedia('(pointer:fine) and (min-width:760px)').matches) search.focus({ preventScroll: true });
  }
  function scrollToItem(target) {
    if (!target) return;
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
  const roster = () => scrollToItem($('.toolbar'));
  // 目录点击、外部直接打开、重新载入和前后退共用一份锚点定义。
  function anchor(key) {
    if (!key) return null;
    if (key === 'roster' || key === 'members') return {tab:0, title:'门人名录', target:() => $('.toolbar')};
    if (key === 'tree') return {tab:3, title:'师承架构', target:() => $('.tree')};
    if (key === 'rules') return {tab:3, title:'杰门十约', target:() => $('.vows')?.previousElementSibling};
    if (key === 'artwork') return {tab:8, title:'长图画卷', target:() => $('#artShelf')};
    const song = /^song-([1-9]\d*)$/.exec(key);
    const i = song ? Number(song[1]) - 1 : -1;
    return archive.songs[i]
      ? {tab:8, title:archive.songs[i].name + ' · 听曲赏画', target:() => grid.querySelectorAll('.songCard')[i]}
      : null;
  }
  function alignAnchor(key) {
    const item = anchor(key);
    if (!item || tab !== item.tab) return;
    const target = item.target();
    if (!target) return;
    scrollToItem(target);
    // 第一次排版时，中文字体可能还没到。只有焦点和滚动位置都没改变才再校正。
    const start = scrollY;
    if (document.fonts?.status === 'loading') document.fonts.ready.then(() => {
      if (target.isConnected && location.hash === '#' + key && document.activeElement === target &&
          Math.abs(scrollY - start) < 2) scrollToItem(target);
    });
  }
  function visit(key) {
    if (key === 'saved') return JMQuotes.saved();
    if (key === 'draw') return draw();
    JMNav.visit(key);
  }
  function contents(items) {
    const host = $('#nightDesk');
    host.querySelector('.jmContents')?.remove();
    if (!items.length) return;
    const choices = list => list.map(s =>
      '<option value="' + s.i + '">' + numeral(s.i) + '　' + esc(s.title) + '</option>').join('');
    // 新录放在选篇菜单上方，正文列表和检索结果仍按回次顺读。
    const grouped = items.length === stories.length && items.length > 6;
    const options = grouped
      ? '<optgroup label="新录">' + choices(items.slice(-6)) + '</optgroup>' +
        '<optgroup label="前卷">' + choices(items.slice(0, -6)) + '</optgroup>'
      : choices(items);
    host.insertAdjacentHTML(
      'afterbegin',
      '<label class="jmContents">' +
        icon('book') +
        '<select aria-label="跳到实录篇目"><option value="">选读篇目　·　共 ' +
        items.length +
        ' 回</option>' +
        options +
        '</select></label>'
    );
    host.querySelector('select').onchange = (e) => {
      const id = e.target.value;
      if (id !== '') {
        const entry = grid.querySelector('[data-story="' + id + '"]');
        entry.scrollIntoView({block:'start', behavior:'instant'});
        const button = entry.querySelector('[data-read]');
        button.focus({preventScroll:true});
        button.click();
      }
      e.target.selectedIndex = 0;
    };
  }
  // 让章节内的相关入口留在同卷，选篇不清空原来筛选。
  const nearby = {
    1: ['threads', '故事串读'],
    2: ['quotes', '<span>' + classicTitle + ' · </span>镇宗十句', classicLabel],
    3: ['rules', '杰门十约'],
    4: ['lineage', '传承大典'],
    6: ['quotes', '经典语录', classicTitle],
    7: ['letters', '灯下别传'],
    8: ['films', '留影阁']
  };
  function section(n) {
    $('.jmRelated')?.remove();
    if (!nearby[n] || (n === 6 && JMTian.key() !== 'rank-ten')) return;
    const [key, title, label] = nearby[n];
    const attrs = label ? ' aria-label="' + esc(label) + '"' : '';
    $('#partNote').insertAdjacentHTML(
      'afterend',
      '<div class="jmRelated"><button data-near="' + key + '"' + attrs + '>' + title + ' ↗</button></div>'
    );
  }
  $('.chapterHead').addEventListener('click', (e) => {
    const key = e.target.closest('[data-near]')?.dataset.near;
    if (!key) return;
    if (key === 'rules') return scrollToItem($('.vows').previousElementSibling);
    visit(key);
  });
  $('#jmRoster').onclick = roster;
  $('#jmBrowse').onclick = () => open();
  $('#jmPlay').onclick = () => open('', '互动');
  $('#jrSearch').onsubmit = event => {
    event.preventDefault();
    open($('#jrWords').value.trim());
    $('#jmFind').focus({preventScroll:true});
  };
  function shareKey() {
    const label = inner.querySelector('.jmIndexHead [aria-pressed=true]')?.textContent;
    return kinds[label] ? 'directory-' + kinds[label] : 'directory';
  }
  function openShared(code) {
    const kind = Object.keys(kinds).find(label => kinds[label] === code);
    if (kind) open('', kind);
  }
  window.JMGuide = { open, roster, anchor, alignAnchor, contents, section, isClassics, shareKey, openShared };
})();

;
/* scripts/statistics.js */
// 从已核过的汇总读数。每个榜的口径、排序、命簿名次与竞猜共用同一份定义。
(() => {
  const S = window.JMStats;
  if (!S?.periods?.all?.rows?.length) return;
  const allRows = S.periods.all.rows;
  const seats = new Set(allRows.map((r) => r.i));
  const fmt = (n) => n.toLocaleString('zh-CN');
  const percent = (n) => (100 * n).toFixed(1) + '%';
  const roomInfo = new Map(archive.outings.map((h) => [String(h.room), h]));
  const aliases = { 9046690: '宝姐', 9314167: '牛姐', 182102: '国民大舅哥', 12875865: '毛毛' };
  const room = (id) =>
    S.rooms[id] === '其他房间'
      ? '未题名房间 ' + Number(String(id).slice(1))
      : aliases[id] || roomInfo.get(String(id))?.host || S.rooms[id] || '未记房名';
  const place = (id) => roomInfo.get(String(id))?.place || (String(id) === '182102' ? '白发台' : '');
  const roomTitle = (id) => [place(id), room(id)].filter(Boolean).join(' · ');
  const name = (i) => people[i].title;
  const greenRooms = allRows.find((r) => r.i === 5)?.rooms.filter(([id]) => id).length || 0;
  const notes = {
    0: ['落笔成经', '杰哥信上只写「某个人收」。驿卒接过信，连路都没问。马已经朝啸月台去了。'],
    1: ['八方问道', '罡哥说他专一。翻遍沿途的原笺，倒也没说错。他到了哪儿，都是全心全意。'],
    3: ['渡口掌灯', '谷主说，来留灯渡只为瞧瞧灯。大鹅挪了个位子，灯没动，谷主跟着挪了。'],
    4: ['问心剑客', '徐哥说到文文那儿只为看戏。戏台上刚换了一块匾，写着「倘若我问心有愧呢」。这下连戏名都是他起的。'],
    5: [
      '万言真君',
      '阿绿在' +
        hanNumber(greenRooms) +
        '处留过话。除去暖妹的倾云阙，其余' +
        hanNumber(Math.max(0, greenRooms - 1)) +
        '处，大约都在问同一句。去倾云阙怎么走？'
    ],
    6: ['守阙真人', '戒律堂查出一处错字。有人写 CS 哥常来倾云阙，他提笔把「常来」改作「常住」。'],
    7: ['万里传灯', '使君万里传道，人刚过玉门关，那句「暖妹天天开心」倒先回了中原。'],
    8: ['逍遥说客', '阁主去五味斋问今日有何好菜。宝姐端来一碟瓜子，他便知今日有戏。'],
    9: ['五味常客', '迎仙峰挂了块小牌，正面写「来客请稍候」。翻过来，背面写「急事来五味斋找我」。'],
    10: ['一唤千金', '旁人写了上千条原笺，首徒只消喊五声。还没喊完，师父先把钟收走了。'],
    11: ['半梦听令', '回音峰有一桩怪事，前山才说半句，后山已有人接下半句。问他醒否，他闭着眼睛摇铃，催下半卷。'],
    12: ['听铃过客', '一哥说，羊羊一摇铃，他就回家。暖妹听完，在倾云阙门口也挂了一只。如今铃声一起，他先得辨一辨风向。'],
    13: ['六境知归', '问阿东怎么去倾云阙，他能指条近路。问他怎么回来，他把罗盘递了过来。走这条路的人，鲜有问过归途的。'],
    14: ['听风辨杰', '雪绒不用辨脚步。夜风里但凡有一句「某个人」，便知祖师又没走远。'],
    15: ['飞笺散人', '纸上写的是云游四海，折起两翼放出去，头一站却认得白发台。'],
    16: ['拂尘隐士', '有人问掌帚使为何惜字。他指了指满地飞笺，叹道「诸位少说一句，我便早歇一刻。」'],
    17: ['满勤财神', '财神出门不带历书。账房若要数日子，翻一翻苏少哪天没来，算得更快。'],
    18: ['星灯妙手', '苏州哥点一盏灯，能照见三国旧事。唯独没照见帐门外有位寿星，正深吸一口气。'],
    19: ['听书有扇', '帅宝合起羽扇，诸位只管密谋。扇骨往案上一磕，后排说，劳驾再大点声。'],
    20: ['听雷辨猫', '惊堂木往下一拍，四野雷鸣。隐灾贴案听了听，里面夹着三声喵。'],
    21: ['枕月衔铃', '充电宝说要做自己。小冉轻轻一摇铃，他立刻把这句话翻成了猫话。'],
    22: ['午后报晓', '日头偏西，奶嘴还站在糯香坞前道早安。更夫在他肩上拍了一下。今晚替我打个更吧，反正你道完晚安，还得汪三声。'],
    23: ['初见长老', '观微问泰妍，这本熟人簿上怎么一个名字也没有？泰妍说，倒是写过一个。后来那人改名了。翻开扉页，擦剩半个「泰」字。'],
    24: ['长明灯使', '聚拢说好明天集合，又叮嘱一遍，是明天。守夜人问，要不要写张告示？才把墨磨好，日子翻了页，聚拢已经来打卡了。'],
    25: ['归燕传书', '爱宝捎信说今晚不回家。圆圆拆信一看，忍不住往门口瞧了一眼。这趟送信的燕子，怎么还站在自家檐下？']
  };
  function honor(i) {
    const [title, comment] = notes[i] || [people[i].dao || '新入山门', '一笺初落，静候下文。'];
    return { name: title, comment };
  }
  const favorite = (r) => r.rooms.find(([id]) => id);
  const countRooms = (r) => r.rooms.filter(([id]) => id).length;
  const boards = [
    ['volume', '万言榜', '原笺总数', '各房间的原笺合在一起，条数多的排在前面。', (r) => r.total, '条'],
    [
      'heart',
      '归心榜',
      '常驻占比',
      '原笺最多的那间房，占本人原笺总数的几成？占比越高，排名越靠前。',
      (r) => (favorite(r)?.[1] || 0) / r.total,
      '%'
    ],
    ['journey', '云游榜', '到访房间', '在哪几间房留下过原笺？房间改了名，仍算同一间。', countRooms, '间'],
    ['days', '勤修榜', '活跃天数', '同一天里，留下一条原笺还是一千条，都只算一天。', (r) => r.active, '天'],
    ['burst', '单日榜', '单日最多', '只看各人原笺最多的那一天。若有几天并列，取最早的一天。', (r) => r.peak, '条'],
    ['night', '夜行榜', '凌晨原笺', '只数北京时间零点到清晨六点前留下的原笺。', (r) => r.night, '条'],
    ['brief', '惜字榜', '平均字数', '每条原笺平均几个字？不计空格和换行，字少的排在前面。', (r) => r.chars / r.total, '字'],
    ['gold', '金句榜', '入选原笺', '本人有多少条原笺入选语录阁？按写下原笺的月份计，不含转述。', (r) => r.picks, '条']
  ].map(([id, title, caption, detail, get, unit]) => ({ id, title, caption, detail, get, unit }));
  const value = (board, n) =>
    board.unit === '%' ? percent(n) : `${board.id === 'brief' ? n.toFixed(2) : fmt(n)} ${board.unit}`;
  const rankingCache = new Map();
  function ranking(board, period = 'all') {
    const key = period + board.id;
    if (rankingCache.has(key)) return rankingCache.get(key);
    const scores = S.periods[period].rows
      .filter((r) => r.total > 0)
      .map((r) => ({ r, n: board.get(r) }))
      .sort((a, b) => (board.id === 'brief' ? a.n - b.n : b.n - a.n) || a.r.i - b.r.i);
    let rank = 1;
    const list = scores.map(({ r, n }, k) => {
      if (k && n !== scores[k - 1].n) rank = k + 1;
      return { i: r.i, row: r, rank, n, value: value(board, n) };
    });
    rankingCache.set(key, list);
    return list;
  }
  const ranks = (i) =>
    boards.map((b) => {
      const result = ranking(b).find((x) => x.i === i);
      return { title: b.title, rank: result?.rank, value: result?.value };
    });
  const total = (period) => S.periods[period].rows.reduce((sum, r) => sum + r.total, 0);
  const periodName = (period) => (period === 'all' ? '累计' : Number(period.slice(5)) + ' 月');
  const range = (period) => {
    const start = period === 'all' || period === S.start.slice(0, 7) ? S.start : period + '-01';
    const end =
      period === 'all' || period === S.end.slice(0, 7)
        ? S.end
        : new Date(Date.UTC(+period.slice(0, 4), +period.slice(5), 0)).toISOString().slice(0, 10);
    return (
      start.replaceAll('-', '.') +
      ' — ' +
      (start.slice(0, 4) === end.slice(0, 4) ? end.slice(5) : end).replaceAll('-', '.')
    );
  };
  // 六卷共用一套 24 格线描，当前一卷盖朱印。
  const views = [
    ['gazette', '听风楼', '杰门邸报', 'M12 2v2Q8 8 2 8h20Q16 8 12 4M6 8v4l-4 2h20l-4-2V8M10 8v4h4V8M6 14v6m12-6v6M10 20v-4h4v4M3 20h18'],
    ['rank', '风云榜', '猜榜首、看原笺', 'M5 3v18m0-17h15l-4 5 4 5H5m3-6h4m-4 3h3M2 21h6'],
    ['ledger', '万言簿', '八榜 · 原笺排行', 'M4 5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2Zm0 14a2 2 0 0 1 2-2h14M8 3v14M3 7h3m-3 5h3m6-4h5m-5 3h3'],
    ['duel', '同门斗法', '两人对决 · 海报', 'M15 17 4 6 3 2l4 1 11 11m-5 5 7-7m-3 4 5 5M14 8l4-5 4-1-1 4-5 5M9 13l-3 3m6-1-3 3M4 13l7 7m-4-4-5 5'],
    ['peaks', '诸峰香火', '房间 · 同日同游', 'M2 19 10 5l5 9m-5 5 7-10 5 10ZM2 19h8m-3-9 2 1 2-2 2 1M17 3a2 2 0 1 1 0 4 2 2 0 1 1 0-4'],
    ['guess', '天机竞猜', '每日五问', 'M6 9h12l-1.5 12h-9ZM8 9 5 4l3-1 2 6m2 0V2h3l-1 7m2 0 2-5 3 1-3 4M12 12l2 3-2 3-2-3Z']
  ];
  const viewLabel = (section) => views.find((v) => v[0] === section)?.[1];
  const gate = document.createElement('div');
  gate.id = 'tjGate';
  gate.hidden = true;
  $('.toolbar').before(gate);
  const periodOf = (code) => (code ? code.slice(0, 4) + '-' + code.slice(4) : 'all');
  function parse(key) {
    if (window.JMNews?.parse(key)) return {view:'gazette', period:'all', key};
    if (rankPages.some(([route]) => route === key)) return {view:'rank', period:'all', key};
    const match =
      /^(guess|ledger(?:-[a-z]+)?|peaks(?:-pairs|-crowd)?|duel(?:-\d{1,3}-\d{1,3})?)(?:-([0-9]{6}))?$/.exec(
        key
      );
    if (!match) return;
    const [view, arg, other] = match[1].split('-'),
      period = periodOf(match[2]);
    if (!(period === 'all' || S.months.includes(period)) || (view === 'guess' && match[2]))
      return;
    const board = boards.find((b) => b.id === ((view === 'ledger' && arg) || 'volume'));
    const left = view === 'duel' && arg !== undefined ? +arg : 5,
      right = view === 'duel' && other !== undefined ? +other : 6;
    if (!board || !seats.has(left) || !seats.has(right) || left === right) return;
    return { view, period, board, left, right, mode: view === 'peaks' ? arg : null, key };
  }
  const route = (section, period) =>
    section + (period && period !== 'all' ? '-' + period.replace('-', '') : '');
  const duelKey = (a, b) => (a === 5 && b === 6 ? 'duel' : 'duel-' + a + '-' + b);
  const ledgerKey = (b) => (b.id === 'volume' ? 'ledger' : 'ledger-' + b.id);
  let at = parse('rank');
  const extra = () => at.view !== 'rank';
  function setup(key) {
    gate.hidden = tab !== 6;
    document.body.classList.toggle('hasNews', !gate.hidden && !!window.JMNews?.parse(key));
    if (gate.hidden) return;
    at = parse(key) || parse('rank');
    const title = at.view === 'rank' ? rankPages.find(([route]) => route === at.key)[1] :
      at.view === 'ledger' ? '万言簿 · ' + at.board.title :
      at.mode === 'pairs' ? '同日同游' : viewLabel(at.view);
    document.title = title + ' · 天机阁｜杰门';
    gate.innerHTML =
      '<div role="group" aria-label="天机阁分卷" class="tjNav">' +
      views
        .map(
          ([id, title, small, path]) =>
            `<button data-tj-go="${route(id, ['rank', 'guess', 'gazette'].includes(id) ? 'all' : at.period)}" aria-pressed="${id === at.view}">
              <svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="${path}"/></svg>
              <span><b>${title}</b><small>${small}</small></span>
            </button>`
        )
        .join('') +
      '</div>';
    if (extra() && at.view !== 'gazette') {
      const tools =
        at.view === 'guess'
          ? '<span class="tjRibbon">每日一卷 · 北京时间</span>'
          : `<label class="tjMonth"><span>统计月份</span><select id="tjPeriod" aria-label="统计月份">${['all', ...S.months].map((p) => `<option value="${p}" ${p === at.period ? 'selected' : ''}>${p === 'all' ? '全部月份' : p.slice(0, 4) + '年' + Number(p.slice(5)) + '月'}</option>`).join('')}</select></label>`;
      gate.insertAdjacentHTML(
        'beforeend',
        `<div class="tjSub" data-view="${at.view}"><div><strong>${viewLabel(at.view)}</strong><span>${range(at.period)} <em>${fmt(total(at.period))} 条原笺</em></span></div>${tools}</div>`
      );
    }
  }
  function show(section, period = at.period) {
    const key = route(section, period);
    if (key === at.key && tab === 6 && !pane.open) return;
    JMNav.visit(key);
  }
  function openDuel(i, j) {
    if (!seats.has(i) || !seats.has(j) || i === j) return;
    show(duelKey(i, j), tab === 6 ? at.period : 'all');
  }
  function mount(root) {
    grid.className = 'tjPage';
    grid.innerHTML = '<div id="tjBody"></div>';
    const stage = grid.firstElementChild;
    if (at.view === 'gazette') return JMNews.mount(stage,at.key);
    if (at.view === 'duel') window.JMDuel.mount(stage, at.period, at.left, at.right);
    if (at.view === 'ledger') ledger(stage);
    if (at.view === 'peaks') window.JMPeaks.mount(stage, at.period, at.mode);
    if (at.view === 'guess') window.JMGuess.mount(stage);
    const unassigned = S.periods[at.period].rows.reduce(
      (n, r) => n + (r.rooms.find(([id]) => !id)?.[1] || 0),
      0
    );
    grid.insertAdjacentHTML(
      'beforeend',
      `<details class="tjLegend"><summary>榜单怎么算　·　统计到 ${S.end.replaceAll('-', '.')}</summary>
     <p>每条弹幕记作一条原笺。同一条收进好几卷，只记一次。若当真连说三遍，照记三条。</p>
     <p>本期统计 ${seats.size} 位门人，观微执笔，不入此榜。日期按北京时间算。房间改名仍按原房号合计，未题名的房间用代号区分。${unassigned ? '本期有 ' + fmt(unassigned) + ' 条缺少房号，计入原笺总数，不计房间数和同游。' : ''}</p>
     <p>各卷所记时段和房间不同，首尾两月未必齐全。当月没有原笺的门人不入月榜。同分并列。题名与观微朱批皆为戏作，数字只说明谁在何时何处留过多少话。</p></details>`
    );
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tj-go],button[data-ming],button[data-duel-with]');
    if (!b) return;
    if (b.hasAttribute('data-ming')) {
      const i = +b.dataset.ming;
      if (seats.has(i)) window.JMMing.open(i);
    } else if (b.hasAttribute('data-duel-with')) {
      const i = +b.dataset.duelWith;
      const other = { 0: 1, 1: 0, 3: 4, 4: 3, 5: 6, 6: 5, 8: 9, 9: 8, 12: 1, 17: 5, 18: 19, 19: 18, 20: 21, 21: 20 }[i] ?? 0;
      openDuel(i, other);
    } else if (parse(b.dataset.tjGo)) JMNav.visit(b.dataset.tjGo);
  });
  gate.addEventListener('change', (e) => {
    if (e.target.id === 'tjPeriod') show(at.key.replace(/-\d{6}$/, ''), e.target.value);
  });
  window.JMTian = {
    honor,
    room,
    place,
    roomTitle,
    rooms: roomInfo,
    fmt,
    ranks,
    boards,
    ranking,
    range,
    periodName,
    percent,
    matches: (key) => !!parse(key),
    key: () => at.key,
    period: () => tab === 6 ? at.period : 'all',
    setup,
    extra,
    mount,
    duel: openDuel,
    show,
    has: (i) => seats.has(i)
  };

  function caption(r, b) {
    const [id, count] = favorite(r) || ['', 0];
    switch (b.id) {
      case 'heart':
        return room(id) + ' ' + fmt(count) + ' 条';
      case 'journey':
        return '常去 ' + room(id);
      case 'days':
        return '共 ' + fmt(r.total) + ' 条';
      case 'burst':
        return r.day?.slice(5).replace('-', ' 月 ') + ' 日';
      case 'night':
        return '凌晨占 ' + percent(r.night / r.total);
      case 'brief':
        return '共 ' + fmt(r.chars) + ' 字';
      case 'gold':
        return '共 ' + fmt(r.total) + ' 条原笺';
      default:
        return room(id) + ' · ' + percent(count / r.total);
    }
  }
  const face = (i) =>
    `<img src="${esc(jmAsset(people[i].face))}" alt="" width="38" height="38" loading="lazy" decoding="async">`;
  function ledger(root) {
    const { period, board: b } = at,
      list = ranking(b, period);
    const first = list[0],
      ties = list.filter((x) => x.rank === 1);
    const tabs = boards
      .map(
        (x, k) =>
          `<button data-tj-go="${route(ledgerKey(x), period)}" aria-pressed="${x === b}"><b>${x.title}</b><small>${x.caption}</small></button>`
      )
      .join('');
    root.innerHTML = `<div class="tjBoards" role="group" aria-label="万言簿八榜">${tabs}</div>
    <div class="tjRule"><b>${b.title}</b>${b.detail} <span>点门人看命簿</span></div>`;
    if (!first) {
      root.insertAdjacentHTML('beforeend', '<p>本月尚无可比记录。</p>');
      return;
    }
    const hero = first.i;
    const feature = `<aside class="tjChampion">
    <div class="tjCrowner">${pic(hero)}<span>${ties.length > 1 ? '并列' : ''}榜首</span>
      <div><small>${esc(honor(hero).name)}</small><h2>${esc(name(hero))}</h2><strong>${first.value}</strong></div>
    </div>
    <div class="tjPraise"><b>观微朱批</b><p>${esc(honor(hero).comment)}</p>
    <div><button class="tjBtn primary" data-ming="${hero}">看命簿 ${icon('arrow')}</button><button class="tjBtn" data-duel-with="${hero}">与人斗法</button></div></div></aside>`;
    const bars = list
      .map(({ i, row, rank, n, value: label }) => {
        const pct = b.id === 'brief' ? (n ? (first.n / n) * 100 : 100) : first.n ? (n / first.n) * 100 : 0;
        return `<div class="tjRow" data-podium="${rank <= 3 ? rank : 0}">
      <button data-ming="${i}" class="tjPerson"><span class="tjNo">${String(rank).padStart(2, '0')}</span>${face(i)}
        <span class="tjWho"><b>${esc(name(i))}</b><small>${esc(caption(row, b))}</small></span>
        <span class="tjScale" aria-hidden="true"><i style="width:${pct}%"></i></span>
        <strong>${label}</strong></button>
      <button class="tjPick" data-duel-with="${i}" aria-label="邀${esc(name(i))}斗法">斗法</button></div>`;
      })
      .join('');
    root.insertAdjacentHTML(
      'beforeend',
      `<div class="tjLedger">${feature}<section aria-label="${b.title}排名" class="tjRoll">${bars}</section></div>`
    );
  }
})();

;
/* scripts/calendar.js */
// 天机命簿只读站内全期汇总。月图与日历联动，其他榜目始终为全期口径。
(() => {
  const allowed = (i) => Number.isInteger(i) && i >= 0 && i !== 2;
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (n) => JMTian.fmt(n);
  const ratio = (a, b) => (b ? (a * 100) / b : 0);
  const pct = (a, b) => (a && ratio(a, b) < 0.1 ? '不足 0.1%' : ratio(a, b).toFixed(1) + '%');
  const hours = '子丑寅卯辰巳午未申酉戌亥';
  const names = [
    '夜半',
    '鸡鸣',
    '平旦',
    '日出',
    '食时',
    '隅中',
    '日中',
    '日昳',
    '晡时',
    '日入',
    '黄昏',
    '人定'
  ];
  const time = (k) => pad((2 * k + 23) % 24) + ':00–' + pad(2 * k) + ':59';
  const chineseMonth = (key) => key.slice(0, 4) + '年' + Number(key.slice(5)) + '月';
  const monthDate = (day) => Number(day.slice(5, 7)) + '月' + Number(day.slice(8)) + '日';
  const sections = [
    ['top', '卷首'],
    ['month', '月历'],
    ['watch', '时辰'],
    ['rooms', '房间'],
    ['words', '口头禅'],
    ['ranks', '荣誉']
  ];
  const title = (name, desc = '') =>
    `<div class="mbTitle"><h3>${name}</h3>${desc ? `<small>${desc}</small>` : ''}</div>`;

  function portrait(p, row, roster, data) {
    const medal = JMTian.honor(p.i);
    const avg = row.active ? Math.round(row.total / row.active) : 0;
    const length = row.total ? (row.chars / row.total).toFixed(2) : '0';
    const facts = [
      ['原笺总数', fmt(row.total), '条'],
      ['活跃天数', fmt(row.active), '天'],
      ['到访房间', fmt(row.rooms.filter(([id]) => id).length), '间'],
      ['单日最多', fmt(row.peak), '条']
    ];
    const count = `<div class="mbFacts">${facts
      .map(([label, n, unit]) => `<div><span>${label}</span><b>${n}</b> ${unit}</div>`)
      .join('')}</div>`;
    return `<div class="mbTop" data-mb-section="top" tabindex="-1">
      <div class="mbBar"><span>全期 <span>${esc(JMTian.range('all'))}</span></span>
      <select data-mb-person aria-label="切换门人">
        <option selected disabled value="">换门人</option>
        ${roster.map(({ i }) => `<option value="${i}" ${i === p.i ? 'disabled' : ''}>${esc(people[i].title)}${i === p.i ? ' · 本卷' : ''}</option>`).join('')}
      </select></div>
      <div class="mbFront">
        <div class="mbPortrait" aria-hidden="true">${pic(p.i)}</div>
        <div class="mbName"><div><h2>${esc(p.title)}</h2><strong>${esc(medal.name)}</strong></div>
          <p>${esc(p.pos)} <span>昵称 ${esc(p.n)}</span></p>
        </div>
        <div class="mbDoors"><button class="tjBtn" data-person="${p.i}">人物小传 ↗</button>
        <button class="tjBtn primary" data-duel-with="${p.i}">入擂斗法 ${icon('arrow')}</button></div>
        <div class="mbRed"><b>观微朱批</b><p>${esc(medal.comment)}</p>${JMRead.highlight('member-' + p.uid)}</div>
      </div>
      ${count}
      <p class="mbRecord">${row.day ? `${esc(monthDate(row.day))}的原笺最多。` : ''}按活跃天数算，日均 <b>${fmt(avg)}</b>&nbsp;条，每条平均 <b>${length}</b>&nbsp;字。语录阁选录 <b>${fmt(row.picks)}</b>&nbsp;条。</p>
      <small class="mbDetail">每条弹幕记作一条原笺。全期共 ${fmt(row.chars)} 字，空格和换行不计。</small>
    </div>`;
  }

  function trend(months, selected) {
    const max = Math.max(1, ...months.map((m) => m.total));
    const y = (n) => (100 - (n * 100) / max).toFixed(2);
    const path = months.map((m, k) => (k ? 'L' : 'M') + (k * 100 + 50) + ',' + y(m.total)).join(' ');
    const width = months.length * 100;
    return `<div class="mbPlot" role="group" aria-label="各月原笺数，选月查看日历"><div style="--cols:${months.length}">
      <div class="mbPlotArea" aria-hidden="true"><svg viewBox="0 0 ${width} 100" preserveAspectRatio="none">
        <defs><linearGradient id="mbMist" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#78eacf" stop-opacity=".4"/><stop offset="1" stop-color="#78eacf" stop-opacity=".02"/></linearGradient></defs>
        <path d="${path} L${width - 50} 100 H50 Z" fill="url(#mbMist)"/>
        <path d="${path}" stroke="#82dcc1" vector-effect="non-scaling-stroke" stroke-width="2" fill="none" stroke-linejoin="round"/>
      </svg></div>
      ${months
        .map(
          (
            m,
            k
          ) => `<button data-mb-month="${k}" aria-pressed="${k === selected}" aria-label="${chineseMonth(m.key)}，${fmt(m.total)} 条">
        <span class="mbPlotMark"><i style="top:${y(m.total)}%"><b>${fmt(m.total)}</b></i></span>
        <span class="mbAxis">${+m.key.slice(5)}月</span>
      </button>`
        )
        .join('')}
    </div></div>`;
  }

  function monthInfo(m, start, end) {
    const first = start.startsWith(m.key) ? +start.slice(8) : 1;
    const last = end.startsWith(m.key) ? +end.slice(8) : m.length;
    return `<div><b>${chineseMonth(m.key)}</b> · ${first}–${last} 日</div>
      <p>${m.peak ? `${m.active} 天共留下 ${fmt(m.total)} 条原笺。<time datetime="${m.best}">${monthDate(m.best)}</time>最多，有 ${fmt(m.peak)} 条。` : '本月未见原笺。'}</p>`;
  }

  function monthData(data, i) {
    const days = data.days[i] || {};
    return data.months.map((key) => {
      const [year, month] = key.split('-').map(Number);
      const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
      const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
      const dates = Array.from({ length }, (_, j) => key + '-' + pad(j + 1));
      const visible = dates.filter((d) => d >= data.start && d <= data.end);
      const best = visible.reduce((a, b) => ((days[b] || 0) > (days[a] || 0) ? b : a));
      const active = visible.filter((d) => days[d]).length;
      const total = visible.reduce((n, d) => n + (days[d] || 0), 0);
      return { key, dates, length, offset, best, active, total, peak: days[best] || 0 };
    });
  }

  function dayInfo(day, n, total) {
    return `<time datetime="${day}">${monthDate(day)}</time><b>${fmt(n)} 条</b>
      <span>${n ? '占当月 ' + pct(n, total) : '未见原笺'}</span>`;
  }

  function monthGrid(months, k, data, row) {
    const m = months[k],
      days = data.days[row.i] || {};
    const dates = m.dates.map((day, j) => {
      if (day < data.start || day > data.end) return `<span class="mbOff" aria-hidden="true">${j + 1}</span>`;
      const n = days[day] || 0;
      const level = n ? Math.max(1, Math.ceil(Math.sqrt(n / Math.max(row.peak, 1)) * 4)) : 0;
      return `<button data-mb-day="${day}" data-level="${level}" aria-label="${day}，${fmt(n)} 条" aria-pressed="${m.best === day}">${j + 1}</button>`;
    });
    return `<div class="mbMonthTools"><button data-mb-turn="-1" aria-label="上一月" ${!k ? 'disabled' : ''}>${icon('chevron')}</button>
      <strong>${chineseMonth(m.key)}</strong>
      <button data-mb-turn="1" aria-label="下一月" ${k === months.length - 1 ? 'disabled' : ''}>${icon('chevron')}</button></div>
      <div class="mbDates" role="group" aria-label="按日查阅原笺数">
        ${[...'一二三四五六日'].map((d) => `<span>${d}</span>`).join('')}
        ${'<i aria-hidden="true"></i>'.repeat(m.offset)}${dates.join('')}
      </div>
      <div class="mbDayInfo" role="status">${dayInfo(m.best, m.peak, m.total)}</div>
      <div class="mbLegend"><span>少</span>${[0, 1, 2, 3, 4].map((k) => `<i data-level="${k}"></i>`).join('')}<span>多</span><small>斜纹为收录期外</small></div>`;
  }

  function timeInfo(k, n, total) {
    return `<strong>${hours[k]}时 · ${names[k]}</strong><span>${time(k)}</span>
      <b>${fmt(n)} 条</b><span>${pct(n, total)}</span>`;
  }

  function clock(row) {
    const peak = Math.max(...row.watch);
    const top = row.watch.indexOf(peak);
    const xy = (k, r) => {
      const t = (k * Math.PI) / 6;
      return [(160 + r * Math.sin(t)).toFixed(2), (160 - r * Math.cos(t)).toFixed(2)];
    };
    const ticks = Array.from(
      { length: 60 },
      (_, k) => `M${xy(k / 5, 115)} L${xy(k / 5, k % 5 ? 111 : 107)}`
    ).join(' ');
    const bins = row.watch
      .map((n, k) => {
        const r = 74 + (30 * n) / Math.max(1, peak);
        return `<path data-mb-arc="${k}" class="${k === top ? 'mbActive' : ''}" d="M${xy(k - 0.46, 74)} L${xy(k - 0.46, r)} A${r} ${r} 0 0 1 ${xy(k + 0.46, r)} L${xy(k + 0.46, 74)} A74 74 0 0 0 ${xy(k - 0.46, 74)} Z"/>`;
      })
      .join('');
    return `<div class="mbClock" role="group" aria-label="点选各时辰，查看原笺数">
      <svg viewBox="0 0 320 320" aria-hidden="true">
        <circle cx="160" cy="160" r="138" stroke="#dcc9935c" fill="none"/>
        <circle cx="160" cy="160" r="69" stroke="#dcba8099" fill="#0b2225"/>
        <path d="${ticks}" stroke="#e6c188b5"/>
        ${bins}
      </svg>
      ${row.watch
        .map((n, k) => {
          const [x, y] = xy(k, 137);
          return `<button data-mb-time="${k}" style="left:${x / 3.2}%;top:${y / 3.2}%" aria-label="${hours[k]}时，${time(k)}，${fmt(n)} 条" aria-pressed="${k === top}">${hours[k]}</button>`;
        })
        .join('')}
      <div class="mbClockInfo" role="status">${timeInfo(top, peak, row.total)}</div>
    </div>
    <p class="mbWatchLead">${hours[top]}时的原笺最多。从零点到清晨六点前共 <b>${fmt(row.night)}</b> 条，占全期 ${pct(row.night, row.total)}。</p>
    <details><summary>十二时辰明细</summary><div class="mbTimes">${row.watch
      .map((n, k) => `<div><b>${hours[k]}时</b><span>${time(k)}</span><span>${fmt(n)} 条</span></div>`)
      .join('')}</div></details>`;
  }

  const pageSize = 5;
  function roomPage(row, data, query, page = 0) {
    const terms = jmTerms(query);
    const found = row.rooms.flatMap(([id, n], k) => {
      const name = id ? JMTian.room(id) || data.rooms[id] || id : '房号未录';
      const original = id ? data.rooms[id] || '' : '';
      return !jmMatches(norm([id, name, original, JMTian.place(id)].join(' ')).replaceAll(' ', ''), terms)
        ? []
        : [{ id, n, name, original, number: k + 1 }];
    });
    if (!found.length) return '<p class="mbBlank" role="status">未找到此房间，试试房号或别称。</p>';
    const from = page * pageSize;
    const end = Math.min(found.length, from + pageSize);
    const lines = found.slice(from, end).map(({ id, n, name, original, number }) => {
      const detail = !id
        ? '原档未记房号，不计入房间数'
        : original === '其他房间'
          ? '此处以代号列入统计，隐去房名和房号。'
          : (original && name !== original ? esc(original) + ' · ' : '') + '房号 ' + esc(id);
      return `<details><summary><span>${number}</span><b>${esc(name)}</b><span>${fmt(n)} 条</span><em>${pct(n, row.total)}</em></summary>
        <div>${detail} ${window.JMPeaks?.has(id) ? `<button class="jmPeakRead" data-peak-book="${esc(id)}">读小志 →</button>` : ''}</div></details>
        <div class="mbTrack" aria-hidden="true"><i style="width:${ratio(n, row.total)}%"></i></div>`;
    });
    return `<div class="mbRoomRows">${lines.join('')}</div>
      ${
        found.length > pageSize
          ? `<div class="mbPaging">
        <button data-mb-page="${page - 1}" ${!page ? 'disabled' : ''}>‹ 上页</button>
        <span role="status">${from + 1}–${end} / ${found.length}</span>
        <button data-mb-page="${page + 1}" ${end === found.length ? 'disabled' : ''}>下页 ›</button>
      </div>`
          : ''
      }`;
  }

  function rooms(row, data) {
    const known = row.rooms.filter(([id]) => id);
    const first = known[0];
    const hint = first
      ? `在<b>${esc(JMTian.room(first[0]) || data.rooms[first[0]] || first[0])}</b>留下的原笺最多，占全期 ${pct(first[1], row.total)}。`
      : '';
    return `<p>${hint}点房名看详情。</p>
      ${row.rooms.length > pageSize ? '<input type="search" data-mb-find aria-label="按房号、房名或别称搜索" placeholder="搜房号、房名或别称" autocomplete="off">' : ''}
      <div data-mb-rooms>${roomPage(row, data, '')}</div>`;
  }

  // 圈词是编者挑的梗，次数仍逐项查原汇总，不能与按频次排的常用词混作一榜。
  const marked = {
    0: '隐身 咖啡 小狗 汪汪',
    1: '宝宝 主人 小狗 深情',
    3: '改名 咖啡 隐身 杰学',
    4: '我在 房管 老婆 杰哥',
    5: '师傅 祖师 咖啡 我命令你',
    6: '嘿嘿 呜呜 咖啡 Jered',
    7: '亲密度 Jered 杰哥 师傅',
    8: '宝宝 串子 心疼 主人',
    9: '改名 房管 汪汪 我命令你',
    10: '皇帝 乖乖 安排 跳舞',
    11: '开心 吃饭 没问题 还行',
    12: '杰哥 师傅 深情 Jered',
    13: '开心 点歌 师傅 汪汪',
    14: '宝宝 爱你 师傅 再见',
    15: '我在 666 串子 师傅',
    16: '开心 串子 爱你 鱼翅',
    17: '火箭 主人 改名 小狗',
    18: '苏州 小田 杰哥 谢彬',
    19: '杰学 瓜子 师傅 小田',
    20: '小冉 电玩 充电宝 开庭',
    21: '小冉 喵喵喵 主人 改名'
  };
  function aliases(p, total) {
    const names = new Map();
    const seen = (window.JMStats.aliases?.[p.i] || []).slice().sort((a, b) => a[1].localeCompare(b[1]));
    for (const [name, first, last, n] of seen) {
      if (names.has(name)) continue;
      const until = last.slice(0, 4) === first.slice(0, 4) ? last.slice(5) : last;
      const slip = name !== p.n && JMRead.nameSlip(p, name);
      names.set(
        name,
        `<li>${esc(name)}<small>${name === p.n ? '现名 · ' : ''}${esc(first)}${last === first ? '' : ` 至 <time datetime="${esc(last)}">${esc(until)}</time>`} · <span>${fmt(n)} 条</span></small>` +
          (slip ? '<details class="jrProof mbSlip">' + JMRead.proofSummary('查看原笺', 1) + slip + '</details>' : '') + '</li>'
      );
    }
    for (const name of p.old)
      if (!names.has(name)) {
        names.set(name, `<li>${esc(name)}${seen.length ? '<small>名录收录</small>' : ''}</li>`);
      }
    const rows = [...names.values()];
    const more =
      rows.length > 4
        ? `<details><summary>再看 ${rows.length - 4} 个昵称</summary><ol>${rows.slice(4).join('')}</ol></details>`
        : '';
    const tagged = seen.reduce((sum, item) => sum + item[3], 0);
    return (
      title('曾用名', seen.length ? '收录期内的昵称' : '名录收录') +
      (seen.length ? '<small>按各个名字初见于原笺的日期排列。几个名字可能同时出现，不能据此推断改名日期。</small>' : '') +
      (tagged && tagged < total ? `<small>仅列部分公开昵称，合计 ${fmt(tagged)} 条。</small>` : '') +
      (rows.length ? `<ol>${rows.slice(0, 4).join('')}</ol>${more}` : '<p>名录未记曾用名。</p>')
    );
  }
  function words(p, row) {
    const flags = (marked[p.i] || '').split(' ');
    const picks = flags.map((f) => row.words.find(([word]) => word === f)).filter(Boolean);
    const chips = (items) => items.map(([word, n]) => `<span>${esc(word)}<b>${fmt(n)} 条</b></span>`).join('');
    return `<div class="mbWords"><div>
      ${picks.length ? `${title('观微圈词', '挑几个有趣的词')}<div class="mbChips mbMarked">${chips(picks)}</div>` : ''}
      ${title('常挂嘴边', '全期口头禅')}
      <div class="mbChips">${chips(row.words.slice(0, 8)) || '<p>这一卷还没找到常说的词。</p>'}</div>
      ${
        row.words.length > 8
          ? `<details><summary>再看其余 ${row.words.length - 8} 个词</summary>
      <div class="mbChips" tabindex="0" aria-label="其余常用词">${chips(row.words.slice(8))}</div></details>`
          : ''
      }
      <small class="mbDetail">这里只数预先挑出的词。比如一条原笺里写了三声「晚安」，也只算一条。</small>
    </div><div>
      ${aliases(p, row.total)}
    </div></div>`;
  }

  function ranks(i, count) {
    return `${title('八榜留名', '全期 · ' + count + ' 人参榜')}
      <div class="mbRanks">${JMTian.ranks(i)
        .map(
          ({ rank, title, value }) =>
            `<div class="${rank <= 3 ? 'mbTopRank' : ''}"><small>${esc(title)}</small><strong>第 ${rank} 名</strong><span>${esc(value)}</span></div>`
        )
        .join('')}</div>
      <div class="mbEnd"><button class="tjBtn" data-tj-go="ledger">看全榜 ↗</button>
        <button class="tjBtn" data-mb-to="top">回卷首 ↑</button>
        <button class="tjBtn primary" data-duel-with="${i}">入擂斗法 ${icon('arrow')}</button>
      </div>`;
  }

  function open(i, replace = false) {
    const data = window.JMStats;
    if (!allowed(i) || !data || !window.JMTian) return;
    const roster = data.periods.all.rows.filter((r) => allowed(r.i));
    const row = roster.find((r) => r.i === i);
    if (!row) return;
    const p = people[i];
    const months = monthData(data, i);
    const entryMonth = data.months.indexOf(JMTian.period());
    let selected = entryMonth >= 0 ? entryMonth : months.length - 1;
    const html = `<div class="jmMing" data-mb="${i}">
      ${portrait(p, row, roster, data)}
      <div class="mbLinks" role="group" aria-label="命簿各卷">${sections
        .map(([key, label]) => `<button data-mb-to="${key}">${label}</button>`)
        .join('')}</div>
      <div class="mbBody">
        <section data-mb-section="month" tabindex="-1" class="mbCard mbMonth">
          <div class="mbTrend">${title('月间起落', '原笺数 · 条')}
            <p>选月份翻日历，点日期看原笺数。</p>
            ${trend(months, selected)}
            <div class="mbMonthly" role="status">${monthInfo(months[selected], data.start, data.end)}</div>
          </div>
          <div class="mbCalendar">${monthGrid(months, selected, data, row)}</div>
        </section>
        <div class="mbPair">
          <section data-mb-section="watch" tabindex="-1" class="mbCard">
            ${title('十二时辰', '点时辰看全期分布')}${clock(row)}
          </section>
          <section data-mb-section="rooms" tabindex="-1" class="mbCard">
            ${title('房间分布', '全期 · ' + row.rooms.filter(([id]) => id).length + ' 间')}${rooms(row, data)}
          </section>
        </div>
        <section data-mb-section="words" tabindex="-1" class="mbCard">${words(p, row)}</section>
        <section data-mb-section="ranks" tabindex="-1" class="mbCard">${ranks(i, roster.length)}</section>
      </div>
    </div>`;
    focusId = -1;
    openPane(html, '天机命簿', replace, 'ming-' + p.uid);
    // 事件绑在本卷根节点，进小传再返回时保留所选月份、时辰和房间。
    const root = inner.querySelector('.jmMing');
    const find = (s) => root.querySelector(s);
    const select = find('[data-mb-person]');
    select.onchange = () => {
      const next = select.value;
      if (next) {
        open(Number(next), true);
        inner.querySelector('[data-mb-person]')?.focus({ preventScroll: true });
      }
    };
    const plot = find('.mbPlot');
    plot.scrollLeft = plot.scrollWidth;
    const choose = (selector, active) => {
      root.querySelectorAll(selector).forEach((b) => b.setAttribute('aria-pressed', b === active));
    };
    function pickMonth(k, step) {
      if (!months[k]) return;
      selected = k;
      const point = find(`[data-mb-month="${k}"]`);
      choose('[data-mb-month]', point);
      plot.scrollLeft = point.offsetLeft - (plot.clientWidth - point.offsetWidth) / 2;
      find('.mbMonthly').innerHTML = monthInfo(months[k], data.start, data.end);
      find('.mbCalendar').innerHTML = monthGrid(months, k, data, row);
      if (step) {
        const same = find(`[data-mb-turn="${step}"]:enabled`);
        (same || find('[data-mb-turn]:enabled'))?.focus({ preventScroll: true });
      }
    }
    function pickTime(k) {
      choose('[data-mb-time]', find(`[data-mb-time="${k}"]`));
      root
        .querySelectorAll('[data-mb-arc]')
        .forEach((a) => a.classList.toggle('mbActive', +a.dataset.mbArc === k));
      find('.mbClockInfo').innerHTML = timeInfo(k, row.watch[k], row.total);
    }
    const search = find('[data-mb-find]');
    const resetRooms = (page) => {
      find('[data-mb-rooms]').innerHTML = roomPage(row, data, search?.value || '', page);
    };
    if (search) search.oninput = () => resetRooms(0);
    root.addEventListener('click', (event) => {
      const b = event.target.closest('button,[data-mb-arc]');
      if (!b) return;
      const d = b.dataset;
      if ('mbMonth' in d) pickMonth(+d.mbMonth);
      if ('mbTurn' in d) pickMonth(selected + Number(d.mbTurn), d.mbTurn);
      if ('mbDay' in d) {
        choose('[data-mb-day]', b);
        const info = find('.mbDayInfo');
        info.innerHTML = dayInfo(d.mbDay, data.days[i]?.[d.mbDay] || 0, months[selected].total);
        const hidden = info.getBoundingClientRect().bottom - inner.getBoundingClientRect().bottom;
        if (hidden > 0) inner.scrollTop += hidden + 12;
      }
      if ('mbTime' in d || 'mbArc' in d) pickTime(+(d.mbTime ?? d.mbArc));
      if ('mbPage' in d) {
        const side = b === find('.mbPaging button') ? 'first-child' : 'last-child';
        resetRooms(+d.mbPage);
        const same = find('.mbPaging button:' + side + ':enabled');
        (same || find('.mbPaging button:enabled'))?.focus({ preventScroll: true });
      }
      if ('mbTo' in d) {
        const target = find(`[data-mb-section="${d.mbTo}"]`);
        target.focus({ preventScroll: true });
        const offset = d.mbTo === 'top' ? 0 : find('.mbLinks').offsetHeight + 10;
        inner.scrollTop += target.getBoundingClientRect().top - inner.getBoundingClientRect().top - offset;
      }
    });
    root.addEventListener('keydown', (event) => {
      const b = event.target.closest('[data-mb-day],[data-mb-month],[data-mb-time]');
      if (!b || event.altKey || event.ctrlKey || event.metaKey) return;
      const day = 'mbDay' in b.dataset;
      const clock = 'mbTime' in b.dataset;
      const stride = day ? 7 : 1;
      const shift = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -stride, ArrowDown: stride }[event.key];
      if (!shift) return;
      event.preventDefault();
      event.stopPropagation();
      const items = [
        ...root.querySelectorAll(day ? '[data-mb-day]' : clock ? '[data-mb-time]' : '[data-mb-month]')
      ];
      const next = items.indexOf(b) + shift;
      const target = items[clock ? (next + 12) % 12 : next];
      if (target) {
        target.focus({ preventScroll: true });
        target.click();
      }
    });
  }
  window.JMMing = { open };
})();

;
/* scripts/duel.js */
// 两席对读。只取公开的月度汇总，网页与战帖共用一份判词和算表。
(() => {
  'use strict';
  const east = 5,
    west = 6;
  const fmt = (n) => JMTian.fmt(n);
  const room = (id) => String(JMTian.room(String(id)) || JMStats.rooms[id] || id);
  const pairKey = (a, b) => (a < b ? a + '/' + b : b + '/' + a);
  const lines = {
    0: '杰哥披上隐身衣，特意敲锣知会一声',
    1: '罡哥五色幡一挥，五道分身抢着认领第一深情',
    3: '烟皇添了半炉香，怕风吹冷渡头那盏灯',
    4: '温华抱剑立在楼前，连剑穗都快垂成一个问号',
    5: '阿绿一展令旗，传功堂连夜加印三百份讲义',
    6: 'CS哥提尺巡视，连檐下的小写字母都站直了',
    7: '小火龙举螺传音，西域还没天亮就下了晚课',
    8: '牛汁哥醒木一拍，满座先把祖师请回讲台',
    9: '小畅吹了三声哨，山门内外齐齐竖起耳朵',
    10: '张震岳敲响点名钟，山上五头鹿各应了一声',
    11: '半梦道人连摇金铃，梦里都在催祖师讲下一章',
    12: '一哥把外门的课听了个遍，顺手誊了一份内门讲义',
    13: '阿东祭出罗盘，千山万水走得，山门口偏要开导航',
    14: '雪绒拄帚等风，叶子还没落，扫地的架势已摆齐',
    15: '御纸道人放出飞笺，半路折回来补了个落款',
    16: '塞克斯祭出鎏金净尘帚，身后两院落叶闻风而起',
    17: '苏少算盘一响，账房先给看热闹的也编了个号',
    18: '苏州哥布下七星阵，特意把过生辰的请到下风口',
    19: '帅宝羽扇一摇，满座密谋连山下卖瓜子的都听清了',
    20: '隐灾才拍一下醒木，四面山头各交来一份供词',
    21: '充电宝仰起下巴，猫铃还没响，隔壁的猫先来排队了',
    22: '奶嘴一声早上好，报午时的锣生生停在了半空',
    23: '泰妍拱手说初次见面，对面的招式已经替人报了三遍',
    24: '聚拢打完最后一更，顺手又把头一更接了',
    25: '爱宝放飞一只报信的燕子，自己抢在燕子前头到家'
  };
  const duets = {
    '22/24': [
      '一位要退休，一位说散伙。',
      '奶嘴把糯香坞的钥匙交给聚拢。半夜又来敲门。聚拢问，落下什么了？奶嘴说，你把钥匙递出来，我得开门打卡。'
    ],
    '22/23': [
      '五枚惊叹号，隔日过一关。',
      '奶嘴怕那五道急令在路上走散，特意拿书名号一左一右护送。到了泰妍手上，他一数，五个都到了。两位护卫请回。'
    ],
    '23/25': [
      '新燕衔书至，旁边坐故人。',
      '爱宝说要去成亲，泰妍替他誊了张请帖。爱宝说自己出门都报备过，泰妍又替他誊了一张。两回都只用六秒。观微说，这手可真熟。泰妍一抬头，谁跟谁熟？'
    ],
    '18/19': [
      '一人掌灯，一人掌扇。',
      '苏州哥请帅宝照看七星灯。帅宝苦笑，你再仔细瞧瞧我手里拿的是什么。'
    ],
    '20/21': [
      '醒木催人起，猫铃催人眠。',
      '隐灾问充电宝服不服。充电宝指指枕月亭，只请他往旁边让半步。小冉还没看见我举爪呢。'
    ],
    '5/6': [
      '阿绿胜在千言万语，CS胜在一心一意。',
      '二人争执三日，未分高下。暖妹登堂，只说了一句「今天不播」，二人同时闭关。'
    ],
    '0/1': [
      '祖师才动念，五影已争先。',
      '杰哥只说了半句想念，罡哥五道分身已各接一句。族长听完沉吟半晌，悄悄把其中两句抄走了。'
    ],
    '0/5': [
      '祖师还在断句，阿绿已经开班。',
      '杰哥写了个开头便去等晚霞。待他回来，阿绿的弟子连这处留白都讲到了第三层。'
    ],
    '0/6': [
      '一人低头递帖，一字抬头过关。',
      '杰哥低头递上新经。CS哥一尺拦住，旁的都好商量，Jered 头一个字母得先站起来。'
    ],
    '0/9': [
      '一声来问道，三响便登堂。',
      '杰哥教小畅用心听。小畅依言吹哨三声，山下没听见，祖师倒隔着三道山门应了。'
    ],
    '0/11': [
      '一卷还无字，三更又响铃。',
      '杰哥把无字天书递给半梦道人，原想躲过今夜一课。半梦翻到背面，问这处留白明日几时讲。'
    ],
    '0/17': [
      '祖师无字传经，苏少有账可查。',
      '经书翻到最后，苏少算出纸墨分文未用。账房却多了两笔，一杯咖啡，和又一杯咖啡。'
    ],
    '3/4': [
      '炉中留一炷，楼下立三更。',
      '烟皇怕灯灭，温华怕楼空。守夜的更夫收了梆子，交代道「这两位若都回去了，再来叫我」。'
    ],
    '5/17': [
      '令箭飞得快，算盘追得紧。',
      '阿绿在倾云阙前连发四令，苏少拨了四颗算珠。堂主问算什么，苏少递来一张单子。传令的马，草料钱得另算。'
    ],
    '6/17': [
      '戒尺量字，算盘量银。',
      'CS哥查到一处笔误，苏少拨回一颗算珠。暖妹一开门，两人齐把手里的东西藏到了背后。'
    ],
    '7/13': [
      '螺声传万里，罗盘转三圈。',
      '小火龙人在西域，传音螺一响，阿东立刻指明方位。众人随他走了两步，到了山门口的驿站。'
    ],
    '8/11': [
      '醒木刚落桌，金铃已催更。',
      '一位请祖师上座，一位问下卷何时开讲。祖师坐在两人中间，终于懂了什么叫左右为难。'
    ],
    '11/12': [
      '内门催下卷，外门有全篇。',
      '半梦道人来问下一课，一哥谦称自己只是外门弟子。说罢从袖中取出下卷，附带三页眉批。'
    ],
    '14/16': ['一柄闻风，一柄鎏金。', '雪绒问金帚比旧帚强在哪儿。塞克斯指了指东院，又指了指西院。雪绒点头道，果然厉害，一人能顶两人使。']
  };

  function ruling(a, b, met, period) {
    const key = pairKey(a.i, b.i);
    if (key === '5/6' && period !== 'all')
      return ['传功堂翻出旧卷，戒律堂请来人证。', duets[key][1]];
    if (duets[key]) return duets[key];
    let punch;
    if (!a.total || !b.total) punch = '这段时间有人没发言，裁判先喝口茶。';
    else if (!met.count) punch = '两人各摆一座擂，送信的先跑断了腿。';
    else if (a.rooms[0]?.[0] && a.rooms[0][0] === b.rooms[0]?.[0])
      punch = '绕了半天江湖，常坐的竟是同一张茶桌。';
    else if (a.active === b.active) punch = '出勤簿上分不出高下，掌门只好查字迹。';
    else if ((a.active - b.active) * (a.total - b.total) < 0)
      punch = '一位来得勤，一位说得多。观微讨了双份笔墨钱。';
    else if (a.day && a.day === b.day) punch = '两位赶在同一天开讲，观微只得左右开弓。';
    else if (a.night + b.night > (a.total + b.total) / 4) punch = '夜话占了四分之一还多，判官先告个瞌睡假。';
    else
      punch = [
        '这场没伤刀剑，倒是写秃了三支笔。',
        '擂主还没定，抄书的先求饶。',
        '一招还未分胜负，门票已卖到下回。'
      ][(a.i + b.i) % 3];
    const [first, last] = [a.i, b.i].sort((x, y) => x - y);
    return [
      punch,
      `${lines[first] || people[first].title + '携帖登坛'}。${lines[last] || people[last].title + '拱手接招'}。`
    ];
  }

  function report(period, left, right) {
    const sheet = JMStats.periods[period];
    const seats = JMStats.periods.all.rows
      .map((r) => r.i)
      .filter((i) => i !== 2 && people[i] && people[i].uid !== '1873302')
      .sort((a, b) => a - b);
    if (!sheet || seats.length < 2) return;
    if (!seats.includes(left)) left = seats.includes(east) ? east : seats[0];
    if (!seats.includes(right) || left === right)
      right = seats.includes(west) && west !== left ? west : seats.find((i) => i !== left);
    const sides = [left, right].map((i) => {
      const row = sheet.rows.find((r) => r.i === i) || {
        i,
        total: 0,
        active: 0,
        rooms: [],
        peak: 0,
        chars: 0,
        night: 0
      };
      return {
        ...row,
        rooms: row.rooms.filter(([id]) => id),
        title: JMTian.honor(i).name,
        name: people[i].title
      };
    });
    const [a, b] = sides;
    const pair = sheet.pairs.find(([x, y]) => pairKey(x, y) === pairKey(left, right));
    const met = { count: pair?.[2] || 0, room: pair?.[3] ? room(pair[3]) : '', days: pair?.[4] || 0 };
    const metrics = [
      ['原笺总数', (s) => s.total, ' 条'],
      ['活跃天数', (s) => s.active, ' 天'],
      ['到访房间', (s) => s.rooms.length, ' 间'],
      ['单日最多', (s) => s.peak, ' 条'],
      ['凌晨原笺', (s) => s.night, ' 条'],
      ['平均字数', (s) => (s.total ? s.chars / s.total : null), ' 字', 2],
      ['常驻占比', (s) => (s.total && s.rooms[0] ? (100 * s.rooms[0][1]) / s.total : null), '%', 1]
    ].map(([label, read, unit, decimals]) => {
      const values = sides.map(read);
      const max = Math.max(...values, 1);
      return {
        label,
        text: values.map((v) => v === null ? '—' : (decimals ? v.toFixed(decimals) : fmt(v)) + unit),
        lengths: values.map((v) => (v === null ? 0 : v / max))
      };
    });
    return { seats, period, span: JMTian.range(period), sides, met, metrics, verdict: ruling(a, b, met, period) };
  }

  const chevron =
    '<svg aria-hidden="true" viewBox="0 0 18 18" fill="none"><path d="M2.5 6.8 9 12.6l6.5-5.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path fill="currentColor" d="M9 4 11.1 6.1 9 8.2 6.9 6.1Z"/></svg>';
  const emblem =
    '<svg viewBox="0 0 120 120" aria-hidden="true"><g><circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="49" stroke-dasharray="2 5"/><path d="m60 1 6 7-6 7-6-7zm0 104 6 7-6 7-6-7zM1 60l7-6 7 6-7 6zm104 0 7-6 7 6-7 6z"/></g></svg>';
  function duelist(s, id, seats) {
    const options = seats
      .map(
        (i) =>
          `<option value="${i}"${i === s.i ? ' selected' : ''}>${esc(people[i].title)} · ${esc(people[i].dao === people[i].title ? people[i].branch : people[i].dao)}</option>`
      )
      .join('');
    return `<div class="duFighter" data-fighter="${s.i}">
      <div class="duArt">${pic(s.i)}</div>
      <div class="duName"><span>${esc(s.title)}</span><strong>${esc(s.name)}</strong></div>
      <div class="duHand"><label>换人${chevron}<select data-duel-side="${id}" aria-label="更换${id ? '右' : '左'}席，当前为${esc(s.name)}">${options}</select></label>
      <button data-ming="${s.i}" aria-label="看${esc(s.name)}命簿">命簿 ↗</button></div>
    </div>`;
  }
  function statsLine(m, i) {
    return `<div class="duStat" data-duel-metric="${i}"><b>${m.text[0]}</b>
      <div class="duBar"><i style="width:${100 * m.lengths[0]}%"></i></div><span>${m.label}</span>
      <div class="duBar"><i style="width:${100 * m.lengths[1]}%"></i></div><b>${m.text[1]}</b></div>`;
  }
  function rooms(s) {
    const list = s.rooms
      .slice(0, 3)
      .map(([id, count]) => `<li><span>${esc(room(id))}</span><b>${fmt(count)}</b></li>`)
      .join('');
    return `<div><h4>${esc(s.name)}</h4>${list ? `<ol>${list}</ol>` : '<p>本期未见原笺</p>'}
      ${s.day && s.total ? `<small>${esc(s.day.slice(5))} 最多 · ${fmt(s.peak)} 条</small>` : ''}</div>`;
  }
  function mount(root, period = 'all', left = east, right = west) {
    const data = report(period, left, right);
    if (!data) {
      root.textContent = '此期暂无两席可供对读。';
      return;
    }
    const {
      seats,
      sides: [a, b],
      met,
      metrics,
      verdict
    } = data;
    const note = !met.count
      ? '这段日子，未见同游记录。'
      : met.room && met.days
        ? `最常同游　${esc(met.room)} · ${fmt(met.days)} 天`
        : '同日同游，未必同时到访。';
    const homePair = a.i === east && b.i === west;
    const panel = document.createElement('section');
    panel.className = 'jmDuel';
    panel.setAttribute('aria-label', '同门斗法');
    panel.innerHTML = `<div class="duStage">
        ${duelist(a, 0, seats)}${duelist(b, 1, seats)}
        <button class="duSeal" data-duel-swap aria-label="调换左右两席" title="调换左右两席">${emblem}<b>斗</b><span>⇄</span></button>
      </div>
      <div class="duToolbar">
        <h2>${JMTian.periodName(period)} · 两人共 ${fmt(a.total + b.total)} 条原笺</h2>
        <div class="duCommands"><button class="tjBtn" data-duel-lot>另抽两人</button><button class="tjBtn primary" data-duel-png>下载对决海报</button></div>
      </div>
      <div role="status" class="duStatus"></div>
      <div class="duRuling"><div><span>观微批曰</span>宗门戏作</div><p><strong>${esc(verdict[0])}</strong>${esc(verdict[1])}</p></div>
      <div class="duFacts">
        <div class="duMeet"><h3>同日同游 <b>${fmt(met.count)}</b> 次</h3><span>${note}</span></div>
        <p>同一天，两人在同一间房都留下原笺，算一次同游。去几间便记几次，未必同时在场。</p>
        <div class="duTable" aria-label="${esc(a.name)}和${esc(b.name)}的原笺对比">
          <h3><span>${esc(a.name)}</span>七项对读<span>${esc(b.name)}</span></h3>
          ${metrics.map(statsLine).join('')}
        </div>
        <p>凌晨指零点到清晨六点前。平均字数不计空格和换行。常驻占比看原笺最多的那间房，占本人原笺总数的几成。横条只比同一项。</p>
        <h3 class="duSub">常去房间 <small>按原笺条数，各列前三间</small></h3>
        <div class="duRooms">${rooms(a)}${rooms(b)}</div>
        <div class="duAgain"><button class="tjBtn" data-duel-lot>另抽两人</button>${homePair ? '' : '<button class="tjBtn" data-duel-home>回看阿绿与CS哥</button>'}
        <button class="tjBtn primary" data-duel-png>下载对决海报</button></div>
      </div>`;
    root.replaceChildren(panel);
    const pick = (i, j, selector) => {
      JMTian.duel(i, j);
      const next = document.querySelector('#tjBody .jmDuel');
      if (!next) return;
      next.querySelector(selector)?.focus({ preventScroll: true });
      next.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    panel.addEventListener('change', (e) => {
      const select = e.target.closest('[data-duel-side]');
      if (!select) return;
      const side = +select.dataset.duelSide;
      const i = +select.value;
      if (i === (side ? a.i : b.i)) pick(b.i, a.i, `[data-duel-side="${side}"]`);
      else pick(side ? a.i : i, side ? i : b.i, `[data-duel-side="${side}"]`);
    });
    panel.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button || button.disabled) return;
      const d = button.dataset;
      if ('duelPng' in d) return download(panel, data, button);
      if ('duelSwap' in d) return pick(b.i, a.i, '[data-duel-swap]');
      if ('duelHome' in d) return pick(east, west, '[data-duel-lot]');
      if ('duelLot' in d) {
        const options = seats.filter((i) => i !== a.i && i !== b.i);
        const pool = options.length > 1 ? options : seats.slice();
        const draw = () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        pick(draw(), draw(), '[data-duel-lot]');
      }
    });
  }

  // 原站画像前三类分别是四行四列合图、掌帚使双联画和独立肖像。
  async function picture(i) {
    const src =
      i === 16 ? 'assets/掌帚使.webp' : i < 16 ? 'assets/画像.webp' : people[i].portraitThumb || people[i].portrait;
    const img = new Image();
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('画像加载超时')), 8500);
      img.onload = () => {
        clearTimeout(timer);
        resolve();
      };
      img.onerror = () => {
        clearTimeout(timer);
        reject(Error('画像加载失败'));
      };
      img.src = jmAsset(src);
    });
    const side = i < 16 ? img.naturalWidth / 4 : Math.min(img.naturalWidth, img.naturalHeight);
    return [img, i < 16 ? (i % 4) * side : 0, i < 16 ? Math.floor(i / 4) * side : 0, side, side];
  }

  function poster(data, portraits) {
    const { sides, metrics, met, verdict, span } = data;
    const w = 1200,
      h = 1940;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    const gold = '#f2d198',
      ivory = '#fff3d8',
      grey = '#bcd3cc',
      dim = '#8e7a57';
    const tones = ['#9ae5d2', '#ffbf99'];
    const styles = getComputedStyle(document.documentElement);
    const kai = styles.getPropertyValue('--kai').trim(),
      serif = styles.getPropertyValue('--serif').trim(),
      sans = styles.getPropertyValue('--sans').trim();
    const write = (str, x, y, size, color, align = 'center', font = sans, max = 1040, weight = 500) => {
      c.fillStyle = color;
      c.font = `${weight} ${size}px ${font}`;
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.fillText(str, x, y, max);
    };
    const line = (x1, y1, x2, y2, color = dim, width = 1) => {
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    };
    const circle = (x, y, radius, stroke, fill, width = 2) => {
      c.beginPath();
      c.arc(x, y, radius, 0, Math.PI * 2);
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.lineWidth = width;
        c.strokeStyle = stroke;
        c.stroke();
      }
    };
    const glow = (x, y, r, color) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    };
    const banner = (y, label, half = 168) => {
      line(99, y, 590 - half, y);
      line(610 + half, y, 1101, y);
      circle(590 - half, y, 4, null, gold);
      circle(610 + half, y, 4, null, gold);
      write(label, 600, y, 33, gold, 'center', serif, 2 * half, 600);
    };
    c.fillStyle = '#0b2023';
    c.fillRect(0, 0, w, h);
    glow(125, 344, 690, '#2a756a');
    glow(1075, 344, 685, '#875039');
    glow(345, 1658, 540, '#163e3b');
    glow(1000, 1790, 540, '#3c2b24');
    // 水墨山势与天星只作装饰，和原笺数无关。
    for (let j = 0; j < 155; j++) {
      const x = (j * 307) % w,
        y = 122 + ((j * j * 229) % 480);
      circle(x, y, j % 4 === 0 ? 2.4 : 1, null, '#fddc9d60');
    }
    for (let layer = 0; layer < 4; layer++) {
      c.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const wave = x + 83 * layer;
        const y =
          405 +
          layer * 68 +
          40 * Math.sin(wave * 0.012) -
          46 * Math.cos(wave * 0.027) +
          15 * Math.sin(wave * 0.096) +
          6 * Math.cos(wave * 0.37);
        c.lineTo(x, y);
      }
      c.lineTo(w, 760);
      c.lineTo(0, 760);
      c.closePath();
      c.fillStyle = ['#18323959', '#12252b92', '#0d2125c9', '#0b2023'][layer];
      c.fill();
    }
    const shade = c.createLinearGradient(0, 510, 0, 748);
    shade.addColorStop(0, '#0b202300');
    shade.addColorStop(1, '#0b2023');
    c.fillStyle = shade;
    c.fillRect(0, 510, w, 248);
    for (const inset of [27, 39]) {
      c.lineWidth = inset === 27 ? 3 : 1;
      c.strokeStyle = dim;
      c.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset);
    }
    for (const x of [39, w - 39])
      for (const y of [39, h - 39]) {
        c.save();
        c.translate(x, y);
        c.rotate(Math.PI / 4);
        c.fillStyle = gold;
        c.fillRect(-7, -7, 14, 14);
        c.restore();
      }
    write('同 门 斗 法', 600, 114, 70, ivory, 'center', kai, 440, 600);
    write('杰门  ·  天机阁', 92, 115, 30, gold, 'left', serif, 255, 600);
    write(span, 1108, 115, 27, grey, 'right', sans, 290);
    line(88, 174, 1112, 174);
    sides.forEach((s, k) => {
      const x = k ? 861 : 339;
      circle(x, 389, 189, '#ffe5ad8c', '#06171a', 2);
      circle(x, 389, 181, tones[k], null, 3);
      c.save();
      circle(x, 389, 172);
      c.clip();
      if (portraits) c.drawImage(...portraits[k], x - 172, 217, 344, 344);
      else {
        c.fillStyle = k ? '#642a20' : '#14423e';
        c.fillRect(x - 174, 215, 348, 348);
        c.translate(x, 389);
        c.rotate(-0.075);
        c.strokeStyle = tones[k];
        c.lineWidth = 3;
        c.strokeRect(-112, -112, 224, 224);
        c.strokeRect(-104, -104, 208, 208);
        const glyphs = [...s.title];
        for (let j = 0; j < 4; j++)
          write(glyphs[j] || '', j < 2 ? 50 : -50, j % 2 ? 47 : -47, 82, ivory, 'center', kai, 96, 600);
      }
      c.restore();
      write(s.name, x, 637, 68, ivory, 'center', kai, 422, 600);
      write(s.title, x, 704, 35, tones[k], 'center', serif, 392, 600);
    });
    circle(600, 389, 75, dim, '#241b18');
    c.setLineDash([2, 5]);
    circle(600, 389, 68, gold, null, 3);
    c.setLineDash([]);
    circle(600, 389, 59, dim, '#53281d');
    write('斗', 600, 391, 80, gold, 'center', kai, 91, 600);
    banner(784, '观微批曰  ·  宗门戏作', 207);
    write(verdict[0], 600, 857, 46, ivory, 'center', serif, 1010, 600);
    const sentence = [...verdict[1]];
    const mid = Math.ceil(sentence.length / 2);
    let split = sentence.findIndex((v, i) => i >= mid - 6 && i < mid + 6 && '，。！？'.includes(v));
    split = split < 0 ? mid : split + 1;
    write(sentence.slice(0, split).join(''), 600, 927, 36, '#f1e3c8', 'center', serif, 997);
    write(sentence.slice(split).join(''), 600, 977, 36, '#f1e3c8', 'center', serif, 997);
    c.fillStyle = '#07191da8';
    c.fillRect(78, 1032, 1044, 545);
    const meet = met.count && met.room ? ` · ${met.room}最多，${fmt(met.days)} 天` : '';
    write(`同日同游 ${fmt(met.count)} 次${meet}`, 600, 1084, 37, gold, 'center', serif, 965, 600);
    write('两人在同一间房各留原笺，同一天算一次，未必同时在场', 600, 1134, 27, grey);
    line(117, 1174, 1083, 1174);
    metrics.forEach((m, i) => {
      const y = 1214 + i * 53;
      write(m.label, 600, y, 31, ivory, 'center', serif, 156);
      m.text.forEach((text, k) => {
        write(text, k ? 1078 : 122, y, 33, tones[k], k ? 'right' : 'left', sans, 154, 600);
        const run = k ? 205 : -205,
          start = k ? 709 : 491;
        line(start, y, start + run, y, '#52716a6e', 9);
        line(start, y, start + run * m.lengths[k], y, tones[k], 9);
      });
    });
    banner(1624, '常去房间 · 原笺数（条）', 207);
    line(600, 1674, 600, 1795);
    sides.forEach((s, k) => {
      const x = k ? 659 : 121;
      const rows = s.rooms.slice(0, 3);
      if (!rows.length) write('本期未见记录', x, 1684, 29, grey, 'left');
      rows.forEach(([id, n], j) => {
        write(room(id), x, 1684 + j * 48, 31, ivory, 'left', serif, 263);
        write(fmt(n), x + 420, 1684 + j * 48, 31, tones[k], 'right', sans, 144, 600);
      });
    });
    line(100, 1822, 1100, 1822);
    write('每条弹幕记作一条原笺 · 凌晨为北京时间零点到六点前', 600, 1863, 27, grey);
    return canvas.toDataURL('image/png');
  }

  async function download(panel, data, button) {
    const buttons = panel.querySelectorAll('[data-duel-png]');
    for (const b of buttons) b.disabled = true;
    const status = panel.querySelector('.duStatus');
    button.closest('.duToolbar,.duAgain').after(status);
    status.textContent = '正在落印…';
    try {
      // 本地双击时浏览器禁止导出绘有 file: 图片的画布，改用称号篆印。
      let portraits;
      if (location.protocol !== 'file:') {
        try {
          portraits = await Promise.all(data.sides.map((s) => picture(s.i)));
        } catch {}
      }
      if (!panel.isConnected) return;
      const url = poster(data, portraits);
      const a = document.createElement('a');
      a.download =
        '杰门斗法-' +
        data.sides.map((s) => s.name).join('与') +
        '-' +
        (data.period === 'all' ? '累计' : data.period) +
        '.png';
      a.href = url;
      a.textContent = '点此再存一份';
      const preview = document.createElement('details');
      const summary = document.createElement('summary');
      const img = new Image();
      img.alt = '同门斗法海报';
      img.src = url;
      summary.textContent = '查看海报，手机可长按保存';
      preview.append(summary, img);
      status.replaceChildren((portraits ? '画像版' : '朱印版') + '已生成。', a, preview);
      a.click();
    } catch {
      status.textContent = '海报未能生成，请重试或截图留存。';
    } finally {
      for (const b of buttons) b.disabled = false;
    }
  }
  window.JMDuel = { mount };
})();

