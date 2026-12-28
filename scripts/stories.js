(() => {
  const { stories, people } = JMClips;
  const $ = selector => document.querySelector(selector);
  const paper = $('article'), dialog = $('dialog'), input = $('input');
  const esc = value => String(value).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
  const norm = v => String(v).normalize('NFKC').toLowerCase().replace(/\s/g, '');
  const asset = path => esc(path + (window.JM_ASSETS?.[path] ? '?v=' + JM_ASSETS[path] : ''));
  const covers = {ship:'飞船', arcade:'街机', cards:'牌局'};
  const related = {'thread-keys':'CS 哥，换个键盘要教多久？', 'thread-bill':'罡哥把欠条挂在了头上', 'thread-bell':'一哥，做你自己', 'thread-coffee':'谁把咖啡记在自己账上了？'};
  const number = s => String(stories.indexOf(s) + 1).padStart(2,'0');
  const kinds = ['全部', ...new Set(stories.map(s => s.kind))];
  let kind = '全部', collection, scoped;
  const filters = kinds.map(k => '<button>' + esc(k) + '</button>').join('');
  // 日期与正文分开，避免 2/1 匹配到 12/1。
  function rowIndex([uid,time,id,room,name,text]) {
    const [day,clock] = time.split(' ');
    const [,m,d] = day.split('-');
    const dates = new Set([day,day.replaceAll('-','/'),day.replaceAll('-','')]);
    for (const month of [m,+m]) for (const date of [d,+d]) {
      for (const sep of ['-', '/', '.']) dates.add(month + sep + date);
      dates.add(month + '月' + date + '日');
    }
    return {dates, words:norm([people[uid][0],uid,clock,id,room,name,text].join('|'))};
  }
  for (const s of stories) {
    s.rows = s.parts.filter(Array.isArray).flat();
    s.cast = [...new Set(s.rows.map(q => q[0]))];
    s.index = s.rows.map(rowIndex);
    // 与正文中的导语、旁白、提问和末评一一对应。
    s.notes = [s.lead,...s.parts.filter(part => typeof part === 'string'),s.guess,s.end].filter(Boolean);
    s.words = norm([s.kind,s.title,...s.notes].join('|'));
  }
  function match(row, word) {
    return row.dates.has(word) || row.words.includes(word);
  }
  function entry(s, detail = '', route = '#' + s.id) {
    const active = s === current ? ' aria-current="page"' : '';
    return '<a href="' + route + '"' + active + '><i>' +
      number(s) + '</i><span>' + esc(s.title) + (detail ? '<small>' + esc(detail) + '</small>' : '') + '</span></a>';
  }
  function results() {
    if (dialog.open && history.state?.finder) {
      history.replaceState({...history.state, finder:{query:input.value, kind, scoped}}, '');
    }
    const query = input.value.normalize('NFKC').trim();
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const items = [];
    const numbered = /^#?0*\d{1,2}$/.test(query);
    for (const s of scoped ? collection.subset : stories) {
      if (kind !== '全部' && kind !== s.kind) continue;
      if (numbered && +query.replace('#','') !== +number(s)) continue;
      if (!numbered && !terms.every(w => s.words.includes(w) || s.index.some(r => match(r,w)))) continue;
      const hit = numbered || !query ? -1 : s.index.findIndex(r => terms.every(w => match(r,w)));
      const q = s.rows[hit];
      const note = !q && !numbered && query ? s.notes.findIndex(text => terms.every(w => norm(text).includes(w))) : -1;
      const detail = q ? people[q[0]][0] + ' · ' + q[3] + ' · ' + q[1].slice(5) + '\n' + q[5] :
        s.kind + ' · ' + (s.notes[note] || s.cast.map(uid => people[uid][0]).join('、'));
      const point = q ? '-q' + (s.quoteIds?.[hit] ?? hit+1) : note > 0 ? '-n' + (note+1) : '';
      items.push(entry(s, detail, (scoped ? collection.dest(s) : '#' + s.id) + point));
    }
    $('#count').textContent = items.length + ' 篇';
    $('#list').innerHTML = items.join('') || '<p>没找到这段。试试只搜一句话，或换个日期。</p><button data-example>看「电工暖」</button><button data-reset>看全部旧事</button>';
    if (items.length && query) {
      if (numbered) JMQuoteReading.markTerms($('#list i'), [$('#list i').textContent]);
      else JMQuoteReading.markTerms($('#list'), terms);
    }
    if (!scoped) {
      for (const b of $('#kinds').children) b.setAttribute('aria-pressed', b.textContent === kind);
    }
    $('#list').scrollTop = dialog.scrollTop = 0;
  }
  function showList(focus) {
    $('#kinds').innerHTML = scoped ? '<span>' + esc(collection.caption) +
      '</span><button data-reset>看全部旧事</button>' : filters;
    results();
    dialog.showModal();
    (focus ? input : $('#close')).focus();
  }
  // 目录临时占一条历史。选中结果就用正文替换它，后退一次仍回到原来的段落。
  function openList(focus, all = false) {
    scoped = !all && collection.subset.length > 0;
    if (all || scoped) kind = '全部';
    remember(document.activeElement);
    history.pushState({...history.state, finder:{query:input.value, kind, scoped}}, '');
    showList(focus);
  }
  function line(q, i, s) {
    const [uid,time,,,name,text] = q;
    const [title,face] = people[uid];
    const citation = text.search(/@[^@：:]+[：:]/);
    const message = citation < 0 ? esc(text) : esc(text.slice(0,citation)) + '<span>' + esc(text.slice(citation)) + '</span>';
    return '<div class="msg' + (s.cast.indexOf(uid) % 2 ? ' alt' : '') + '" id="line-' + i + '">' +
      '<img alt="" width="40" height="40" src="' + asset(face) + '"><div><div class="meta">' +
      '<a href="index.html#member-' + uid + '">' + esc(title) + '</a><small>当时署名 · ' + esc(name) + '</small>' +
      '<time datetime="' + time.replace(' ', 'T') + '+08:00">' + time.slice(11) + '</time></div>' +
      '<blockquote>' + message + '</blockquote></div></div>';
  }
  function transcript(s) {
    let room = '', day = '', index = 0;
    // 只合并同场、逐字引用同一署名原句的复读。展开时插回每句原来的时间位置。
    const repeats = new Map();
    for (const [i,q] of s.rows.entries()) {
      const origin = s.rows.findIndex((prev,k) => k < i && prev[2] === q[2] && prev[1].slice(0,10) === q[1].slice(0,10)
        && q[5].trim() === '@' + prev[4] + '：' + prev[5]);
      if (origin < 0) continue;
      if (!repeats.has(origin)) repeats.set(origin, []);
      repeats.get(origin).push(i);
    }
    const contents = s.parts.map(part => {
      if (typeof part === 'string') return '<p class="note">' + esc(part) + '</p>';
      return part.map(q => {
        const next = q[1].slice(0,10);
        const change = day && [day !== next && '另一天',room !== q[2] && '换房'].filter(Boolean).join(' · ');
        const label = day && !change ? '' :
          '<div class="place"><span>' + (change ? '<i>' + change + '</i>' : '') +
          '<time datetime="' + next + '">' + next.replaceAll('-','.') + '</time></span>' +
          '<span>' + esc(q[3]) + ' <small>房号 ' + q[2] + '</small></span></div>';
        room = q[2]; day = next;
        return label + line(q, index++, s);
      }).join('');
    });
    if (s.guess) contents[contents.length-1] = '<details><summary>' + esc(s.guess) + '　看后续</summary>' +
      contents[contents.length - 1] + '<div class="verdict"><b>观微批曰</b>' + esc(s.end) + '</div></details>';
    else contents.push('<div class="verdict"><b>观微批曰</b>' + esc(s.end) + '</div>');
    $('.transcript').innerHTML = contents.join('');
    for (const [origin, ids] of repeats) {
      if (ids.length < 2) continue;
      const counts = new Map();
      for (const id of ids) {
        const name = people[s.rows[id][0]][0];
        counts.set(name, (counts.get(name) || 0) + 1);
      }
      const first = $('#line-' + origin);
      const elapsed = (Date.parse(s.rows[ids[ids.length - 1]][1].replace(' ','T') + '+08:00') -
        Date.parse(s.rows[origin][1].replace(' ','T') + '+08:00')) / 1000;
      const toggle = document.createElement('button');
      toggle.className = 'repeat';
      toggle.setAttribute('aria-controls', ids.map(i => 'line-' + i).join(' '));
      first.after(toggle);
      toggle.insertAdjacentHTML('afterend','<div class="stats">' + [...counts].map(([name,n]) =>
        '<b>' + esc(name) + ' × ' + n + '</b>').join('') + '</div>');
      function show(open) {
        toggle.textContent = (open ? '收起' : '展开') + '原笺 · ' + elapsed + ' 秒内的 ' + ids.length + ' 条引用';
        toggle.setAttribute('aria-expanded', open);
        ids.forEach(id => $('#line-' + id).hidden = !open);
      }
      toggle.onclick = () => show(toggle.getAttribute('aria-expanded') !== 'true');
      show(false);
    }
  }
  let current, address;
  function read() {
    address = location.href;
    const [key,a,b,slug,position] = location.hash.slice(1).split('-');
    const pair = key === 'pair' && a !== b && Object.hasOwn(people,a) && Object.hasOwn(people,b);
    const category = key === 'kind' && stories.find(s => s.id === a)?.kind;
    const subset = pair ? stories.filter(s => s.cast.includes(a) && s.cast.includes(b)) :
      category ? stories.filter(s => s.kind === category) : [];
    const pool = subset.length ? subset : stories;
    current = pool.find(s => s.id === (pair ? slug : category ? a : key)) || pool[0];
    const s = current, i = pool.indexOf(s);
    const prefix = category ? '#kind-' : subset.length ? '#pair-' + a + '-' + b + '-' : '#';
    const dest = t => prefix + t.id;
    collection = {subset, dest, caption:pair ? people[a][0] + '和' + people[b][0] : category};
    document.title = s.title + ' · 公屏旧事｜杰门';
    const cover = covers[s.id];
    const aside = category ? '公屏旧事 · ' + (i+1) + ' / ' + pool.length : subset.length ? esc(people[a][0] + '和' + people[b][0]) + '都留过话 · ' + subset.length + ' 篇' : '公屏旧事 · 第 ' + number(s) + ' 篇';
    paper.innerHTML = '<section class="cover' + (cover ? '' : ' plain') + '"><div><small>' + aside + '　/　' + s.kind +
      '</small><h1>' + esc(s.title).replace('，','，<wbr>') + '</h1><p>' + esc(s.lead) + '</p></div>' +
      (cover ? '<img width="1200" height="800" alt="' + cover + ' · 故事插画" src="' +
        asset('assets/stories/' + cover + '.webp') + '">' : '') + '</section>' +
      '<div class="rail"><span>' + s.cast.length + ' 位门人 · ' + s.rows.length + ' 条原笺 · 北京时间</span>' +
      '<button id="start">查看原笺</button>' + (s.related ? '<a href="index.html#' + s.related +
      '">串读 · ' + esc(related[s.related]) + '</a>' : '') + '</div><div class="transcript"></div>' +
      '<nav class="endnav">' + (i ? '<a href="' + dest(pool[i-1]) + '">上一篇</a>' : '') +
      '<button id="more">选篇阅读</button>' + (i + 1 < pool.length ? '<a href="' + dest(pool[i+1]) +
      '"><small>下一篇</small> <span>' + esc(pool[i+1].title) + '</span></a>' : '<a href="index.html#threads">去串读书架</a>') + '</nav>';
    transcript(s);
    $('#toc').innerHTML = pool.map(t => entry(t, '', dest(t))).join('') +
      (subset.length ? '<button id="all">看全部旧事</button>' : '');
    if (subset.length) $('#all').onclick = () => { input.value = ''; openList(false,true); };
    const active = $('#toc [aria-current]');
    $('aside').scrollTop = active.offsetTop - 120;
    $('#more').onclick = () => openList(false);
    $('#start').onclick = () => {
      $('.place').scrollIntoView();
      $('.msg a').focus({preventScroll:true});
    };
    const point = /^([qn])(\d+)$/.exec(pair ? position : category ? b : a);
    const hit = point && (point[1] === 'q' ? $('#line-' + (s.quoteIds?.indexOf(+point[2]) ?? point[2] - 1)) :
      paper.querySelectorAll('.cover p, .note, summary, .verdict')[point[2] - 1]);
    const saved = history.state?.clip;
    if (saved?.url === location.href) {
      const answer = $('article details');
      if (answer) answer.open = saved.guess;
      for (const [j,button] of paper.querySelectorAll('.repeat').entries()) {
        if (saved.expanded.includes(j)) button.click();
      }
      if (hit) hit.classList.add('hit');
      scrollTo(0,saved.y);
      const link = saved.trigger ? document.getElementById(saved.trigger) : paper.querySelectorAll('a')[saved.linkIndex];
      (link || paper).focus({preventScroll:true});
      return;
    }
    if (hit) {
      if (hit.closest('details')) hit.closest('details').open = true;
      if (hit.hidden) $('[aria-controls~="' + hit.id + '"]').click();
      hit.classList.add('hit');
      hit.scrollIntoView({block:'center'});
    } else scrollTo(0,0);
    paper.focus({preventScroll:true});
  }
  $('#browse').onclick = () => openList(false);
  $('#close').onclick = () => history.back();
  dialog.oncancel = e => { e.preventDefault(); history.back(); };
  input.oninput = results;
  dialog.onclick = e => {
    if (e.target.matches('[data-example],[data-reset]')) {
      input.value = e.target.hasAttribute('data-reset') ? '' : '电工暖';
      kind = '全部';
      scoped = false;
      $('#kinds').innerHTML = filters;
      results();
      $('#list a')?.focus();
    } else if (e.target.closest('#kinds button')) { kind = e.target.textContent; results(); }
  };
  function remember(link) {
    const expanded = [...paper.querySelectorAll('.repeat')].flatMap((b,i) =>
      b.getAttribute('aria-expanded') === 'true' ? [i] : []);
    history.replaceState({clip:{url:location.href, y:scrollY, guess:!!$('article details[open]'),
      expanded, linkIndex:[...paper.querySelectorAll('a')].indexOf(link), trigger:link.id}},'');
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (dialog.contains(link)) {
      e.preventDefault();
      dialog.close();
      history.replaceState(null, '', link.hash);
      read();
      return;
    }
    if (link.matches('[href^="#"]') && link.hash === location.hash) {
      e.preventDefault();
      history.replaceState(null,'');
      read();
      return;
    }
    // 去小传或串读后也可能重建整页。先恢复折叠项，再回到刚才点的那一条。
    remember(link);
  });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === '/' && !dialog.open) { e.preventDefault(); openList(true); }
    if (e.key === 'Enter' && e.target === input) {
      // 关窗会把焦点还给打开目录的按钮，不能让同一次回车又触发它。
      e.preventDefault();
      $('#list a')?.click();
    }
  });
  function restore() {
    const finder = history.state?.finder;
    if (dialog.open) {
      dialog.close();
      if (location.href === address && !finder) return;
    }
    read();
    if (finder) {
      input.value = finder.query;
      kind = finder.kind;
      scoped = finder.scoped;
      showList(false);
    }
  }
  window.addEventListener('popstate', restore);
  window.addEventListener('hashchange', () => { if (location.href !== address) restore(); });
  restore();
})();
