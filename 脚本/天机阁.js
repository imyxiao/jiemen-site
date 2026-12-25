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
    6: ['守阙真人', '戒律堂查出一处错字。有人写CS哥常来倾云阙，他提笔把「常来」改作「常住」。'],
    7: ['万里传灯', '使君万里传道，人刚过玉门关，那句「暖妹天天开心」倒先回了中原。'],
    8: ['逍遥说客', '阁主去五味斋问今日有何好菜。宝姐端来一碟瓜子，他便知今日有戏。'],
    9: ['五味常客', '迎仙峰挂了块小牌，正面写「来客请稍候」。翻过来，背面写「急事来五味斋找我」。'],
    10: ['一唤千金', '旁人传音按千计，首徒开口只消五声。还没唤完，师父先把钟收走了。'],
    11: ['半梦听令', '回音峰有一桩怪事，前山才说半句，后山已有人接下半句。问他醒否，答曰再催一道。'],
    12: ['听铃过客', '1哥说，羊羊一摇铃，他就回家。暖妹听完，在倾云阙门口也挂了一只。如今铃声一起，他先得辨一辨风向。'],
    13: ['六境知归', '问阿东怎么去倾云阙，他能指条近路。问他怎么回来，他把罗盘递了过来。走这条路的人，鲜有问过归途的。'],
    14: ['听风辨杰', '雪绒不用辨脚步。夜风里但凡有一句「某个人」，便知祖师又没走远。'],
    15: ['飞笺散人', '纸上写的是云游四海，折起两翼放出去，头一站却认得白发台。'],
    16: ['拂尘隐士', '有人问掌帚使为何惜字。他指了指满地飞笺，叹道「诸位少说一句，我便早歇一刻」。'],
    17: ['满勤财神', '财神出门不带历书。账房若要数日子，翻一翻苏少哪天没来，算得更快。'],
    18: ['星灯妙手', '苏州哥点一盏灯，能照见三国旧事。惟独没照见帐门外有位寿星，正深吸一口气。'],
    19: ['听书有扇', '帅宝合起羽扇，诸位只管密谋。扇骨往案上一磕，后排说，劳驾再大点声。'],
    20: ['听雷辨猫', '惊堂木往下一拍，四野雷鸣。隐灾哥贴案听了听，里面夹着三声喵。'],
    21: ['枕月衔铃', '充电宝说要做自己。小冉轻轻一摇铃，他立刻把这句话翻成了猫话。']
  };
  function honor(i) {
    const [title, comment] = notes[i] || [people[i].dao || '新入山门', '一笺初落，静候下文。'];
    return { name: title, comment };
  }
  const favorite = (r) => r.rooms.find(([id]) => id);
  const countRooms = (r) => r.rooms.filter(([id]) => id).length;
  const boards = [
    ['volume', '万言榜', '传音总量', '每条发言算一次传音，各处合计，传音多的排在前面。', (r) => r.total, '条'],
    [
      'heart',
      '归心榜',
      '常驻占比',
      '发言最多的那一间，占本人全部传音的几成？占比越高，排名越靠前。',
      (r) => (favorite(r)?.[1] || 0) / r.total,
      '%'
    ],
    ['journey', '云游榜', '游历房间', '数数各人在哪几间房留过话。同一房间改过名，也只算一间。', countRooms, '间'],
    ['days', '勤修榜', '发言天数', '同一天里，发一句还是发一千句，都算一天。', (r) => r.active, '天'],
    ['burst', '传音榜', '单日峰值', '发得最多的一天有多少条？并列时显示最早的日期。', (r) => r.peak, '条'],
    ['night', '夜行榜', '夜半传音', '只数北京时间零点到清晨六点前的传音。', (r) => r.night, '条'],
    ['brief', '惜字榜', '句均字数', '每条传音平均几个字？不计空格和换行，字少的排在前面。', (r) => r.chars / r.total, '字'],
    ['gold', '金句榜', '入选原笺', '本人有多少句原话入选语录阁？按发言月份计，不含转述。', (r) => r.picks, '则']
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
  const views = [
    ['gazette', '听风楼', '杰门邸报', 'news'],
    ['rank', '风云榜', '猜榜首、看原话', 'book'],
    ['ledger', '万言簿', '八榜 · 传音排行', 'mount'],
    ['duel', '同门斗法', '两人对决 · 海报', 'cross'],
    ['peaks', '诸峰香火', '房间 · 同日同游', 'crest'],
    ['guess', '天机竞猜', '每日五问', 'cast']
  ];
  const viewLabel = (section) => views.find((v) => v[0] === section)?.[1];
  const gate = document.createElement('div');
  gate.id = 'tjGate';
  gate.hidden = true;
  $('.toolbar').before(gate);
  const periodOf = (code) => (code ? code.slice(0, 4) + '-' + code.slice(4) : 'all');
  function parse(key) {
    if (window.JMNews?.parse(key)) return {view:'gazette', period:'all', key};
    const match =
      /^(rank|guess|ledger(?:-[a-z]+)?|peaks(?:-pairs|-crowd)?|duel(?:-\d{1,3}-\d{1,3})?)(?:-([0-9]{6}))?$/.exec(
        key
      );
    if (!match) return;
    const [view, arg, other] = match[1].split('-'),
      period = periodOf(match[2]);
    if (!(period === 'all' || S.months.includes(period)) || (['rank', 'guess'].includes(view) && match[2]))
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
    gate.innerHTML =
      '<div role="group" aria-label="天机阁分卷" class="tjNav">' +
      views
        .map(
          ([id, title, small]) =>
            `<button data-tj-go="${route(id, ['rank', 'guess', 'gazette'].includes(id) ? 'all' : at.period)}" aria-pressed="${id === at.view}"><b>${title}</b><small>${small}</small></button>`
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
        `<div class="tjSub"><div><strong>${viewLabel(at.view)}</strong><span>${range(at.period)} <em>${fmt(total(at.period))} 条传音</em></span></div>${tools}</div>`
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
     <p>本簿收录 ${seats.size} 位门人的发言，每条记作一次传音。观微执笔，不入此榜。日期按北京时间算，房间改名仍按原房号合计，未题名的房间用代号区分。${unassigned ? '本期有 ' + fmt(unassigned) + ' 条缺少房号，计入传音总量，不计房间数和同游。' : ''}同一条发言收进好几卷，只记一次。若当真连说三遍，照记三次。</p>
     <p>各卷所记时段和房间不同，首尾两月未必齐全。当月没留下传音的门人不入月榜。同分并列。题名与观微朱批皆为戏作，数字只说明谁在何时何处留过多少话。</p></details>`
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
        return '夜间占 ' + percent(r.night / r.total);
      case 'brief':
        return '共 ' + fmt(r.chars) + ' 字';
      case 'gold':
        return '收录 ' + fmt(r.total) + ' 条原文';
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
  const ring = `<svg class="tjDial" aria-hidden="true" viewBox="0 0 120 120" stroke="currentColor" fill="none">
 <circle cx="60" cy="60" r="53"/><circle cx="60" cy="60" r="47" stroke-width="4" stroke-dasharray="1 3.1"/>
 <circle cx="60" cy="60" r="40"/><path d="M60 7 73 47 113 60 73 73 60 113 47 73 7 60 47 47Z"/>
 <path d="M23 23 60 40 97 23 80 60 97 97 60 80 23 97 40 60Z"/><circle cx="60" cy="60" r="10" fill="currentColor"/></svg>`;
  $('#jmStageLinks').insertAdjacentHTML(
    'afterend',
    `<section id="tjHome" aria-label="天机阁">
  <button data-tj-go="ledger">${ring}<span><b>天机阁 <i>·</i> 万言簿</b><small>${seats.size} 位门人　${fmt(total('all'))} 条传音</small></span>${icon('arrow')}</button>
  <div><button data-tj-go="duel">同门斗法</button><button data-tj-go="peaks">诸峰香火</button><button data-tj-go="guess">每日一猜</button></div></section>`
  );
})();
