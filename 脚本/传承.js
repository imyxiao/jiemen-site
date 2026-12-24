// 数字引用成员的弹幕选录。另补的原话按日期、房间、发言原样录自该席全量弹幕。
// 每脉以本脉时序穿线，肖评与出师判语皆属演义。
(() => {
  'use strict';
  const scrolls = [
    [
      '犬道',
      '主人未点兵，山门先应声',
      [
        [0, [9, 10], '原笺', '三声落款', '祖师先贺成长，再道晚安。两封信里，主人只占两个字，狗叫占了六个。'],
        [0, [18], '原笺', '鱼翅有数，余音无穷', '今日的鱼翅花到此处，明日的许诺先支一笔。末后三声，分文不取。'],
        [
          1,
          [['2026-12-18 16:03:42', '小鱼小鱼吃虾米', '好了主人我今天的鱼翅到预定额度了 明天继续 汪汪汪']],
          '临帖',
          '五色峰省了几格墨',
          '副座将祖师那行字里的空隙挤去了几处。旁的好省，末尾一声也省不得。'
        ],
        [
          9,
          [7],
          '翻案',
          '迎仙峰重算明日的账',
          '祖师写「明天继续」，小畅添了「也没法」。只消三个字，竟把明日的鱼翅也保住了。'
        ],
        [3, [15], '设问', '焚香谷主发难', '此问暂且记下。明日午后，谷主会亲自来交卷。'],
        [
          1,
          [['2026-12-22 14:21:01', '国民大舅哥', '杰瑞德出征，汪汪汪']],
          '起兵',
          '五色峰发兵符',
          '副座调兵，并无金鼓。旗头四个字是门号，旗尾三个字是军号。'
        ],
        [15, [2], '同句', '飞笺越过五秒', '前一封的墨刚落纸，过了五秒，御纸道人送来一封。连逗号也过了关。'],
        [
          3,
          [2],
          '同句',
          '昨日出题，今日作答',
          '问谁汪得出来的那位，请往最后一排看。罡哥发令五十秒，焚香谷交足了三声。'
        ]
      ]
    ],
    [
      '咖啡',
      '昨日留一盏，今朝添个又',
      [
        [0, [11, 12], '原笺', '两笺只隔三十三秒', '案上确有两张单子。至于牛姐究竟煮了几杯，还得请牛姐来断。'],
        [0, [22], '原笺', '单上不留名', '旁人藏名，唯恐留下一丝行迹。祖师把昨夜犯的事，端端正正填在了落款处。'],
        [
          1,
          [4],
          '接话',
          '茶尚未凉，堂上已问甜苦',
          '副座到了英子席前，只问甜不甜。照此问法，那位无名氏怕是藏不到明日。'
        ],
        [
          0,
          [25],
          '添字',
          '次日添一「又」字',
          '昨日还有满山水友可猜。今日添了一个「又」，牛姐手里的笔都不必换了。'
        ],
        [
          1,
          [6],
          '改写',
          '这回躲的是账',
          '原方里藏的是送客的名，五色峰另开一方，连付账的人也换了。阿绿端起杯来，先查余额。'
        ],
        [
          9,
          [['2026-12-21 16:40:32', '电饭宝OoO', 'AJ哥你好，给宝宝一杯咖啡，你就说是昨晚惹她生气的水友送的就好']],
          '改写',
          '移方换渡，牛姐换成了 AJ 哥',
          '换了掌柜，换了收杯人。昨日那桩过错倒是走惯了山路，自己跟来了。'
        ],
        [
          0,
          [51, 52],
          '回声',
          '十二分后，祖师回头一问',
          '谁送的原不打紧。待看见人人都送，开方子的那位也坐不住了。'
        ],
        [
          1,
          [
            [
              '2026-12-23 20:45:09',
              '水牛户外',
              '牛姐，能给我心爱的老公煮一杯甜甜的咖啡吗？和我老公说，有时候太累了，可以停下脚步看看沿途的风景，和帅帅的自己。'
            ]
          ],
          '合卷',
          '咖啡里又泡进一卷风景',
          '副座将温柔一脉也倒进了杯里。牛姐只管煮咖啡，沿途风景还得另找辆车。'
        ]
      ]
    ],
    [
      '隐身',
      '人藏三尺影，字露一行踪',
      [
        [
          0,
          [56, 57],
          '原笺',
          '先报到，再藏身',
          '祖师先说我在，二十二秒后方传遁术。若把次序掉个头，兴许还能多藏片刻。'
        ],
        [0, [66, 67], '原笺', '举手三秒，方知噤声', '第一步，举手给全堂看。第二步，请看见的人替自己保密。'],
        [
          17,
          [
            ['2026-12-17 00:47:06', '暖妹QWQ', '我没开隐身？'],
            ['2026-12-18 01:12:52', '暖妹QWQ', '这就是隐身的好处，太可怕了']
          ],
          '同题',
          '金阙峰自问自答',
          '两夜的笺放在一起，倒像一问一答。隐身原是人人可用的法门，两峰可曾相授，卷中未记。'
        ],
        [0, [35], '原笺', '明明藏好了', '遁术最难的一关，在于被人认出来时，忍住不去问她是怎么认出来的。'],
        [12, [8], '点名', '听澜峰当众报信', '一哥隔着山门报出姓名。祖师的下落还待细查，名号已先传遍暖妹席前。'],
        [
          0,
          [39, 40],
          '原笺',
          '撤去遁术，须说两遍',
          '第一遍，怕旁人以为是玩笑。过了二十二秒，祖师又亲自盖了一次印。'
        ],
        [
          5,
          [
            [
              '2026-12-21 01:35:10',
              '暖妹QWQ',
              '有没有隐身的超帝 路过的国王 婚前放纵的幻神 对爱执着的公爵 不说话的神秘人 给主播喂点吧~点吧~吧'
            ]
          ],
          '同题',
          '四象峰开榜寻人',
          '此榜另寻隐身的超帝。只看榜文，神秘人虽不必开口，怕也得开一回荷包。'
        ],
        [
          6,
          [
            [
              '2026-12-21 01:35:45',
              '暖妹QWQ',
              '没有隐身的超帝 路过的国王 婚前放纵的幻神 对爱执着的公爵 不说话的神秘人 给主播喂点吧~点吧~吧'
            ]
          ],
          '对句',
          '一字撤了半座榜',
          '三十五秒后，戒律堂将头一个「有」批成了「没」。余下诸位照旧，超帝却给批没了。'
        ]
      ]
    ],
    [
      '温柔',
      '口称收剑，转身替人挡风',
      [
        [
          0,
          [26, 27, 28],
          '原笺',
          '一夜两句从头再来',
          '前一句还有保房的事。后两句只剩「我们」。山路走回起点，他已替她多算了一双脚。'
        ],
        [0, [45], '立誓', '温柔到此为止', '收剑的时辰记清了。今夜若有人再来挡风，诸位只管对照笔迹。'],
        [
          0,
          [86],
          '原笺',
          '换了个名字叫分摊火力',
          '有人拿剑挡在跟前，有人把自己写成笑话，叫满座都来笑他。后者费的心思，旁人未必看见。'
        ],
        [
          0,
          [46, 47],
          '原笺',
          '三小时一分二十八秒后',
          '从那句不再温柔算起，刚过三个钟头。他把镜头转向远处，到底还是怕她忘了看看自己。'
        ],
        [
          15,
          [3],
          '临帖',
          '飞笺带走一片风景',
          '将两张笺的空隙抹平，字字相合。御纸道人这一趟，连远山都照原样折进信里。'
        ],
        [
          9,
          [['2026-12-21 20:00:17', '电饭宝OoO', '所以以后不会再温柔模式了']],
          '临帖',
          '小畅偏选收剑那一页',
          '前一位取走了风景，小畅取走了誓词。两人若同坐一席，这门功夫才算齐全。'
        ],
        [
          17,
          [['2026-12-21 22:56:11', '涂涂吃饱了', 'bingo 看看风景 看看自己']],
          '同句',
          '金阙峰单取末行',
          '苏少只取了末尾那句。长卷折成小笺，正好随身带走，连开头的 bingo 也没落下。'
        ],
        [
          4,
          [['2026-12-22 12:52:37', 'zyz英梓', '这个反击有点过于温柔了 说好的不在温柔模式呢']],
          '接话',
          '问情峰来验旧誓',
          '温华替满山弟子查了账。原来说好收起来的那点温柔，竟还能从反击里找出来。'
        ]
      ]
    ],
    [
      '号令',
      '一声令下，三军去取冰袋',
      [
        [
          0,
          [
            ['2026-12-07 01:24:23', 'zyz英梓', '你现在'],
            ['2026-12-07 01:24:24', 'zyz英梓', '立刻'],
            ['2026-12-07 01:24:27', 'zyz英梓', '去你房间'],
            ['2026-12-07 01:24:31', 'zyz英梓', '拿冰袋去'],
            ['2026-12-07 01:24:50', 'zyz英梓', '不然删牌子了 赶紧的']
          ],
          '原笺',
          '军令如山，所取何物',
          '四道急令，八秒传完。诸将解下佩剑，改提冰袋。再慢些，连祖师胸前的牌子也要不保。'
        ],
        [
          9,
          [['2026-12-21 16:39:38', '电饭宝OoO', '你现在!立刻!回去!打bot!不然我立马删牌子!']],
          '仿句',
          '迎仙峰改派差事',
          '同样是现在、立刻、删牌子，今日差事换成了打 bot。瞧着像一家笔法，未见亲授的字据。'
        ],
        [
          12,
          [['2026-12-21 17:38:18', '暖妹QWQ', '我命令你！立刻！马上！去吃药！']],
          '同题',
          '听澜峰先交一整句',
          '一哥常说自己学不会。且看此笺的时辰，再往后翻，看看谁先把药方写全了。'
        ],
        [
          5,
          [0, 1],
          '明示',
          '四象峰开坛讲句式',
          '一哥交卷十一分五十一秒，阿绿才来开讲。这一次，连所学何门也亲手题在笺上。'
        ],
        [
          5,
          [2, 3, 4],
          '分句',
          '一帖药，分四道军令',
          '一哥用一张笺写完，阿绿从「我命令你」到「去吃药」足足传了十四秒。最迟接令的是药。'
        ],
        [6, [1], '校字', '戒律堂只写五个字母', '堂上众人等着再开一方。CS哥铺开纸，重抄的却是头一张笺上的门号。'],
        [5, [5], '接话', '一秒之后，门楣升高一寸', '方才那行 j 尚低着头。戒律堂落笔一秒，四象峰的 J 已昂首挺胸。'],
        [6, [0], '点睛', '药方无误，错在门楣', '此案结得极快。良药一字不改，门楣上的小写字母，罚它站直。']
      ]
    ],
    [
      '易名',
      '旁人摹其字，苏少改其名',
      [
        [0, [3], '原笺', '无名峰议名', '祖师的笔停在一个「吧」字上。山下有人看罢，竟从袖里摸出一张改名卡。'],
        [9, [2], '招徒', '迎仙峰开门收人', '先看这一行小写的 j。再过一个多钟头，戒律堂便要为它专门上一课。'],
        [
          12,
          [['2026-12-21 19:57:34', '易惜文O', '群里统一改名jered']],
          '倡议',
          '一哥传来易名帖',
          '听澜峰把改名写进一行字里。至于门下有多少人照办，且莫拿一张帖子当花名册。'
        ],
        [
          17,
          [['2026-12-21 20:14:22', '涂涂吃饱了', '我改个id吧，涂涂的小狗']],
          '仿句',
          '涂涂席前，先试半句',
          '苏少把英梓换作涂涂，到小狗二字便收笔。此处只见他提议，未见这名字落款。'
        ],
        [
          6,
          [4],
          '拟名',
          '戒律堂已拟好门号',
          'CS哥这一笔，首字昂扬，末尾有苏。待看万宝阁主亲自落款，竟连中间那一横也没用上。'
        ],
        [
          17,
          [0],
          '旧署',
          '万宝阁递出改名帖',
          '七天前那句「串到极致」，今日也添齐了。先认准这封信上的旧署，再看下一封。'
        ],
        [
          17,
          [1, 2],
          '新署',
          '金阙峰换了落款',
          '一分四十九秒，是两封信的间隔。改名那一刻无人掐表。又过十二分零二秒，才交代为何少了三声。'
        ],
        [
          17,
          [4, ['2026-12-24 13:09:53', '叫我好姑娘吧', '阉割版，后面还有三个叫声，说不出']],
          '出师',
          '赐印金阙，三声缓交',
          '旁人摹的是祖师的字，苏少连写字的人也改了。准出师，掌万宝阁。账上只挂一笔，欠祖师三声，免息。'
        ]
      ]
    ]
  ];
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => media.matches || document.documentElement.classList.contains('still');
  const names = ['千年黑丝猴族Ooso', '暖子的小狗Ooso'];
  let modal, chapter, index, leaf, auto, timer, clock, counting, observer;
  const find = (sel) => modal.querySelector(sel);
  const steps = () => scrolls[chapter][2];
  const allSteps = scrolls.reduce((total, s) => total + s[2].length, 0);
  const last = () => index === steps().length - 1;
  const end = () => last() && chapter === scrolls.length - 1;
  const newName = () => chapter === 5 && index === 6;
  function entries([i, refs]) {
    return refs.map((x) => (Array.isArray(x) ? { t: x[0], r: x[1], m: x[2] } : people[i].tags[x]));
  }
  function make() {
    modal = document.createElement('dialog');
    modal.id = 'jmLineage';
    modal.setAttribute('aria-labelledby', 'jmLinTitle');
    modal.innerHTML = `
 <div class="linMast">
 <h2 id="jmLinTitle"><svg aria-hidden="true"><use href="#crest"/></svg>杰语传承大典</h2>
 <span>六脉传灯　·　${hanNumber(allSteps)}折</span>
 <button data-lin="close" autofocus aria-label="合卷退出" title="合卷退出">${icon('cross')}</button>
 </div>
 <div class="linPage" tabindex="0" role="region" aria-label="本脉原笺与肖评">
 <div class="linPaths" role="group" aria-label="选择传承一脉">${scrolls.map(([name], i) => `<button data-vein="${i}"><small>${numeral(i)}</small>${name}</button>`).join('')}</div>
 <div class="linStage">
 <div class="linGuide"><b></b><span>点头像跳转</span></div>
 <div class="linHills" role="group" aria-label="金线循时序，点选人物翻至该折"></div>
 </div>
 <div class="linSheet"></div>
 <p class="linDisclaimer">金线依各脉发言先后而行，同题未必相授。肖评皆为演义。</p>
 </div>
 <div class="linFoot">
 <button data-lin="prev" aria-label="上一折" title="上一折（←）">${icon('icon-back')}<span>上折</span></button>
 <button data-lin="replay" title="从本脉首折重看">重看本脉</button>
 <button data-lin="auto" aria-pressed="false">连读</button>
 <button data-lin="next" title="下一折（→）"></button>
 </div>
 <div class="linReader" role="status" aria-live="polite" aria-atomic="true"></div>`;
    document.body.appendChild(modal);
    // 接手滚动阅读时停在这一折，避免未读完就跳到下一页。
    const readManually = () => {
      if (!auto) return;
      auto = false;
      clearTimeout(timer);
      updateControls();
    };
    for (const type of ['wheel', 'touchmove'])
      find('.linPage').addEventListener(type, readManually, { passive: true });
    modal.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button) {
        if (e.target === modal) {
          const rect = modal.getBoundingClientRect();
          if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
            modal.close();
        }
        return;
      }
      if (button.hasAttribute('data-vein')) return turn(+button.dataset.vein, 0);
      if (button.hasAttribute('data-ink')) return turn(chapter, +button.dataset.ink);
      switch (button.dataset.lin) {
        case 'close':
          modal.close();
          break;
        case 'prev':
          advance(-1);
          break;
        case 'next':
          advance(1);
          break;
        case 'replay':
          turn(chapter, 0);
          break;
        case 'auto':
          if (end()) return turn(0, 0, true);
          auto = !auto;
          updateControls();
          schedule();
          break;
        case 'reveal':
          unveil();
          break;
      }
    });
    modal.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return;
      if (['PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) readManually();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        advance(e.key === 'ArrowRight' ? 1 : -1);
      }
    });
    modal.addEventListener('close', () => {
      if (modal.open) return;
      stop();
      auto = false;
      observer.disconnect();
      media.removeEventListener('change', pause);
      document.removeEventListener('visibilitychange', pause);
      document.dispatchEvent(new CustomEvent('jm:end', { detail: 'lineage' }));
    });
    observer = new MutationObserver(() => {
      if (still()) pause();
    });
  }
  function stop() {
    clearTimeout(timer);
    clearInterval(clock);
    counting = false;
  }
  function pause() {
    if (!modal.open) return;
    if (document.hidden || still()) {
      auto = false;
      if (counting) unveil();
      else {
        stop();
        updateControls();
      }
    }
  }
  function schedule() {
    clearTimeout(timer);
    if (!auto || end() || counting || document.hidden || !modal.open) return;
    const page = find('.linPage'), sheet = find('.linSheet');
    const n = sheet.textContent.length;
    const advancePage = () => {
      if (!auto || !modal.open || document.hidden) return;
      const rest = sheet.offsetTop + sheet.offsetHeight - page.scrollTop - page.clientHeight;
      if (rest > 2) {
        page.scrollTop += Math.min(rest + 8, Math.ceil(page.clientHeight * .72));
        timer = setTimeout(advancePage, 5200);
      } else advance(1, true);
    };
    timer = setTimeout(advancePage, Math.min(18000, Math.max(6900, n * 75)));
  }
  function updateControls() {
    find('[data-lin="prev"]').disabled = !chapter && !index;
    const run = find('[data-lin="auto"]');
    run.setAttribute('aria-pressed', String(auto));
    run.textContent = end() ? '从头连读' : auto ? '暂停连读' : '连读';
    const next = find('[data-lin="next"]');
    next.innerHTML =
      (counting ? '揭晓' : end() ? '重展全卷' : last() ? '下脉 · ' + scrolls[chapter + 1][0] : '下折') +
      icon('arrow');
    next.setAttribute(
      'aria-label',
      counting ? '跳至新名揭晓' : end() ? '重展全卷' : last() ? next.textContent : '下一折'
    );
  }
  function advance(delta, run = false) {
    if (delta > 0 && counting) return unveil();
    if (delta < 0 && index === 0) {
      if (!chapter) return;
      return turn(chapter - 1, scrolls[chapter - 1][2].length - 1);
    }
    if (delta > 0 && last()) return turn(end() ? 0 : chapter + 1, 0, run);
    turn(chapter, index + delta, run);
  }
  function turn(c, k, run = false, opening = false) {
    stop();
    const changed = opening || chapter !== c;
    chapter = c;
    index = k;
    auto = run && !end();
    leaf = steps()[index];
    modal
      .querySelectorAll('[data-vein]')
      .forEach((button, n) => button.setAttribute('aria-pressed', String(n === chapter)));
    find('.linGuide b').textContent = scrolls[chapter][1];
    paint(changed);
    if (newName() && !still()) countDown();
    else unveil();
    if (opening) find('.linPage').scrollTop = 0;
    else if (counting) fitLetter();
    if (modal.open && !modal.contains(document.activeElement))
      find('[data-lin="next"]').focus({ preventScroll: true });
  }
  function fitLetter() {
    const page = find('.linPage'), sheet = find('.linSheet'), paths = find('.linPaths');
    // 矮屏优先露出原笺和肖评，长笺始终从标题读起。
    const top = sheet.offsetTop - (getComputedStyle(paths).position === 'sticky' ? paths.offsetHeight : 0) - 6;
    // 头像本身也是选页按钮，翻折时不把它们截成半张脸。
    page.scrollTop = page.scrollHeight - page.clientHeight >= top ? top : 0;
  }
  // 画像的中心沿两列山脊错落排布，大小屏共享同一条墨线。
  function paint(changed) {
    const hills = find('.linHills');
    const nodes = steps().map((_, n) => [100 + (800 * n) / (steps().length - 1), n % 2 ? 114 : 42]);
    const stroke = nodes.slice(1).map(([x, y], n) => {
      const [u, v] = nodes[n];
      const mid = (u + x) / 2;
      return 'M' + u + ' ' + v + 'C' + mid + ' ' + v + ' ' + mid + ' ' + y + ' ' + x + ' ' + y;
    });
    if (changed) {
      hills.innerHTML =
        `
   <svg aria-hidden="true" viewBox="0 0 1000 180" preserveAspectRatio="none">
   <path class="linNext" d="${stroke.join(' ')}"/>
   <path class="linGone"/><g></g>
   </svg>` +
        steps()
          .map(([i, , kind, title], n) => {
            const p = people[i],
              [x, y] = nodes[n];
            const label = '第' + hanNumber(n + 1) + '折 · ' + p.title + ' · ' + title;
            return `<button data-ink="${n}" style="left:${x / 10}%;top:${y / 1.8}%" aria-label="${esc(label)}" title="${esc(label)}">
       <span class="linPortrait">${pic(i)}</span><b>${esc(p.title)}</b></button>`;
          })
          .join('');
    }
    const line = hills.querySelector('.linGone');
    const active = hills.querySelector('g');
    line.setAttribute('d', stroke.slice(0, Math.max(0, index - 1)).join(' ') || 'M0 0');
    active.innerHTML = index
      ? `<path class="linWriting" pathLength="1" d="${stroke[index - 1]}"/><path class="linSpark" pathLength="1" d="${stroke[index - 1]}"/>`
      : '';
    hills.querySelectorAll('button').forEach((b, n) => {
      b.setAttribute('aria-pressed', String(n === index));
      b.classList.toggle('linAhead', n > index);
    });
  }
  function counter() {
    return `<small class="linPlace">${esc(scrolls[chapter][0])}　${index + 1} / ${steps().length}</small>`;
  }
  function countDown() {
    counting = true;
    const first = entries(steps()[index - 1])[0],
      next = entries(leaf)[0];
    const span = (Date.parse(next.t.replace(' ', 'T')) - Date.parse(first.t.replace(' ', 'T'))) / 1000;
    find('.linSheet').innerHTML = `<article class="linClock">
 ${counter()}
 <h3>金阙峰封印待启</h3>
 <span>前后两笺相隔 ${span} 秒 · 五秒快放</span>
 <strong aria-hidden="true">${span}</strong>
 <div class="linWatch"><span>${first.t.slice(11)}</span><i></i><span>${next.t.slice(11)}</span></div>
 <button data-lin="reveal">揭开落款 ${icon('arrow')}</button>
 </article>`;
    find('.linReader').textContent = '苏少两条弹幕相隔' + span + '秒，五秒后见新落款。';
    updateControls();
    const start = performance.now();
    clock = setInterval(() => {
      if (!modal.open) {
        stop();
        return;
      }
      const ratio = Math.min(1, (performance.now() - start) / 5000);
      find('.linClock strong').textContent = Math.ceil(span * (1 - ratio));
      if (ratio === 1) unveil();
    }, 45);
  }
  function unveil() {
    const revealFocus = document.activeElement === find('[data-lin="reveal"]');
    stop();
    const [i, , kind, title, note] = leaf;
    const p = people[i];
    const rows = entries(leaf);
    const day = rows[0].t.slice(5, 10);
    const oneDay = rows.length > 1 && rows.every((q) => q.t.slice(5, 10) === day);
    const heading = p.title + ' · ' + (p.abode || p.mountain);
    const signed = chapter === 5 && index >= 5;
    const signature = signed
      ? `<div class="linSignature"><small>${index === 7 ? '两日后署名' : '当时署名'}</small><b>${names[index === 6 ? 1 : 0]}</b>${newName() ? '<strong>两笺相隔 109 秒</strong>' : ''}</div>`
      : '';
    const relevant = rows
      .map(
        (q) => `<div class="linWord${oneDay ? ' linTimed' : ''}">
 <time datetime="${esc(q.t.replace(' ', 'T'))}" title="${esc(q.t)}">${esc(q.t.slice(oneDay ? 11 : 5))}</time>
 <blockquote>${esc(q.m)}</blockquote>
 </div>`
      )
      .join('');
    find('.linSheet').innerHTML = `<article class="linLetter">
 <div class="linHeading"><b>${kind}</b><h3>${title}</h3>${counter()}</div>
 <div class="linProvenance"><b>${esc(heading)}</b><span>${esc(rows[0].r)} · ${oneDay ? esc(day) + ' · ' : ''}弹幕原话</span></div>
 ${signature}
 ${relevant}
 <div class="linNotes"><b>${end() ? '出师肖评' : '肖评'}</b><p>${note}</p></div>
 </article>`;
    find('.linReader').textContent = [
      scrolls[chapter][0],
      '第' + hanNumber(index + 1) + '折',
      title,
      heading,
      ...rows.map((q) => q.r + ' ' + q.t + ' ' + q.m),
      '肖评，' + note
    ].join('。');
    updateControls();
    fitLetter();
    if (revealFocus) find('[data-lin="next"]').focus({ preventScroll: true });
    schedule();
  }
  window.JMLineage = {
    open(name) {
      if (!modal) make();
      if (!modal.open) {
        modal.showModal();
        document.addEventListener('visibilitychange', pause);
        media.addEventListener('change', pause);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      }
      const c = scrolls.findIndex(([label]) => label === name);
      turn(Math.max(0, c), 0, false, true);
    },
    close() {
      if (modal?.open) modal.close();
    }
  };
})();
