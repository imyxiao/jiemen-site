// 每日一卷。题面、选项和答案同出一份汇总，答卷只在访客设备上留存。
(() => {
  const { fmt, boards, ranking, room } = JMTian,
    data = JMStats.periods.all;
  const pool = [];
  const nick = (i) => people[i].title;
  const eligible = data.rows.map((r) => r.i);
  const questions = {
    journey: '自称斗鱼第一深情的修士，竟在 {n} 直播间留过传音。敢问这位道友是谁？',
    heart: '翻遍满卷，此人有 {n} 的弹幕落在同一间房。谁摘了归心榜的魁首？',
    volume: '谁一人便写下 {n} 弹幕，叫执笔人抄到换了三支笔？',
    days: '榜上有人累计发言 {n}，几乎把山门当作了家。哪位最勤？',
    burst: '一天留下 {n} 弹幕。谁让藏经阁一夜多装订了一册？',
    night: '午夜至清晨六点，六个钟头里累计留下 {n} 弹幕。谁领夜行榜？',
    brief: '传音惜字如金，平均每条仅 {n}。这位最省笔墨的门人是谁？',
    gold: '同样开口，有人进了聊天记录，有人进了课本。谁有 {n} 本人原话入选？'
  };
  function add(ask, answer, proof, line, link, preferred = [], summit) {
    if (eligible.includes(answer)) pool.push({ ask, answer, proof, line, link, preferred, summit });
  }
  for (const b of boards) {
    const [win, second] = ranking(b);
    if (!win || !second || win.rank === second.rank) continue;
    let ask = questions[b.id].replace('{n}', win.value);
    if (b.id === 'journey' && win.i !== 1) ask = '谁在 ' + win.value + ' 直播间留过传音，走的地方最多？';
    const detail =
      b.id === 'burst' ? win.row.day + ' · ' : b.id === 'heart' ? room(win.row.rooms[0][0]) + ' · ' : '';
    add(
      ask,
      win.i,
      `${b.title}第一　${detail}${win.value}。次席${nick(second.i)}，${second.value}。`,
      JMTian.honor(win.i).comment,
      b.id === 'volume' ? 'ledger' : 'ledger-' + b.id,
      b.id === 'journey' ? [0, 1, 3, 4] : []
    );
  }
  for (const [id, line] of [
    ['12899567', '啸月台今晚不点名。大家都知道，某个人自会答到。'],
    ['9088841', '守渡人问来客可有火折。谷主一掀袖，带来了整座焚香谷。'],
    ['11518380', '楼下问他可有愧，楼上问他续不续茶。剑客把第二个问题答得飞快。'],
    ['8727436', '倾云阙门槛磨矮三寸。修缮的银子，传功堂和戒律堂各认一半。'],
    ['9046690', '五味斋开门迎客，迎仙峰主事的比店家早到一刻。'],
    ['12512098', '山门口的铃只响了一声，锦鳞道人的行李已经收好了。'],
    ['182102', '大舅哥问他什么时候走。他回了一句，发言数又多了一条。']
  ]) {
    const s = JMPeaks.compile('all').find((x) => x.id === id);
    if (!s?.cast[0] || s.cast[0].count === s.cast[1]?.count) continue;
    const win = s.cast[0];
    add(
      `在${s.name}，哪位门人的弹幕最多，独占 ${fmt(win.count)} 条？`,
      win.i,
      `${s.name} · ${s.cast.length} 位门人共 ${fmt(s.total)} 条，${nick(win.i)}居首。`,
      line,
      'peaks',
      [],
      id
    );
  }
  for (const word of ['咖啡', '主人', '杰哥', '隐身', '晚安', '汪汪']) {
    const rows = data.rows
      .map((r) => ({ i: r.i, n: r.words.find((w) => w[0] === word)?.[1] || 0 }))
      .sort((a, b) => b.n - a.n);
    const [first, second] = rows;
    if (!first.n || first.n === second.n) continue;
    add(
      `谁最常把「${word}」写进弹幕，整卷共 ${first.n} 条？`,
      first.i,
      `每条只算一次。${nick(first.i)}有 ${first.n} 条，${nick(second.i)}有 ${second.n} 条。`,
      {
        咖啡: '账房特意叮嘱，这是提过咖啡的次数。照此单结账，牛姐明日就能开分号。',
        主人: '门下本该尊称祖师。一翻旧卷，礼数竟比师徒还周全。',
        杰哥: '祖师已答过一回，怎奈山中回音太长。',
        隐身: '此法最忌开口。每解释一句，身形就清楚一分。',
        晚安: '山中晚安有两解。一是要睡了，二是且看谁先回。',
        汪汪: '阁里原先只收人言，后来祖师亲自改了章程。'
      }[word]
    );
  }
  const [a, b, n, id, days] = data.pairs[0] || [];
  if (a !== undefined && n !== data.pairs[1]?.[2]) {
    add(
      `全宗同日同房次数最多的一对，共 ${n} 次。其中一位是${nick(a)}，另一位是谁？`,
      b,
      `两人同在${room(id)}发过弹幕的日子有 ${days} 天。同日多房分别计次，并非同时在线。`,
      '两人各走各的路，山门口卖鞋的倒以为他们约好了。',
      'peaks-pairs',
      eligible.filter((x) => x !== a)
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
       <p>五问答中 ${score()} 题。${score() === 5 ? '卦盘都没转，你先把人认全了。' : '错过的天机，都藏在卷下的判词里。'}</p>
       <button class="tjBtn primary" data-next-paper>另抽五问</button><button class="tjBtn" data-tj-go="ledger">查八榜</button></section>
       <div class="tjReview">${quiz.map((q, i) => `<details><summary>${hit(i) ? '中' : '失'}　${esc(q.ask)}</summary><p>${esc(nick(q.answer))}　·　${esc(q.proof)}</p><button class="tjBtn" data-ming="${q.answer}">看命簿</button></details>`).join('')}</div>`;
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
      <h2>${esc(q.ask)}</h2>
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
       <p>${esc(q.proof)}</p><p><b>肖哥朱批　</b>${esc(q.line)}</p><div>
       <button class="tjBtn primary" data-tj-next>${k === 4 ? '领称号' : '下一问'} ${icon('arrow')}</button>
       <button class="tjBtn" data-ming="${q.answer}">看命簿</button>${q.link ? `<button class="tjBtn"  ${q.summit ? 'data-tj-room="' + q.summit + '"' : 'data-tj-go="' + q.link + '"'}>查原榜</button>` : ''}</div></div>`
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
