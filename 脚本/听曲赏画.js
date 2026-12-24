// 曲目按作品分组，版本共用一个播放器。翻画时仍可听曲，离开雅集则停。
(() => {
  const songs = archive.songs || [];
  const paintings = archive.artworks || [];
  const roster = new Map(people.map((p) => [p.uid, p]));
  const tracks = songs.flatMap((song) =>
    song.takes.map((take, i) => ({
      ...take,
      song,
      version: '第' + hanNumber(i + 1) + '版'
    }))
  );
  const player = document.createElement('audio');
  player.preload = 'none';
  player.hidden = true;
  let current = -1;
  const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3 21 12 6 21Z"/></svg>';
  const pauseIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4H10V20H5ZM14 4H19V20H14Z"/></svg>';
  const downloadIcon =
    '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-6-6 6 6 6-6M4 15v5h16v-5"/></svg>';

  function byline(item) {
    const p = roster.get(item.uid);
    return p ? author(p) : '';
  }

  // 曲笺小印，依次为月相、足印、霜花。
  function seal(i) {
    const marks = [
      '<path d="M50 10a31 31 0 1 0 20 46 29 29 0 0 1-20-46Z"/><path d="M62 18q0 13 11 13-11 0-11 12 0-12-11-12 11 0 11-13Z"/>',
      '<g transform="rotate(16 40 40)"><ellipse cx="17" cy="36" rx="5" ry="8"/><ellipse cx="32" cy="24" rx="6" ry="9"/><ellipse cx="49" cy="24" rx="6" ry="9"/><ellipse cx="64" cy="36" rx="5" ry="8"/><path d="M40 37c-10 0-26 18-19 26s12-1 19-1 13 9 20 1S50 37 40 37Z"/></g>',
      Array.from(
        { length: 6 },
        (_, k) => '<path transform="rotate(' + 60 * k + ' 40 40)" d="M40 40V9m-9 7 9 9 9-9M40 29l10 6"/>'
      ).join('')
    ];
    return '<svg class="songSeal" viewBox="0 0 80 80" aria-hidden="true">' + marks[i % marks.length] + '</svg>';
  }

  function takeRow(t, index) {
    const name = esc(t.song.name + ' · ' + t.version);
    const original = /^https:\/\/acemusic\.ai\/(?:zh\/)?song\/[\w-]+$/.test(t.url)
      ? '<a href="' +
        esc(t.url) +
        '" target="_blank" rel="noopener noreferrer" aria-label="打开' +
        name +
        '的 ACE 原曲">ACE 原曲 ↗</a>'
      : '';
    return (
      '<div class="songTake"><button data-song="' +
      index +
      '" aria-label="播放' +
      name +
      '" aria-pressed="false">' +
      '<span class="songDisc">' +
      playIcon +
      '</span>' +
      t.version +
      '<time>' +
      esc(t.duration) +
      '</time></button>' +
      original +
      '<input type="range" min="0" max="100" step="0.1" value="0" disabled aria-label="' +
      name +
      '播放进度"></div>'
    );
  }

  function songCard(s, i) {
    return (
      '<article class="songCard"><div class="songPaper">' +
      seal(i) +
      '<small>曲　' +
      numeral(i) +
      '</small><h3>' +
      esc(s.name) +
      '</h3>' +
      (s.korean ? '<span lang="ko">' + esc(s.korean) + '</span>' : '') +
      '</div><div class="songSource">' +
      byline(s) +
      '<small>原笺</small></div>' +
      '<blockquote>' +
      esc(s.line) +
      '</blockquote><button class="jmMvLink" data-stage="mv-' +
      (i + 1) +
      '">▶　看动画 MV</button>' +
      '<div class="songVersions">' +
      tracks.map((t, index) => (t.song === s ? takeRow(t, index) : '')).join('') +
      '</div></article>'
    );
  }

  function artCard(item, i) {
    const p = roster.get(item.uid);
    const save = /^长图\/[^/\\?#]+\.png$/i.test(item.file)
      ? '<a target="_blank" rel="noopener noreferrer" href="' +
        esc(item.file) +
        '" download="' +
        esc(item.file.slice(3)) +
        '" aria-label="下载' +
        esc(item.name) +
        '原图">' +
        downloadIcon +
        '下载原图</a>'
      : '';
    return (
      '<article class="artCard"><button class="artPreview" data-scroll="' +
      i +
      '" aria-label="展开长卷《' +
      esc(item.name) +
      '》">' +
      (p ? '<span class="scene">' + pic(p.i, true) + '</span>' : '') +
      '<small>卷' +
      numeral(i) +
      '</small><b>展卷细读 ' +
      icon('arrow') +
      '</b></button>' +
      '<h3>' +
      esc(item.name) +
      '</h3><p>' +
      esc(item.note) +
      '</p><div class="artSign">' +
      byline(item) +
      save +
      '</div></article>'
    );
  }

  function heading(name, count, dest, label) {
    return (
      '<div class="artsHead"><h2>' +
      name +
      '</h2><span>' +
      count +
      '</span>' +
      (songs.length && paintings.length ? '<button data-artjump="' + dest + '">' + label + '</button>' : '') +
      '</div>'
    );
  }

  window.renderArts = () => {
    if (grid.contains(player)) return;
    const music = songs.length
      ? '<section id="songShelf">' +
        heading(
          '弦歌',
          hanNumber(songs.length) + '曲 · ' + hanNumber(tracks.length) + '版',
          'artShelf',
          '去赏画 ↓'
        ) +
        '<div class="songList">' +
        songs.map(songCard).join('') +
        '</div></section>'
      : '';
    const gallery = paintings.length
      ? '<section id="artShelf">' +
        heading('丹青', hanNumber(paintings.length) + '幅长卷', 'songShelf', '去听曲 ↑') +
        '<div class="artList">' +
        paintings.map(artCard).join('') +
        '</div></section>'
      : '';
    grid.innerHTML = music + window.JMArt.promo() + gallery || '<p>琴谱画卷，尚在装裱。</p>';
    if (music) grid.append(player);
    updatePlayer();
  };

  window.artsLinks = (p) => {
    const song = tracks.findIndex((t) => t.song.uid === p.uid);
    const titles = songs.filter((s) => s.uid === p.uid);
    const name =
      titles.length > 1
        ? hanNumber(titles.length) + '曲' + hanNumber(titles.reduce((sum, s) => sum + s.takes.length, 0)) + '版'
        : titles[0]?.name;
    const listen = song < 0 ? '' : '<button data-hear="' + song + '">听曲 · ' + esc(name) + ' ↗</button>';
    const read = paintings
      .map((a, i) =>
        a.uid === p.uid ? '<button data-scroll="' + i + '">展卷 · ' + esc(a.name) + ' ↗</button>' : ''
      )
      .join('');
    return listen || read ? '<div class="artsLinks">' + listen + read + '</div>' : '';
  };

  function elapsed(t) {
    return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  }
  function updatePlayer() {
    if (tab !== 8 || current < 0) return;
    const button = grid.querySelector('[data-song="' + current + '"]');
    if (!button) return;
    const playing = !player.paused && !player.ended;
    const track = tracks[current];
    if (button.getAttribute('aria-pressed') !== String(playing)) {
      button.setAttribute('aria-pressed', playing);
      button.setAttribute('aria-label', (playing ? '暂停' : '播放') + track.song.name + ' · ' + track.version);
      button.querySelector('.songDisc').innerHTML = playing ? pauseIcon : playIcon;
    }
    const range = button.parentElement.querySelector('input');
    const ready = Number.isFinite(player.duration) && player.duration > 0;
    range.disabled = !ready;
    range.max = ready ? player.duration : 100;
    range.value = player.currentTime;
    range.setAttribute('aria-valuetext', elapsed(player.currentTime) + ' / ' + track.duration);
    button.querySelector('time').textContent = ready ? range.getAttribute('aria-valuetext') : track.duration;
  }
  window.stopSongs = () => player.pause();
  window.addEventListener('pagehide', window.stopSongs);

  async function sing(i) {
    const t = tracks[i];
    if (!t || !/^曲目\/[\w-]+\.mp3$/.test(t.file)) return;
    if (current === i && !player.paused) return player.pause();
    if (on) $('#sound').click();
    if (current !== i || player.error) {
      player.pause();
      if (current >= 0) {
        const old = grid.querySelector('[data-song="' + current + '"]').parentElement;
        old.outerHTML = takeRow(tracks[current], current);
      }
      current = i;
      player.src = t.file;
    }
    if (player.ended) player.currentTime = 0;
    try {
      await player.play();
    } catch (error) {
      if (i === current && error.name !== 'AbortError') toast('此曲未能播放，可点「ACE 原曲」试听');
    }
    updatePlayer();
  }
  for (const event of ['play', 'loadedmetadata', 'timeupdate', 'pause', 'ended', 'error']) {
    player.addEventListener(event, updatePlayer);
  }
  grid.addEventListener('input', (e) => {
    if (e.target.matches('.songTake input:enabled')) player.currentTime = e.target.valueAsNumber;
  });
  function visit(target) {
    target.scrollIntoView({ block: 'start' });
    const button = target.querySelector('button');
    if (button) button.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const button = e.target.closest('button,a');
    if (!button) return;
    const d = button.dataset;
    if ('song' in d) sing(+d.song);
    if ('scroll' in d) window.readScroll(+d.scroll);
    if ('artjump' in d) visit(document.getElementById(d.artjump));
    if ('hear' in d) {
      if (pane.open) closePane();
      switchTab(8);
      visit(grid.querySelector('[data-song="' + d.hear + '"]').closest('.songCard'));
    }
    if ('tab' in d || 'hear' in d || button.classList.contains('brand')) {
      if (tab === 8 || location.hash === '#arts') {
        try {
          history.replaceState(history.state, '', tab === 8 ? '#arts' : '#home');
        } catch {}
      }
    }
  });
  function openFromHash() {
    if (location.hash === '#arts' && tab !== 8) switchTab(8);
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
})();
