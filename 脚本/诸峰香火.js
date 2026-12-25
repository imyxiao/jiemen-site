// 一张山河图读两件事：谁在何处留过笺，谁曾同日留下两笔。
(() => {
  const { room, place, roomTitle, rooms, fmt, percent } = JMTian;
  const getName = (i) => people[i].title;
  const cache = new Map();
  // 往返命簿、斗法时保留榜内位置，搜索词仅存于本页。
  const memory = new Map();
  function findRoom(id) {
    const s = compile('all').find((x) => x.id === id);
    if (!s) return;
    memory.set('all', { page: 0, query: room(id), selected: id, jump: true });
    JMTian.show('peaks', 'all');
  }
  function compile(period) {
    if (cache.has(period)) return cache.get(period);
    const sites = new Map();
    for (const r of JMStats.periods[period].rows) {
      for (const [id, count] of r.rooms) {
        if (!id) continue;
        if (!sites.has(id)) sites.set(id, { id, total: 0, cast: [], regulars: [], name: roomTitle(id) });
        const s = sites.get(id);
        s.total += count;
        s.cast.push({ i: r.i, count });
        const first = r.rooms.find(([rid]) => rid);
        if (first && count === first[1]) s.regulars.push(r.i);
      }
    }
    const result = Array.from(sites.values()).sort((a, b) => b.total - a.total);
    for (const s of result) s.cast.sort((a, b) => b.count - a.count);
    cache.set(period, result);
    return result;
  }
  const image = (id) => {
    const i = archive.heroines.findIndex((h) => h.place === place(id));
    return i >= 0 ? archive.heroines[i].preview : rooms.get(id)?.thumb ? '素材/' + rooms.get(id).thumb : null;
  };
  const portrait = (i) =>
    `<img loading="lazy" alt="" width="33" height="33" src="${esc(jmAsset(people[i].face))}">`;
  const group = (i) => `<button class="tjGuest" data-ming="${i}">${portrait(i)}${esc(getName(i))}</button>`;
  const tale = (id) => {
    const i = archive.heroines.findIndex((h) => h.place === place(id));
    if (i !== -1) return `<button class="tjBtn" data-river="${i}">读${esc(room(id))}传 ↗</button>`;
    if (rooms.has(id))
      return `<button class="tjBtn" data-stage="painting-${rooms.get(id).id}">看同游图 ↗</button>`;
    return '';
  };
  const remarks = {
    8727436: '传功堂说自己来得早，戒律堂说自己走得晚。暖妹问谁来关门，二位齐说，门别关。',
    12899567: '山上只写「某个人」，山下只送啸月台。快马不识字，倒认得路。',
    9088841: '焚香谷的炉火烧了半宿，来添炭的人没等到，倒等到谷主从留灯渡捎来的晚安。',
    11518380: '徐哥说来子墨楼只为看戏。月底茶博士来收茶钱，文文拦住他，先把人家上台唱戏的钱结了。',
    12512098: '锦鳞道人说，铃响便搬家。守门童子从此不敢在廊下挂风铃。',
    182102: '罡哥才到白发台，就往观微峰捎了封急信。今日这页，能不能别寄给暖妹？',
    9046690: '小畅替宝姐守灶，牛汁哥替逍遥阁听戏。壶里的水还没开，两出新戏都唱到第二折了。'
  };
  function modes(mode) {
    return `<div class="tjMode" role="group" aria-label="诸峰榜目">${[
      ['', '香火榜', '按传音数'],
      ['crowd', '人气榜', '按门人数'],
      ['pairs', '同日同游', '按同游次数']
    ]
      .map(
        ([key, title, note]) =>
          `<button data-peak-mode="${key}" aria-pressed="${(mode || '') === key}"><b>${title}</b><small>${note}</small></button>`
      )
      .join('')}</div>`;
  }
  function pager(n, page) {
    if (n <= 10) return '';
    return `<div class="tjPages"><button class="tjBtn" data-leaf="-1" ${page === 0 ? 'disabled' : ''}>上一页</button><span>${page + 1} / ${Math.ceil(n / 10)}</span><button class="tjBtn" data-leaf="1" ${page + 1 >= Math.ceil(n / 10) ? 'disabled' : ''}>下一页</button></div>`;
  }
  function pairRows(root, period, remember) {
    const pairs = JMStats.periods[period].pairs;
    let page = remember.page || 0;
    root.innerHTML = `<div class="tjPairHead"><p>两人同一天在同一间房都留过话，便算同游一次。同日同游三间，记三次。<br>这里只看日期和房间。两人未必同时在场，也未必彼此搭过话。</p>
   <label>看谁的同游榜<select class="tjChoice"><option value="">全部门人</option>${JMStats.periods[period].rows.map((r) => `<option value="${r.i}">${esc(getName(r.i))}</option>`).join('')}</select></label></div>
   <div class="tjPairList"></div>`;
    const box = root.querySelector('.tjPairList'),
      select = root.querySelector('select');
    select.value = remember.person || '';
    function paint() {
      Object.assign(remember, { page, person: select.value });
      const view = pairs.filter(([a, b]) => !select.value || a === +select.value || b === +select.value);
      box.innerHTML = `<div class="tjRoll">${
        view
          .slice(page * 10, page * 10 + 10)
          .map(
            ([a, b, n, id, count]) =>
              `<div class="tjPairRow"><span class="tjNo">${String(1 + view.findIndex((x) => x[2] === n)).padStart(2, '0')}</span>
      <div>${group(a)}<i>与</i>${group(b)}</div><strong>${n} 次</strong>
      <small>最常同游　${esc(room(id))} · ${count} 天</small>
      <button class="tjBtn" data-pair="${a},${b}">比一比</button></div>`
          )
          .join('') || '<p>这段日子尚无同游记录。</p>'
      }</div>${pager(view.length, page)}`;
    }
    paint();
    select.onchange = () => {
      page = 0;
      paint();
    };
    box.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.pair) JMTian.duel(...b.dataset.pair.split(',').map(Number));
      if (b.dataset.leaf) {
        page += +b.dataset.leaf;
        paint();
        box.scrollIntoView({ block: 'start' });
      }
    };
  }
  function siteCard(s) {
    const { id, total, cast, regulars } = s;
    const art = image(id);
    const title = place(id) || '山外来客';
    return `<div class="tjPeakHero" ${art ? `style="--tjPic:url('${esc(new URL(jmAsset(art), document.baseURI).href)}')"` : ''}>
    <small>${esc(title)}　／　${cast.length} 位门人</small><h2>${esc(room(id))}</h2>
    <strong>${fmt(total)} <small>条传音</small></strong>${tale(id)}
   </div><div class="tjPeakCopy">
    ${remarks[id] ? `<p><b>观微批曰</b>${esc(remarks[id])}</p>` : ''}
    <p>${regulars.length ? `有 <b>${regulars.length}</b> 位门人把最多的传音留在此处，含并列。` : '这里有人来过，各人传音最多的地方却都在别处。'}</p>
    <div class="tjSegment" aria-hidden="true">${cast.map(({ count }, i) => `<span style="width:${(count / total) * 100}%;--swatch:${i % 5}"></span>`).join('')}</div>
    <div class="tjCensus">${cast.map(({ i, count }) => `<button data-ming="${i}"><span>${portrait(i)}${esc(getName(i))}</span><b>${fmt(count)} 条</b><em>${count > 0 && count * 1000 < total ? '&lt;0.1%' : percent(count / total)}</em></button>`).join('')}</div>
   </div>`;
  }
  function mount(root, period, mode) {
    root.innerHTML = modes(mode) + '<div class="tjMountain"></div>';
    root.querySelector('.tjMode').onclick = (e) => {
      const button = e.target.closest('[data-peak-mode]');
      if (button) JMTian.show(['peaks', button.dataset.peakMode].filter(Boolean).join('-'));
    };
    const host = root.querySelector('.tjMountain');
    const key = period + (mode || '');
    if (!memory.has(key)) memory.set(key, {});
    const remember = memory.get(key);
    if (mode === 'pairs') return pairRows(host, period, remember);
    const crowd = mode === 'crowd',
      sites = compile(period).slice();
    if (crowd) sites.sort((a, b) => b.cast.length - a.cast.length);
    const index = (s) => (crowd ? s.cast.length : s.total);
    let page = 0,
      selected = sites[0];
    host.innerHTML = `<div class="tjSearchHead"><strong>${sites.length} 间房有记录</strong>
   <label>${icon('search')}<input type="search" autocomplete="off" aria-label="查找房间或门人" placeholder="搜房名、山门或门人"></label></div>
   <div class="tjSites"><section class="tjRidge"></section><section class="tjPeakDetail" tabindex="-1" aria-label="房间详情"></section></div>`;
    const box = host.querySelector('.tjRidge'),
      input = host.querySelector('input'),
      detail = host.querySelector('.tjPeakDetail');
    let filtered = sites;
    function display() {
      Object.assign(remember, { page, query: input.value, selected: selected?.id });
      detail.hidden = !selected;
      detail.innerHTML = selected ? siteCard(selected) : '';
      box
        .querySelectorAll('[data-summit]')
        .forEach((b) => b.setAttribute('aria-pressed', b.dataset.summit === selected?.id));
    }
    function listing() {
      box.innerHTML = `<div class="tjRoll">${
        filtered
          .slice(page * 10, page * 10 + 10)
          .map(
            (s) =>
              `<button class="tjSite" data-summit="${s.id}"><span class="tjNo">${String(1 + sites.findIndex((item) => index(item) === index(s))).padStart(2, '0')}</span>
     <span><b>${esc(room(s.id))}</b><small>${esc(place(s.id) || '山外')} · ${esc(getName(s.cast[0].i))}居首${s.cast[1]?.count === s.cast[0].count ? '（并列）' : ''}</small></span>
     <span><b>${crowd ? s.cast.length + ' 人' : fmt(s.total) + ' 条'}</b><small>${crowd ? fmt(s.total) + ' 条' : s.cast.length + ' 人'}</small></span>${icon('arrow')}</button>`
          )
          .join('') || '<p>没有找到，试试其他门人或山名。</p>'
      }</div>${pager(filtered.length, page)}`;
      display();
    }
    function filterSites(restore) {
      const words = jmTerms(input.value);
      filtered = sites.filter((s) =>
        jmMatches(
          norm(
            [s.name, room(s.id), JMStats.rooms[s.id], ...s.cast.map((x) => people[x.i].title)].join(' ')
          ).replaceAll(' ', ''),
          words
        )
      );
      page = restore ? remember.page || 0 : 0;
      selected = (restore && filtered.find((s) => s.id === remember.selected)) || filtered[page * 10];
      listing();
      host.querySelector('.tjSearchHead strong').textContent = input.value
        ? '找到 ' + filtered.length + ' 间'
        : sites.length + ' 间房有记录';
    }
    input.value = remember.query || '';
    filterSites(true);
    input.oninput = () => filterSites(false);
    box.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.leaf) {
        page += +b.dataset.leaf;
        selected = filtered[page * 10];
        listing();
        box.scrollIntoView({ block: 'start' });
      }
      if (b.dataset.summit) {
        selected = sites.find((s) => s.id === b.dataset.summit);
        display();
        if (matchMedia('(max-width:800px)').matches) {
          detail.insertAdjacentHTML('afterbegin', '<button class="tjBtn tjReturn">← 返回诸峰榜</button>');
          detail.querySelector('.tjReturn').onclick = () => {
            b.scrollIntoView({ block: 'center' });
            b.focus({ preventScroll: true });
          };
        }
        const top = detail.getBoundingClientRect().top;
        if (top < ($('header').offsetHeight || 0) || top > innerHeight - 240)
          detail.scrollIntoView({ block: 'start' });
        detail.focus({ preventScroll: true });
      }
    };
    if (remember.jump) {
      delete remember.jump;
      requestAnimationFrame(() => {
        if (root.isConnected) box.querySelector('[aria-pressed="true"]')?.click();
      });
    }
  }
  window.JMPeaks = { mount, compile, findRoom };
})();
