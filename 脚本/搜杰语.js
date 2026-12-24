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
  const items = owner.tags
    .filter((q) => q.type === '本人弹幕')
    .map((q) => {
      const id = refs.get(q),
        top = ranks.get(id);
      const day = q.t.slice(0, 10),
        [, month, date] = day.split('-').map(Number);
      const categories = topics.filter(([, re]) => re.test(q.m)).map(([tag]) => tag);
      const notes = [top?.note, q.gloss?.note].filter(Boolean);
      const words = [
        q.m,
        q.r,
        q.t,
        `${month}月${date}日`,
        `${month}/${date}`,
        `${month}.${date}`,
        `${month}-${date}`,
        day.replaceAll('-', '/'),
        day.replaceAll('-', ''),
        ...categories,
        top?.title,
        q.gloss?.term,
        ...notes
      ];
      const links = [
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
      return { id, q, top, notes, day, links, fields: words.filter(Boolean).map(normalize) };
    });
  const byId = new Map(items.map((row) => [row.id, row]));
  const saved = new Set();
  try {
    const keys = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(keys)) keys.filter((k) => byId.has(k)).forEach((k) => saved.add(k));
  } catch {}
  function search(text, mode = 'all', room = '', day = '') {
    const terms = norm(text).split(' ').filter(Boolean);
    return items
      .filter(
        (row) =>
          (mode !== 'ten' || row.top) &&
          (mode !== 'saved' || saved.has(row.id)) &&
          (!room || room === row.q.r) &&
          (!day || day === row.day) &&
          terms.every((t) => row.fields.some((s) => s.includes(t)))
      )
      .sort((a, b) => (mode === 'ten' ? a.top.rank - b.top.rank : b.q.t.localeCompare(a.q.t)));
  }
  function highlight(line, text) {
    const parts = text.trim().split(/\s+/).filter(Boolean).slice(0, 10);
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
  function card({ id, q, top, notes, links }, text) {
    const title = top ? `第${hanNumber(top.rank)}句 · ${esc(top.title)}` : esc(q.gloss?.term || '');
    return `<article class="jqCard" data-jq-id="${esc(id)}">
      <div class="jqMeta">${title ? `<strong>${title}</strong>` : ''}<span>${esc(q.r)}</span><time>${esc(q.t)}</time></div>
      <blockquote>${highlight(q.m, text)}</blockquote>
      ${notes.length ? `<details class="jqReview" ${top ? 'open' : ''}><summary>肖哥点评 · 戏评</summary>${notes.map((n) => `<p>${esc(n)}</p>`).join('')}</details>` : ''}
      <div class="jqButtons"><button data-jq-copy>${icon('copy')}复制原话</button>
        <button data-jq-star aria-pressed="${saved.has(id)}">${favorite(id)}</button>
        ${links.length ? `<button data-jq-links aria-expanded="false">心法与出处 ${icon('arrow')}</button>` : ''}
      </div>
      ${links.length ? `<div class="jqLinks" hidden>${links.join('')}</div>` : ''}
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
      box.setAttribute('aria-label', '杰哥弹幕原话');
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
  portal.innerHTML = `<div class="jqLead"><a href="#quotes"><strong>杰哥经典语录</strong><small>${items.length} 则</small></a>
    <a href="#quotes" class="jqTen">镇宗十句 ${icon('arrow')}</a></div>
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
  quick.addEventListener('input', () => {
    const text = quick.value.trim();
    peek.hidden = !text;
    if (!text) return;
    const hits = search(text);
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
    show(quick.value);
  });
  portal.addEventListener('click', (e) => {
    const link = e.target.closest('a, .jqPeek button');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    show(link.matches('a') || !peek.querySelector('[data-jq-jump]') ? '' : quick.value, link.dataset.jqJump);
  });
  const options = (values) => [...new Set(values)].map((s) => `<option>${esc(s)}</option>`).join('');
  const pills = [['ten', '镇宗十句'], ['all', '全部'], ...topics.map(([tag]) => [tag, tag]), ['saved', '收藏']];
  let active = null;
  function show(text = '', jump) {
    if (active && pane.open) return;
    if (location.hash !== '#quotes') location.hash = 'quotes';
    focusId = -1;
    openPane(
      `<section class="jqDesk">
      <div class="jqSticky"><div class="jqSearch">${icon('search')}
        <input type="search" autocomplete="off" maxlength="128" aria-label="检索杰语" placeholder="搜原话、房间、日期，如 12-16 咖啡">
        <button data-jq-clear>清空</button></div></div>
      <div class="jqPills" role="group" aria-label="杰语分类">${pills
        .map(([id, tag]) => `<button data-jq-tab="${id}">${tag}</button>`)
        .join('')}</div>
      <div class="jqFilter">
        <select aria-label="出处房间"><option value="">全部房间</option>${options(items.map((o) => o.q.r))}</select>
        <select aria-label="发言日期"><option value="">全部日期</option>${options(
          items
            .map((o) => o.day)
            .sort()
            .reverse()
        )}</select>
        <span role="status" class="jqTotal"></span>
      </div><div class="jqCards"></div></section>`,
      '杰哥经典语录'
    );
    const desk = (active = inner.querySelector('.jqDesk'));
    const input = desk.querySelector('input'),
      [room, day] = desk.querySelectorAll('select');
    const list = desk.querySelector('.jqCards');
    let mode = text.trim() ? 'all' : 'ten';
    input.value = text;
    function refresh() {
      const term = input.value.trim();
      const result = search(term, mode, room.value, day.value);
      const current = mode === 'all' && topics.some(([tag]) => tag === term) ? term : mode;
      for (const b of desk.querySelectorAll('[data-jq-tab]')) {
        b.setAttribute('aria-pressed', String(b.dataset.jqTab === current));
        if (b.dataset.jqTab === 'saved') b.textContent = `收藏 ${saved.size}`;
      }
      desk.querySelector('.jqTotal').textContent = result.length + ' 句';
      list.innerHTML = result.length
        ? result.map((row) => card(row, term)).join('')
        : `<div class="jqVoid"><strong>${mode === 'saved' && !saved.size ? '尚未收藏' : '未找到这句杰语'}</strong>
        <p>${
          mode === 'saved' && !saved.size
            ? '点原话旁的「☆ 收藏」，下回就能在此翻阅。收藏只留在本机。'
            : `本阁只收杰哥的 ${items.length} 则精选。试试少写几个字，或清除筛选。`
        }</p>
        <button data-jq-tab="all">翻阅全部</button><button data-jq-tab="ten">镇宗十句</button></div>`;
      inner.scrollTop = 0;
    }
    desk.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.isComposing) return;
      if (e.key === 'Escape' && e.target === input && input.value) {
        e.preventDefault();
        input.value = '';
        refresh();
      } else if (e.key === 'Enter' && e.target === input) input.blur();
    });
    function filterNow() {
      if (mode === 'ten') mode = 'all';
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
      if ('jqTab' in d || 'jqClear' in d) {
        const next = d.jqTab || 'all';
        mode = ['saved', 'ten'].includes(next) ? next : 'all';
        input.value = mode === 'all' && next !== 'all' ? next : '';
        room.value = day.value = '';
        refresh();
        if ('jqClear' in d) input.focus({ preventScroll: true });
      } else if (article) {
        const id = article.dataset.jqId;
        if ('jqCopy' in d) copyLine(byId.get(id).q.m, b);
        if ('jqStar' in d) {
          if (saved.has(id)) saved.delete(id);
          else saved.add(id);
          try {
            localStorage.setItem(key, JSON.stringify([...saved]));
            toast(saved.has(id) ? '已收藏到本机' : '已取消收藏');
          } catch {
            toast('本机未开放存储，收藏仅本次有效');
          }
          if (mode === 'saved') {
            const y = inner.scrollTop;
            refresh();
            inner.scrollTop = y;
          } else {
            b.textContent = favorite(id);
            b.setAttribute('aria-pressed', String(saved.has(id)));
            desk.querySelector('[data-jq-tab="saved"]').textContent = `收藏 ${saved.size}`;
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
      const result = [...list.children].find((a) => a.dataset.jqId === jump);
      result?.scrollIntoView({ block: 'start' });
      result?.querySelector('[data-jq-copy]').focus({ preventScroll: true });
    }
  }
  pane.addEventListener('close', () => {
    if (!active || pane.open) return;
    active = null;
    if (location.hash === '#quotes') {
      try {
        history.replaceState(history.state, '', location.href.split('#')[0]);
      } catch {
        location.hash = '';
      }
    }
  });
  window.addEventListener('hashchange', () => {
    if (location.hash === '#quotes') show();
    else if (active && pane.open) closePane();
  });
  if (location.hash === '#quotes') show();
})();
