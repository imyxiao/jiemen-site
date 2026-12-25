// 目录只做索引，入口共用原卷的路由、收藏和进度。
(() => {
  const groups = [
    [
      '杰语',
      '杰语与心法',
      [
        ['quotes', '杰哥经典', '镇宗十句与点评', '观微真人 观微批曰 名言 十大 语录'],
        ['sayings', '语录阁', '搜精选和故事原笺', '筛选 原笺 传音 弹幕 眉批 日期 房间'],
        ['saved', '收藏的杰语', '重读本机藏句', '书签 我的收藏 收藏夹'],
        ['translate', '杰语翻译器', '换四种口吻，读原话里的弦外音', '翻译 说情话'],
        ['library', '藏经阁', hanNumber(archive.books.length) + '卷秘籍与口诀', '功法'],
        ['lessons', '传灯' + hanNumber(archive.lessons.length) + '课', '跟门人学杰语', '传功 手札 课目']
      ]
    ],
    [
      '人物',
      '门人与山河',
      [
        ['roster', '门人名录', '查' + hanNumber(people.length) + '位门人小传', '斗鱼 昵称 UID 人物 ID'],
        ['portraits', '门人写照', '看画像，读门中旧事', '人物画册 性格 弹幕分析 原话 角色'],
        ['photo', '门人群像', '看合影与海报', '合照 下载'],
        ['map', '宗门图', '寻人、游山、点灯', '地图 仙境 山头'],
        ['tree', '师承架构', '看堂口与辈分', '组织 关系 树'],
        ['rules', '杰门十约', '查宗门守则', '规矩 戒律'],
        ['lineage', '传承大典', '追溯六脉杰语', '源流']
      ]
    ],
    [
      '互动',
      '试炼与奇遇',
      [
        ['trial', '入门试炼', '猜下句、配原话、重练错题', '考试 一盏茶 同席卷 小田 小冉'],
        ['mirror', '照心鉴', '测你像谁', '测测你是杰门中的谁 测试 性格'],
        ['court', '杰门刑堂', '看原笺，断公案', '审案 断案'],
        ['rank', '风云榜', '猜榜首、看三榜', '擂台 排行榜'],
        ['sim', '杰学模拟器', '替门人接话', '模拟 弹幕'],
        ['eggs', '机缘簿', '找线索、集暗印', '彩蛋']
      ]
    ],
    [
      '故事',
      '故事与情缘',
      [
        ['threads', '从头读', '选一桩趣事，顺着读完', '串读 咖啡 橘子 充电宝 小茉莉'],
        ['love', '问情谱', hanNumber(archive.heroines.length) + '处人家，挑一处听故事', '女主播 女君列传 画册'],
        ['folios', '镜中人', '画中旧事 · 观微手记', '观微 观微手记 新画 新图 插画 狼王 文文 牛姐 迪士尼 羊羊 暖妹 大鹅 英梓 徐哥 纸牌 咖啡'],
        ['parallel', '山外对读 · 查猪与杰哥', '两幅长图，对读两家心事', '查猪 查理斯 阿雅 Chalice 杰哥 英梓 爱惨了还是窒息'],
        ['romance', '情缘番外', '五段故事由你选', '互动 结局'],
        ['drama', '问心小戏', hanNumber(archive.drama.length) + '折戏，猜哪句是真', '互动 对话 下一句 弹幕 ' + archive.drama.map(t => t.title).join(' ')],
        ['records', '传功实录', hanNumber(stories.length) + '回门中旧事', '故事 回目 ' + stories.map(t => t.title).join(' ')],
        ['night-1', '五更外传', '从一盏咖啡读起', '故事 初更'],
        ['draw', '抽一支杰签', '看签文与出处', '抽签']
      ]
    ],
    [
      '影音',
      '听曲与赏画',
      [
        ['films', '留影阁', '短片与琴歌', '动画 电影 视频 MV 下载'],
        [
          'arts',
          '听曲赏画',
          hanNumber(archive.songs.length) + '首歌，' + hanNumber(archive.songs.reduce((n,s) => n + s.takes.length,0)) + '个版本',
          '音乐 歌曲 试听 下载 ' + archive.songs.map((s) => s.name).join(' ')
        ],
        ['gallery', '同游图', hanNumber(archive.outings.length) + '幅画，幅幅有原笺', '画册 图片 相册 合影 ' + archive.outings.map(t => t.title).join(' ')],
        [
          'artwork',
          '长图画卷',
          '放大阅读与下载',
          '长卷 海报 丹青 ' + archive.artworks.map((a) => a.name).join(' ')
        ],
        ['opening', '重映序章', '重看开场动画', '视频 片头'],
        ['mv-1', '琴歌首映', archive.songs[0].name, '音乐 MV']
      ]
    ],
    [
      '列传',
      '问情列传',
      archive.heroines.map((s, i) => [
        'river' + (i + 1),
        s.name || s.who.split(' · ')[0],
        s.place + ' · ' + window.JMAlbums.count(i) + ' 幅',
        [s.who, s.title, s.lead, fates[i]?.aliases, ...s.cast.map((id) => people[id].title), '女主播 插画 插图 画册 故事 原图 图片'].join(' '),
        s.preview
      ])
    ],
    [
      '天机',
      '天机阁',
      [
        ['gazette', '听风楼', '新报已至 · 杰门邸报', '宗门头条 江湖奇闻 道心异动 邸报长图'],
        ['gazette-quiz', '邸报竞猜', '猜本期的五桩趣事', '听风楼 弹幕 游戏'],
        ['gazette-book', '往期邸报', '循人查旧报', '听风楼 个人动态'],
        ['ledger','万言簿','八榜看门人传音','统计 归心榜 夜行榜 传音榜 云游榜 金句榜 勤修榜 惜字榜'],
        ['duel','同门斗法','任选两位比一比','PK 比较 对决 海报 阿绿 CS哥'],
        ['peaks','诸峰香火','查各处来客','房间 主播 足迹'],
        ['peaks-pairs','同日同游','谁曾同日到访','相逢 同框 同场'],
        ['guess','天机竞猜','每日五问','游戏 每日揭榜 答题'],
        ['ming-989610','天机命簿','从杰哥起，翻遍各席','日历 时辰 个人 弹幕量']
      ]
    ]
  ];
  const members = people.map((p) => ['member-' + p.uid, p.title, p.dao && p.dao !== p.title && p.dao !== '待定' ? p.dao : p.pos, p.words, p.face]);
  function group([, name, entries], i) {
    return (
      '<section data-index="' +
      i +
      '"><h3>' +
      esc(name) +
      '</h3><div>' +
      entries
        .map(
          ([key, title, detail, , preview]) =>
            '<button data-dest="' +
            esc(key) +
            '">' +
            (preview
              ? '<img loading="lazy" decoding="async" alt="" src="' + esc(jmAsset(preview)) + '">'
              : '') +
            '<b>' +
            esc(title) +
            '</b><small>' +
            esc(detail) +
            '</small></button>'
        )
        .join('') +
      '</div></section>'
    );
  }
  function open() {
    const peaks = window.JMPeaks?.directory() || [];
    const shelves = [...groups, ['诸峰', '诸峰小志 · ' + peaks.length + ' 处', peaks]];
    const catalog = [...shelves, ['', '门人小传', members]];
    const mountain = groups.length;
    focusId = -1;
    openPane(
      `<div class="jmDirectory">
      <div class="jmIndexHead"><label>${icon('search')}<input id="jmFind" type="search" maxlength="90" autocomplete="off" aria-label="搜索全站目录" placeholder="搜名字、房间、故事或一句原话"></label>
      <div role="group" aria-label="目录分类">${['全部', ...shelves.map((g) => g[0])].map((name, i) => '<button data-kind="' + (i - 1) + '" aria-pressed="' + !i + '">' + name + '</button>').join('')}</div></div>
      <div class="jrFind" hidden></div>
      <div class="jmSections">${catalog.map(group).join('')}</div>
      <p role="status" hidden><span>未找到入口。</span><button data-dest="lookup">去语录阁搜原话 →</button></p></div>`,
      '全站目录',
      false,
      'directory'
    );
    const search = $('#jmFind');
    const menu = inner.querySelector('.jmDirectory');
    function filterMenu(selected) {
      const terms = jmTerms(search.value);
      const pair = window.JMPeaks?.pairInfo(search.value);
      menu.classList.toggle('searching', !!terms.length);
      let total = 0;
      for (const button of menu.querySelectorAll('[data-kind]'))
        button.setAttribute('aria-pressed', +button.dataset.kind === selected);
      menu.querySelectorAll('[data-index]').forEach((section, i) => {
        const [kind, name, entries] = catalog[i];
        const show = selected === i || (!kind && selected === 1) ||
          (selected === -1 && ((kind && i !== mountain) || terms.length));
        if (i === mountain) section.classList.add('jmPeakIndex');
        let count = 0;
        section.querySelectorAll('[data-dest]').forEach((button, j) => {
          const match = show && (i === mountain && pair
            ? pair.seats.every(seat => entries[j][6].includes(seat))
            : jmMatches(norm([kind, name, ...entries[j].slice(0, 4)].join(' ')).replaceAll(' ', ''), terms));
          button.hidden = !match;
          if (i === mountain) {
            const together = pair?.common === entries[j][0];
            button.toggleAttribute('data-most-visited', together);
            button.querySelector('small').textContent = together ? '最常同游 · 同日留笺 ' + pair.days + ' 天' : entries[j][2];
          }
          if (match) count++;
        });
        if (i === mountain)
          section.querySelector('h3').textContent = pair ? '两人都留过笺 · ' + count + ' 处' : '诸峰小志 · ' + count + ' 处';
        total += count;
        section.hidden = !count;
      });
      const results = menu.querySelector('.jrFind');
      results.innerHTML = terms.length && (selected === -1 || groups[selected]?.[0] === '故事')
        ? JMRead.search(search.value) : '';
      results.hidden = !results.childElementCount;
      const status = menu.querySelector('[role="status"]');
      status.hidden = !!total;
      status.querySelector('span').hidden = !results.hidden;
      inner.scrollTop = 0;
    }
    const remembered = history.state?.jm?.key === 'directory' ? history.state.directory : null;
    search.value = remembered?.text || '';
    filterMenu(remembered?.kind ?? -1);
    if (remembered) inner.scrollTop = remembered.scroll;
    menu.addEventListener('click', (e) => {
      const page = e.target.closest('[data-read-page]');
      if (page) {
        const block = page.closest('details');
        const i = Array.from(block.parentElement.children).indexOf(block);
        const box = document.createElement('div');
        box.innerHTML = JMRead.search(search.value, Number(page.dataset.readPage));
        const next = box.children[i];
        next.open = true;
        block.replaceWith(next);
        next.querySelector('summary').focus({preventScroll:true});
        inner.scrollTop = 0;
        if (i) next.scrollIntoView({block:'nearest'});
        return;
      }
      const b = e.target.closest('[data-kind],[data-dest],[data-read]');
      if (!b) return;
      if (b.dataset.dest || b.dataset.read) {
        // 离开面板去主卷或画册时，和浏览器当前这条历史一起保存。分享链接不含搜索词。
        if (history.state?.jm?.key === 'directory') {
          const kind = +menu.querySelector('[data-kind][aria-pressed=true]').dataset.kind;
          const prior = history.state.directory || { kind: -1, text: '', scroll: 0 };
          if (kind !== prior.kind || search.value !== prior.text || inner.scrollTop !== prior.scroll) {
            try {
              history.replaceState(
                { ...history.state, directory: { kind, text: search.value, scroll: inner.scrollTop } },
                ''
              );
            } catch {}
          }
        }
        if (b.dataset.dest === 'lookup') {
          closePane();
          JMQuotes.openArchive(search.value.trim());
        } else if (b.dataset.dest) visit(b.dataset.dest);
      } else {
        search.value = '';
        filterMenu(+b.dataset.kind);
      }
    });
    search.addEventListener('input', () => {
      const usePeaks = menu.querySelector('[aria-pressed=true][data-kind]').dataset.kind === String(mountain);
      filterMenu(usePeaks ? mountain : -1);
    });
    search.addEventListener('keydown', (e) => {
      if (e.isComposing || e.key !== 'Enter') return;
      const selector = 'section:not([hidden]) [data-dest]:not([hidden])';
      const exact = peaks.find(row => row[5].some(value => norm(value) === norm(search.value)));
      const first = (exact && menu.querySelector(selector + '[data-dest="' + exact[0] + '"]')) ||
        menu.querySelector(selector + '[data-most-visited]') ||
        menu.querySelector(selector + '[data-dest^="member-"]') ||
        menu.querySelector(selector + '[data-dest^="peak-"]') || menu.querySelector(selector) ||
        menu.querySelector('.jrFind .jrLinks [data-read]');
      first?.click();
    });
    if (matchMedia('(pointer:fine) and (min-width:760px)').matches) search.focus({ preventScroll: true });
  }
  function scrollToItem(target) {
    if (!target) return;
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
  const roster = () => scrollToItem($('.toolbar'));
  function visit(key) {
    if (key === 'saved') return JMQuotes.saved();
    if (key === 'draw') return draw();
    if (key === 'roster') {
      JMNav.visit('home');
      return roster();
    }
    if (key === 'tree' || key === 'rules' || key === 'artwork') {
      JMNav.visit(key === 'artwork' ? 'arts' : 'map');
      return scrollToItem(
        key === 'tree' ? $('.tree') : key === 'rules' ? $('.vows').previousElementSibling : $('#artShelf')
      );
    }
    JMNav.visit(key);
  }
  function contents(items) {
    const host = $('#nightDesk');
    host.querySelector('.jmContents')?.remove();
    if (!items.length) return;
    host.insertAdjacentHTML(
      'afterbegin',
      '<label class="jmContents">' +
        icon('book') +
        '<select aria-label="跳到实录篇目"><option value="">选读篇目　·　共 ' +
        items.length +
        ' 回</option>' +
        items
          .map((s) => '<option value="' + s.i + '">' + numeral(s.i) + '　' + esc(s.title) + '</option>')
          .join('') +
        '</select></label>'
    );
    host.querySelector('select').onchange = (e) => {
      const id = e.target.value;
      if (id !== '') {
        const entry = grid.querySelector('[data-story="' + id + '"]');
        entry.querySelector('details').open = true;
        scrollToItem(entry);
      }
      e.target.selectedIndex = 0;
    };
  }
  // 让章节内的相关入口留在同卷，选篇不清空原来筛选。
  const nearby = { 1: [['threads', '从头读']], 7: [['threads', '从头读']], 3: [['rules', '杰门十约']], 4: [['lineage', '传承大典']], 8: [['films', '留影阁']] };
  function section(n) {
    $('.jmRelated')?.remove();
    if (!nearby[n]) return;
    $('#partNote').insertAdjacentHTML(
      'afterend',
      '<div class="jmRelated">' +
        nearby[n].map(([key, title]) => '<button data-near="' + key + '">' + title + ' ↗</button>').join('') +
        '</div>'
    );
  }
  $('.chapterHead').addEventListener('click', (e) => {
    const key = e.target.closest('[data-near]')?.dataset.near;
    if (!key) return;
    if (key === 'rules') return scrollToItem($('.vows').previousElementSibling);
    visit(key);
  });
  $('#jmRoster').onclick = roster;
  $('#jmBrowse').onclick = open;
  window.JMGuide = { open, roster, contents, section };
})();
