// 正文、检索和展开的原话都用同一份选录，编号从一开始。
(() => {
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const chapters = all('.chapter');
  // 刷新时旧单可能已经折起。原话链接按编号定位，不能复用折起前的滚动距离。
  if (/^#q-\d+$/.test(location.hash)) history.scrollRestoration = 'manual';
  const rows = window.JMLampRows.map(([chapter, name, room, stamp, text], i) => ({
    chapter, name, room, stamp, text, num: i + 1, key: 'q-' + (i + 1)
  }));
  // 补笺沿用新号。正文仍按编号取句，展开、检索按篇目和发言时刻排。
  const ordered = chapters.flatMap(section =>
    rows.filter(r => r.chapter === section.id).sort((a, b) => a.stamp.localeCompare(b.stamp)));
  function item(tag, value, cls) {
    const el = document.createElement(tag);
    if (value) el.textContent = value;
    if (cls) el.className = cls;
    return el;
  }
  const date = row => {
    const time = item('time', row.stamp);
    time.dateTime = row.stamp.replace(' ', 'T') + '+08:00';
    return time;
  };
  function line(row, parent) {
    const link = item('a', '', 'quote');
    link.href = '#' + row.key;
    link.title = '查看原笺';
    link.dataset.room = row.room;
    link.dataset.name = row.name;
    const who = parent.id === 'orders' ? (row.room === '水牛户外' ? '牛姐房间' : '糯糯房间') : row.name;
    const meta = item('span', '', 'by');
    const t = date(row);
    t.textContent = row.stamp.slice(parent.id === 'orders' ? 11 : 5);
    meta.append(item('b', who), t);
    link.append(meta, item('strong', row.text));
    parent.append(link);
  }
  for (const box of all('[data-lines]')) {
    for (const n of box.dataset.lines.split(' ')) line(rows[n - 1], box);
  }
  function evidence(row, el) {
    const info = item('span', '', 'by');
    info.append(item('b', '#' + String(row.num).padStart(2,'0') + '　' + row.name + ' · ' + row.room), date(row));
    el.append(info, item('span', row.text));
  }
  for (const section of chapters) {
    const proofs = item('details', '', 'proofs');
    const list = item('ol');
    for (const row of ordered.filter(r => r.chapter === section.id)) {
      const li = item('li');
      li.id = row.key;
      li.tabIndex = -1;
      evidence(row, li);
      list.append(li);
    }
    const summary = item('summary');
    const caption = () => {
      summary.textContent = (proofs.open ? '收起' : '展开') + '原笺 · ' + list.childElementCount + ' 条';
    };
    proofs.append(summary, list);
    proofs.addEventListener('toggle', caption);
    caption();
    section.append(proofs);
    const entry = item('a');
    entry.href = '#' + section.id;
    entry.append(item('b', section.querySelector('i').textContent), item('span', section.querySelector('h2').textContent));
    $('#outline nav').append(entry);
  }
  // 弹窗只占一条临时历史。点目录或搜索结果时用目标替换它，后退直接回正文。
  const art = all('.art');
  // 双击 HTML 时 Chrome 忽略本地文件的 download，另开原图保留阅读位置。
  if (location.protocol === 'file:') {
    const original = $('#viewer a');
    original.target = '_blank';
    original.rel = 'noopener';
    original.textContent = '看原图';
  }
  function remember(link) {
    const reading = {
      ...JMQuoteReading.position(), open:all('.proofs').map(el => el.open), trigger:link.id
    };
    if (link.matches('.quote')) {
      reading.quote = link.hash;
      reading.top = link.getBoundingClientRect().top;
    }
    history.scrollRestoration = 'manual';
    history.replaceState({reading}, '');
    return reading;
  }
  function show({overlay, picture, query}) {
    const dialog = document.getElementById(overlay);
    if (dialog === finder) {
      field.value = query;
      search();
    } else if (dialog.id === 'viewer') {
      const a = art[picture];
      $('#viewer img').src = a.href;
      $('#viewer img').alt = a.querySelector('img').alt;
      $('#viewer a').href = a.href;
    }
    dialog.showModal();
    if (overlay === 'outline') {
      const here = $('.rail [aria-current]')?.hash || '#top';
      for (const a of all('#outline nav a')) {
        if (a.hash === here) {
          a.setAttribute('aria-current','location');
          a.scrollIntoView({block:'nearest'});
        } else a.removeAttribute('aria-current');
      }
    }
    if (dialog === finder && matchMedia('(pointer:fine)').matches) field.focus();
  }
  function open(overlay, trigger) {
    const state = {reading:remember(trigger), overlay};
    if (overlay === 'finder') state.query = field.value;
    if (overlay === 'viewer') state.picture = art.indexOf(trigger);
    history.pushState(state, '');
    show(state);
  }
  $('#contents').onclick = e => open('outline', e.currentTarget);

  for (const a of art) {
    const zoom = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    zoom.innerHTML = '<use href="#plus"/>';
    a.append(zoom);
    a.setAttribute('aria-haspopup','dialog');
    a.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open('viewer', a);
    });
  }
  for (const dialog of all('dialog')) {
    function dismiss(e) {
      e.preventDefault();
      history.back();
    }
    dialog.addEventListener('cancel', dismiss);
    dialog.querySelector('form').addEventListener('submit', dismiss);
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss(e);
    });
  }
  for (const toggle of all('.toggle')) {
    const box = document.getElementById(toggle.getAttribute('aria-controls'));
    const label = toggle.textContent;
    toggle.onclick = () => {
      box.hidden = !box.hidden;
      toggle.setAttribute('aria-expanded', !box.hidden);
      toggle.textContent = box.hidden ? label : (toggle.id === 'appeal' ? '收起旧单' : '关上厂门');
      if (!box.hidden && box.getBoundingClientRect().top > innerHeight * .6) {
        toggle.scrollIntoView({ block:'start' });
      }
    };
  }
  for (const button of all('.filters button')) {
    button.onclick = () => {
      for (const el of all('.filters button')) el.setAttribute('aria-pressed', el === button);
      for (const el of all('#orders a')) {
        el.hidden = !!button.dataset.room && el.dataset.room !== button.dataset.room;
      }
    };
  }

  const run = $('#runFive'), skip = $('#skipFive'), clock = $('.clock'), echoes = $('#echoes');
  const breaths = ['第一息，心满意足。','第二息，该说的都说了。','第三息，抬脚跨过门槛。','第四息，忽然觉得……','第五息，还有一句。'];
  let timer;
  function reveal() {
    clearTimeout(timer);
    clock.classList.add('lit');
    for (const tick of all('.ticks i')) tick.classList.add('on');
    echoes.replaceChildren();
    for (const n of [78, 84]) line(rows[n - 1], echoes);
    run.disabled = false;
    run.textContent = '再等一次';
    $('#breath').textContent = '第五息，灯又亮了。';
    if (document.activeElement === skip) run.focus({preventScroll:true});
    skip.hidden = true;
    const pos = run.getBoundingClientRect();
    if (pos.top > $('.mast').offsetHeight && pos.top < innerHeight) echoes.scrollIntoView({block:'nearest'});
  }
  skip.onclick = reveal;
  run.onclick = () => {
    run.disabled = true;
    clock.classList.remove('lit');
    skip.hidden = false;
    echoes.replaceChildren();
    const start = performance.now();
    function step() {
      const n = Math.floor((performance.now() - start) / 1000);
      if (n >= 5) return reveal();
      $('#breath').textContent = breaths[n];
      all('.ticks i').forEach((tick,i) => tick.classList.toggle('on',i < n));
      run.textContent = '还剩 ' + (5 - n) + ' 秒';
      timer = setTimeout(step, Math.max(1, start + 1000 * (n + 1) - performance.now()));
    }
    step();
  };

  const finder = $('#finder'), field = $('#term'), hits = $('#hits');
  const norm = s => s.normalize('NFKC').toLowerCase().trim();
  const keys = { court:'点歌案 门规', factory:'表情包厂', meal:'菜单', canteen:'点餐', laundry:'洗衣房', five:'长明真人 五秒' };
  function search() {
    if (history.state?.overlay === 'finder' && history.state.query !== field.value) {
      history.replaceState({...history.state, query:field.value}, '');
    }
    const q = norm(field.value);
    const terms = q.split(/\s+/);
    const matches = (r, broad) => {
      const room = r.room === '水牛户外' ? '牛姐' : '';
      const subject = broad ? keys[r.chapter] + ' ' + $('#'+r.chapter+' h2').textContent : '';
      const key = norm([r.name,r.room,room,r.stamp,r.text,subject].join(' '));
      return terms.every(t => /^#\d+$/.test(t) ? r.num === Number(t.slice(1)) : key.includes(t));
    };
    let results = ordered.filter(r => matches(r,false));
    const byTitle = !results.length;
    if (byTitle) results = ordered.filter(r => matches(r,true));
    $('#matches').textContent = results.length ? results.length + ' 条原笺 · 按篇目排列' : '没找到这句话，试试人名或更短的词。';
    if (byTitle && results.length) $('#matches').textContent = '相关篇目中的 ' + results.length + ' 条原笺';
    hits.replaceChildren();
    for (const r of results) {
      const a = item('a');
      a.href = '#' + r.key;
      a.append(item('small', $('#'+r.chapter+' h2').textContent));
      evidence(r, a);
      hits.append(a);
    }
    JMQuoteReading.markTerms(hits, terms);
    hits.scrollTop = 0;
  }
  $('#find').onclick = e => open('finder', e.currentTarget);
  field.oninput = search;
  finder.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !e.isComposing) {
      e.preventDefault();
      history.back();
    }
  });
  field.onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) hits.firstElementChild?.click();
  };
  for (const sample of all('.examples button')) {
    sample.onclick = () => { field.value = sample.textContent; search(); };
  }

  // 直达、刷新和前进到原话时先展开原笺。后退则优先找回读者点过的那一句。
  function land() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    if (target.matches('.proofs li')) {
      target.closest('details').open = true;
      target.focus({preventScroll:true});
    }
    target.scrollIntoView({block:'start'});
  }
  function restore() {
    const reading = history.state?.reading;
    if (!reading) return land();
    all('.proofs').forEach((el, i) => { el.open = reading.open[i]; });
    const link = reading.quote && $('.quote[href="' + reading.quote + '"]');
    if (link && link.offsetHeight) {
      link.focus({preventScroll:true});
      scrollBy(0, link.getBoundingClientRect().top - reading.top);
    } else {
      if (reading.trigger) document.getElementById(reading.trigger).focus({preventScroll:true});
      JMQuoteReading.restore(reading);
    }
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const dialog = a.closest('dialog');
    if (dialog || location.hash === a.hash) {
      e.preventDefault();
      dialog?.close();
      // 连同弹窗保存的位置一起替换，避免 WebKit 把搜索前的进度带到新原笺。
      history.replaceState(null, '', a.hash);
      land();
    } else remember(a);
  });
  window.addEventListener('popstate', e => {
    $('dialog[open]')?.close();
    if (e.state?.overlay) show(e.state);
    restore();
  });
  window.addEventListener('hashchange', restore);
  if (history.state?.overlay) show(history.state);
  if (location.hash || history.state?.overlay) {
    restore();
    document.fonts.ready.then(restore);
    window.addEventListener('pageshow', e => {
      if (!e.persisted) requestAnimationFrame(restore);
    }, {once:true});
  }
  const rail = $('.rail'), links = all('.rail a:not(.return)');
  let current, queued = false;
  function position() {
    queued = false;
    const top = $('.mast').offsetHeight + (rail.offsetWidth > rail.offsetHeight ? rail.offsetHeight : 0);
    const active = chapters.findLastIndex(el => el.getBoundingClientRect().top <= top + 85);
    if (active !== current) {
      current = active;
      links.forEach((a,i) => i === active ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
      const a = links[active];
      if (a && rail.scrollWidth > rail.clientWidth) {
        rail.scrollLeft += a.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - a.offsetWidth) / 2;
      }
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    $('.meter').style.transform = 'scaleX(' + Math.max(0,Math.min(1, scrollY / max)) + ')';
  }
  const refresh = () => {
    if (!queued) requestAnimationFrame(position);
    queued = true;
  };
  window.addEventListener('scroll',refresh,{passive:true});
  window.addEventListener('resize',refresh);
  position();
})();
