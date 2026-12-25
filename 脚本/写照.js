// 写照从本席选录入卷。肖哥只讲设定，不设弹幕样本。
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
  function doors(on) {
    const node = $('#inkDoor');
    node.hidden = !on;
    if (!on || node.childElementCount) return;
    const teaser = (key, file, title, subtitle) =>
      link(key, img(file) + `<span><b>${title}</b><small>${esc(subtitle)}</small></span>` + icon('arrow'), 'inkGate');
    node.innerHTML = teaser('portraits', cast[0].thumb, '门人写照', '看 ' + cast.length + ' 幅人物画，读弹幕原话') +
      teaser('folios', paintings[0].mini, '镜中人', '观微手记 · 从英梓那副纸牌说起');
  }
  function teaser(person) {
    const row = portrait(person.uid);
    if (!row) return '';
    return link(handle(row), img(row.thumb) +
      `<span><small>门人写照　/　${row.count ? '弹幕里的' + esc(person.title) : '执笔人自述'}</small>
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
    return `<section class="inkPage inkBook"><small>杰门画藏　/　${art ? '观微手记' : '群英列像'}</small>
      <h2>${art ? '镜中人' : '门人写照'}</h2>
      <p>${art ? '在下观微，山里人叫我肖哥。七幅画，七场戏。我借主播的旧照起稿，再从弹幕里挑几句话，给画里的人添点心事。' : '我守着观微峰，见过不少隐身客。一个人藏得住脸，藏不住说话的习惯。点幅画，看看他是哪句话露了馅。'}</p>
      ${art ? shelf(paintings) : `<div class="inkWall">${cast.map((r, i) => link(handle(r),
        img(r.thumb, '', i > 5) + `<span>${label(i)}　${esc(name(r.uid))}</span><small>${esc(r.title)}</small>`
      )).join('')}</div>`}
      ${link(art ? 'portraits' : 'folios', art ? '看门人写照 →' : '读镜中人手记 →','inkButton')}</section>`;
  }
  function feature(p) {
    const m = find(p.uid);
    const name = esc(m.title);
    const related = paintings.filter(t => seenIn(t, p.uid));
    const count = p.count ? `${esc(p.from)} 至 ${esc(p.until)} · ${p.count.toLocaleString('zh-CN')} 条入档 · ${p.days} 天有发言` : '依本人所述的执笔人设定入画，没有采集弹幕';
    const sheet = p.story.map((para, i) =>
      `<section class="inkPart"><h3><span>${['壹','贰','叁'][i]}</span>${esc(p.traits[i])}</h3>
       <p>${esc(para)}</p>${(p.examples[i] || []).map(q => quote(q, p.uid)).join('')}</section>`).join('');
    return `<article class="inkPage">
      <div class="inkFront"><a href="${esc(jmAsset(p.image))}" title="打开完整画幅" target="_blank" rel="noopener">${img(p.image,name + '的国风角色画')}</a>
       <div><small>${esc(m.dao)}　/　${esc(m.pos)}</small><h2>${name}</h2>
        <div class="inkSub">${esc(p.title)}</div><p class="inkRhyme">${esc(p.couplet).replace('，','，<br>')}</p>
        <div class="inkTags">${chips(p.traits)}</div>
        <div class="inkLinks">${link('member-' + p.uid, '人物小传')}${link('portraits','全部写照')}</div></div></div>
      <p class="inkCaption">${esc(p.scene)}</p>
      <div class="inkAbout">${esc(m.n)}　·　${esc(count)}${p.count ? '<br>我只说公屏上读到的那一面。原话沿用当时的房名，时间为北京时间。' : ''}</div>
      <p class="inkReading">${esc(p.reading)}</p>
      ${sheet}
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
      <h3>翻回公屏 <small>弹幕原话 · 北京时间</small></h3>
      ${t.quotes.map(q => quote(q, q.uid)).join('')}
      <div class="inkLinks">${peopleInStory.map(uid => link('portrait-' + uid, '看' + esc(name(uid)) + '写照')).join('')}
        ${link(album, '收这幅画')}</div>
      ${nextUp(paintings, i, t => t.route, 'folios', '七篇手记')}</article>`;
  }
  function open(key) {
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
  window.JMPortraitBook = { doors, teaser, open, promo: () => link('folios',
    '<b>镜中人 · 观微手记</b> 七幅新画，翻看画里那句弹幕。' + icon('arrow'), 'jmAsideTale') };
  doors(tab === 0);
})();
