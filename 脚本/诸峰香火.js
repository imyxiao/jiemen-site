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
  // 只有天机已题名的房间可成独立小志。无名房仍留在原榜中计数。
  const notes = window.JMPeakNotes || {};
  const has = (id) => /^[1-9]\d*$/.test(String(id)) &&
    !!JMStats.rooms[id] && JMStats.rooms[id] !== '其他房间' && compile('all').some(s => s.id === String(id));
  const names = (id) => [...new Set([room(id), JMStats.rooms[id], notes[id]?.alias].filter(Boolean))];
  function guestNames(i) {
    const p = people[i];
    return [p.title, p.n, p.a, p.dao, p.mountain, ...p.old].join(' ');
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
  function pairInfo(text) {
    const words = jmTerms(text.replace(/同游/g, ' ').replace(/[与和跟、+×]/g,' '));
    if (words.length !== 2) return;
    const seats = words.map(aliases => people.find(p =>
      [p.title,p.dao,p.n,p.a,...p.old].some(name => aliases.includes(norm(name)))
    )?.i);
    if (seats.includes(undefined) || seats[0] === seats[1]) return;
    const pair = JMStats.periods.all.pairs.find(([a,b]) => seats.includes(a) && seats.includes(b));
    return { seats, common: pair && has(pair[3]) ? 'peak-' + pair[3] : '', days: pair?.[4] };
  }
  const link = (key, text, cls = '') =>
    '<button type="button" class="' + cls + '" data-peak-route="' + esc(key) + '">' + text + '</button>';
  const bookButton = (id, label) =>
    '<button type="button" class="tjBtn jmPeakDoor" data-peak-book="' + esc(id) + '">' + esc(label) + ' ↗</button>';
  const keepers = {
    3903192: ['七星营 · 苏阿灿', '帐前灯影小，扇底笑声长。', '苏阿灿有一条待客规矩。进帐先把寿星让到上座，离军师远些。他自己守着灯，手里还攥个罩子。灯灭了能再点，师父好容易借来的那几年，叫人往哪儿找零去？'],
    12846805: ['麦浪坡 · 小田', '麦穗低头笑，风过又一行。', '小田给常客留了本签到簿。起初，苏州哥问老祖是谁，后来专挑帅宝的名字喊。只有那位被点到的，回回画三个圈。小田推了推眼镜，把簿子转过去，请他补个落款。好嘛，又是三个圈。'],
    12869858: ['枕月亭 · 小冉', '月落帘钩静，猫来枕上温。', '小冉的亭子里，进门得交两样东西。名字交给隐灾哥参详，枕头交给柜上收好。后来有一位客人既要改名，又想在枕上团成一团。小冉给他留了个靠窗的座。铜铃才响，窗边一人一猫，同时回了头。']
  };
  const keeperAlt = {
    3903192: '苏阿灿戴黑框眼镜，披青甲，在七星营前提灯',
    12846805: '小田的眼镜旁别着粉格小夹，一只小狗从她手里的书中探头',
    12869858: '小冉鬓边系着白色蝴蝶结，拈起铜铃逗怀里的橘猫'
  };
  function hostPage(id) {
    if (!keepers[id]) return '';
    const [title, verse, story] = keepers[id];
    const path = '素材/山中客/' + id;
    return `<section class="jpKeeper"><a target="_blank" rel="noopener" href="${esc(jmAsset(path + '-原画.webp'))}">
      <img alt="${esc(keeperAlt[id] || title)}" src="${esc(jmAsset(path + '.webp'))}"><span>看原画 ↗</span></a>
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
      if (String(t.room) === id) card('data-river="' + i + '"', '女君列传', t.title, t.preview);
    });
    if (['5135383','12899567','9667590'].includes(id))
      card('data-peak-route="parallel"', '山外对读', '查猪与杰哥');
    for (const f of archive.folios) {
      if (JMRead.library().docs.get(f.route).rooms.has(id)) card('data-peak-route="' + esc(f.route) + '"', '镜中人', f.title, f.mini);
    }
    const pictures = archive.outings.filter(a => String(a.room) === id || a.otherRooms?.includes(id));
    if (keepers[id]) pictures.sort((a, b) => a.quotes[0]['时间'].localeCompare(b.quotes[0]['时间']));
    for (const a of pictures) {
      card('data-plate="' + a.id + '"', '同游图 · 第' + hanNumber(a.id) + '幅', a.title, '素材/' + a.thumb);
    }
    archive.drama.forEach((t, i) => {
      if (String(t.room) !== id) return;
      const related = pictures.find(a => a.id === t.plate);
      const title = related?.title === t.title ? t.quiz.ask.split('。').filter(Boolean).at(-1) : t.title;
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
    return '<h3>每月传音 <small>共 ' + fmt(list.reduce((n,x) => n + x.n,0)) + ' 条</small></h3><div class="jpMonths">' +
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
    // 每位来客各领一程，只举他自己传音多、又已题名的去处。
    for (const {i} of cast) {
      const other = JMStats.periods.all.rows.find(r => r.i === i)?.rooms
        .find(([key]) => key !== id && !next.has(key) && has(key));
      if (other) next.set(other[0],i);
      if (next.size === 3) break;
    }
    const lines = [...next].map(([key,i]) => link('peak-' + key,
      '<small>随' + esc(getName(i)) + '走一程</small><b>' + esc(roomTitle(key)) + ' ↗</b>')).join('');
    return (lines ? '<h3>顺路再访</h3><div class="jpTrails">' + lines + '</div>' : '') +
      '<div class="jpTail">' + link('peaks','看诸峰香火') + link('peaks-pairs','翻同游榜') + '</div>';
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
      (art ? '<img src="' + esc(jmAsset(art)) + '" alt="">' : '<div class="jpMountains" aria-hidden="true"></div>') +
      '<div><small>' + esc([place(id), category, '房号 ' + id].filter(Boolean).join('　·　')) + '</small>' +
      '<h2>' + esc(room(id)) + '</h2>' +
      (names(id).length > 1 ? '<p>' + esc(names(id).slice(1).join('　/　')) + '</p>' : '') +
      '<strong>' + s.cast.length + ' 位门人　·　' + fmt(s.total) + ' 条传音</strong></div></div>';
    const leaf = intro ? '<section class="jpBrush"><small>观微手记　·　演义</small>' +
      (title ? '<h3>' + esc(title) + '</h3>' : '') + '<p>' + esc(intro) + '</p></section>' : '';
    const body = '<article class="jmPeakBook">' + head + '<div class="jpScroll">' + hostPage(id) + leaf + JMRead.peak(id) + picturePages(id) +
      visitors(s) + calendar(id) + '<p class="jpRoomAside">' + esc(JMTian.range('all')) +
      '　·　按已收原笺计，首尾两月可能不全。</p>' + onwards(s) + '</div></article>';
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
      <small>最常同游　${has(id) ? bookButton(id, room(id)) : esc(room(id))} · ${count} 天</small>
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
    <strong>${fmt(total)} <small>条传音</small></strong>
    <div class="jpRead">${has(id) ? bookButton(id,'读诸峰小志') : ''}${tale(id)}</div>
   </div><div class="tjPeakCopy">
    ${comment ? `<p><b>观微批曰</b>${esc(comment)}</p>` : ''}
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
          norm(termList(s)).replaceAll(' ', ''),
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
  window.JMPeaks = { mount, compile, findRoom, has, open, directory, pairInfo };
})();
