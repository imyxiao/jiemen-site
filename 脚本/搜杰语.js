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
      const day = q.t.slice(0, 10),
        [, month, date] = day.split('-').map(Number);
      const categories = topics.filter(([, re]) => re.test(q.m)).map(([tag]) => tag);
      const notes = [top?.note, q.gloss?.note].filter(Boolean);
      const words = [
        q.p.words,
        q.p.title,
        q.m,
        q.r,
        q.t,
        `${month}月${date}日`,
        `${month}/${date}`,
        `${month}.${date}`,
        `${month}-${date}`,
        day.replaceAll('-', '/'),
        day.replaceAll('-', ''),
        day.slice(5).replace('-', '/'),
        day.slice(5).replace('-', '.'),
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
  function share(q) {
    const id = refs.get(q);
    return id && byId.has(id)
      ? `<button type="button" class="jqShare" data-share-route="quote-${esc(id)}" title="分享这句杰语和点评">分享 ↗</button>`
      : '';
  }
  function card({ id, q, top, notes, links }, text, single = false) {
    const title = top ? `第${hanNumber(top.rank)}句 · ${esc(top.title)}` : esc(q.gloss?.term || '');
    return `<article class="jqCard" data-jq-id="${esc(id)}">
      <div class="jqMeta">${title ? `<strong>${title}</strong>` : ''}<span>${esc(q.r)}</span><time>${esc(q.t)}</time></div>
      <blockquote>${highlight(q.m, text)}</blockquote>
      ${notes.length ? `<details class="jqReview" ${top || single ? 'open' : ''}><summary>观微批曰</summary>${notes.map((n) => `<p>${esc(n)}</p>`).join('')}</details>` : ''}
      <div class="jqButtons"><button data-jq-copy>${icon('copy')}复制原话</button>${share(q)}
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
      toast('已复制原话');
    } catch {
      if (!button.isConnected) return;
      const article = button.closest('.jqCard');
      const box = article.querySelector('textarea') || document.createElement('textarea');
      box.readOnly = true;
      box.className = 'manual';
      box.setAttribute('aria-label', '杰哥原话');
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
      toast(copied ? '已复制原话' : '已选中原话，请手动复制');
    }
  }
  const portal = document.createElement('section');
  portal.id = 'jqPortal';
  portal.setAttribute('aria-label', '杰哥经典语录');
  portal.innerHTML = `<div class="jqLead"><button type="button"><strong>杰哥经典语录</strong><small>${items.length} 则</small></button>
    <button type="button" class="jqTen">镇宗十句 ${icon('arrow')}</button></div>
    <form class="jqSearch" role="search">${icon('search')}
      <input type="search" maxlength="128" autocomplete="off" placeholder="搜原话、点评、房间或日期" aria-label="搜杰哥经典语录">
      <button type="submit">搜杰语</button>
    </form><div class="jqPeek" hidden></div>`;
  document.querySelector('.toolbar').before(portal);
  const quick = portal.querySelector('input'),
    peek = portal.querySelector('.jqPeek');
  quick.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (!e.isComposing && e.key === 'Escape') {
      quick.value = '';
      peek.hidden = true;
    }
  });
  function allCount(text) {
    const terms = jmTerms(text);
    return [...catalog.values()].filter((row) => jmMatches(row.fields, terms)).length;
  }
  function openArchive(text) {
    reset();
    if (tab === 2) {
      field.value = text;
      filter = 0;
    } else state[2] = { q: text, f: 0 };
    switchTab(2);
  }
  quick.addEventListener('input', () => {
    const text = quick.value.trim();
    peek.hidden = !text;
    if (!text) return;
    const hits = search(text);
    const elsewhere = hits.length ? 0 : allCount(text);
    if (elsewhere) {
      peek.innerHTML = `<button class="jqMore" data-jq-archive>杰哥选录暂无，去全阁看 ${elsewhere} 则 ${icon('arrow')}</button>`;
      return;
    }
    peek.innerHTML =
      hits
        .slice(0, 3)
        .map(
          (row) =>
            `<button data-jq-jump="${esc(row.id)}"><span>${highlight(row.q.m, text)}</span><small>${row.day.slice(5)}</small></button>`
        )
        .join('') +
      `<button class="jqMore">${hits.length ? `查看全部 ${hits.length} 句` : '未找到，换个词或翻阅镇宗十句'} ${icon('arrow')}</button>`;
  });
  portal.addEventListener('submit', (e) => {
    e.preventDefault();
    if (quick.value.trim() && !search(quick.value).length && allCount(quick.value)) openArchive(quick.value);
    else show(quick.value, undefined, 'all');
  });
  portal.addEventListener('click', (e) => {
    const link = e.target.closest('.jqLead button, .jqPeek button');
    if (!link) return;
    e.preventDefault();
    if ('jqArchive' in link.dataset) openArchive(quick.value);
    else if (link.closest('.jqLead')) show('', undefined, link.classList.contains('jqTen') ? 'ten' : 'all');
    else show(peek.querySelector('[data-jq-jump]') ? quick.value : '', link.dataset.jqJump);
  });
  const options = (values) => [...new Set(values)].map((s) => `<option>${esc(s)}</option>`).join('');
  const timeAndRoom = (rows) =>
    `<select aria-label="出处房间"><option value="">全部房间</option>${options(rows.map((o) => o.q.r))}</select>
     <select aria-label="发言日期"><option value="">全部日期</option>${options(rows.map((o) => o.day).sort().reverse())}</select>`;
  // 语录阁直接复用各卷的 #query。换范围保留检索词和筛选，镇宗十句、收藏仍可单独展开。
  const archiveBar = document.createElement('section');
  archiveBar.id = 'jqArchive';
  archiveBar.setAttribute('aria-label', '语录筛选与杰哥专卷');
  archiveBar.innerHTML = `<div class="jqRefine">
    <select aria-label="话题"><option value="">全部话题</option>${options(topics.map(([tag]) => tag))}</select>
    ${timeAndRoom([...catalog.values()])}</div>
    <div class="jqShortcuts"><button data-jq-open="ten">镇宗十句 ${icon('arrow')}</button>
    <button data-jq-open="saved">★ 收藏的杰语 <span>${saved.size}</span></button></div>`;
  document.querySelector('.toolbar').after(archiveBar);
  const [topicFilter, roomFilter, dateFilter] = archiveBar.querySelectorAll('select');
  archiveBar.addEventListener('change', () => {
    if (tab === 2) render();
  });
  archiveBar.addEventListener('click', (e) => {
    const mode = e.target.closest('[data-jq-open]')?.dataset.jqOpen;
    if (mode) show('', undefined, mode);
  });
  const scopes = ['全阁选录', '杰哥原话', '其他门人原话', '水友转引', '观微批曰'];
  function matches(q, terms) {
    const row = catalog.get(q);
    return (
      (!topicFilter.value || row.fields.includes(topicFilter.value)) &&
      (!roomFilter.value || roomFilter.value === q.r) &&
      (!dateFilter.value || dateFilter.value === row.day) &&
      jmMatches(row.fields, terms)
    );
  }
  function reset() {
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
  function report(scope, total, count) {
    // 同一个原笺编号可在全阁和杰哥专卷互相收藏，其他门人的引句不混入。
    for (const link of grid.querySelectorAll('.say .jqShare')) {
      const id = link.dataset.shareRoute.slice('quote-'.length);
      const row = link.closest('.say');
      if (!byId.has(id) || row.querySelector('[data-jq-keep]')) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.jqKeep = id;
      markFavorite(button, id);
      row.insertBefore(button, row.querySelector('blockquote'));
    }
    const label = scopes[scope];
    const active = !!(field.value.trim() || topicFilter.value || roomFilter.value || dateFilter.value);
    field.placeholder = scope === 1 ? '搜杰哥原话、房间或日期' : '搜原话、别称、房间或日期';
    field.setAttribute('aria-label', '搜索' + label);
    const status = document.getElementById('results');
    const stories = !count && active ? findInStories(scope) : '';
    if (stories) grid.innerHTML = '<section class="jqPassages">' + stories + '</section>';
    const result = count ? '找到 ' + count + ' 则' : stories ? '另见下方故事原笺' : '未找到相关语录';
    status.innerHTML =
      `<span>${label} ${total} 则${active ? ' · ' + result : ''}</span>` +
      (active ? '<button data-reset>清除筛选</button>' : '');
    if (scope && active && !count) {
      const terms = jmTerms(field.value);
      const n = qs.filter((q) => matches(q, terms)).length;
      if (n) status.insertAdjacentHTML('beforeend', `<button data-jq-widen>去全阁看 ${n} 则</button>`);
    }
  }
  document.getElementById('results').addEventListener('click', (e) => {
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
    const b = e.target.closest('[data-jq-keep]');
    if (b) toggleFavorite(b.dataset.jqKeep);
  });
  function show(text = '', jump, startMode = 'ten') {
    if (jump != null && !byId.has(jump)) return false;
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
      </div></div><div class="jqCards"></div></section>`,
      '杰哥经典语录',
      !!inner.querySelector('.jqDesk'),
      jump ? 'quote-' + jump : 'quotes'
    );
    const desk = inner.querySelector('.jqDesk');
    const input = desk.querySelector('input'),
      [room, day] = desk.querySelectorAll('select');
    const list = desk.querySelector('.jqCards');
    const advanced = desk.querySelector('#jqAdvanced');
    const fold = desk.querySelector('[data-jq-fold]');
    let mode = jump ? 'quote' : text.trim() ? 'all' : startMode;
    input.value = text;
    function refresh() {
      const term = input.value.trim();
      const single = mode === 'quote';
      if (!single && desk.dataset.quoteId) {
        delete desk.dataset.quoteId;
        currentPane.route = 'quotes';
        window.JMNav?.panel('quotes', true);
      }
      const result = single ? [byId.get(jump)] : search(term, mode, room.value, day.value);
      desk.toggleAttribute('data-empty-saved', mode === 'saved' && !saved.size);
      const current = mode === 'all' && topics.some(([tag]) => tag === term) ? term : mode;
      for (const b of desk.querySelectorAll('[data-jq-tab]')) {
        b.setAttribute('aria-pressed', String(b.dataset.jqTab === current));
        if (b.dataset.jqTab === 'saved') b.textContent = `收藏 ${saved.size}`;
      }
      fold.classList.toggle('hasFilter', !!(room.value || day.value || topics.some(([tag]) => tag === term)));
      const filtered = [room.value, day.value].filter(Boolean);
      desk.querySelector('.jqTotal').textContent =
        term || filtered.length ? [...filtered, '找到 ' + result.length + ' 句'].join(' · ') : '';
      list.innerHTML = result.length
        ? result.map((row) => card(row, term, single)).join('')
        : `<div class="jqVoid"><strong>${mode === 'saved' && !saved.size ? '尚未收藏' : '未找到这句杰语'}</strong>
        <p>${
          mode === 'saved' && !saved.size
            ? '点原话旁的「☆ 收藏」，下回就能在此翻阅。收藏只留在本机。'
            : `本卷只收杰哥的 ${items.length} 则精选。试试少写几个字，或清除筛选。`
        }</p>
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
      } else if (e.key === 'Enter' && e.target === input) input.blur();
    });
    function filterNow() {
      if (mode === 'ten' || mode === 'quote') mode = 'all';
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
      if ('jqFold' in d) {
        advanced.hidden = !advanced.hidden;
        fold.setAttribute('aria-expanded', String(!advanced.hidden));
      } else if ('jqTab' in d || 'jqClear' in d) {
        const next = d.jqTab || (mode === 'saved' ? 'saved' : 'all');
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
    if (jump) {
      const original = list.querySelector('blockquote');
      original.tabIndex = -1;
      original.focus({ preventScroll: true });
    }
    return true;
  }
  window.JMQuotes = {
    open: (id) => show('', id),
    saved: () => show('', undefined, 'saved'),
    top: (q) => catalog.get(q)?.top,
    share, matches, report, reset, openArchive
  };
  if (tab === 2) render();
})();
