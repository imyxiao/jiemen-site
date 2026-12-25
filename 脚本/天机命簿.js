// 天机命簿只读站内全期汇总。月图与日历联动，其他榜目始终为全期口径。
(() => {
  const allowed = (i) => Number.isInteger(i) && i >= 0 && i !== 2;
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (n) => JMTian.fmt(n);
  const ratio = (a, b) => (b ? (a * 100) / b : 0);
  const pct = (a, b) => (a && ratio(a, b) < 0.1 ? '不足 0.1%' : ratio(a, b).toFixed(1) + '%');
  const hours = '子丑寅卯辰巳午未申酉戌亥';
  const names = [
    '夜半',
    '鸡鸣',
    '平旦',
    '日出',
    '食时',
    '隅中',
    '日中',
    '日昳',
    '晡时',
    '日入',
    '黄昏',
    '人定'
  ];
  const time = (k) => pad((2 * k + 23) % 24) + ':00–' + pad(2 * k) + ':59';
  const chineseMonth = (key) => key.slice(0, 4) + '年' + Number(key.slice(5)) + '月';
  const monthDate = (day) => Number(day.slice(5, 7)) + '月' + Number(day.slice(8)) + '日';
  const sections = [
    ['top', '卷首'],
    ['month', '月历'],
    ['watch', '时辰'],
    ['rooms', '房间'],
    ['words', '口头禅'],
    ['ranks', '荣誉']
  ];
  const title = (name, desc = '') =>
    `<div class="mbTitle"><h3>${name}</h3>${desc ? `<small>${desc}</small>` : ''}</div>`;

  function portrait(p, row, roster, data) {
    const medal = JMTian.honor(p.i);
    const avg = row.active ? Math.round(row.total / row.active) : 0;
    const length = row.total ? (row.chars / row.total).toFixed(2) : '0';
    const facts = [
      ['传音总数', fmt(row.total), '条'],
      ['发言天数', fmt(row.active), '天'],
      ['到访房间', fmt(row.rooms.filter(([id]) => id).length), '间'],
      ['单日最高', fmt(row.peak), '条']
    ];
    const count = `<div class="mbFacts">${facts
      .map(([label, n, unit]) => `<div><span>${label}</span><b>${n}</b> ${unit}</div>`)
      .join('')}</div>`;
    return `<div class="mbTop" data-mb-section="top" tabindex="-1">
      <div class="mbBar"><span>全期 <span>${esc(JMTian.range('all'))}</span></span>
      <select data-mb-person aria-label="切换门人">
        <option selected disabled value="">换门人</option>
        ${roster.map(({ i }) => `<option value="${i}" ${i === p.i ? 'disabled' : ''}>${esc(people[i].title)}${i === p.i ? ' · 本卷' : ''}</option>`).join('')}
      </select></div>
      <div class="mbFront">
        <div class="mbPortrait" aria-hidden="true">${pic(p.i)}</div>
        <div class="mbName"><div><h2>${esc(p.title)}</h2><strong>${esc(medal.name)}</strong></div>
          <p>${esc(p.pos)} · 昵称 ${esc(p.n)}</p>
        </div>
        <div class="mbDoors"><button class="tjBtn" data-person="${p.i}">人物小传 ↗</button>
        <button class="tjBtn primary" data-duel-with="${p.i}">入擂斗法 ${icon('arrow')}</button></div>
        <div class="mbRed"><b>观微朱批</b><p>${esc(medal.comment)}</p>${JMRead.highlight('member-' + p.uid)}</div>
      </div>
      ${count}
      <p class="mbRecord">${row.day ? `${esc(monthDate(row.day))}传音最多。` : ''}有发言的日子，平均每天 <b>${fmt(avg)}</b> 条。每条平均 <b>${length}</b> 字，语录阁选录 <b>${fmt(row.picks)}</b> 条。</p>
      <small class="mbDetail">一条发言记作一次传音。全期共 ${fmt(row.chars)} 字，空格和换行不计。</small>
    </div>`;
  }

  function trend(months, selected) {
    const max = Math.max(1, ...months.map((m) => m.total));
    const y = (n) => (100 - (n * 100) / max).toFixed(2);
    const path = months.map((m, k) => (k ? 'L' : 'M') + (k * 100 + 50) + ',' + y(m.total)).join(' ');
    const width = months.length * 100;
    return `<div class="mbPlot" role="group" aria-label="各月传音条数，选月查看日历"><div style="--cols:${months.length}">
      <div class="mbPlotArea" aria-hidden="true"><svg viewBox="0 0 ${width} 100" preserveAspectRatio="none">
        <defs><linearGradient id="mbMist" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#78eacf" stop-opacity=".4"/><stop offset="1" stop-color="#78eacf" stop-opacity=".02"/></linearGradient></defs>
        <path d="${path} L${width - 50} 100 H50 Z" fill="url(#mbMist)"/>
        <path d="${path}" stroke="#82dcc1" vector-effect="non-scaling-stroke" stroke-width="2" fill="none" stroke-linejoin="round"/>
      </svg></div>
      ${months
        .map(
          (
            m,
            k
          ) => `<button data-mb-month="${k}" aria-pressed="${k === selected}" aria-label="${chineseMonth(m.key)}，${fmt(m.total)} 条">
        <span class="mbPlotMark"><i style="top:${y(m.total)}%"><b>${fmt(m.total)}</b></i></span>
        <span class="mbAxis">${+m.key.slice(5)}月</span>
      </button>`
        )
        .join('')}
    </div></div>`;
  }

  function monthInfo(m, start, end) {
    const first = start.startsWith(m.key) ? +start.slice(8) : 1;
    const last = end.startsWith(m.key) ? +end.slice(8) : m.length;
    return `<div><b>${chineseMonth(m.key)}</b> · ${first}–${last} 日</div>
      <p>有 ${m.active} 天留下传音，共 ${fmt(m.total)} 条。${m.peak ? `<time datetime="${m.best}">${monthDate(m.best)}</time>最多，录得 ${fmt(m.peak)} 条。` : '本月未见传音。'}</p>`;
  }

  function monthData(data, i) {
    const days = data.days[i] || {};
    return data.months.map((key) => {
      const [year, month] = key.split('-').map(Number);
      const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
      const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
      const dates = Array.from({ length }, (_, j) => key + '-' + pad(j + 1));
      const visible = dates.filter((d) => d >= data.start && d <= data.end);
      const best = visible.reduce((a, b) => ((days[b] || 0) > (days[a] || 0) ? b : a));
      const active = visible.filter((d) => days[d]).length;
      const total = visible.reduce((n, d) => n + (days[d] || 0), 0);
      return { key, dates, length, offset, best, active, total, peak: days[best] || 0 };
    });
  }

  function dayInfo(day, n, total) {
    return `<time datetime="${day}">${monthDate(day)}</time><b>${fmt(n)} 条</b>
      <span>${n ? '占当月 ' + pct(n, total) : '未见传音'}</span>`;
  }

  function monthGrid(months, k, data, row) {
    const m = months[k],
      days = data.days[row.i] || {};
    const dates = m.dates.map((day, j) => {
      if (day < data.start || day > data.end) return `<span class="mbOff" aria-hidden="true">${j + 1}</span>`;
      const n = days[day] || 0;
      const level = n ? Math.max(1, Math.ceil(Math.sqrt(n / Math.max(row.peak, 1)) * 4)) : 0;
      return `<button data-mb-day="${day}" data-level="${level}" aria-label="${day}，${fmt(n)} 条" aria-pressed="${m.best === day}">${j + 1}</button>`;
    });
    return `<div class="mbMonthTools"><button data-mb-turn="-1" aria-label="上一月" ${!k ? 'disabled' : ''}>‹</button>
      <strong>${chineseMonth(m.key)}</strong>
      <button data-mb-turn="1" aria-label="下一月" ${k === months.length - 1 ? 'disabled' : ''}>›</button></div>
      <div class="mbDates" role="group" aria-label="按日查阅传音条数">
        ${[...'一二三四五六日'].map((d) => `<span>${d}</span>`).join('')}
        ${'<i aria-hidden="true"></i>'.repeat(m.offset)}${dates.join('')}
      </div>
      <div class="mbDayInfo" role="status">${dayInfo(m.best, m.peak, m.total)}</div>
      <div class="mbLegend"><span>少</span>${[0, 1, 2, 3, 4].map((k) => `<i data-level="${k}"></i>`).join('')}<span>多</span><small>斜纹为收录期外</small></div>`;
  }

  function timeInfo(k, n, total) {
    return `<strong>${hours[k]}时 · ${names[k]}</strong><span>${time(k)}</span>
      <b>${fmt(n)} 条</b><span>${pct(n, total)}</span>`;
  }

  function clock(row) {
    const peak = Math.max(...row.watch);
    const top = row.watch.indexOf(peak);
    const xy = (k, r) => {
      const t = (k * Math.PI) / 6;
      return [(160 + r * Math.sin(t)).toFixed(2), (160 - r * Math.cos(t)).toFixed(2)];
    };
    const ticks = Array.from(
      { length: 60 },
      (_, k) => `M${xy(k / 5, 115)} L${xy(k / 5, k % 5 ? 111 : 107)}`
    ).join(' ');
    const bins = row.watch
      .map((n, k) => {
        const r = 74 + (30 * n) / Math.max(1, peak);
        return `<path data-mb-arc="${k}" class="${k === top ? 'mbActive' : ''}" d="M${xy(k - 0.46, 74)} L${xy(k - 0.46, r)} A${r} ${r} 0 0 1 ${xy(k + 0.46, r)} L${xy(k + 0.46, 74)} A74 74 0 0 0 ${xy(k - 0.46, 74)} Z"/>`;
      })
      .join('');
    return `<div class="mbClock" role="group" aria-label="点选各时辰，查看传音条数">
      <svg viewBox="0 0 320 320" aria-hidden="true">
        <circle cx="160" cy="160" r="138" stroke="#dcc9935c" fill="none"/>
        <circle cx="160" cy="160" r="69" stroke="#dcba8099" fill="#0b2225"/>
        <path d="${ticks}" stroke="#e6c188b5"/>
        ${bins}
      </svg>
      ${row.watch
        .map((n, k) => {
          const [x, y] = xy(k, 137);
          return `<button data-mb-time="${k}" style="left:${x / 3.2}%;top:${y / 3.2}%" aria-label="${hours[k]}时，${time(k)}，${fmt(n)} 条" aria-pressed="${k === top}">${hours[k]}</button>`;
        })
        .join('')}
      <div class="mbClockInfo" role="status">${timeInfo(top, peak, row.total)}</div>
    </div>
    <p class="mbWatchLead">${hours[top]}时传音最多。从零点到清晨六点前共 <b>${fmt(row.night)}</b> 条，占全期 ${pct(row.night, row.total)}。</p>
    <details><summary>十二时辰明细</summary><div class="mbTimes">${row.watch
      .map((n, k) => `<div><b>${hours[k]}时</b><span>${time(k)}</span><span>${fmt(n)} 条</span></div>`)
      .join('')}</div></details>`;
  }

  const pageSize = 5;
  function roomPage(row, data, query, page = 0) {
    const terms = jmTerms(query);
    const found = row.rooms.flatMap(([id, n], k) => {
      const name = id ? JMTian.room(id) || data.rooms[id] || id : '房号未录';
      const original = id ? data.rooms[id] || '' : '';
      return !jmMatches(norm([id, name, original, JMTian.place(id)].join(' ')).replaceAll(' ', ''), terms)
        ? []
        : [{ id, n, name, original, number: k + 1 }];
    });
    if (!found.length) return '<p class="mbBlank" role="status">未找到此房间，试试房号或别称。</p>';
    const from = page * pageSize;
    const end = Math.min(found.length, from + pageSize);
    const lines = found.slice(from, end).map(({ id, n, name, original, number }) => {
      const detail = !id
        ? '原档未记房号，不计入房间数'
        : original === '其他房间'
          ? '此处以代号列入统计，隐去房名和房号。'
          : (original && name !== original ? esc(original) + ' · ' : '') + '房号 ' + esc(id);
      return `<details><summary><span>${number}</span><b>${esc(name)}</b><span>${fmt(n)} 条</span><em>${pct(n, row.total)}</em></summary>
        <div>${detail} ${window.JMPeaks?.has(id) ? `<button class="jmPeakRead" data-peak-book="${esc(id)}">读小志 →</button>` : ''}</div></details>
        <div class="mbTrack" aria-hidden="true"><i style="width:${ratio(n, row.total)}%"></i></div>`;
    });
    return `<div class="mbRoomRows">${lines.join('')}</div>
      ${
        found.length > pageSize
          ? `<div class="mbPaging">
        <button data-mb-page="${page - 1}" ${!page ? 'disabled' : ''}>‹ 上页</button>
        <span role="status">${from + 1}–${end} / ${found.length}</span>
        <button data-mb-page="${page + 1}" ${end === found.length ? 'disabled' : ''}>下页 ›</button>
      </div>`
          : ''
      }`;
  }

  function rooms(row, data) {
    const known = row.rooms.filter(([id]) => id);
    const first = known[0];
    const hint = first
      ? `在<b>${esc(JMTian.room(first[0]) || data.rooms[first[0]] || first[0])}</b>留下的传音最多，占全期 ${pct(first[1], row.total)}。`
      : '';
    return `<p>${hint}点房名看详情。</p>
      ${row.rooms.length > pageSize ? '<input type="search" data-mb-find aria-label="按房号、房名或别称搜索" placeholder="搜房号、房名或别称" autocomplete="off">' : ''}
      <div data-mb-rooms>${roomPage(row, data, '')}</div>`;
  }

  // 圈词是编者挑的梗，次数仍逐项查原汇总，不能与按频次排的常用词混作一榜。
  const marked = {
    0: '隐身 咖啡 小狗 汪汪',
    1: '宝宝 主人 小狗 深情',
    3: '改名 咖啡 隐身 杰学',
    4: '我在 房管 老婆 杰哥',
    5: '师傅 祖师 咖啡 我命令你',
    6: '嘿嘿 呜呜 咖啡 Jered',
    7: '亲密度 Jered 杰哥 师傅',
    8: '宝宝 串子 心疼 主人',
    9: '改名 房管 汪汪 我命令你',
    10: '皇帝 乖乖 安排 跳舞',
    11: '开心 吃饭 没问题 还行',
    12: '杰哥 师傅 深情 Jered',
    13: '开心 点歌 师傅 汪汪',
    14: '宝宝 爱你 师傅 再见',
    15: '我在 666 串子 师傅',
    16: '开心 串子 爱你 鱼翅',
    17: '火箭 主人 改名 小狗',
    18: '苏州 小田 杰哥 谢彬',
    19: '杰学 瓜子 师傅 小田',
    20: '小冉 电玩 充电宝 开庭',
    21: '小冉 喵喵喵 主人 改名'
  };
  function aliases(p, total) {
    const names = new Map();
    const seen = (window.JMStats.aliases?.[p.i] || []).slice().sort((a, b) => a[1].localeCompare(b[1]));
    for (const [name, first, last, n] of seen) {
      if (names.has(name)) continue;
      const until = last.slice(0, 4) === first.slice(0, 4) ? last.slice(5) : last;
      names.set(
        name,
        `<li>${esc(name)}<small>${esc(first)}${last === first ? '' : ` 至 <time datetime="${esc(last)}">${esc(until)}</time>`} · <span>${fmt(n)} 条</span></small></li>`
      );
    }
    for (const name of p.old)
      if (!names.has(name)) {
        names.set(name, `<li>${esc(name)}${seen.length ? '<small>名录收录</small>' : ''}</li>`);
      }
    const rows = [...names.values()];
    const more =
      rows.length > 4
        ? `<details><summary>再看 ${rows.length - 4} 个昵称</summary><ol>${rows.slice(4).join('')}</ol></details>`
        : '';
    const tagged = seen.reduce((sum, item) => sum + item[3], 0);
    return (
      title('曾用名', seen.length ? '收录期内的昵称' : '名录收录') +
      (seen.length ? '<small>按各个名字初见于原笺的日期排列。几个名字可能同时出现，不能据此推断改名日期。</small>' : '') +
      (tagged && tagged < total ? `<small>仅列部分公开昵称，合计 ${fmt(tagged)} 条。</small>` : '') +
      (rows.length ? `<ol>${rows.slice(0, 4).join('')}</ol>${more}` : '<p>名录未记曾用名。</p>')
    );
  }
  function words(p, row) {
    const flags = (marked[p.i] || '').split(' ');
    const picks = flags.map((f) => row.words.find(([word]) => word === f)).filter(Boolean);
    const chips = (items) => items.map(([word, n]) => `<span>${esc(word)}<b>${fmt(n)} 条</b></span>`).join('');
    return `<div class="mbWords"><div>
      ${picks.length ? `${title('观微圈词', '挑几个有趣的词')}<div class="mbChips mbMarked">${chips(picks)}</div>` : ''}
      ${title('常挂嘴边', '全期口头禅')}
      <div class="mbChips">${chips(row.words.slice(0, 8)) || '<p>这一卷还没找到常说的词。</p>'}</div>
      ${
        row.words.length > 8
          ? `<details><summary>再看其余 ${row.words.length - 8} 个词</summary>
      <div class="mbChips" tabindex="0" aria-label="其余常用词">${chips(row.words.slice(8))}</div></details>`
          : ''
      }
      <small class="mbDetail">这里只数预先挑出的词。比如一条传音里说了三声「晚安」，也只算一条。</small>
    </div><div>
      ${aliases(p, row.total)}
    </div></div>`;
  }

  function ranks(i, count) {
    return `${title('八榜留名', '全期 · ' + count + ' 人参榜')}
      <div class="mbRanks">${JMTian.ranks(i)
        .map(
          ({ rank, title, value }) =>
            `<div class="${rank <= 3 ? 'mbTopRank' : ''}"><small>${esc(title)}</small><strong>第 ${rank} 名</strong><span>${esc(value)}</span></div>`
        )
        .join('')}</div>
      <div class="mbEnd"><button class="tjBtn" data-tj-go="ledger">看全榜 ↗</button>
        <button class="tjBtn" data-mb-to="top">回卷首 ↑</button>
        <button class="tjBtn primary" data-duel-with="${i}">入擂斗法 ${icon('arrow')}</button>
      </div>`;
  }

  function open(i, replace = false) {
    const data = window.JMStats;
    if (!allowed(i) || !data || !window.JMTian) return;
    const roster = data.periods.all.rows.filter((r) => allowed(r.i));
    const row = roster.find((r) => r.i === i);
    if (!row) return;
    const p = people[i];
    const months = monthData(data, i);
    const entryMonth = data.months.indexOf(JMTian.period());
    let selected = entryMonth >= 0 ? entryMonth : months.length - 1;
    const html = `<div class="jmMing" data-mb="${i}">
      ${portrait(p, row, roster, data)}
      <div class="mbLinks" role="group" aria-label="命簿各卷">${sections
        .map(([key, label]) => `<button data-mb-to="${key}">${label}</button>`)
        .join('')}</div>
      <div class="mbBody">
        <section data-mb-section="month" tabindex="-1" class="mbCard mbMonth">
          <div class="mbTrend">${title('月间起落', '传音数 · 条')}
            <p>点月份翻开日历，再点日期看当天的传音数。</p>
            ${trend(months, selected)}
            <div class="mbMonthly" role="status">${monthInfo(months[selected], data.start, data.end)}</div>
          </div>
          <div class="mbCalendar">${monthGrid(months, selected, data, row)}</div>
        </section>
        <div class="mbPair">
          <section data-mb-section="watch" tabindex="-1" class="mbCard">
            ${title('十二时辰', '点时辰看全期分布')}${clock(row)}
          </section>
          <section data-mb-section="rooms" tabindex="-1" class="mbCard">
            ${title('房间分布', '全期 · ' + row.rooms.filter(([id]) => id).length + ' 间')}${rooms(row, data)}
          </section>
        </div>
        <section data-mb-section="words" tabindex="-1" class="mbCard">${words(p, row)}</section>
        <section data-mb-section="ranks" tabindex="-1" class="mbCard">${ranks(i, roster.length)}</section>
      </div>
    </div>`;
    focusId = -1;
    openPane(html, '天机命簿', replace, 'ming-' + p.uid);
    // 事件绑在本卷根节点，进小传再返回时保留所选月份、时辰和房间。
    const root = inner.querySelector('.jmMing');
    const find = (s) => root.querySelector(s);
    const select = find('[data-mb-person]');
    select.onchange = () => {
      const next = select.value;
      if (next) {
        open(Number(next), true);
        inner.querySelector('[data-mb-person]')?.focus({ preventScroll: true });
      }
    };
    const plot = find('.mbPlot');
    plot.scrollLeft = plot.scrollWidth;
    const choose = (selector, active) => {
      root.querySelectorAll(selector).forEach((b) => b.setAttribute('aria-pressed', b === active));
    };
    function pickMonth(k, step) {
      if (!months[k]) return;
      selected = k;
      const point = find(`[data-mb-month="${k}"]`);
      choose('[data-mb-month]', point);
      plot.scrollLeft = point.offsetLeft - (plot.clientWidth - point.offsetWidth) / 2;
      find('.mbMonthly').innerHTML = monthInfo(months[k], data.start, data.end);
      find('.mbCalendar').innerHTML = monthGrid(months, k, data, row);
      if (step) {
        const same = find(`[data-mb-turn="${step}"]:enabled`);
        (same || find('[data-mb-turn]:enabled'))?.focus({ preventScroll: true });
      }
    }
    function pickTime(k) {
      choose('[data-mb-time]', find(`[data-mb-time="${k}"]`));
      root
        .querySelectorAll('[data-mb-arc]')
        .forEach((a) => a.classList.toggle('mbActive', +a.dataset.mbArc === k));
      find('.mbClockInfo').innerHTML = timeInfo(k, row.watch[k], row.total);
    }
    const search = find('[data-mb-find]');
    const resetRooms = (page) => {
      find('[data-mb-rooms]').innerHTML = roomPage(row, data, search?.value || '', page);
    };
    if (search) search.oninput = () => resetRooms(0);
    root.addEventListener('click', (event) => {
      const b = event.target.closest('button,[data-mb-arc]');
      if (!b) return;
      const d = b.dataset;
      if ('mbMonth' in d) pickMonth(+d.mbMonth);
      if ('mbTurn' in d) pickMonth(selected + Number(d.mbTurn), d.mbTurn);
      if ('mbDay' in d) {
        choose('[data-mb-day]', b);
        const info = find('.mbDayInfo');
        info.innerHTML = dayInfo(d.mbDay, data.days[i]?.[d.mbDay] || 0, months[selected].total);
        const hidden = info.getBoundingClientRect().bottom - inner.getBoundingClientRect().bottom;
        if (hidden > 0) inner.scrollTop += hidden + 12;
      }
      if ('mbTime' in d || 'mbArc' in d) pickTime(+(d.mbTime ?? d.mbArc));
      if ('mbPage' in d) {
        const side = b === find('.mbPaging button') ? 'first-child' : 'last-child';
        resetRooms(+d.mbPage);
        const same = find('.mbPaging button:' + side + ':enabled');
        (same || find('.mbPaging button:enabled'))?.focus({ preventScroll: true });
      }
      if ('mbTo' in d) {
        const target = find(`[data-mb-section="${d.mbTo}"]`);
        target.focus({ preventScroll: true });
        const offset = d.mbTo === 'top' ? 0 : find('.mbLinks').offsetHeight + 10;
        inner.scrollTop += target.getBoundingClientRect().top - inner.getBoundingClientRect().top - offset;
      }
    });
    root.addEventListener('keydown', (event) => {
      const b = event.target.closest('[data-mb-day],[data-mb-month],[data-mb-time]');
      if (!b || event.altKey || event.ctrlKey || event.metaKey) return;
      const day = 'mbDay' in b.dataset;
      const clock = 'mbTime' in b.dataset;
      const stride = day ? 7 : 1;
      const shift = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -stride, ArrowDown: stride }[event.key];
      if (!shift) return;
      event.preventDefault();
      event.stopPropagation();
      const items = [
        ...root.querySelectorAll(day ? '[data-mb-day]' : clock ? '[data-mb-time]' : '[data-mb-month]')
      ];
      const next = items.indexOf(b) + shift;
      const target = items[clock ? (next + 12) % 12 : next];
      if (target) {
        target.focus({ preventScroll: true });
        target.click();
      }
    });
  }
  window.JMMing = { open };
})();
