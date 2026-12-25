// 每个期号对应一份存卷。真实弹幕、说书与朱批分开排印。
(() => {
  const sortByIssue = new Map();
  const searches = new Map();
  const issues = window.JMNewsData;
  if (!issues?.length) return;
  const latest = issues[0],
    { room, place, fmt } = JMTian;
  const desks = [
    ['front', '宗门头条'],
    ['rank', '近来修为'],
    ['moves', '道心异动'],
    ['quotes', '本期杰语'],
    ['tales', '宗门奇闻'],
    ['quiz', '本期五问'],
    ['book', '往期邸报']
  ];
  const byId = (i) => people[i].title;
  const no = (d) => (d.no === 1 ? '创刊号' : '第' + hanNumber(d.no, true) + '期');
  const span = (a, b) =>
    a.replaceAll('-', '.') + ' — ' + (a.slice(0, 4) === b.slice(0, 4) ? b.slice(5) : b).replaceAll('-', '.');
  const stamp = (d) => span(d.start, d.end);
  const short = (d) => d.slice(5).replace('-', '.');
  const num = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));
  const pct = (a, b) => (!b ? '—' : a > 0 && a * 1000 < b ? '不足 0.1%' : ((100 * a) / b).toFixed(1) + '%');
  const face = (i) => `<img src="${esc(jmAsset(people[i].face))}" alt="" width="38" height="38">`;
  const button = (key, text, cls = '') => `<button class="${cls}" data-tj-go="${key}">${text}</button>`;
  const url = (d, p = 'front', k) =>
    ['gazette', d.no, p === 'front' ? '' : p, k].filter((x) => x !== '' && x != null).join('-');
  const go = (d, p, text, cls = '', k) => button(url(d, p, k), text, cls);
  const newsSig = `<span class="nwSeal" aria-hidden="true">听风<br>楼印</span>`;
  const seal = `<svg class="nwTower" viewBox="0 0 84 80" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M1 67 17 38l8 14m-17 9L18 48l8 8m36-3 8-21 13 35M4 70h75M19 74h47M42 1v9m-6 1h12M21 17q12 0 21-9 9 9 21 9l-4 3H25Zm8 4v11m26-11v11M14 30q12 4 28-8 16 12 28 8l-5 6H19Zm11 7v10m34-10v10M10 45q15 6 32-7 17 13 32 7l-7 7H17Zm12 9h40M26 54v16m32-16v16m-23 0V56h14v14m-7-13v13m-9-33v5m18-5v5M1 26l6-7 8 10m-1-25q6 0 8 5 3-4 8-4M60 6q3 0 5 3 3-4 6-4"/></svg>`;
  const person = (i, cls = 'nwPerson') =>
    `<button data-ming="${i}" class="${cls}" title="打开天机命簿">${face(i)}${esc(byId(i))}</button>`;
  function parse(key) {
    if (key === 'gazette-index') return { d: latest, page: 'quotes' };
    const mo = /^gazette(?:-(\d+))?(?:-(rank|moves|quotes|tales|quiz|book|me))?(?:-(\d+))?$/.exec(key);
    if (!mo) return;
    const d = mo[1] ? issues.find((a) => a.no === +mo[1]) : latest;
    const page = mo[2] || 'front',
      k = mo[3] === undefined ? undefined : +mo[3];
    if (!d) return;
    if (page === 'me' && !d.rows.some((r) => r.i === k)) return;
    if (k !== undefined && page !== 'me' && !(page === 'tales' && d.stories[k])) return;
    return { d, page, k };
  }
  function placeName(rid) {
    return [place(rid), room(rid)].filter(Boolean).join(' · ');
  }
  function detail(q) {
    const [i, t, rid, txt] = q;
    return `<div class="nwWitness">${person(i)}<time datetime="${t.replace(' ', 'T')}+08:00">${short(t.slice(0, 10))} ${t.slice(11)}</time><small>${esc(room(rid))}</small><q>${esc(txt)}</q></div>`;
  }
  const ink = (text) => `<aside class="nwInk"><b>观微<br>朱批</b><p>${esc(text)}</p></aside>`;
  const prose = (a) => a.story.map((t) => `<p>${esc(t)}</p>`).join('');
  const eyebrow = (txt) => `<div class="nwEye">${esc(txt)}</div>`;
  function head(d, page) {
    return `<div class="nwHead"><div class="nwWordmark">${newsSig}<div><h1>杰门邸报</h1><p>风过千山收一语，灯明半夜又成书</p></div></div>
    <div class="nwPress"><b>听风楼刊　·　${no(d)}</b><time>${stamp(d)}</time></div>
    <button class="nwSave" data-news-poster><svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>下载长图</button></div>
    <div class="nwTabs" role="group" aria-label="邸报栏目">${desks.map(([id, t]) => `<button data-tj-go="${url(d, id)}" aria-pressed="${(page === 'me' ? 'rank' : page) === id}">${t}</button>`).join('')}</div>`;
  }
  function title(d, key, txt, note) {
    return `<div class="nwSection">${eyebrow(key)}<h2>${esc(txt)}</h2><p>${esc(note)}</p></div>`;
  }
  function next(d, p) {
    const [id, t] = desks[(desks.findIndex(([k]) => k === p) + 1) % desks.length];
    return `<div class="nwNext">${go(d, 'front', '回头版')}${go(d, id, (id === 'front' ? '重读' : '下一版') + '　' + t + ' →', 'nwPrimary')}</div>`;
  }
  function delta(r) {
    const v = r.n - r.prev;
    return `<span class="nwDelta ${v > 0 ? 'up' : v < 0 ? 'down' : ''}">${num(v)}<small>${!r.prev ? (r.n ? '本期有录' : '均无记录') : v === 0 ? '持平' : (v > 0 ? '+' : '−') + pct(Math.abs(v), r.prev)}</small></span>`;
  }
  function daily(r, dates, old) {
    const rows = old ? r.prevDays : r.days,
      high = Math.max(...r.prevDays, ...r.days, 1);
    return `<div class="nwDates ${old ? 'prev' : ''}">${rows.map((v, j) => `<div><b>${fmt(v)}</b><div><i style="height:${(100 * v) / high}%"></i></div><small>${short(dates[j])}</small></div>`).join('')}</div>`;
  }
  function graph(d, r) {
    return `<div class="nwChart"><section><b>前期</b>${daily(r, d.prevDates, true)}</section><section><b>本期</b>${daily(r, d.dates, false)}</section></div>`;
  }
  function table(d, sort = 'n') {
    const rows = d.rows
      .slice()
      .sort(
        (a, b) =>
          (sort === 'growth' ? b.n - b.prev - (a.n - a.prev) : b[sort] - a[sort]) || b.n - a.n || a.i - b.i
      );
    return `<div class="nwColumns"><span>本期名次 / 门人</span><span>前期</span><span>本期</span><span>增减</span><span>凌晨</span><span></span></div>
   ${rows.map((r) => go(d, 'me', `<span><em>${r.rank || '—'}</em>${face(r.i)}<b>${esc(byId(r.i))}</b></span><span>${fmt(r.prev)}</span><strong>${fmt(r.n)}</strong>${delta(r)}<span>${fmt(r.night)}</span><span>›</span>`, 'nwColumns', r.i)).join('')}`;
  }
  function ranks(d) {
    const sums = {
      days: d.dates.map((_, i) => d.rows.reduce((s, r) => s + r.days[i], 0)),
      prevDays: d.prevDates.map((_, i) => d.rows.reduce((s, r) => s + r.prevDays[i], 0))
    };
    return (
      title(
        d,
        '贰版　／　近来修为',
        '满山传音，且听谁勤',
        '前期 ' + span(d.prevStart, d.prevEnd) + '　·　按北京时间，比相同天数'
      ) +
      `<section class="nwStats">${[
        [fmt(d.total), '本期传音'],
        [fmt(d.prev), '前期传音'],
        [num(d.total - d.prev), '增减条数'],
        [d.rows.filter((x) => x.n).length + ' / ' + d.rows.length, '有记录的门人']
      ]
        .map(([n, t]) => `<div><b>${n}</b>${t}</div>`)
        .join('')}</section>` +
      graph(d, sums) +
      `<div class="nwOrder"><b>选一席，查个人行迹</b><select aria-label="修为排序" data-nw-sort><option value="n">按本期条数</option><option value="growth">按增减条数</option><option value="night">按凌晨条数</option><option value="prev">按前期条数</option></select></div><div class="nwTable">${table(d)}</div><p class="nwInfo">左侧名次按本期条数排，同数并列。凌晨取零点至六点前。未收录记作零，不据此判断是否到场。</p>`
    );
  }

  const artFor = (d, k) => JMNewsPoster.artFor(d, k === undefined ? d.lead : d.stories[k]);
  function painting(pic, alt) {
    return `<button class="nwPrint" data-stage="painting-${pic.id}" aria-label="展开同游图，${esc(alt)}"><img src="${esc(jmAsset('素材/' + pic.thumb))}" alt="${esc(alt)}"><span>看图读后话 ↗</span></button>`;
  }
  function front(d) {
    const a = d.lead;
    const [speaker, when, where] = a.quotes[0];
    const shared = a.quotes.every(
      ([i, t, rid]) => i === speaker && rid === where && when.slice(0, 10) === t.slice(0, 10)
    );
    return `<div class="newsFront"><div class="nwLead">
    <article>${eyebrow('头版　／　' + placeName(a.quotes[0][2]))}<h2>${esc(a.title)}</h2>
      <div class="nwCredit">观微真人　执笔<i></i>据本期原笺演义</div>
      <div class="nwProse">${prose(a)}</div>${ink(a.note)}
    </article>
    <div class="nwRight">${painting(artFor(d), byId(a.quotes[0][0]) + '与' + room(a.quotes[0][2]))}
    <div class="nwProbe">
      <div class="nwWitnessTitle">当日原笺 <small>共 ${a.quotes.length} 则</small><button data-replay>逐条重看 ↻</button></div>
      <div class="nwLines">${shared ? a.quotes.map(([i, t, rid, txt]) => `<div><time title="${esc(byId(i) + ' · ' + room(rid))}">${t.slice(11)}</time><p>${esc(txt)}</p></div>`).join('') : a.quotes.map(detail).join('')}</div>
      <div class="nwInfo" ${shared ? '' : 'hidden'}>${esc(byId(a.quotes[0][0]))}　·　${esc(room(a.quotes[0][2]))}　·　${a.quotes[0][1].slice(0, 10)}</div>
      ${d.no === 1 ? `<button class="nwParen" data-paren aria-expanded="false">替祖师合上右括号 <strong>）</strong></button>
        <div class="nwAside" hidden>「辛苦了 主人（试探）」<small>楼中戏作，原笺仍少半边。</small>
        <p>观微批曰　句子倒是圆了。可惜这一合，把尾巴夹在了里头。门外还等着听三声呢。</p>
        <button class="nwPrimary" data-fun="romance-1">到番外替杰哥拿个主意 ↗</button></div>` : ''}
    </div></div></div>
   <div class="nwInBrief">
    ${go(d, 'rank', `<small>全宗传音　·　较前期 ${num(d.total - d.prev)}</small><b>${fmt(d.total)} 条</b><span>翻阅 ${d.rows.length} 席修为 →</span>`)}
    ${go(d, 'moves', `<small>道心异动　·　${d.omens.length} 则</small><b>${d.omens.length ? esc(byId(d.omens[0].i)) + ' · ' + esc(d.omens[0].title) : '此间风平浪静'}</b><span>谁又去了别家山头 →</span>`)}
    ${go(d, 'quiz', `<small>听风楼　·　本期五问</small><b>${d.no === 1 ? '暖妹席上，谁先开口？' : '可识故人笔迹？'}</b><span>先猜，再对原笺 →</span>`)}
   </div>
   ${eyebrow('本期连载　／　点插画读故事')}
   <div class="nwGallery">${d.stories.map((a, i) => go(d, 'tales', `<img loading="lazy" alt="" src="${esc(jmAsset('素材/' + artFor(d, i).thumb))}"><small>${esc(a.series)}</small><b>${esc(a.title)}</b>`, 'nwTile', i)).join('')}</div>
   <div class="nwColophon">${seal}<div>自道轻声人不知，<br>满山已在学新诗。</div><b>听风楼主　观微真人</b></div></div>`;
  }
  function moves(d) {
    return (
      title(d, '叁版　／　道心异动', '风从哪座山头来', '两期行迹并排看，谁又换了常去的山头？朱批出自观微，博君一笑。') +
      `<div class="nwMoves">${d.omens.map(({ i, title, text, note }) => `<section><div>${person(i)}<strong>${esc(title)}</strong></div><p>${esc(text)}</p>${ink(note)}${go(d, 'me', '查两期行迹 →', 'nwArrow', i)}</section>`).join('') || '两期之间尚无可记的动向。'}</div>`
    );
  }
  function allLines(d) {
    const out = d.quotes.slice(),
      seen = new Set(out.map((x) => x.q.join('|')));
    for (const a of [d.lead, ...d.stories])
      for (const q of a.quotes)
        if (!seen.has(q.join('|'))) {
          seen.add(q.join('|'));
          out.push({ tag: a.series || '头条', note: a.note, context: a.title, q });
        }
    return out;
  }
  function lines(d) {
    return (
      title(
        d,
        '肆版　／　本期杰语',
        '原话落纸，朱笔随行',
        '原笺照录，另附当时的前因后话。点人名可翻命簿。'
      ) +
      `<div class="nwTools"><input type="search" data-news-query placeholder="搜原话、别称、房间、朱批" aria-label="查找邸报原话"><select aria-label="查找范围" data-news-range><option value="pick">本期精选 · ${d.quotes.length}</option><option value="all">本期全部引文</option><option value="ever">历期全部引文</option></select></div><div class="nwLinesList">${lineList(d, '', 'pick')}</div>`
    );
  }
  function lineList(d, q, kind) {
    const terms = jmTerms(q);
    return (
      (kind === 'ever' ? issues : [d])
        .flatMap((x) =>
          (kind === 'pick' ? x.quotes : allLines(x))
            .filter((v) => {
              const [i, t, rid, s] = v.q;
              return jmMatches(
                norm(
                  [people[i].words, byId(i), t, rid, placeName(rid), s, v.note, v.context, v.tag].join(' ')
                ).replaceAll(' ', ''),
                terms
              );
            })
            .map(
              (v) =>
                `<article><div class="nwFlag"><b>${esc(v.tag)}</b>${kind === 'ever' ? no(x) : ''}</div>${detail(v.q)}<p>${esc(v.context)}</p>${ink(v.note)}</article>`
            )
        )
        .join('') || '<p>卷中未见，换个称谓或词句试试。</p>'
    );
  }
  function tales(d, k = 0) {
    const a = d.stories[k],
      pic = artFor(d, k);
    return `<div class="nwTales"><div class="nwCap">${eyebrow('伍版　／　宗门奇闻')}<span>第 ${k + 1} 折 / 共 ${d.stories.length} 折</span></div>
    <div class="nwSerial">${d.stories.map((s, j) => `<button aria-pressed="${j === k}" data-tj-go="${url(d, 'tales', j)}">${esc(s.series)}</button>`).join('')}</div>
    <div class="nwTale"><article><h2>${esc(a.title)}</h2><div class="nwCredit">${esc(a.series)}　·　宗门演义</div><div class="nwProse">${prose(a)}</div>${ink(a.note)}${JMRead.more('gazette-' + d.no + '-tales-' + k)}</article>
      <section>${painting(pic, a.series)}${eyebrow('本折原笺')}${a.quotes.map(detail).join('')}</section></div>
    <div class="nwNext">${k ? go(d, 'tales', '← 上一折', '', k - 1) : go(d, 'front', '回头版')}${k + 1 < d.stories.length ? go(d, 'tales', '下一折　' + esc(d.stories[k + 1].series) + ' →', 'nwPrimary', k + 1) : go(d, 'quiz', '答本期五问 →', 'nwPrimary')}</div></div>`;
  }

  function findPerson(d, k) {
    const r = d.rows.find((v) => v.i === k);
    const named = new Map([...r.prevRooms, ...r.rooms]);
    const before = new Map(r.prevRooms),
      after = new Map(r.rooms);
    const ids = [...named.keys()].sort(
      (a, b) => (after.get(b) || 0) - (after.get(a) || 0) || (before.get(b) || 0) - (before.get(a) || 0)
    );
    const notes = d.omens.filter((o) => o.i === k),
      matches = allLines(d).filter((v) => v.q[0] === k);
    const past = issues.flatMap((x) => {
      const s = x.rows.find((y) => y.i === k);
      return s
        ? [go(x, 'me', `<b>${no(x)}</b><small>${stamp(x)}</small><b>${fmt(s.n)} 条</b>`, 'nwPast', k)]
        : [];
    });
    return `<section class="nwPersonal"><div class="nwOrder">${person(k)}<select aria-label="查其他门人" data-nw-member>${d.rows.map((x) => `<option value="${x.i}" ${x.i === k ? 'selected' : ''}>${esc(byId(x.i))}</option>`).join('')}</select></div>
    <div class="nwStats"><div><b>${fmt(r.n)}</b>本期传音</div><div><b>${num(r.n - r.prev)}</b>比前期</div><div><b>${r.rank ? '第 ' + r.rank + ' 名' : '未入榜'}</b>全宗位次</div><div><b>${r.night}</b>凌晨传音</div></div>${graph(d, r)}
    <div class="nwGrid">
    <section>${eyebrow('发言记录　／　仅列有名称的房间')}
    <div class="nwRooms"><b>房间</b><b>前期</b><b>本期</b><b>本期占比</b>${ids.map((id) => `<span>${esc(room(id))}</span><span>${fmt(before.get(id) || 0)}</span><strong>${fmt(after.get(id) || 0)}</strong><span>${pct(after.get(id) || 0, r.n)}</span>`).join('')}</div>
    ${r.n ? '' : '<p>本期未见发言，执笔人只留白，不作推断。</p>'}
    <p class="nwInfo">前期 ${span(d.prevStart, d.prevEnd)}。占比按本人本期传音总数计算，未标名称的房间只计入总数。</p>
    ${notes.map((o) => `<p>${esc(o.text)}</p>${ink(o.note)}`).join('')}</section>
    <section>${eyebrow('本期引文　／　' + matches.length + ' 则')}${matches.map((x) => detail(x.q)).join('') || '<p>本期未选录他的原话。</p>'}
    ${eyebrow('历期足迹')}${past.join('')}</section>
    </div><div class="nwNext">${go(d, 'rank', '← 本期修为')}<button data-ming="${r.i}" class="nwPrimary">查看全部月份 ↗</button></div></section>`;
  }
  function book(d) {
    return `<section class="newsBook">${title(d, '柒版　／　往期邸报', '一卷一存，留待重读', issues.length === 1 ? '创刊号已入藏。新一期刊行后，可在这里逐期翻阅。' : '共藏 ' + issues.length + ' 期，按定稿时的数字留存。')}
   <div class="nwArchive">${issues.map((x) => go(x, 'front', `<small>${no(x)}　·　${stamp(x)}</small><b>${esc(x.lead.title)}</b><span>${fmt(x.total)} 条传音　·　${x.stories.length} 篇连载　↗</span>`)).join('')}</div>
   ${eyebrow('按人查卷　／　' + no(d))}<div class="nwRoster">${[...d.rows]
     .sort((a, b) => a.i - b.i)
     .map((x) => go(d, 'me', face(x.i) + esc(byId(x.i)), '', x.i))
     .join('')}</div>
   <p class="nwInfo">旧报保留定稿时的数字，后补的原笺归入天机阁。观微执笔，不入榜。</p></section>`;
  }
  function runQuiz(holder, d) {
    const id = 'gazette-' + d.no + '-' + d.end + '-1',
      questions = d.quiz;
    function readProgress() {
      const value = JMFun.load(id, null);
      if (
        !value ||
        !Number.isInteger(value.k) ||
        value.k < 0 ||
        value.k > questions.length ||
        !Array.isArray(value.choices) ||
        ![value.k, value.k + 1].includes(value.choices.length) ||
        value.choices.some((v, j) => !Number.isInteger(v) || !questions[j]?.options[v])
      )
        return { k: 0, choices: [] };
      return { k: value.k, choices: value.choices };
    }
    let state = readProgress();
    const correct = (k) => questions[k].answer === state.choices[k];
    function draw(focus, save = false) {
      const k = state.k,
        q = questions[k],
        score = state.choices.filter((_, j) => correct(j)).length,
        reveal = state.choices.length > k;
      const saved = !save || JMFun.save(id, state);
      holder.innerHTML =
        `<div class="nwCap">${eyebrow(no(d) + '　／　本期五问')}<b>答中 ${score} / ${questions.length}</b></div>
    <div class="nwSteps">${questions.map((a, j) => `<span class="${j < state.choices.length ? (correct(j) ? 'win' : 'lose') : j === k ? 'now' : ''}">${j < state.choices.length ? (correct(j) ? '中' : '失') : hanNumber(j + 1)}</span>`).join('')}</div>` +
        (q
          ? `<h2>${esc(q.ask)}</h2><div class="nwOptions">${q.options.map((text, j) => `<button data-nw-answer="${j}" ${reveal ? 'disabled' : ''} class="${reveal && j === q.answer ? 'win' : reveal && j === state.choices[k] ? 'lose' : ''}"><b>${'甲乙丙丁'[j]}</b>${esc(text)}${!reveal ? '' : q.answer === j ? '　✓' : state.choices[k] === j ? '　×' : ''}</button>`).join('')}</div>
     ${reveal ? `<section class="nwAnswer" role="status" tabindex="-1"><h3>${correct(k) ? '料得分毫不差' : '这一局眼拙了'}　·　${esc(q.options[q.answer])}</h3><p>${esc(q.proof)}</p>${q.evidence.map(detail).join('')}${ink(q.note)}<button data-nw-next class="nwPrimary">${k + 1 === questions.length ? '领听风楼名帖' : '下一问 →'}</button></section>` : ''}`
          : `<div class="nwAward"><b>听风楼授印</b><h2>${['山外过客', '借报书生', '跑堂小厮', '听风校书', '掌灯判官', '楼主亲笔'][score]}</h2>
      <p>${score === 5 ? '观微把笔一搁。下期还没开印，阁下连眉批都能背了。' : '五桩趣事，识得' + hanNumber(score) + '桩。再翻几页，便知谁在嘴硬。'}</p><button data-nw-retry class="nwPrimary">重答五问</button></div>
      ${questions.map((q, j) => `<details><summary>${correct(j) ? '中' : '失'}　${esc(q.ask)}</summary><b>${esc(q.options[q.answer])}</b><p>${esc(q.proof)}</p>${q.evidence.map(detail).join('')}</details>`).join('')}`) +
        (saved ? '' : '<small>当前浏览器仅在此页保留进度。</small>');
      if (focus) {
        const el = holder.querySelector('.nwAnswer') || holder;
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: 'start' });
      }
    }
    holder.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      // 同一期在其他标签页已作答时，先展示新进度，旧题的点击不计入新题。
      const current = readProgress();
      if (current.k !== state.k || current.choices.join() !== state.choices.join()) {
        state = current;
        draw(true);
        toast('另一页已更新答卷，已为你接上进度');
        return;
      }
      const k = state.k,
        v = +b.dataset.nwAnswer;
      if (questions[k]?.options[v] && state.choices.length === k) state.choices.push(v);
      else if ('nwNext' in b.dataset && state.choices.length === k + 1) state.k++;
      else if ('nwRetry' in b.dataset && k === questions.length) state = { k: 0, choices: [] };
      else return;
      draw(true, true);
    };
    draw(false);
  }
  function mount(root, key) {
    const { d, page, k } = parse(key);
    // 小屏先读报，六个同级入口留在「天机阁分卷」内。
    const nav = document.querySelector('#tjGate .tjNav');
    if (nav && !nav.parentElement.querySelector('.nwMenu')) {
      nav.id = 'nwSiblings';
      const menu = document.createElement('button');
      menu.className = 'nwMenu';
      menu.setAttribute('aria-controls', nav.id);
      menu.setAttribute('aria-expanded', 'false');
      menu.textContent = '天机阁分卷';
      menu.onclick = () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
      nav.before(menu);
    }
    const section = {
      front,
      rank: ranks,
      moves,
      quotes: lines,
      tales,
      quiz: () => '<section class="newsQuiz" tabindex="-1"></section>',
      book,
      me: findPerson
    }[page];
    root.innerHTML = `<div class="nwSheet">${head(d, page)}<div class="nwInside">${section(d, k)}${['me', 'tales'].includes(page) ? '' : next(d, page)}</div>
    <div class="nwFoot"><b>听风楼　·　${no(d)}</b>原笺照录，故事与朱批皆为戏作。<span>${stamp(d)}</span></div></div>`;
    document.title = '杰门邸报 · ' + no(d) + ' · ' + (desks.find((x) => x[0] === page)?.[1] || byId(k));
    if (d === latest) {
      JMFun.save('news-read', d.end);
      badge();
    }
    const find = (s) => root.querySelector(s);
    if (page === 'quiz') runQuiz(find('.newsQuiz'), d);
    if (page === 'quotes') {
      const input = find('[data-news-query]'),
        filter = find('[data-news-range]');
      // 仅在当前窗口保留，翻回原卷复原检索条件，分享网址不携带搜索词。
      const scope = key === 'gazette-index' ? 'index' : d.no;
      const update = () => {
        searches.set(scope, { text: input.value, range: filter.value });
        find('.nwLinesList').innerHTML = lineList(d, input.value, filter.value);
      };
      const prior = searches.get(scope);
      if (prior || scope === 'index') {
        input.value = prior?.text ?? '';
        filter.value = prior?.range ?? 'ever';
        update();
      }
      input.oninput = () => {
        if (input.value && filter.value === 'pick') filter.value = 'all';
        update();
      };
      filter.onchange = () => {
        if (filter.value === 'pick') input.value = '';
        update();
      };
    }
    if (page === 'rank' && sortByIssue.has(d.no)) {
      const sort = sortByIssue.get(d.no);
      find('[data-nw-sort]').value = sort;
      find('.nwTable').innerHTML = table(d, sort);
    }
    root.onchange = (e) => {
      const el = e.target;
      if ('nwSort' in el.dataset) {
        sortByIssue.set(d.no, el.value);
        find('.nwTable').innerHTML = table(d, el.value);
      }
      if ('nwMember' in el.dataset) JMNav.visit(url(d, 'me', +el.value));
    };
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-news-poster')) return JMNewsPoster.open(d, b);
      if ('replay' in b.dataset) {
        const group = find('.nwLines');
        group.classList.remove('running');
        void group.offsetWidth;
        group.classList.add('running');
        group.querySelectorAll(':scope > div').forEach((n, i) => (n.style.animationDelay = i * 0.82 + 's'));
        if (
          matchMedia('(prefers-reduced-motion: reduce)').matches ||
          document.documentElement.classList.contains('still')
        )
          toast('已按原笺时间排序');
      }
      if ('paren' in b.dataset) {
        const folded = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', String(!folded));
        b.innerHTML = folded ? '替祖师合上右括号 <strong>）</strong>' : '将右括号还给祖师 ↶';
        find('.nwAside').hidden = folded;
      }
    });
  }
  function badge() {
    const el = $('#nwBadge');
    el.textContent = JMFun.load('news-read', '') === latest.end ? '再读此报' : '新报已至';
  }
  $('#jqPortal').insertAdjacentHTML(
    'beforebegin',
    `<section id="nwHome" aria-label="听风楼新报"><button data-tj-go="gazette">
 ${seal}<span><b>听风楼 <i>·</i> 杰门邸报</b><small>${no(latest)}　${esc(latest.lead.title)}</small></span>
 <span id="nwBadge"></span>${icon('arrow')}</button></section>`
  );
  $('#tjGate').insertAdjacentHTML(
    'beforebegin',
    `<div id="nwSayings">${button('gazette-index', '听风楼新录　·　历期杰语与观微朱批 →')}</div>`
  );
  badge();
  window.JMNews = { parse, mount };
})();
