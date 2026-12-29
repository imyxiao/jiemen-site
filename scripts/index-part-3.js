/* scripts/meetings.js */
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
    return i >= 0 ? archive.heroines[i].preview : rooms.get(id)?.thumb ? 'assets/' + rooms.get(id).thumb : null;
  };
  const portrait = (i) =>
    `<img loading="lazy" alt="" width="33" height="33" src="${esc(jmAsset(people[i].face))}">`;
  const group = (i) => `<button class="tjGuest" data-ming="${i}">${portrait(i)}${esc(getName(i))}</button>`;
  const tale = (id) => {
    const i = archive.heroines.findIndex((h) => h.place === place(id));
    if (i !== -1) return `<button class="tjBtn" data-story-start data-river="${i}">读${esc(room(id))}传 ↗</button>`;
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
  // 只有天机已题名的房间可成独立小志。无名房仍留在原榜中计数。
  const notes = window.JMPeakNotes || {};
  const has = (id) => /^[1-9]\d*$/.test(String(id)) &&
    !!JMStats.rooms[id] && JMStats.rooms[id] !== '其他房间' && compile('all').some(s => s.id === String(id));
  const names = (id) => [...new Set([room(id), JMStats.rooms[id], notes[id]?.alias].filter(Boolean))];
  function guestNames(i) {
    const p = people[i];
    return [p.title, p.n, p.a, p.dao, p.mountain, ...p.former].join(' ');
  }
  const termList = (s) => [
    s.id, ...names(s.id), place(s.id), rooms.get(s.id)?.alias, notes[s.id]?.category, notes[s.id]?.title,
    ...s.cast.map(({i}) => guestNames(i))
  ].join(' ');
  // 卷目在天机阁之前载入，实际打开目录时才取题名和同游名册。
  function directory() {
    return compile('all').filter(s => has(s.id)).map(s => {
      const {id, cast} = s;
      const head = notes[id]?.title || place(id) || notes[id]?.category;
      return ['peak-' + id, room(id), [head, cast.length + ' 人留笺'].filter(Boolean).join(' · '),
        termList(s) + ' 同游 足迹 房间 主播', '', names(id).concat([place(id),id]).filter(Boolean), cast.map(x => x.i)];
    });
  }
  function person(text) {
    const words = jmTerms(text);
    if (words.length !== 1) return;
    return people.find(p => [p.title,p.dao,p.n,p.a,...p.former].some(name => words[0].includes(norm(name))))?.i;
  }
  function pairInfo(text) {
    // 逐个尝试分隔符，保留另一边署名中的顿号，如「XZ、罡子+杰哥」。
    const raw = text.replace(/同游/g, ' ').trim();
    for (const split of raw.matchAll(/[与和跟、+×\s]/g)) {
      const seats = [person(raw.slice(0, split.index)), person(raw.slice(split.index + 1))];
      if (seats.includes(undefined) || seats[0] === seats[1]) continue;
      const pair = JMStats.periods.all.pairs.find(([a,b]) => seats.includes(a) && seats.includes(b));
      return { seats, common: pair && has(pair[3]) ? 'peak-' + pair[3] : '', days: pair?.[4] };
    }
  }
  const link = (key, text, cls = '') =>
    '<button type="button" class="' + cls + '" data-peak-route="' + esc(key) + '">' + text + '</button>';
  const bookButton = (id, label) =>
    '<button type="button" class="tjBtn jmPeakDoor" data-peak-book="' + esc(id) + '">' + esc(label) + ' ↗</button>';
  function hostPage(id) {
    const portrait = JMPortraitBook.keepers.get(id);
    if (!portrait) return '';
    const { place, name, verse, story } = portrait;
    const title = place + ' · ' + name;
    return `<section class="jpKeeper"><a target="_blank" rel="noopener" href="${esc(jmAsset('assets/' + portrait.art))}" aria-label="看原图，${esc(portrait.caption)}">
      <img alt="${esc(portrait.caption)}"${jmReadingSource(portrait.preview, '(max-width:560px) min(36vw,156px), min(26vw,308px)')}><span>看原图 ↗</span></a>
      <div><small>山中主人 · 观微演义</small><h3>${esc(title)}</h3><b>${esc(verse)}</b><p>${esc(story)}</p></div></section>`;
  }
  function picturePages(id) {
    const entries = [], rest = [], types = new Set();
    const card = (action, label, title, src) => {
      const kind = label.split(' · ')[0];
      const list = types.has(kind) || entries.length >= 4 ? rest : entries;
      types.add(kind);
      list.push('<button ' + action + '>' +
        (src ? '<img loading="lazy" alt="" src="' + esc(jmAsset(src)) + '">' : '') +
        '<span><small>' + esc(label) + '</small><b>' + esc(title) + '</b></span>' + icon('arrow') + '</button>');
    };
    archive.heroines.forEach((t, i) => {
      if (String(t.room) === id) card('data-story-start data-river="' + i + '"', '问情列传', t.title, t.mini || t.preview);
    });
    if (['5135383','12899567','9667590'].includes(id))
      card('data-peak-route="parallel"', '山外对读', '查猪与杰哥');
    for (const f of archive.folios) {
      if (JMRead.library().docs.get(f.route).rooms.has(id)) card('data-peak-route="' + esc(f.route) + '"', '镜中人', f.title, f.albumMini || f.mini);
    }
    const pictures = archive.outings.filter(a => String(a.room) === id || a.otherRooms?.includes(id));
    if (JMPortraitBook.keepers.has(id)) pictures.sort((a, b) => a.quotes[0]['时间'].localeCompare(b.quotes[0]['时间']));
    for (const a of pictures) {
      card('data-plate="' + a.id + '"', '同游图 · 第' + hanNumber(a.id) + '幅', a.title, a.mini || 'assets/' + a.thumb);
    }
    archive.drama.forEach((t, i) => {
      if (String(t.room) !== id) return;
      const related = pictures.find(a => a.id === t.plate);
      const title = related?.title === t.title ? t.quiz.ask.split('。').filter(Boolean).pop() : t.title;
      card('data-peak-route="drama-' + (i + 1) + '"', '问心小戏', title, related ? '' : t.mini);
    });
    archive.night.forEach((t, i) => {
      if (t.place && t.place === place(id)) card('data-peak-route="night-' + (i + 1) + '"', '五更外传', t.name);
    });
    stories.forEach(({title, i}) => {
      if (JMRead.library().docs.get('record-' + (i + 1)).rooms.has(id))
        card('data-peak-route="record-' + (i + 1) + '"', '传功实录', title);
    });
    if (!entries.length) return '';
    while (entries.length < 4 && rest.length) entries.push(rest.shift());
    const shelf = cards => '<div class="jpRoomShelf">' + cards.join('') + '</div>';
    return '<h3>此间旧事 <small>' + (entries.length + rest.length) + ' 卷</small></h3>' + shelf(entries) +
      (rest.length ? '<details class="jpRoomRoll"><summary>其余 ' + rest.length + ' 卷</summary>' + shelf(rest) + '</details>' : '');
  }
  function calendar(id) {
    const list = JMStats.months.map(month => ({
      month, n: compile(month).find(s => s.id === id)?.total || 0
    }));
    const top = Math.max(...list.map(x => x.n));
    return '<h3>每月原笺 <small>共 ' + fmt(list.reduce((n,x) => n + x.n,0)) + ' 条</small></h3><div class="jpMonths">' +
      list.map(({month,n}) => '<div><time datetime="' + month + '">' + Number(month.slice(-2)) +
        ' 月</time><i aria-hidden="true" style="--fill:' + (100 * n / top) + '%"></i><b>' + fmt(n) + '</b></div>').join('') +
      '</div>';
  }
  function visitors({id, cast, regulars}) {
    const guests = cast.map(({i,count}) =>
      '<li>' + link('member-' + people[i].uid, portrait(i) + '<span><b>' + esc(getName(i)) +
        '</b><small>' + fmt(count) + ' 条' + (regulars.includes(i) ? ' · 最常来此' : '') + '</small></span>', 'jpWho') +
        '<button data-ming="' + i + '" aria-label="读' + esc(getName(i)) + '的命簿">命簿 ↗</button></li>').join('');
    const pairs = JMStats.periods.all.pairs.filter(row => row[3] === id).sort((a,b) => b[4] - a[4]).slice(0,3);
    const company = pairs.length ? '<h3>同日同游 <small>选两人比一比</small></h3>' +
      '<div class="jpFriends">' + pairs.map(([a,b,,,n]) =>
        link('duel-' + a + '-' + b, '<span>' + esc(getName(a)) + ' 与 ' + esc(getName(b)) +
          '</span><b>' + n + ' 天 ' + icon('arrow') + '</b>')).join('') +
      '</div><p class="jpRoomAside">这几对门人最常在此同游。同一天都在这里留过笺，就算一天，未必碰过面。</p>' : '';
    return '<h3>来客簿 <small>点姓名看小传</small></h3><ul class="jpWhoList">' + guests + '</ul>' + company;
  }
  function onwards({id,cast}) {
    const next = new Map();
    // 每位来客各领一程，只举他自己原笺多、又已题名的去处。
    for (const {i} of cast) {
      const other = JMStats.periods.all.rows.find(r => r.i === i)?.rooms
        .find(([key]) => key !== id && !next.has(key) && has(key));
      if (other) next.set(other[0],i);
      if (next.size === 2) break;
    }
    const lines = [...next].map(([key,i]) => {
      const peak = place(key);
      const title = (peak ? '<span>' + esc(peak) + ' ·</span> ' : '') + '<span>' + esc(room(key)) + '</span>';
      return link('peak-' + key, '<span><small>随' + esc(getName(i)) + '走一程</small><b>' +
        title + '</b></span>' + icon('arrow'));
    }).join('');
    return (lines ? '<h3>顺路再访</h3><div class="jpTrails">' + lines + '</div>' : '') +
      '<div class="jpTail">' + link('peaks','看诸峰香火') + '</div>';
  }
  function open(value) {
    const id = String(value);
    if (!has(id)) return;
    const s = compile('all').find(s => s.id === id);
    const art = image(id);
    const {category, title, note} = notes[id] || {};
    const hue = Number(id) % 4;
    const intro = note || remarks[id];
    const head = '<div class="jpVista jpTone' + hue + '">' +
      (art ? '<img' + jmReadingSource(art, '(max-width:760px) 96vw, min(68vw,740px)') + ' alt="">' :
        '<div class="jpMountains" aria-hidden="true"></div>') +
      '<div><small>' + esc([place(id), category, '房号 ' + id].filter(Boolean).join('　·　')) + '</small>' +
      '<h2>' + esc(room(id)) + '</h2>' +
      (names(id).length > 1 ? '<p>' + esc(names(id).slice(1).join('　/　')) + '</p>' : '') +
      '<strong>' + s.cast.length + ' 位门人　·　' + fmt(s.total) + ' 条原笺</strong></div></div>';
    const leaf = intro ? '<section class="jpBrush"><small>观微手记　·　演义</small>' +
      (title ? '<h3>' + esc(title) + '</h3>' : '') + '<p>' + esc(intro) + '</p></section>' : '';
    const body = '<article class="jmPeakBook">' + head + '<div class="jpScroll">' + hostPage(id) + leaf + JMRead.peak(id) + picturePages(id) +
      visitors(s) + calendar(id) + '<p class="jpRoomAside jpRange"><span>' + esc(JMTian.range('all')) +
      '</span><span>按已收原笺计，首尾两月可能不全。</span></p>' + onwards(s) + '</div></article>';
    focusId = -1;
    openPane(body, '诸峰小志', false, 'peak-' + id);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-peak-book],button[data-peak-route]');
    if (!b) return;
    if (b.dataset.peakBook && has(b.dataset.peakBook)) JMNav.visit('peak-' + b.dataset.peakBook);
    else if (b.dataset.peakRoute) JMNav.visit(b.dataset.peakRoute);
  });
  function modes(mode) {
    return `<div class="tjMode" role="group" aria-label="诸峰榜目">${[
      ['', '香火榜', '按原笺数'],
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
    root.innerHTML = `<div class="tjPairHead"><p>同一天，两人在同一间房都留下原笺，算一次同游。同日同游三间，记三次。<br>这里只看日期和房间。两人未必同时在场，也未必彼此搭过话。</p>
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
      <small>最常同游　${has(id) ? bookButton(id, room(id)) : esc(room(id))} · ${count} 天${JMTopics.pairLink([people[a].uid,people[b].uid])}</small>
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
    const title = place(id) || notes[id]?.category || '山外来客';
    const comment = remarks[id] || notes[id]?.note;
    return `<div class="tjPeakHero" ${art ? `style="--tjPic:url('${esc(new URL(jmAsset(art), document.baseURI).href)}')"` : ''}>
    <small>${esc(title)}　／　${cast.length} 位门人</small><h2>${esc(room(id))}</h2>
    <strong>${fmt(total)} <small>条原笺</small></strong>
    <div class="jpRead">${has(id) ? bookButton(id,'读诸峰小志') : ''}${tale(id)}</div>
   </div><div class="tjPeakCopy">
    ${comment ? `<p><b>观微批曰</b>${esc(comment)}</p>` : ''}
    <p>${regulars.length ? `有 <b>${regulars.length}</b> 位门人在这里留下的原笺最多，含并列。` : '来过这里的门人，都在别处留下了更多原笺。'}</p>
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
          norm(termList(s)).replaceAll(' ', ''),
          words
        )
      );
      // 房名也可能命中到访过的门人。跨卷跳转时，目标不一定在筛选结果第一页。
      const target = restore ? filtered.findIndex(s => s.id === remember.selected) : -1;
      page = target < 0 ? 0 : Math.floor(target / 10);
      selected = filtered[target < 0 ? 0 : target];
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
  window.JMPeaks = { mount, compile, findRoom, has, open, directory, pairInfo };
})();

;
/* scripts/quiz.js */
// 每日一卷。题面、选项和答案同出一份汇总，答卷只在访客设备上留存。
(() => {
  const { fmt, boards, ranking, room } = JMTian,
    data = JMStats.periods.all;
  const pool = [];
  const nick = (i) => people[i].title;
  // 窄屏上把数字和量词留在同一行。
  const figures = (text) => esc(text).replace(/(\d) (?=[间条字天次])/g, '$1&nbsp;');
  const eligible = data.rows.map((r) => r.i);
  const questions = {
    journey: '云游榜首的鞋底都磨薄了。谁在 {n}房里留下过原笺？',
    heart: '有位门人把 {n} 的原笺都留在同一间房。谁是归心榜头名？',
    volume: '观微抄秃了三支笔。谁一人就留下 {n}原笺，位居万言榜首？',
    days: '翻开日历，有 {n}都能找到这位门人的原笺。谁是勤修榜头名？',
    burst: '一天写下 {n}原笺，够藏经阁单独装订一册。谁拿了单日榜第一？',
    night: '从零点到清晨六点前，谁留下 {n}原笺，登上夜行榜首？',
    brief: '平均每条原笺只写 {n}。哪位门人最省笔墨？',
    gold: '有 {n}原笺入选语录阁，够弟子们抄满一本讲义。谁是金句榜头名？'
  };
  function add(ask, answer, proof, line, { link, preferred = [], summit, word } = {}) {
    if (eligible.includes(answer)) pool.push({ ask, answer, proof, line, link, preferred, summit, word });
  }
  for (const b of boards) {
    const [win, second] = ranking(b);
    if (!win || !second || win.rank === second.rank) continue;
    const ask = questions[b.id].replace('{n}', win.value);
    const detail =
      b.id === 'burst' ? win.row.day + ' · ' : b.id === 'heart' ? room(win.row.rooms.find(([id]) => id)[0]) + ' · ' : '';
    add(
      ask,
      win.i,
      `${b.title}第一　${detail}${win.value}。次席${nick(second.i)}，${second.value}。`,
      JMTian.honor(win.i).comment,
      { link: b.id === 'volume' ? 'ledger' : 'ledger-' + b.id, preferred: b.id === 'journey' ? [0, 1, 3, 4] : [] }
    );
  }
  for (const [id, line] of [
    ['12899567', '啸月台今晚不点名。大家都知道，某个人自会答到。'],
    ['9088841', '守渡人问来客可有火折。谷主一掀袖，带来了整座焚香谷。'],
    ['11518380', '楼下问他可有愧，楼上问他续不续茶。剑客把第二个问题答得飞快。'],
    ['8727436', '倾云阙门槛磨矮三寸。修缮的银子，传功堂和戒律堂各认一半。'],
    ['9046690', '五味斋开门迎客，迎仙峰主事的比店家早到一刻。'],
    ['12512098', '山门口的铃只响了一声，锦鳞道人的行李已经收好了。'],
    ['182102', '白发台上留笺多。问他何时归去，回头又添了一封。']
  ]) {
    const s = JMPeaks.compile('all').find((x) => x.id === id);
    if (!s?.cast[0] || s.cast[0].count === s.cast[1]?.count) continue;
    const win = s.cast[0];
    add(
      `在${room(id)}的直播间，谁以 ${fmt(win.count)} 条原笺居首？`,
      win.i,
      `${s.name} · ${s.cast.length} 位门人共 ${fmt(s.total)} 条，${nick(win.i)}居首。`,
      line,
      { link: 'peaks', summit: id }
    );
  }
  for (const word of ['咖啡', '主人', '杰哥', '隐身', '晚安', '汪汪']) {
    const rows = data.rows
      .map((r) => ({ i: r.i, n: r.words.find((w) => w[0] === word)?.[1] || 0 }))
      .sort((a, b) => b.n - a.n);
    const [first, second, third, fourth] = rows;
    if (!first.n || first.n === second.n) continue;
    const close = third?.n > 0 && first.n - second.n === 1 && second.n - third.n === 1 && third.n !== fourth?.n;
    const scores = rows.slice(0, 3).filter((r) => r.n).map((r) => nick(r.i) + ' ' + fmt(r.n) + ' 条');
    const lead = first.n - second.n;
    const ask = close
      ? `${word === '咖啡' ? '牛姐翻账' : '观微点数'}，前三名一位比一位少一条。谁提「${word}」最多？`
      : `谁在 ${fmt(first.n)} 条原笺里提到了「${word}」，排在全门第一？`;
    add(
      ask,
      first.i,
      `${scores.join('，')}。${second.n ? '头名领先 ' + fmt(lead) + ' 条。' : ''}同一条里提几遍都只算一次。`,
      {
        咖啡: '牛姐听完，默默把算盘收了。提一回，可不算点一杯。',
        主人: '门下本该尊称祖师。一翻旧卷，礼数竟比师徒还周全。',
        杰哥: '祖师已答过一回，怎奈山中回音太长。',
        隐身: '此法最忌开口。每解释一句，身形就清楚一分。',
        晚安: '山中晚安有两解。一是要睡了，二是且看谁先回。',
        汪汪: '阁里原先只收人言，后来祖师亲自改了章程。'
      }[word],
      { word }
    );
  }
  const [a, b, n, id, days] = data.pairs[0] || [];
  if (a !== undefined && n !== data.pairs[1]?.[2]) {
    add(
      `同一天在同一间房各留原笺，算一次同游。谁与${nick(a)}同游了 ${n} 次，排在全门第一？`,
      b,
      `有 ${days} 天，两人都在${room(id)}那儿留下了原笺。同日同游几间便记几次，未必同时在场。`,
      '两人各走各的路，山门口卖鞋的倒以为他们约好了。',
      { link: 'peaks-pairs', preferred: eligible.filter((x) => x !== a) }
    );
  }
  function paper(date, round) {
    let seed = (+date.replaceAll('-', '') + round * 19937) >>> 0;
    const shuffle = (src) => {
      const a = src.slice();
      for (let i = a.length - 1; i > 0; i--) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const k = Math.floor((seed / 4294967296) * (i + 1));
        [a[k], a[i]] = [a[i], a[k]];
      }
      return a;
    };
    const bank = shuffle(pool),
      selected = [];
    if (round === 0 && date === JMStats.end)
      selected.push(pool.find((q) => q.link === 'ledger-journey') || bank[0]);
    for (const item of bank)
      if (selected.length < 5 && !selected.some((x) => x.answer === item.answer)) selected.push(item);
    for (const item of bank) if (selected.length < 5 && !selected.includes(item)) selected.push(item);
    return selected.map((q) => ({
      ...q,
      options: shuffle([
        q.answer,
        ...shuffle((q.preferred.length ? q.preferred : eligible).filter((i) => i !== q.answer)).slice(0, 3)
      ])
    }));
  }
  const storage = 'heaven-v1';
  const beijing = () => Date.now() + 8 * 3600000;
  const today = () => new Date(beijing()).toISOString().slice(0, 10);
  const newDay = '北京已过零点，今日签已更新。';
  const savedDay = (record) =>
    typeof record?.series === 'string' && /^\d{4}-\d{2}-\d{2}-/.test(record.series) ? record.series.slice(0, 10) : '';
  let midnight;
  function checkDay() {
    const quiz = document.querySelector('#tjBody > .tjQuiz');
    if (quiz && quiz.dataset.day !== today()) mount(quiz.parentNode, newDay);
  }
  // 后台计时器可能被挂起。重新唤醒、浏览器返回以及实际作答时也要核对日期。
  for (const event of ['pageshow', 'focus', 'hashchange']) window.addEventListener(event, checkDay);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkDay();
  });
  function mount(root, notice = '') {
    clearTimeout(midnight);
    midnight = setTimeout(checkDay, 86400000 - beijing() % 86400000 + 25);
    const date = today();
    const last = JMFun.load(storage, null);
    if (savedDay(last) && savedDay(last) < date) notice = newDay;
    let snapshot;
    const series = date + '-' + JMStats.end + '-' + pool.length;
    let state =
      last?.series === series && Number.isSafeInteger(last.round) && last.round >= 0
        ? last
        : { series, round: 0, picks: [], step: 0 };
    let quiz = paper(date, state.round);
    if (
      !Array.isArray(state.picks) ||
      !Number.isInteger(state.step) ||
      state.step < 0 ||
      state.step > quiz.length ||
      state.picks.length < state.step ||
      state.picks.length > state.step + 1 ||
      !state.picks.every((id, k) => quiz[k]?.options.includes(id))
    ) {
      state = { series, round: 0, picks: [], step: 0 };
      quiz = paper(date, 0);
    }
    const hit = (k) => state.picks[k] === quiz[k].answer;
    const score = () => state.picks.filter((_, i) => hit(i)).length;
    const tit = ['山门听客', '看榜学徒', '识人弟子', '听风判官', '慧眼长老', '天机神算'];
    function result() {
      return `<section class="tjFinish"><small>天机阁赐号</small><h2>${tit[score()]}</h2>
       <p>五问答中 ${score()} 题。${score() === 5 ? '卦盘都没转，你先把人认全了。' : '点开下方的题目，就知道哪一问猜岔了。'}</p>
       <button class="tjBtn primary" data-next-paper>另抽五问</button><button class="tjBtn" data-tj-go="ledger">查八榜</button></section>
       <div class="tjReview">${quiz.map((q, i) => `<details><summary>${hit(i) ? '中' : '失'}　${figures(q.ask)}</summary><p>${esc(nick(q.answer))}　·　${figures(q.proof)}</p><button class="tjBtn" data-ming="${q.answer}">看命簿</button></details>`).join('')}</div>`;
    }
    function paint(focus) {
      const existing = JMFun.load(storage, null);
      const newer = savedDay(existing) > date;
      const saved = !newer && JMFun.save(storage, state);
      snapshot = JSON.stringify(newer ? existing : state);
      const k = state.step,
        q = quiz[k],
        reveal = state.picks.length > k;
      const top = `<div class="tjQuizTop"><b>${date.slice(5).replace('-', ' 月 ')} 日 · ${state.round ? '加试 ' + state.round : '今日签'}</b>
      <div>${quiz.map((_, j) => `<i class="${j < state.picks.length ? (hit(j) ? 'good' : 'miss') : j === k ? 'current' : ''}">${j < state.picks.length ? (hit(j) ? '中' : '失') : j + 1}</i>`).join('')}</div>
      <span>中 ${score()} / 5</span></div>`;
      const reminder = notice ? `<div class="tjQuizTop" role="status" data-tj-renewed>${esc(notice)}</div>` : '';
      root.innerHTML = `<div class="tjQuiz" tabindex="-1" data-day="${date}">${top}${reminder}${
        q
          ? `<div class="tjRiddle"><small>天机第${hanNumber(k + 1)}问　·　全部月份</small>
      <h2>${figures(q.ask)}</h2>
      <div class="tjOptions">${q.options
        .map(
          (
            i,
            j
          ) => `<button data-tj-pick="${i}" ${reveal ? 'disabled' : ''} class="${!reveal ? '' : i === q.answer ? 'good' : i === state.picks[k] ? 'miss' : ''}">
        <i>${'甲乙丙丁'[j]}</i><img src="${esc(jmAsset(people[i].face))}" alt="" width="40" height="40"><b>${esc(nick(i))}</b>
        ${reveal && i === q.answer ? '<small>正解</small>' : reveal && i === state.picks[k] ? '<small>所选</small>' : ''}</button>`
        )
        .join('')}</div></div>
      ${
        reveal
          ? `<div class="tjAnswer" tabindex="-1" role="status"><strong>${hit(k) ? '料事如神' : '失之毫厘'}</strong><h3>${esc(nick(q.answer))}</h3>
       <p>${figures(q.proof)}</p><p><b>观微朱批　</b>${esc(q.line)}</p><div>
       <button class="tjBtn primary" data-tj-next>${k === 4 ? '领称号' : '下一问'} ${icon('arrow')}</button>
       <button class="tjBtn" data-ming="${q.answer}">看命簿</button>${q.link ? `<button class="tjBtn" ${q.summit ? 'data-tj-room="' + q.summit + '"' : 'data-tj-go="' + q.link + '"'}>查原榜</button>` : ''}
       ${q.word === '咖啡' ? '<button class="tjBtn" data-fun="court-1">审审那杯没留名的咖啡 ↗</button>' : ''}</div></div>`
          : ''
      }`
          : result()
      }
      ${saved ? '' : '<p>当前浏览器未能保存，答卷仅在本页保留。</p>'}</div>`;
      notice = '';
      if (focus) {
        const target = root.querySelector('.tjAnswer') || root.querySelector('.tjQuiz');
        target.focus({ preventScroll: true });
        const rect = target.getBoundingClientRect();
        if (
          rect.top < ($('.mastHead').offsetHeight || $('header').offsetHeight) ||
          rect.bottom > innerHeight - 15
        )
          target.scrollIntoView({ block: 'start' });
      }
    }
    root.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || !root.isConnected) return;
      const outdated = date !== today();
      if (outdated || JSON.stringify(JMFun.load(storage, null)) !== snapshot) {
        e.stopPropagation();
        mount(root, outdated ? newDay : '另一页已更新答卷，已为你接上最新进度。');
        root.querySelector('.tjQuiz').scrollIntoView({ block: 'start' });
        return;
      }
      if (b.dataset.tjRoom) return JMPeaks.findRoom(b.dataset.tjRoom);
      const q = quiz[state.step];
      if ('nextPaper' in b.dataset && !q) {
        state = { series, round: state.round + 1, picks: [], step: 0 };
        quiz = paper(date, state.round);
      } else if ('tjNext' in b.dataset && q && state.picks.length === state.step + 1) state.step++;
      else if (
        'tjPick' in b.dataset &&
        q &&
        state.picks.length === state.step &&
        q.options.includes(+b.dataset.tjPick)
      )
        state.picks.push(+b.dataset.tjPick);
      else return;
      paint(true);
    };
    paint(false);
  }
  window.JMGuess = { mount };
})();

