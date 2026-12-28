// 专题与串读、同游共用编录器按 UID、房号、秒数与原文核过的选笺。
(() => {
  const $ = selector => document.querySelector(selector);
  const make = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  const night = archive.outings.find(x => x.id === 58).quotes.map(q => ({
    i:q.seat - 1, rid:q.房间号, time:q.时间, room:q.房间, text:q.发言
  }));
  const extra = archive.threadNotes['两扇门'];
  night.push(...extra.filter(q => q.time.startsWith('2026-11-17 ')));
  night.sort((a, b) => a.time.localeCompare(b.time));
  const notes = [...night, ...extra.filter(q => !q.time.startsWith('2026-11-17 ')), ...['报备','回家','劝和','补课'].flatMap(s => archive.threadNotes['归燕' + s])];
  const clocks = new Map(notes.map(q => [q.time.slice(11), q]));
  if (clocks.size !== notes.length) throw Error('归燕渡选笺有重名时刻，请核对日期');
  // 搜索用的旧编号留在原句上。新笺可穿插在前文，网页锚点仍是完整日期和时刻。
  const additions = ['01:51:31', '01:53:56', '01:54:49', '02:00:10', '02:00:42', '02:21:45',
    '20:50:33', '20:54:16', '13:06:47', '13:21:17', '11:44:50', '11:46:44'];
  let original = 0;
  const entries = [];
  const normalize = text => text.normalize('NFKC').toLowerCase().replaceAll('/', '-');
  const roomNames = {'12899573':'圆圆', '12828296':'小晴'};
  const author = q => people[q.i].uid === '16950700' ? '泰宝' : people[q.i].a;
  for (const group of document.querySelectorAll('[data-lines]')) {
    const chapter = group.closest('section').id;
    for (const clock of group.dataset.lines.split(' ')) {
      const q = clocks.get(clock);
      const quote = document.createElement('blockquote');
      quote.id = 'q-' + q.time.replace(/\D/g,'');
      quote.tabIndex = -1;
      if (chapter === 'school' ? author(q) === '泰宝' : q.rid !== '12899573') quote.className = 'other';
      const info = document.createElement('small');
      const added = additions.indexOf(clock);
      const no = String(added < 0 ? ++original : 73 + added).padStart(2,'0');
      const link = make('a','#' + no);
      link.href = '#' + quote.id;
      link.title = '定位到这条原笺';
      const time = make('time',q.time.slice(5));
      time.dateTime = q.time.replace(' ', 'T') + '+08:00';
      info.append(make('b', author(q)), make('span',q.room), time, link);
      quote.append(info, make('div',q.text));
      group.append(quote);
      const p = people[q.i];
      const search = normalize([author(q), p.n, p.a, p.dao, q.room, q.rid, q.time, q.text].join(' '));
      entries.push({no, quote, q, search});
    }
  }
  $('#count').textContent = entries.length;

  // 每柱代表同一房间里连续的一组发言。没有入选原话的段落只报数。
  const groups = archive.nightVisits;
  const range = $('#scrub');
  const last = groups.length - 1;
  range.max = last;
  $('#changes').textContent = last;
  const sum = rows => rows.reduce((a,r) => a + r.count, 0);
  $('#total').textContent = sum(groups);
  $('#sun').textContent = sum(groups.filter(r => r.rid === '12828296'));
  $('#moon').textContent = sum(groups.filter(r => r.rid === '12899573'));
  const maximum = Math.max(...groups.map(g => g.count));
  const bars = groups.map(g => {
    const bar = document.createElement('i');
    if (g.rid === '12899573') bar.className = 'round';
    bar.style.setProperty('--rise', 49 * g.count / maximum + '%');
    $('#bars').append(bar);
    return bar;
  });
  const excerpts = groups.map(g => night.filter(q => author(q) === '爱宝' && q.rid === g.rid &&
    q.time.slice(11) >= g.start && q.time.slice(11) <= g.end));
  let timer, current = 0;
  function stop() {
    clearTimeout(timer);
    timer = null;
    $('#play').textContent = current === last ? '从头播放' : '逐段播放';
  }
  function select(i) {
    current = i;
    range.value = i;
    $('#prev').disabled = i === 0;
    $('#next').disabled = i === last;
    bars.forEach((bar,n) => bar.classList.toggle('on', n === i));
    const g = groups[i];
    const span = g.start + (g.end !== g.start ? ' – ' + g.end : '');
    const caption = '第 ' + (i+1) + ' 段 · ' + roomNames[g.rid] + ' · ' + span + ' · ' + g.count + ' 条';
    $('#leg').textContent = caption;
    range.setAttribute('aria-valuetext',caption);
    const selected = excerpts[i];
    $('#sample').textContent = selected.length ? '「' + selected.map(q => q.text).join('」「') + '」' : '这段只记了条数，没有选入原笺。';
    for (const b of $('#stops').children) b.setAttribute('aria-pressed', String(+b.value === i));
    if (i === last || !timer) stop();
  }
  function jump(i) { stop(); select(i); }
  for (const [time,title] of [['01:14:44','头声晚安'],['01:51:25','出门办喜事'],['02:31:39','再道晚安'],['02:41:26','请人作证']]) {
    const b = make('button', title);
    b.value = excerpts.findIndex(rows => rows.some(q => q.time.endsWith(time)));
    b.onclick = () => jump(+b.value);
    $('#stops').append(b);
  }
  range.oninput = () => jump(+range.value);
  $('#prev').onclick = () => jump(current-1);
  $('#next').onclick = () => jump(current+1);
  $('#play').onclick = () => {
    if (timer) return stop();
    if (current === last) select(0);
    $('#play').textContent = '暂停';
    function play() {
      timer = setTimeout(() => {
        select(current+1);
        if (current < last) play();
      }, excerpts[current].length ? 3000 : 650);
    }
    play();
  };
  select(0);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver(([e]) => {
      if (!(e.isIntersecting ?? e.intersectionRatio > 0)) stop();
    }).observe($('#journey'));
  } else {
    window.addEventListener('scroll', () => {
      if (!timer) return;
      const box = $('#journey').getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= innerHeight) stop();
    }, {passive:true});
  }

  const answer = $('#answer');
  answer.textContent = clocks.get('11:49:24').text;
  for (const button of document.querySelectorAll('.quiz button')) button.onclick = () => {
    for (const b of document.querySelectorAll('.quiz button')) {
      b.classList.toggle('right', b === answer && b === button);
      b.classList.toggle('wrong', b !== answer && b === button);
      b.setAttribute('aria-pressed', String(b === button));
    }
    $('#result').textContent = button === answer ? '答对了。再看下面，爱宝给了他两个字的评语。' : '这句是观微编的。再猜一次，或者往下读原话。';
  };
  const nav = [...document.querySelectorAll('nav a')];
  function chapter() {
    const line = $('nav').getBoundingClientRect().bottom + 90;
    let current = nav[0];
    for (const a of nav) {
      if ($(a.hash).getBoundingClientRect().top <= line) current = a;
    }
    for (const a of nav) {
      if (a === current) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll',chapter,{passive:true});
  window.addEventListener('resize',chapter);
  chapter();

  const dialog = $('dialog'), input = $('#query'), hits = $('#hits');
  const links = [...document.querySelectorAll('a[href^="#"]')];
  function remember(link) {
    const reading = {
      ...JMQuoteReading.position(), counts:$('#journey details').open, expanded:$('.extra').open, link:links.indexOf(link)
    };
    history.scrollRestoration = 'manual';
    history.replaceState({reading}, '');
    return reading;
  }
  // 搜索关闭后还会继续下读。翻到下一节时，用此刻的位置替换上次打开搜索的位置。
  for (const link of links) link.addEventListener('click', e => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && link.hash !== location.hash) remember(link);
  });
  function locate() {
    const quote = document.getElementById(location.hash.slice(1));
    if (!quote?.matches('blockquote')) return quote?.scrollIntoView({block:'start'});
    const details = quote.closest('details');
    if (details) details.open = true;
    quote.focus({preventScroll:true});
    quote.scrollIntoView({block:'center'});
  }
  function restore() {
    const reading = history.state?.reading;
    if (!reading) return locate();
    $('#journey details').open = reading.counts;
    $('.extra').open = reading.expanded;
    if (!dialog.open) (links[reading.link] || $('#find')).focus({preventScroll:true});
    JMQuoteReading.restore(reading);
  }
  window.addEventListener('hashchange',restore);
  // 折叠段落会改变页高。等浏览器恢复旧滚动位置后，以原话锚点为准。
  window.addEventListener('pageshow', e => {
    if (!e.persisted && (location.hash || history.state?.reading)) {
      document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(restore)));
    }
  });
  function render() {
    if (history.state?.finder && history.state.query !== input.value) {
      history.replaceState({...history.state, query:input.value}, '');
    }
    const terms = normalize(input.value).trim().split(/\s+/);
    const found = entries.filter(row => terms.every(t => {
      if (/^#\d+$/.test(t)) return +row.no === Number(t.slice(1));
      return row.search.includes(t);
    }));
    $('#status').textContent = found.length ? found.length + ' 条原笺 · 可搜 #编号' : '没找到，试试「泰宝」或「回家」';
    hits.replaceChildren();
    for (const {no,quote,q} of found) {
      const a = document.createElement('a');
      a.href = '#' + quote.id;
      const meta = document.createElement('small');
      meta.append(make('span','#' + no + '　' + author(q) + ' · ' + q.room), quote.querySelector('time').cloneNode(true));
      a.append(meta,make('div',q.text));
      a.onclick = e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        dialog.close();
        // 复用这一条历史记录，清掉搜索状态后直接展开命中的原笺。
        history.replaceState(null, '', a.hash);
        locate();
      };
      hits.append(a);
    }
    JMQuoteReading.markTerms(hits, terms);
    hits.scrollTop = 0;
  }
  function focusInput() {
    if (matchMedia('(pointer:fine)').matches) input.focus();
  }
  function show() {
    stop();
    input.value = history.state.query;
    dialog.showModal();
    render();
    focusInput();
  }
  function find() {
    // 搜索临时占一条历史，点结果后原地换成原话链接。
    const reading = remember($('#find'));
    history.pushState({reading, finder:true, query:input.value}, '');
    show();
  }
  window.addEventListener('popstate', () => {
    dialog.close();
    if (history.state?.finder) show();
    restore();
  });
  if (history.state?.finder) show();
  $('#find').onclick = find;
  $('#close').onclick = () => history.back();
  dialog.onclick = e => { if (e.target === dialog) history.back(); };
  dialog.oncancel = e => { e.preventDefault(); history.back(); };
  $('#clear').onclick = () => { input.value = ''; render(); focusInput(); };
  input.oninput = render;
  input.onkeydown = e => {
    if (e.key === 'Escape' && !e.isComposing) {
      e.preventDefault();
      history.back();
    }
    if (e.key === 'Enter' && !e.isComposing) hits.firstElementChild?.click();
  };
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !dialog.open && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      find();
    }
  });
})();
