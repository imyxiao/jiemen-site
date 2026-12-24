(() => {
  const home = document.getElementById('jqPortal');
  const shell = document.createElement('section');
  const tools = [
    ['films', '留影阁', '十回短片 · 三首琴歌', 'M3 6h18v13H3ZM9 3l3 3 3-3M10 10l5 3-5 3Z'],
    ['gallery', '同游图', '门人入画 · 循笺访旧', 'M3 4h18v16H3ZM3 16l5-6 4 5 3-4 6 6M17 8h.01'],
    [
      'lineage',
      '传承大典',
      '六脉杰语 · 追本溯源',
      'M4 20C4 8 13 18 13 4M4 20c1-8 14 1 16-10M10 9l3-5 3 5M17 9l3 1 2 4M2 21h5'
    ],
    ['sim', '杰学模拟器', '八折入戏 · 你来落笔', 'M4 21l5-2L21 7l-4-4L5 15Zm10-15 4 4M4 4h6M7 1v6M13 20h9'],
    ['eggs', '机缘簿', '九枚暗印 · 寻访诸峰', 'M12 2 22 9 12 22 2 9ZM2 9h20M12 2 8 9l4 13 4-13Z']
  ];
  shell.id = 'jmStageLinks';
  shell.ariaLabel = '贰卷奇遇';
  shell.innerHTML = tools
    .map(
      ([key, name, note, d]) =>
        '<button data-stage="' +
        key +
        '"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        d +
        '" stroke-linejoin="round" stroke-linecap="round"/></svg><span><b>' +
        name +
        '</b><small>' +
        note +
        '</small></span><i>›</i></button>'
    )
    .join('');
  home.after(shell);
  document
    .querySelector('.hero')
    .insertAdjacentHTML(
      'beforeend',
      '<button data-stage="opening" class="jmPrologue"><i aria-hidden="true">▶</i>重映序章</button>'
    );
  const box = document.createElement('dialog');
  box.className = 'jmCinema';
  box.setAttribute('aria-label', '杰门留影阁');
  document.body.appendChild(box);
  const s = (sel) => box.querySelector(sel);
  const saved = 'jie.v2.opening',
    seen = 'jie.v2.seen';
  const read = (key, d) => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? d;
    } catch {
      return d;
    }
  };
  const write = (key, v) => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {}
  };
  const historyList = () => new Set([].concat(read(seen, [])).filter((n) => typeof n === 'string'));
  const button = (key, name, attrs = '') => '<button data-stage="' + key + '" ' + attrs + '>' + name + '</button>';
  const link = (file, name, body) =>
    '<a href="' + esc(file) + '" download="' + esc(name) + '" target="_blank" rel="noopener">' + body + '</a>';
  const duration = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const paths = /^#?(opening|films|gallery|painting-\d+|movie-[1-9]\d?|mv-[1-3](?:-2)?|lineage|eggs|sim)$/;
  const other = {
    gallery: () => JMArt.open(),
    lineage: () => JMLineage.open(),
    eggs: () => JMEgg.open(),
    sim: () => JMSim.open()
  };
  const panels = { gallery: 'jmGallery', lineage: 'jmLineage', eggs: 'jmEggBook', sim: 'jmSim' };
  function releaseOthers(key) {
    for (const [id, name] of Object.entries(panels)) {
      const panel = document.getElementById(name);
      if (id !== key && panel?.open) panel.close();
    }
    if ((other[key] || !paths.test(key)) && box.open) {
      cleanup();
      box.close();
    }
  }
  let active = '',
    teardown = () => {},
    last = 'films',
    returnEl;
  const setHash = (key) => {
    const url = location.href.split('#')[0] + (key ? '#' + key : '');
    try {
      window.history.replaceState(window.history.state, '', url);
    } catch {}
  };
  function cleanup() {
    teardown();
    teardown = () => {};
    if (box.contains(document.fullscreenElement)) document.exitFullscreen?.().catch(() => {});
    box.className = 'jmCinema';
    box.replaceChildren();
  }
  function close() {
    const hide = active;
    active = '';
    cleanup();
    if (box.open) box.close();
    if (paths.test(location.hash)) setHash(tab === 8 ? 'arts' : tab === 3 ? 'map' : '');
    if (hide === 'opening') write(saved, true);
    if (returnEl?.isConnected) returnEl.focus({ preventScroll: true });
    returnEl = null;
  }
  function stopAudio() {
    window.stopSongs?.();
    window.JMEntrance?.skip();
    const key = document.getElementById('sound');
    if (key?.getAttribute('aria-pressed') === 'true') key.click();
  }
  function top(left, subtitle, skip = '收卷') {
    return (
      '<div class="jmFilmTop"><div>' +
      left +
      '<span>' +
      subtitle +
      '</span></div><button class="jmExit" data-film-exit>' +
      skip +
      '　×</button></div>'
    );
  }
  function library() {
    const watched = historyList();
    box.classList.add('jmHall');
    let rows = JMFilms.map((m, i) => {
      const id = 'movie-' + (i + 1);
      return button(
        id,
        '<span class="jmCover"><img src="素材/剧照' +
          (i + 1) +
          '.jpg" alt=""><small>' +
          duration(m.seconds) +
          '</small>' +
          (watched.has(id) ? '<i>已观</i>' : '') +
          '</span><span class="jmMovieText"><small>第' +
          hanNumber(i + 1) +
          '回　·　' +
          esc(m.cast) +
          '</small><b>' +
          m.title +
          '</b><span>' +
          m.note +
          '</span></span>',
        'class="jmMovie"'
      );
    }).join('');
    const mv = archive.songs
      .map((song, i) =>
        button(
          'mv-' + (i + 1),
          '<img src="素材/曲绘' +
            (i + 1) +
            '.jpg" loading="lazy" alt=""><span><small>琴歌　·　双版</small><b>' +
            esc(song.name) +
            '</b></span>',
          'class="jmMovie jmMovieMV"'
        )
      )
      .join('');
    box.innerHTML =
      top('<b>留影阁</b>', '一语出无名，万山皆有声。') +
      '<div class="jmFilmBody"><div class="jmBill"><div><small>杰门群英录　·　贰卷</small><h2>一人寄书，满山学字</h2><p>十回小戏，一曲相随。看完戏，再来翻旧笺。</p></div>' +
      button('opening', '▶　开卷序章 · 纯乐　0:15') +
      '</div>' +
      '<div class="jmShelfLabel"><h3>宗门小戏</h3><span>已观 ' +
      JMFilms.filter((m, i) => watched.has('movie-' + (i + 1))).length +
      ' / 10</span><a href="#jmMV">看琴歌 ↓</a></div><div class="jmReels">' +
      rows +
      '</div>' +
      '<div class="jmShelfLabel" id="jmMV"><h3>琴歌映画</h3><span>三首 · 六版</span></div><div class="jmReels jmMVs">' +
      mv +
      '</div><p class="jmNote">动画人物与对白为宗门戏作。各回片下，另附当日原笺。</p></div>';
    s('a[href="#jmMV"]').onclick = (e) => {
      e.preventDefault();
      s('#jmMV').scrollIntoView({ block: 'start' });
    };
    if (last !== 'films') {
      const prev = s('[data-stage="' + last.replace(/^(mv-.)-2$/, '$1') + '"]');
      prev?.focus({ preventScroll: true });
      prev?.scrollIntoView({ block: 'nearest' });
    } else s('.jmExit').focus({ preventScroll: true });
  }
  function player(key, boot, fromClick) {
    const intro = key === 'opening',
      mv = key.startsWith('mv-');
    const [, n, take] = key.split('-'),
      idx = +n - 1,
      ver = take ? 1 : 0;
    const story = mv || intro ? null : JMFilms[idx],
      song = mv ? archive.songs[idx] : null;
    const title = intro ? '开卷序章 · 纯乐' : mv ? song.name : '第' + hanNumber(idx + 1) + '回　' + story.title;
    const tall = intro && matchMedia('(max-aspect-ratio: 4/5)').matches;
    const canvasMode = tall || mv;
    const file = intro ? '素材/序章.mp4' : mv ? song.takes[ver].file : story.file;
    const next = mv
      ? 'mv-' + (((idx + 1) % archive.songs.length) + 1)
      : intro
        ? 'movie-1'
        : 'movie-' + (((idx + 1) % JMFilms.length) + 1);
    const stage = document.createElement(mv ? 'audio' : 'video');
    const frame = canvasMode ? document.createElement('canvas') : stage;
    stage.preload = 'metadata';
    stage.setAttribute('playsinline', '');
    stage.playsInline = true;
    if (!canvasMode) stage.poster = intro ? '素材/剧照0.jpg' : '素材/剧照' + n + '.jpg';
    stage.defaultMuted = boot;
    stage.muted = boot;
    stage.volume = 0.92;
    const hidden = (s) => (s ? ' hidden' : '');
    box.classList.add(intro ? 'jmOpening' : 'jmMoviePane');
    const below = story
      ? '<details class="jmProof"><summary>当日原笺 · ' +
        story.refs.length +
        ' 条　<span>查看时间与出处</span></summary>' +
        story.refs
          .map(([p, j]) => {
            const [, time, room, said] = people[p].qs[j];
            return (
              '<article><small>' +
              esc(people[p].title) +
              '　·　' +
              esc(room) +
              '　·　' +
              esc(time) +
              '</small><blockquote>' +
              esc(said) +
              '</blockquote></article>'
            );
          })
          .join('') +
        '<small>按剧情编排，日期以弹幕为准。小戏与肖评为演义。</small></details>'
      : mv
        ? '<p class="jmNote">两版歌曲共用一套画卷，镜头随曲长变化。题字取意于曲中故事。</p>'
        : '';
    const version = mv
      ? song.takes
          .map((_, i) =>
            button(
              'mv-' + n + (i ? '-2' : ''),
              '第' + hanNumber(i + 1) + '版',
              'aria-pressed="' + (i === ver) + '"'
            )
          )
          .join('')
      : '';
    box.innerHTML =
      top(intro ? '' : button('films', '‹ 留影阁'), esc(title), intro ? '跳过' : '收卷') +
      '<div class="jmFilmBody"><div class="jmProjector"><div class="jmScreen" tabindex="0" aria-label="' +
      esc(title) +
      '，按空格播放或暂停"></div>' +
      '<button class="jmCenter"' +
      hidden(fromClick || boot) +
      '>▶　播放</button><div class="jmSubtle" hidden></div>' +
      '<div class="jmControls"><input type="range" min="0" value="0" max="100" step="0.1" disabled aria-label="播放位置"><div><button data-f-play>播放</button><time>00:00</time><button data-f-unmute></button><button data-f-wide>全屏</button></div></div></div>' +
      (intro
        ? ''
        : '<div class="jmFilmSwitch">' +
          version +
          (mv ? '' : link(file, title + '.mp4', '下载短片')) +
          button(next, mv ? '下一曲 →' : idx === JMFilms.length - 1 ? '重看首回 ↺' : '下一回 →') +
          '</div>' +
          below) +
      '</div>';
    const projector = s('.jmProjector'),
      screen = s('.jmScreen'),
      center = s('.jmCenter'),
      range = s('input'),
      toggle = s('[data-f-play]'),
      volume = s('[data-f-unmute]'),
      wide = s('[data-f-wide]');
    const total = mv ? song.takes[ver].duration : intro ? '0:15' : duration(story.seconds);
    const showMessage = (msg) => {
      let node = s('.jmSubtle');
      if (node) {
        node.hidden = !msg;
        node.textContent = msg;
      }
    };
    let render = null,
      c = null,
      token = 0,
      lastTime = -1,
      dead = false,
      timer = 0;
    function draw(force = false) {
      if (!render || dead) return;
      let t = stage.currentTime;
      if (!force && Math.abs(lastTime - t) < 1 / 32) return;
      if (!Number.isFinite(stage.duration) && mv) return;
      if (!t && tall && stage.paused) t = 1.6;
      lastTime = t;
      c.save();
      render(c, t, stage.duration);
      c.restore();
    }
    if (canvasMode) {
      frame.width = tall ? 900 : 1600;
      frame.height = tall ? 1440 : 900;
      c = frame.getContext('2d', { alpha: false });
      render = tall ? JMOpening.create(900, 1440) : JMMusic.create(idx, 1600, 900);
      if (tall) screen.classList.add('jmTall');
      draw(true);
    }
    if (tall) {
      stage.style.cssText = 'position:absolute;width:1px;height:1px;pointer-events:none;left:0;top:0';
      stage.setAttribute('aria-hidden', 'true');
      screen.append(stage);
    }
    screen.append(frame);
    function animate() {
      token = 0;
      draw();
      if (render && !stage.paused && !dead && !document.hidden) token = requestAnimationFrame(animate);
    }
    function sync() {
      if (dead) return;
      volume.textContent = stage.muted ? (mv ? '开启声音' : '开启配乐') : '静音';
      volume.setAttribute('aria-pressed', String(!stage.muted));
      toggle.textContent = stage.ended ? '重播' : stage.paused ? '播放' : '暂停';
      center.hidden = !stage.paused;
      center.textContent = stage.ended ? '↺　重播' : '▶　播放';
      const d = stage.duration,
        t = stage.currentTime;
      if (Number.isFinite(d) && d > 0) {
        range.max = d;
        range.disabled = false;
        range.value = t;
      }
      const time = duration(t) + ' / ' + (Number.isFinite(d) ? duration(Math.round(d)) : total);
      s('time').textContent = time;
      range.setAttribute('aria-valuetext', time);
      projector.classList.toggle('jmPaused', stage.paused);
    }
    function wake() {
      clearTimeout(timer);
      box.classList.remove('jmRest');
      if (!stage.paused && (!intro || !stage.muted))
        timer = setTimeout(() => {
          if (!dead && !stage.paused) box.classList.add('jmRest');
        }, 2800);
    }
    function play() {
      if (stage.ended) stage.currentTime = 0;
      if (!boot && on) document.getElementById('sound').click();
      stage.play().catch((e) => {
        if (dead || e.name === 'AbortError') return;
        if (boot && e.name === 'NotAllowedError') {
          stage.muted = false;
          sync();
          return;
        }
        sync();
        if (e.name !== 'NotAllowedError') showMessage('当前浏览器无法播放这段影片。请用 Chrome 或 Safari 打开。');
      });
    }
    function pause() {
      stage.paused ? play() : stage.pause();
    }
    toggle.onclick = center.onclick = pause;
    screen.onclick = () => {
      if (box.classList.contains('jmRest')) wake();
      else pause();
    };
    volume.onclick = () => {
      stage.muted = !stage.muted;
      sync();
      wake();
    };
    const seek = (sec) => {
      if (Number.isFinite(stage.duration)) stage.currentTime = Math.min(stage.duration, Math.max(0, sec));
      wake();
    };
    range.oninput = () => {
      seek(+range.value);
      draw(true);
    };
    stage.addEventListener('timeupdate', sync);
    for (const e of ['loadedmetadata', 'seeked', 'loadeddata'])
      stage.addEventListener(e, () => {
        draw(true);
        sync();
      });
    stage.onplaying = () => {
      if (!dead) {
        sync();
        wake();
        if (render && !token) animate();
      }
    };
    stage.onpause = () => {
      if (!dead) {
        sync();
        wake();
      }
    };
    stage.onended = () => {
      if (dead) return;
      const done = historyList();
      done.add(key);
      write(seen, [...done]);
      if (intro) close();
      else sync();
    };
    stage.onerror = () => {
      if (!dead) showMessage('此浏览器无法读取媒体，请检查本地素材或换用 Chrome。');
    };
    const full = () => document.fullscreenElement === projector || projector.classList.contains('useAll');
    const fit = () => {
      wide.textContent = full() ? '退出全屏' : '全屏';
      wake();
    };
    wide.onclick = async () => {
      if (document.fullscreenElement === projector) await document.exitFullscreen().catch(() => {});
      else if (projector.classList.contains('useAll')) projector.classList.remove('useAll');
      else if (projector.requestFullscreen) {
        try {
          await projector.requestFullscreen();
        } catch {
          projector.classList.add('useAll');
        }
      } else if (stage.webkitEnterFullscreen && !canvasMode) stage.webkitEnterFullscreen();
      else projector.classList.add('useAll');
      screen.focus({ preventScroll: true });
      fit();
    };
    const visibility = () => {
      if (document.hidden) stage.pause();
    };
    const keyboard = (e) => {
      if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Escape' && full()) {
        e.preventDefault();
        wide.click();
        return;
      }
      if (e.target === range) return;
      if (e.code === 'Space' && !e.target.closest('button,summary,a')) {
        e.preventDefault();
        pause();
      }
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        seek(stage.currentTime + (e.key === 'ArrowLeft' ? -5 : 5));
      }
      if (e.key.toLowerCase() === 'm') volume.click();
      if (e.key.toLowerCase() === 'f') wide.click();
    };
    document.addEventListener('visibilitychange', visibility);
    document.addEventListener('fullscreenchange', fit);
    window.addEventListener('pagehide', visibility);
    box.addEventListener('keydown', keyboard);
    projector.addEventListener('pointermove', wake);
    projector.addEventListener('focusin', wake);
    projector.addEventListener('pointerdown', wake);
    teardown = () => {
      dead = true;
      cancelAnimationFrame(token);
      clearTimeout(timer);
      stage.pause();
      stage.removeAttribute('src');
      stage.load();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', visibility);
      document.removeEventListener('fullscreenchange', fit);
      box.removeEventListener('keydown', keyboard);
      render = null;
    };
    stage.src = file;
    sync();
    screen.focus({ preventScroll: true });
    if (boot || fromClick) play();
  }
  function enter(key, click = false, boot = false) {
    if (!paths.test(key) || (key.startsWith('movie-') && !JMFilms[+key.split('-')[1] - 1])) return;
    if (key.startsWith('painting-')) {
      const id = Number(key.slice(9));
      if (!archive.outings.some((a) => a.id === id)) return;
      stopAudio();
      if (pane.open) closePane();
      active = 'gallery';
      releaseOthers('gallery');
      JMArt.open(id);
      return;
    }
    if (!active) {
      returnEl = document.activeElement;
      last = 'films';
    }
    if (active === 'opening') write(saved, true);
    if (active.startsWith('movie-') || active.startsWith('mv-')) last = active;
    if (key === 'opening') write(saved, true);
    if (!boot) setHash(key);
    stopAudio();
    if (pane.open) closePane();
    active = key;
    releaseOthers(key);
    if (other[key]) return other[key]();
    cleanup();
    if (!box.open) box.showModal();
    if (key === 'films') library();
    else player(key, boot, click);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-stage]');
    if (b) {
      e.preventDefault();
      enter(b.dataset.stage, true);
    }
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('button[data-tab],a.brand'))
      setHash({ 3: 'map', 5: 'trial', 6: 'rank', 7: 'love', 8: 'arts' }[tab] || '');
  });
  box.addEventListener('keydown', (e) => e.stopPropagation());
  box.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  box.addEventListener('click', (e) => {
    if (e.target === box || e.target.closest('[data-film-exit]')) close();
  });
  document.addEventListener('jm:end', (e) => {
    if (active === e.detail && !document.getElementById(panels[e.detail])?.open) {
      active = '';
      if (location.hash === '#' + e.detail) setHash(tab === 8 ? 'arts' : tab === 3 ? 'map' : '');
    }
  });
  function hash() {
    const key = location.hash.slice(1);
    if (key === 'home' && tab !== 0) switchTab(0);
    if (paths.test(key)) {
      if (active !== key) enter(key);
    } else {
      releaseOthers(key);
      active = '';
      returnEl = null;
    }
  }
  window.addEventListener(
    'hashchange',
    (e) => {
      if (e.newURL !== location.href) return;
      if (pane.open && !/^#(?:quotes|drama(?:-\d+)?|river[1-5]|member-[0-9]+)$/.test(location.hash)) closePane();
      hash();
    },
    true
  );
  if (location.hash) hash();
  else if (!read(saved, false) && !document.documentElement.classList.contains('still') && !document.hidden) {
    // 只在首次从卷首进站时静音开卷，直达功能和减弱动态模式均可绕过。
    enter('opening', false, true);
  }
})();
