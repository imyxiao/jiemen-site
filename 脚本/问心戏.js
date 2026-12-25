// 题前只给上文。若画中有谜底，先用同席门人的小像，揭晓后再展画。
(() => {
  const scenes = archive.drama;
  const roomNames = {
    12899567: '杰哥与英梓',
    11518380: '徐哥与文文',
    8727436: '暖妹与阿绿、CS哥',
    9088841: '烟皇与大鹅',
    12512098: '1哥与羊羊',
    182102: '白毛坐堂',
    3903192: '苏州哥与苏阿灿',
    12846805: '帅宝与小田'
  };
  const names = (a) => {
    if (a.room === '8727436') return a.seat === 6 ? '阿绿与暖妹' : 'CS哥与暖妹';
    if (a.room === '12869858') return people[a.seat - 1].title + '与小冉';
    return roomNames[a.room] || people[a.seat - 1].title + '与' + a.quotes[0]['房间'];
  };
  const progress = progressSlot('jie.v2.quizplay');
  let solved = {};
  function syncSolved() {
    return progress.sync((old) => {
      solved = {};
      for (const a of scenes) {
        const choice = old?.[a.key];
        if (Number.isInteger(choice) && choice >= 0 && choice < 3) solved[a.key] = choice;
      }
    });
  }
  syncSolved();
  const done = (a) => Number.isInteger(solved[a.key]) && solved[a.key] >= 0 && solved[a.key] < 3;
  function img(a, small = false) {
    const seat = !done(a) && a.quiz.portraitSeat;
    const person = seat && people[seat - 1];
    const source = person
      ? archive.portraits.find((row) => row.uid === person.uid)?.thumb || person.face
      : (small && a.mini) || a.preview || '素材/' + a.image;
    return '<img alt="" loading="lazy" decoding="async" width="1536" height="1024"' +
      (person ? ' class="jdPortrait"' : '') + ' src="' + esc(jmAsset(source)) + '">';
  }
  const score = () => scenes.filter((a) => solved[a.key] === 0).length;
  const played = () => scenes.filter(done).length;
  const badge = () =>
    ['山下听风客', '堂前掌灯人', '执卷知音', '观微亲传', '祖师肚里那条虫'][
      Math.floor((score() / scenes.length) * 4)
    ];
  const notice = () =>
    played() === scenes.length ? '封号 · ' + badge() : '已阅 ' + played() + ' / ' + scenes.length + ' 折';
  function promo() {
    return (
      '<button class="jdPromo" data-dp-list><span>' +
      img(scenes[0]) +
      '</span><div><small>问心小戏　·　' +
      hanNumber(scenes.length) +
      '折</small><b>这一句，他真敢说？</b><em>' +
      (played() ? notice() : '三句挑一句，猜他当时怎么答。') +
      '</em></div><i>' +
      icon('arrow') +
      '</i></button>'
    );
  }
  function strip(i) {
    const idx = scenes.findIndex((a) => a.seat === i + 1);
    return idx < 0 ? '' : '<button data-dp="' + idx + '">问心小戏 · ' + esc(names(scenes[idx])) + ' ↗</button>';
  }
  function byRoom(room) {
    const same = scenes.filter((a) => a.room === room);
    if (!same.length) return '';
    const seats = [...new Set(same.map((a) => a.seat))];
    return '<div class="jgRelated"><small>问心小戏 · 猜他原话</small>' +
      seats.map((seat) => {
        const tales = same.filter((a) => a.seat === seat);
        const scene = tales.find((a) => !done(a)) || tales[0];
        return '<button data-dp="' + scenes.indexOf(scene) + '">' + esc(names(scene)) + ' ↗</button>';
      }).join('') + '</div>';
  }
  const total = () =>
    '<div class="jdScore"><span>' + notice() + '</span><strong>猜中 ' + score() + ' 折</strong></div>';
  function put(content, replace, n) {
    focusId = -1;
    openPane((n === undefined ? JMAlbums.navigation('drama') : '') + '<section class="jdTheatre">' + content + '</section>', '问心小戏', replace,
      n === undefined ? 'drama' : 'drama-' + (n + 1));
  }
  function list(replace = false) {
    syncSolved();
    const next = scenes.findIndex((a) => !done(a));
    put(
      '<small>问情谱　·　灯下听书</small><h2>这一句，他真敢说？</h2><p>话说到一半，且停一停。三句里，两句是观微添的戏。挑出他当时说的那一句，再看下文。</p>' +
        total() +
        '<div class="jdFoot">' +
        (next >= 0
          ? '<button data-dp="' + next + '">' + (played() ? '接着猜' : '猜第一题') + ' →</button>'
          : '') +
        (played() > score() ? '<button data-dp-wrong>重看错题</button>' : '') +
        (played() ? '<button data-dp-reset>重新答题</button>' : '') +
        '</div>' +
        '<div class="jdMenu">' +
        scenes
          .map(
            (a, n) =>
              '<button data-dp="' +
              n +
              '">' +
              img(a, true) +
              '<span><small>' +
              numeral(n) +
              ' · ' +
              esc(names(a)) +
              '</small><b>' +
              esc(a.title) +
              '</b></span><i>' +
              (done(a) ? (solved[a.key] ? '错' : '中') : '›') +
              '</i></button>'
          )
          .join('') +
        '</div>',
      replace
    );
  }
  function show(n, replace = false, justPicked = false) {
    syncSolved();
    const a = scenes[n];
    if (!a) return;
    const answered = done(a),
      line = a.quotes[a.quiz.at],
      choices = [line['发言'], ...a.quiz.wrong];
    const prev = a.quotes.slice(Math.max(0, a.quiz.at - (a.quiz.before ?? 2)), a.quiz.at);
    const q = (x) =>
      '<div class="jdQuote"><small>' +
      esc(people[x.seat - 1].title) +
      ' · ' +
      esc(x['房间']) +
      ' · ' +
      esc(x['时间'].slice(5)) +
      '</small><blockquote>' +
      esc(x['发言']) +
      '</blockquote></div>';
    const original = a.original || (a.preview && a.image);
    const src =
      (a.room === '8727436' ? '<button data-gate>放大二维码</button>' : '') +
      (original ? '<a href="' + esc(jmAsset('素材/' + original)) + '" target="_blank" rel="noopener">看原画 ↗</a>' : '') +
      (a.room === '182102'
        ? '<a href="https://www.douyu.com/182102" target="_blank" rel="noopener noreferrer">国民大舅哥 ↗</a>'
        : '<button data-plate="' + a.plate + '">翻同游图 ↗</button>');
    let next = scenes.findIndex((s, i) => i > n && !done(s));
    if (next < 0) next = scenes.findIndex((s) => !done(s));
    // 进度只记选项序号，演义会修订。重读旧卷时不拿新句子冒充上回的选择。
    const answers = answered
      ? '<div class="jdReveal" aria-live="polite"><small>' +
        (solved[a.key] ? '猜错了 · 他的原话是' : '猜中了 · 果然是自己人') +
        '</small><blockquote>' +
        esc(line['发言']) +
        '</blockquote>' +
        (solved[a.key] && justPicked ? '<div class="jdPicked">你选的这句出自演义　' + esc(choices[solved[a.key]]) + '</div>' : '') +
        '<p><b>观微批曰　</b>' +
        esc(a.quiz.answer) +
        '</p></div>'
      : '<div class="jdChoices">' +
        shuffle([0, 1, 2])
          .map(
            (k, i) =>
              '<button data-dp-choose="' + k + '"><i>' + '甲乙丙'[i] + '</i>' + esc(choices[k]) + '</button>'
          )
          .join('') +
        '</div>';
    const text =
      '<div class="jdFoot"><button data-dp-list>‹ 全卷</button><small>第' +
      numeral(n) +
      '折　·　' +
      esc(names(a)) +
      '</small></div><div class="jdPanel">' +
      img(a) +
      '<div><small>' +
      (answered ? '宗门演义' : '猜原话') +
      '</small><h2>' +
      esc(a.title) +
      '</h2><p>' +
      esc(answered ? a.rhyme : a.quiz.ask) +
      '</p></div></div>';
    const body = answered
      ? '<div class="jdStory">' +
        a.story.map((x) => '<p>' + esc(x) + '</p>').join('') +
        '</div><h3>当时的原笺</h3>' +
        a.quotes.map(q).join('') + JMRead.more('drama-' + (n + 1)) +
        total() +
        '<div class="jdFoot">' +
        src +
        '<button data-dp-list>返回题目列表</button>' +
        (next < 0 ? '' : '<button data-dp="' + next + '">再猜一折 →</button>') +
        '</div>'
      : '';
    put(
      '<article data-dp-id="' +
        n +
        '">' +
        text +
        (!answered && prev.length ? '<div class="jdBefore">' + prev.map(q).join('') + '</div>' : '') +
        answers +
        body +
        '</article>',
      replace, n
    );
  }
  function save() {
    if (!progress.save(solved)) toast('本页可继续作答，刷新后可能丢失进度');
    document.querySelectorAll('.jdPromo').forEach((el) => (el.outerHTML = promo()));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset,
      live = !!b.closest('.jdTheatre');
    if ('dpList' in d) {
      if (live && frames[frames.length - 1]?.route === 'drama') {
        backPane();
        list(true);
      } else list(live);
    }
    if ('dp' in d) show(+d.dp, live && !!b.closest('[data-dp-id]'));
    if ('dpChoose' in d) {
      const n = +b.closest('[data-dp-id]').dataset.dpId,
        a = scenes[n];
      if (!a) return;
      syncSolved();
      if (done(a)) {
        show(n, true);
        return;
      }
      solved[a.key] = +d.dpChoose;
      save();
      show(n, true, true);
    }
    if (('dpWrong' in d || 'dpReset' in d) && syncSolved()) {
      list(true);
      toast('另一页已更新成绩，请核对后再操作');
      return;
    }
    if ('dpWrong' in d) {
      const wrong = scenes.filter((a) => done(a) && solved[a.key] !== 0);
      if (wrong.length) {
        wrong.forEach((a) => delete solved[a.key]);
        save();
        show(scenes.indexOf(wrong[0]), true);
      }
    }
    if ('dpReset' in d) {
      if (!b.hasAttribute('data-ready')) {
        b.dataset.ready = '1';
        b.textContent = '确认清空成绩';
        return;
      }
      solved = {};
      save();
      list(true);
    }
  });
  window.JMPlay = { promo, strip, byRoom, list, show };
})();
