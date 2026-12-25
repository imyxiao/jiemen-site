// 写照从本席选录入卷。观微自述只写演义，不列原笺。
(() => {
  const paintings = window.JMMirrors = archive.folios;
  const cast = archive.portraits;
  const find = uid => people.find(p => String(p.uid) === uid);
  const name = uid => find(uid).title;
  const label = i => String(i + 1).padStart(2, '0');
  const img = (source, alt = '', lazy = false) =>
    `<img src="${esc(jmAsset(source))}" alt="${esc(alt)}" decoding="async"${lazy ? ' loading="lazy"' : ''}>`;
  const link = (key, contents, cls = '') =>
    `<button type="button" class="${cls}" data-ink-route="${esc(key)}">${contents}</button>`;
  const handle = r => 'portrait-' + r.uid;
  const portrait = uid => cast.find(r => r.uid === uid);
  const seenIn = (row, uid) => row.quotes.some(q => q.uid === uid);
  const chips = values => values.map(v => `<span>${esc(v)}</span>`).join('');
  const latest = [
    [40, '苏州哥 · 帅宝'], [45, '帅宝 · 小田'], [42, '隐灾哥 · 充电宝'], [39, '小茉莉 · 杰哥']
  ];
  const news = () => '<section class="inkNew" aria-label="新绘同游图">' +
    latest.map(([id, by]) => {
      const row = archive.outings.find(a => a.id === id);
      return row ? '<button data-plate="' + id + '">' + img('素材/' + row.thumb, '', true) +
        '<span><small>' + by + '</small><b>' + esc(row.title) + '</b></span></button>' : '';
    }).join('') + '</section>';
  // 镜中人、山头小志和问情画册共用画像与原画地址。
  const keepers = new Map([
    ['12869858', '小冉鬓边系着白色蝴蝶结，拈起铜铃逗怀里的橘猫'],
    ['12846805', '小田的眼镜旁别着粉格小夹，一只小狗从她手里的书中探头'],
    ['3903192', '苏阿灿戴黑框眼镜，披青甲，在七星营前提灯']
  ].map(([room, caption]) => {
    const { name, place } = archive.heroines.find(s => s.room === room);
    const path = '山中客/' + room;
    return [room, { room, name, place, caption, art: path + '-原画.webp', preview: '素材/' + path + '.webp' }];
  }));
  function guestBook() {
    return '<div class="inkHosts">' + [...keepers.values()].map(a =>
      '<button data-peak-book="' + a.room + '">' + img(a.preview, '', true) +
      '<span><small>' + esc(a.place) + '</small><b>' + esc(a.name) + ' →</b></span></button>').join('') + '</div>';
  }
  function trails(i, compact = false) {
    const row = window.JMStats?.periods.all.rows.find(r => r.i === i);
    const rooms = new Set(archive.outings.filter(a => a.seat === i + 1 || a.companions?.includes(i + 1)).map(a => a.room));
    for (const [key] of row?.rooms || []) rooms.add(key);
    const links = [...rooms].filter(key => window.JMPeaks?.has(key)).slice(0, compact ? 2 : 4).map(key =>
      '<button data-peak-book="' + key + '">' + esc([JMTian.place(key), JMTian.room(key)].filter(Boolean).join(' · ')) + ' →</button>');
    if (i === 0 && !compact) links.push(link('parallel', '山外对读 · 查猪与杰哥 →'));
    return links.length ? '<div class="inkTrails">' + links.join('') + '</div>' : '';
  }
  function parallel() {
    const sheets = archive.artworks.flatMap((item, i) => item.book === 'parallel' ? [
      '<button class="inkPrint" data-scroll="' + i + '">' + img(item.preview || item.file, item.name) +
      '<span><small>' + (item.file.endsWith('.jpg') ? '贰 · 观微手记原卷' : '壹 · 五回合对照') +
      '</small><b>' + esc(item.name) + ' ↗</b></span></button>'
    ] : []).join('');
    return `<article class="inkPage inkParallel">
      <small>山外对读　/　观微手记</small><h2>查猪与杰哥，谁听谁的？</h2>
      <p class="inkRhyme">箭过双营难入座，杯行两岸未题名。</p>
      <p>查猪没拜过杰门。他这卷，观微本来搁在书架外头。直到那天翻出杰哥的咖啡单，才发觉两张纸恰好能拼成一桌。</p>
      <p>查猪教阿雅射箭，站哪儿，瞄哪一拨野怪，讲得明明白白。一箭能收两拨，轮到自己，还没在桌上混着一个位子。杰哥托牛姐送咖啡给英梓，连落款都教人家怎么念，偏不肯报自己的名字。</p>
      <div class="inkPrints">${sheets}</div>
      <p class="inkCaption">点画展卷，可放大细读。两张旧稿照原貌收录。</p>
      <h3>一个想上桌，一个怕落款</h3>
      <p>箭往哪儿放，查猪盼阿雅听他的。牌往哪儿摆，杰哥说他听英梓的。把这两句话摊在一处看，倒像在等同一件事。对面只消回一声「知道了」，这头就能安静一会儿。</p>
      <p>至于能安静多久，观微没敢写。才提起笔，杰哥又送了一杯。</p>
      <h3>平安夜，空椅子还在</h3>
      <p>十二月二十四日晚十点零一分，阿雅那边有人说「爱惨了」，隔了不到一秒，又有人看得快要窒息。查猪盼的，不过是一起玩一局。那把椅子怎么就这么难坐上去？第二卷里，这桌旁的几声起哄，观微都替他留着。</p>
      <div class="inkLinks">${link('folio-2', '前一杯 · 多放一个「又」')}<button data-plate="39">下一杯 · 两本账</button>
      ${link('member-989610', '回看杰哥小传')}${link('folios', '读镜中人')}</div></article>`;
  }
  function doors(on) {
    const node = $('#inkDoor');
    node.hidden = !on;
    if (!on || node.childElementCount) return;
    const teaser = (key, file, title, subtitle) =>
      link(key, img(file) + `<span><b>${title}</b><small>${esc(subtitle)}</small></span>` + icon('arrow'), 'inkGate');
    node.innerHTML = teaser('portraits', cast[0].thumb, '门人写照', '看 ' + cast.length + ' 幅写照，读画中人的原话') +
      teaser('love', paintings[0].albumMini || paintings[0].mini, '问情谱', '看主播列传与镜中人，猜原话、选结局') +
      '<div class="jrDoors"><button type="button" id="draw" class="inkOutside"><b>抽一支杰签</b>今日学谁说话？' + icon('arrow') + '</button>' +
      link('parallel', '<b>山外对读</b> 查猪与杰哥，谁听谁的？' + icon('arrow'), 'inkOutside') + '</div>' + news();
  }
  function teaser(person) {
    const row = portrait(person.uid);
    if (!row) return '';
    return link(handle(row), img(row.thumb) +
      `<span><small>门人写照　/　${row.count ? esc(person.title) + '的旧事' : '执笔人自述'}</small>
      <b>${esc(row.title)}</b><em>${esc(row.couplet)}</em></span>` + icon('arrow'), 'inkGlance');
  }
  const quote = (q, uid) =>
    `<figure class="inkQuote"><figcaption><b>${esc(name(uid))}</b>　${esc(q.room)} <time>${esc(q.time)}</time></figcaption>
      <blockquote>${esc(q.text)}</blockquote></figure>`;
  function nextUp(rows, i, key, index, title) {
    const side = (delta, label) => link(key(rows[(rows.length + i + delta) % rows.length]), label);
    return `<div class="inkNav">${side(-1,'← 上一幅')}${link(index, title)}${side(1,'下一幅 →')}</div>`;
  }
  const card = t => link(t.route,
    img(t.mini, '', true) + `<span><small>${esc(t.head)}</small><b>${esc(t.title)}</b></span>`, 'inkPrint');
  const shelf = (list) => `<div class="inkPrints">${list.map(card).join('')}</div>`;
  function cover(art) {
    return (art ? JMAlbums.navigation('folios') : '') + `<section class="inkPage inkBook"><small>${art ? '问情谱　/　观微手记' : '杰门画藏　/　群英列像'}</small>
      <h2>${art ? '镜中人' : '门人写照'}</h2>
      <p>${art ? '点一幅小像，读山中小志。翻开下方的横画，看观微手记，找画里的原话。' : '观微峰上见过不少隐身客。藏得住脸，藏不住说话的习惯。挑一幅画，看看哪句话让他露了馅。'}</p>
      ${art ? guestBook() + shelf(paintings) : `<div class="inkWall">${cast.map((r, i) => link(handle(r),
        img(r.thumb, '', i > 5) + `<span>${label(i)}　${esc(name(r.uid))}</span><small>${esc(r.title)}</small>`
      )).join('')}</div>`}
      ${art ? link('parallel', '山外对读 · 查猪与杰哥 →', 'inkButton') : ''}
      ${link(art ? 'portraits' : 'folios', art ? '看门人写照 →' : '读镜中人手记 →','inkButton')}</section>`;
  }
  function feature(p) {
    const m = find(p.uid);
    const name = esc(m.title);
    const related = paintings.filter(t => seenIn(t, p.uid));
    const count = p.count ? `${esc(p.from)} 至 ${esc(p.until)} · ${p.count.toLocaleString('zh-CN')} 条入档 · ${p.days} 天有发言` : '执笔人自述，只作演义，未采录本人原话';
    const sheet = p.story.map((para, i) =>
      `<section class="inkPart"><h3><span>${['壹','贰','叁'][i]}</span>${esc(p.traits[i])}</h3>
       <p>${esc(para)}</p>${(p.examples[i] || []).map(q => quote(q, p.uid)).join('')}</section>`).join('');
    return `<article class="inkPage">
      <div class="inkFront"><a href="${esc(jmAsset(p.image))}" title="打开完整画幅" target="_blank" rel="noopener">${img(p.image,name + '的国风角色画')}</a>
       <div><small>${m.dao && m.dao !== m.title && m.dao !== '待定' ? esc(m.dao) + '　/　' : ''}${esc(m.pos)}</small><h2>${name}</h2>
        <div class="inkSub">${esc(p.title)}</div><p class="inkRhyme">${esc(p.couplet).replace('，','，<br>')}</p>
        <div class="inkTags">${chips(p.traits)}</div>
        <div class="inkLinks">${link('member-' + p.uid, '人物小传')}${link('portraits','全部写照')}</div></div></div>
      <p class="inkCaption">${esc(p.scene)}</p>
      <div class="inkAbout">${esc(m.n)}　·　${esc(count)}${p.count ? '<br>写照只说话里流露的性情。原笺保留当时的房名，时刻按北京时间记。' : ''}</div>
      <p class="inkReading">${esc(p.reading)}</p>
      ${sheet}
      ${trails(m.i)}
      ${window.JMArt.strip(m.i)}
      ${related.length ? '<h3>画里还有他</h3>' + shelf(related) : ''}
      ${nextUp(cast, cast.indexOf(p), handle, 'portraits','全部写照')}</article>`;
  }
  function tale(t) {
    const i = paintings.indexOf(t);
    const album = JMAlbums.mirrorLink(t.id).slice(1);
    const peopleInStory = [...new Set(t.quotes.map(q => q.uid))];
    return `<article class="inkPage inkTale">
      <small>镜中人　/　${label(i)}　·　${esc(t.head)}</small><h2>${esc(t.title)}</h2>
      ${link(album, img(t.preview,t.caption) + '<span>入画册看大图 ↗</span>', 'inkFull')}
      <p class="inkCaption">${esc(t.caption)}</p>
      <h3>画从何处来</h3><p>${esc(t.lead)}</p>
      <a class="inkFootnote" href="${esc(t.source.url)}" target="_blank" rel="noopener noreferrer">${esc(t.source.name)} · ${esc(t.source.group)}　${esc(t.source.title)} ↗</a>
      <h3>观微手记 <small>演义</small></h3>
      ${t.paragraphs.map(p => '<p>' + esc(p) + '</p>').join('')}
      <h3>翻阅原笺 <small>原话照录 · 北京时间</small></h3>
      ${t.quotes.map(q => quote(q, q.uid)).join('')}
      <div class="inkLinks">${peopleInStory.map(uid => link('portrait-' + uid, '看' + esc(name(uid)) + '写照')).join('')}
        ${link(album, '去画册看原图')}
        ${(t.otherRooms || []).map(room => {
          const book = archive.heroines.findIndex(s => s.room === room);
          return link(JMAlbums.link(book, t.art), '看' + esc(JMAlbums.host(book)) + '的画册');
        }).join('')}
        ${t.id === '牛姐' || t.id === '英梓' ? '<button data-plate="39">续篇 · 一杯咖啡，两本账</button>' + link('parallel', '山外对读 · 查猪与杰哥') : ''}</div>
      ${nextUp(paintings, i, t => t.route, 'folios', '全部手记')}</article>`;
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
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('button[data-ink-route]');
    if (button) JMNav.visit(button.dataset.inkRoute);
  });
  window.JMPortraitBook = { doors, teaser, open, trails, keepers };
  doors(tab === 0);
})();
