(function createRankings() {
  'use strict';
  // 只核对入围笺。引文用已公开的永久索引，计量和排序在打开时重算。
  const catalog = [
    [
      '温言榜',
      'long',
      '三句安慰话，只数汉字，字多的排前面',
      '谁把「看看风景」说成一封长信，还要她翻转镜头？',
      [
        ['0-1203', '杰哥 · 英梓', '让她抬眼看山色，自己低头写长笺。为了劝英子少看一会儿屏幕，先请她读完这么长一行字。'],
        ['3-671', '烟皇 · 大鹅', '别人忙着挑错，他偏替大鹅数做得好的地方。灯火不声张，照人最久长。'],
        ['5-1268', '阿绿 · 暖妹', '旁人忙着判输赢，他先替暖宝宝讨一句公道。答得对不对另议，认真二字得记。']
      ]
    ],
    [
      '回马榜',
      'gap',
      '同一桩事说两遍，间隔短者居先',
      '谁只花六秒，又说了一遍想念，专为给徒弟补个逗号？',
      [
        ['0-491 0-492', '杰哥 · 英梓', '人还在门边，话已走两遍。山门的规矩，头一遍算告辞，第二遍才算数。'],
        [
          '5-150978 5-150979',
          '阿绿 · 暖妹房',
          '第一遍说想徒弟。六秒后，他在「徒弟」后面加了个逗号。我读了一遍，这么一停，倒像等人家应一声。'
        ],
        ['yang-12 yang-13', '1哥 · 羊羊', '十五秒，1哥就把请羊羊吃螃蟹的日子定下来了。大家都熟的那个日子，改天。']
      ]
    ],
    [
      '夜巡榜',
      'late',
      '各取一条夜话，只比凌晨钟点，越晚越高',
      '哪位在文文房里熬到三点三十八分，还在为一句「幼稚」讨公道？',
      [
        ['0-554', '杰哥 · 英梓', '快到凌晨三点了，杰哥还在琢磨，英子怎么认出我来的？我倒想问一句，万一她没认出来，你还睡得着吗？'],
        ['4-200', '徐哥 · 文文（251）', '都凌晨三点多了，徐哥还没睡。仔细一读，没睡的是他那点委屈。'],
        ['5-6321', '阿绿 · 暖妹', '「我错了」三个字都低了头，后面那双眼睛还往天上翻。']
      ]
    ],
    [
      '护身榜',
      'gap',
      '两句之间，谁最快补上一句解释',
      '谁跟大鹅说自己不封人，二十五秒后才说是怕自己被封？',
      [
        ['3-138 3-139', '烟皇 · 大鹅', '别人求个房管，好替主播守门。烟皇求个房管，怕哪天自己被关在门外。'],
        [
          '4-365 4-366',
          '徐哥 · 文文（251）',
          '在文文面前，学杰学的功劳归徐哥。具体哪句话说得肉麻，那得找当晚借号的人。'
        ],
        ['yang-1 yang-2', '1哥 · 暖妹房念羊羊', '告诉暖妹自己想羊羊了。三十八秒后，1哥连信也懒得写了，打算把自己寄过去。']
      ]
    ],
    [
      '惜墨榜',
      'short',
      '直抒胸臆，只数汉字，少者居先',
      '谁在暖妹房里只写了三个字，连那句「我爱你」的标点都省了？',
      [
        ['6-363', 'CS哥 · 暖妹', 'CS哥平常最爱提醒别人，开头那个字母要大写。这回稳了，三个汉字。'],
        ['yang-7', '1哥 · 羊羊', '不写门牌也不写街巷。五个字一出，听澜峰连夜把行李搬了。'],
        ['3-659', '烟皇 · 大鹅', '我喜欢他劝大鹅的这六个字。再多讲两条道理，倒像又给她布置了功课。']
      ]
    ],
    [
      '同声榜',
      'gap',
      '同场同句，前后相差几秒',
      '谁在暖妹房里连着两日，留下五对同秒的「暖妹天天开心」？',
      [
        [
          '5-6820 6-5523 5-6900 6-5532 5-7363 6-5957 5-7377 6-5959 5-7561 6-6026',
          '阿绿 × CS哥',
          '五回都是同一句、同一秒。两峰隔水各执一笔，落下去却只听见一声。'
        ],
        ['1-3279 3-1220', '罡哥 × 烟皇', '前脚刚让杰哥先上，后脚又有人替他排了一次队。谦让之道，专让祖师。'],
        ['4-360 12-818', '徐哥 × 1哥', '劝杰哥勇敢一次，十二秒后再劝一次。勇敢的名额只有一个，军师倒占两席。']
      ]
    ],
    [
      '传声榜',
      'bark',
      '只数入选弹幕里的「汪」，一字作一声',
      '谁一边说自己被狗训，一边替串子补记录，五条弹幕合计十五声？',
      [
        ['0-74 0-90 0-232 0-419 0-1494', '杰哥 · 英梓房', '一条三声，五条十五声。数到一半，隔壁养的那只也来帮忙了。'],
        [
          '9-2808 9-2987 9-3114 9-3259',
          '小畅 · 电饭宝',
          '连明日也没法继续了，末尾三声却一声没短。钱袋可空，礼数须周。'
        ],
        ['17-116984', '苏少 · 暖妹', '苏少，你这句「汪汪难以启齿啊」，开头那两个字，要不要我先替你算上？']
      ]
    ],
    [
      '报喜榜',
      'date',
      '十二月三封喜报，先到者列前',
      '谁最早在羊羊房里报喜，说自己找到家了？不到一分钟便开始问三金五金。',
      [
        [
          'yang-7 yang-8 yang-9',
          '1哥 · 羊羊',
          '从找到家，到问三金五金，只隔五十八秒。再给他片刻，连五金店都开好了。'
        ],
        ['0-74', '杰哥 · 英梓', '报喜的有两位。一位长了本事，一位长了尾巴。'],
        ['9-3259', '小畅 · 电饭宝', '门外是副族长，门内是接引使。罡哥才露半边袍，小畅已把三声报。']
      ]
    ]
  ];
  function prepare([title, method, rule, riddle, entries]) {
    const ranked = entries.map(([refs, caption, note]) => {
      const texts = refs.split(' ').map((k) => archive.idx[k] && getRef(k));
      if (texts.some((q) => !q || q.type !== '本人弹幕')) return null;
      const stamp = (q) => Date.parse(q.t.replace(' ', 'T') + '+08:00') / 1000;
      const text = texts[0].m,
        time = texts[0].t;
      let value, label;
      if (method === 'gap') {
        value = stamp(texts[1]) - stamp(texts[0]);
        label = value + ' 秒';
      } else if (method === 'date') {
        value = stamp(texts[0]);
        label = time.slice(5, 10).replace('-', '月') + '日';
      } else if (method === 'late') {
        label = time.slice(11);
        value = -Number(label.replaceAll(':', ''));
      } else if (method === 'bark') {
        value = -texts.reduce((n, q) => n + q.m.split('汪').length - 1, 0);
        label = -value + ' 声';
      } else {
        const length = (text.match(/\p{Script=Han}/gu) || []).length;
        value = method === 'long' ? -length : length;
        label = length + ' 字';
      }
      const members = [...new Set(texts.map((q) => q.p))];
      const name = members.map((p) => (p.i === 4 ? '徐哥' : p.title)).join(' × ');
      return { refs, caption, note, texts, members, name, value, label };
    });
    if (ranked.includes(null)) return null;
    ranked.sort((a, b) => a.value - b.value);
    return { title, rule, riddle, ranked };
  }
  const boards = catalog.map(prepare).filter(Boolean);
  const shuffle = (list) => {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };
  let current = 0,
    seat = 0,
    game = null,
    paused = null,
    tucked = false,
    stored = true;
  // 只保存本局的榜号和席次，读回时重新关联原榜。原笺或名次变了就不套用旧答案。
  const progress = progressSlot('jiemen.rank.v1');
  const edition = progressVersion(boards.map((b) => [b.title, b.ranked.map((row) => row.refs)]));
  function save() {
    const round = game || paused;
    const data = { edition, current, seat, tucked, playing: !!game };
    if (round) {
      const { order, step, choices, picks } = round;
      data.round = {
        order, step,
        choices: choices.map((list, i) => list.map((row) => boards[order[i]].ranked.indexOf(row))),
        picks: picks.map((row, i) => choices[i].indexOf(row))
      };
    }
    stored = progress.save(data);
  }
  function restore(data) {
    current = seat = 0;
    game = paused = null;
    tucked = false;
    const index = (i, n) => Number.isInteger(i) && i >= 0 && i < n;
    const distinct = (ids, n) => Array.isArray(ids) && ids.length <= n &&
      new Set(ids).size === ids.length && ids.every((i) => index(i, n));
    if (data?.edition !== edition || !index(data.current, boards.length) ||
        !index(data.seat, boards[data.current].ranked.length)) return;
    if (data.round) {
      const { order, step, choices, picks } = data.round;
      if (!distinct(order, boards.length) || !order.length || !index(step, order.length + 1) ||
          !Array.isArray(choices) || choices.length !== order.length ||
          !Array.isArray(picks) || picks.length > order.length ||
          (picks.length !== step && picks.length !== step + 1)) return;
      const round = { order, step, choices: [], picks: [] };
      for (let i = 0; i < order.length; i++) {
        const ranked = boards[order[i]].ranked;
        if (!distinct(choices[i], ranked.length) || choices[i].length !== ranked.length) return;
        const rows = choices[i].map((id) => ranked[id]);
        round.choices.push(rows);
        if (i < picks.length) {
          if (!index(picks[i], rows.length)) return;
          round.picks.push(rows[picks[i]]);
        }
      }
      if (data.playing === true) game = round;
      else paused = round;
    }
    current = data.current;
    seat = data.seat;
    tucked = data.tucked === true;
  }
  function portraits(row) {
    return `<span class="dbFaces" aria-hidden="true">${row.members.map((p) => pic(p.i)).join('')}</span>`;
  }
  function slip(q) {
    return `<div class="dbSlip verse"><div><button data-person="${q.p.i}">${esc(q.p.title)} ↗</button><span>${esc(q.r)}</span><time>${esc(q.t)}</time>${copyBtn(q)}</div><blockquote>${esc(q.m)}</blockquote></div>`;
  }
  function evidence(row, cut = 2) {
    const extra = row.texts.slice(cut);
    return `<div class="dbCase"><h4>${esc(row.caption)}<em>${row.label}</em></h4>
      ${row.texts.slice(0, cut).map(slip).join('')}
      ${extra.length ? `<details><summary>余下 ${extra.length} 条弹幕 · 展开看</summary>${extra.map(slip).join('')}</details>` : ''}
      <p><b>肖哥戏评</b>${row.note}</p></div>`;
  }
  function launch(all) {
    const order = shuffle(all);
    paused = null;
    game = { order, step: 0, choices: order.map((i) => shuffle(boards[i].ranked)), picks: [] };
  }
  function reading() {
    const { ranked, rule } = boards[current];
    return `<div class="dbTabs" role="group" aria-label="分榜">${boards.map((q, i) => `<button data-db-tab="${i}" aria-pressed="${i === current}">${q.title}</button>`).join('')}</div>
      <div class="dbRule"><b>${rule}</b><span>点名字看原话</span></div>
      <div class="dbGrid"><div class="dbSeats">${ranked.map((row, i) => `<button data-db-seat="${i}" aria-pressed="${seat === i}"><i>${'壹贰叁'[i]}</i>${portraits(row)}<strong>${esc(row.name).replace(' × ', '<wbr> × <wbr>')}</strong><em>${row.label}</em></button>`).join('')}</div>
      <div aria-live="polite">${evidence(ranked[seat])}</div></div>`;
  }
  function match() {
    const { order, step, choices, picks } = game;
    const total = order.length;
    const right = (k) => picks[k] === boards[order[k]].ranked[0];
    const wins = picks.filter((_, k) => right(k)).length;
    const dots = `<div class="dbRoute" aria-hidden="true">${order.map((_, i) => `<span class="${i < picks.length ? (right(i) ? 'dbWin' : 'dbMiss') : ''}"></span>`).join('')}</div>`;
    if (step === total) {
      const title =
        wins === total
          ? '风云掌印使'
          : wins * 4 >= total * 3
            ? '听声辨人手'
            : wins * 2 >= total
              ? '识人小仙'
              : '看热闹散人';
      return `${dots}<div class="dbFinish"><small>猜中 ${wins} / ${total} 席</small><h3 tabindex="-1">${title}</h3>
      <p>${wins === total ? '一眼识尽满山仙，蒙面也知谁递笺。' : '山外有山楼外楼，认错同门莫低头。'}</p>
      <div class="dbReview">${order.map((i, k) => `<button data-db-review="${i}"><small>${right(k) ? '中' : '误'} · ${boards[i].title}</small>${esc(boards[i].ranked[0].name)} ↗</button>`).join('')}</div>
      <div class="dbAgain">${wins < total ? '<button class="dbGold" data-db-retry>再猜错题 · ' + (total - wins) + ' 席</button>' : ''}
      <button class="${wins === total ? 'dbGold' : 'dbReset'}" data-db-start>重猜八榜</button></div></div>`;
    }
    const board = boards[order[step]],
      answer = board.ranked[0],
      picked = picks[step];
    return `${dots}<div class="dbPlay"><small>${board.title}　·　${step + 1}/${total} 擂　·　中 ${wins} 席</small>
      <h3 tabindex="-1">${board.riddle}</h3>
      <div class="dbPicks">${choices[step].map((row, j) => `<button data-db-pick="${j}" ${picked ? 'disabled' : ''} class="${!picked ? '' : row === answer ? 'dbWin' : row === picked ? 'dbMiss' : ''}">${portraits(row)}<strong>${esc(row.name).replace(' × ', '<wbr> × <wbr>')}</strong><small>${!picked ? '甲乙丙'[j] : row === answer ? '榜首' : row === picked ? '所猜' : row.label}</small></button>`).join('')}</div>
      ${
        picked
          ? `<div class="dbReply"><b tabindex="-1">${right(step) ? '一猜便中' : '这一席看走眼了'} · ${esc(answer.name)}夺魁</b>
      <button class="dbGold" data-db-next>${step + 1 === total ? '领称号' : '下一擂'} →</button></div>${evidence(answer)}`
          : ''
      }</div>`;
  }
  function mount(root, filter) {
    if (!boards.length || root.querySelector('.jmDouBang')) return;
    const box = document.createElement('section');
    box.className = 'jmDouBang';
    box.setAttribute('aria-label', '风云擂台');
    root.prepend(box);
    progress.sync(restore);
    let folded = filter !== 0 || tucked;
    function draw(target) {
      if (target) save();
      box.classList.toggle('dbFolded', folded);
      const round = game || paused;
      const resume = round && round.step === round.order.length ? '回看战绩' : '继续猜榜';
      box.innerHTML = `<div class="dbBanner"><div><small>杰门 · 八榜会武</small><h2>风云擂台</h2>
        <p>${stored ? '只比笺中趣，不量席外心。' : '无法保存，刷新后进度会丢失。'}</p></div>
        <div class="dbActions">${folded ? '<button data-db-expand>展开分榜</button>' : '<button data-db-fold>收起擂台</button>'}
        <button class="dbGold" data-db-toggle>${game && !folded ? '回看分榜' : round ? resume : '猜榜首'} ${icon('arrow')}</button></div></div>
        ${folded ? '' : `<div class="dbInner">${game ? match() : reading()}</div>`}`;
      if (!target) return;
      const focus = box.querySelector(target);
      if (focus) {
        focus.focus({ preventScroll: true });
        const rect = focus.getBoundingClientRect();
        if (focus.matches('.dbReply b'))
          focus.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
        else if (focus.matches('.dbPlay h3, .dbFinish h3'))
          box.querySelector('.dbRoute').scrollIntoView({ block: 'start', behavior: 'instant' });
        else if (rect.top < ($('.mastHead')?.offsetHeight || $('header').offsetHeight) || rect.bottom > innerHeight - 20)
          focus.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const d = b.dataset;
      if (Object.keys(d).some((key) => key.startsWith('db')) && progress.sync(restore)) {
        folded = tucked;
        draw();
        toast('另一页已更新擂台，请从新进度继续');
        return;
      }
      if ('dbFold' in d) {
        folded = tucked = true;
        draw('[data-db-expand]');
      } else if ('dbExpand' in d) {
        folded = tucked = false;
        if (game) paused = game;
        game = null;
        draw('[data-db-tab][aria-pressed=true]');
      } else if ('dbToggle' in d || 'dbStart' in d || 'dbRetry' in d) {
        if ('dbToggle' in d && game && !folded) {
          paused = game;
          game = null;
        } else if ('dbToggle' in d && paused) {
          game = paused;
          paused = null;
        } else if ('dbRetry' in d) launch(game.order.filter((i, k) => game.picks[k] !== boards[i].ranked[0]));
        else if (!folded || !game) launch(boards.map((_, k) => k));
        folded = tucked = false;
        draw(!game ? '[data-db-tab][aria-pressed=true]' : game.picks.length > game.step ? '.dbReply b' : '.dbPlay h3, .dbFinish h3');
      } else if ('dbTab' in d || 'dbReview' in d) {
        if (game) paused = game;
        game = null;
        current = Number(d.dbTab ?? d.dbReview);
        seat = 0;
        draw('[data-db-tab][aria-pressed=true]');
      } else if ('dbSeat' in d) {
        seat = Number(d.dbSeat);
        draw('[data-db-seat][aria-pressed=true]');
      } else if ('dbPick' in d && game && game.picks.length === game.step) {
        game.picks.push(game.choices[game.step][Number(d.dbPick)]);
        draw('.dbReply b');
      } else if ('dbNext' in d && game && game.picks.length === game.step + 1) {
        game.step++;
        draw('.dbPlay h3, .dbFinish h3');
      }
    });
    draw();
  }
  window.JMDouBang = { mount };
})();
