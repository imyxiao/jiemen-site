// 数字引用成员的弹幕选录。另补的原话按日期、房间、发言原样录自该席全量弹幕。
// 每脉以本脉时序穿线，观微批曰与出师判语皆属演义。
(() => {
  'use strict';
  const scrolls = [
    [
      '犬道',
      '主人未点兵，山门先应声',
      [
        [0, [9, 10], '原笺', '三声落款', '头一回，杰哥夸英子长大了。第二回，他来道晚安。两句话里，「主人」只占两个字，「汪」倒占了六个。'],
        [0, [18], '原笺', '鱼翅有数，余音无穷', '今天的鱼翅花完了，明天的也先答应了。好在最后三声不花钱，今晚还能再来。'],
        [
          1,
          [['2026-12-18 16:03:42', '小鱼小鱼吃虾米', '好了主人我今天的鱼翅到预定额度了 明天继续 汪汪汪']],
          '临帖',
          '罡哥省了几个空格',
          '两句放在一起看，罡哥连空格都舍得省，最后那三声却一声也没舍得少。'
        ],
        [
          9,
          [7],
          '翻案',
          '迎仙峰重算明日的账',
          '杰哥写「明天继续」，小畅在中间添了「也没法」。就这三个字，把明天的鱼翅也省了。'
        ],
        [3, [15], '设问', '烟皇说这可学不来', '烟皇这一问，先替他记着。明天下午，咱们再来听听他自己的答案。'],
        [
          1,
          [['2026-12-22 14:21:01', '国民大舅哥', '杰瑞德出征，汪汪汪']],
          '起兵',
          '罡哥带头出征',
          '前五个字念起来，还像一支正经队伍要出征。听到最后三个字，守门的已经蹲下来招手了。'
        ],
        [15, [2], '同句', '五秒后，又来三声', '罡哥发完这句，御纸道人只花了五秒就跟上了。两张放在一起，连逗号都在同一个地方。'],
        [
          3,
          [2],
          '同句',
          '昨日出题，今日作答',
          '昨天问谁汪得出来的那位，今天自己就答上了。罡哥一声令下，五十秒后，烟皇交足了三声。'
        ]
      ]
    ],
    [
      '咖啡',
      '昨日留一盏，今朝添个「又」',
      [
        [0, [11, 12], '原笺', '两条消息只隔三十三秒', '隔了三十三秒，又点了一遍。到底是再来一杯，还是怕牛姐没看见上一条？这事恐怕得问牛姐。'],
        [0, [22], '原笺', '单上不留名', '名字倒是没留。可昨天晚上惹英子生气的事，他一五一十都写在杯套上了。'],
        [
          1,
          [4],
          '接话',
          '罡哥来问咖啡甜不甜',
          '罡哥知道得真多。咖啡是谁点的，昨晚谁惹了英子，他都不问。他只想知道，这杯赔礼的咖啡甜不甜。'
        ],
        [
          0,
          [25],
          '添字',
          '次日添一「又」字',
          '昨天还能猜猜是谁。今天添了一个「又」，英子只要把昨天那个名字再念一遍就够了。'
        ],
        [
          1,
          [6],
          '改写',
          '这回躲的是账',
          '杰哥点咖啡，只藏自己的名字。罡哥学得更快，给暖妹点了一杯，顺手把账记到了阿绿头上。'
        ],
        [
          9,
          [['2026-12-21 16:40:32', '电饭宝OoO', 'AJ哥你好，给宝宝一杯咖啡，你就说是昨晚惹她生气的水友送的就好']],
          '改写',
          '这回轮到 AJ 哥接单',
          '煮咖啡的换成了 AJ 哥，喝咖啡的也换了人。倒是昨晚惹她生气那位，走到哪儿都得赔一杯。'
        ],
        [
          0,
          [51, 52],
          '回声',
          '十二分多钟后，杰哥又问',
          '刚说完「谁送的不重要」，看见大家都开始送，杰哥先坐不住了。别人把他的客气话当真了。'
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
          '罡哥这一杯里，装了杰哥的两门功课。牛姐煮完咖啡，还得替他把那句「看看风景」也捎过去。'
        ]
      ]
    ],
    [
      '隐身',
      '人能藏住，字会带路',
      [
        [
          0,
          [56, 57],
          '原笺',
          '先报到，再藏身',
          '先跟英子说「我在」，二十二秒后再宣布自己全天隐身。祖师把这两句话换个顺序，兴许还能多藏一会儿。'
        ],
        [0, [66, 67], '原笺', '举手三秒，才想起要保密', '第一步，举手给全堂看。第二步，请看见的人替自己保密。'],
        [
          17,
          [
            ['2026-12-17 00:47:06', '暖妹QWQ', '我没开隐身？'],
            ['2026-12-18 01:12:52', '暖妹QWQ', '这就是隐身的好处，太可怕了']
          ],
          '同题',
          '金阙峰自问自答',
          '这两条弹幕其实隔了一天。连起来读，倒像苏少头一晚问了个问题，第二晚亲自回来解答。'
        ],
        [0, [35], '原笺', '明明藏好了', '隐身最难的一关，是被英子认出来以后，忍住不去问她，你怎么知道我在？'],
        [12, [8], '点名', '听澜峰当众报信', '杰哥藏得好好的，1哥跑去暖妹那儿报了个信。大家还不知道杰哥在哪儿，先知道他躲起来了。'],
        [
          0,
          [39, 40],
          '原笺',
          '不隐身了，得说两遍',
          '说一次不隐身了，怕英子没看见。隔了二十二秒再说一次，他是真想让她看见。'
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
          '阿绿这一嗓子，连隐身的超帝都喊到了。神秘人可以不开口，钱包最好还是打开一下。'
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
          '一转眼，超帝没了',
          '阿绿问「有没有」，三十五秒后，CS哥把头一个「有」去掉了。后面还跟着一长串，答案却在头两个字就给完了。'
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
          '读到「从头再来」，我往前多看了两个字。刚才还在劝英子一个人先去睡，等到明天重新开始，就成了「我们」。'
        ],
        [0, [45], '立誓', '温柔到此为止', '晚上十点零三分，杰哥亲口关了温柔模式。先记下这个时间，待会儿咱们算算他坚持了多久。'],
        [
          0,
          [86],
          '原笺',
          '换了个名字叫分摊火力',
          '他倒不介意大家拿自己开玩笑。只要大伙儿忙着笑他，英子那边就能少挨两句。'
        ],
        [
          0,
          [46, 47],
          '原笺',
          '三小时一分二十八秒后',
          '从宣布不再温柔，到让英子翻转镜头，只过了三个钟头多一点。他还嫌一句「看看风景」不够，四十秒后又补上了「看看自己」。'
        ],
        [
          15,
          [3],
          '临帖',
          '飞笺带走一片风景',
          '把多余的空格去掉，御纸道人这句和杰哥那句一字不差。啸月台的风景，就这么一路送到了白毛那儿。'
        ],
        [
          9,
          [['2026-12-21 20:00:17', '电饭宝OoO', '所以以后不会再温柔模式了']],
          '临帖',
          '小畅只学了前半招',
          '前一位学会了劝人看风景，小畅学会了宣布不再温柔。两个人凑在一起，才演得完杰哥那一晚。'
        ],
        [
          17,
          [['2026-12-21 22:56:11', '涂涂吃饱了', 'bingo 看看风景 看看自己']],
          '同句',
          '苏少最喜欢最后一句',
          '前头那一大段，苏少一句没带。最后这句，连开头的 bingo 也没舍得落下。'
        ],
        [
          4,
          [['2026-12-22 12:52:37', 'zyz英梓', '这个反击有点过于温柔了 说好的不在温柔模式呢']],
          '接话',
          '徐哥来查岗',
          '杰哥连回嘴都客客气气的。徐哥实在看不下去，替大家问了那句，说好的不再温柔呢？'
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
          '四道急令，要拿什么？',
          '八秒发了四道急令，原来是催英子拿冰袋。再过十九秒，杰哥把自己的粉丝牌也押上了。'
        ],
        [
          9,
          [['2026-12-21 16:39:38', '电饭宝OoO', '你现在!立刻!回去!打bot!不然我立马删牌子!']],
          '仿句',
          '迎仙峰改派差事',
          '开头催得急，结尾拿删牌子吓唬人，听着都熟。可到了小畅这儿，领命的得回去打 bot。'
        ],
        [
          12,
          [['2026-12-21 17:38:18', '暖妹QWQ', '我命令你！立刻！马上！去吃药！']],
          '同题',
          '听澜峰先交一整句',
          '1哥说自己只配当外门弟子，杰学太难。先记住他发这条的时间，看看这堂课究竟是谁先交了作业。'
        ],
        [
          5,
          [0, 1],
          '明示',
          '四象峰开坛讲句式',
          '1哥交完作业，过了十一分五十一秒，阿绿才来讲课。开头先点名，这节课学的是谁的句式。'
        ],
        [
          5,
          [2, 3, 4],
          '分句',
          '一帖药，分四道军令',
          '1哥一条发完。阿绿把同一句话拆成四条，从「我命令你」到「去吃药」用了十四秒。听到最后，才知道他在担心暖妹。'
        ],
        [6, [1], '校字', '戒律堂只写五个字母', '大家还在等暖妹回话，CS哥已经把阿绿第一条弹幕里的英文名重写了一遍。你看出哪儿不一样了吗？'],
        [5, [5], '接话', '一秒后，阿绿改好了', 'CS哥发出 Jered 后，阿绿只花了一秒，就把小写的 j 改成了大写的 J。还特意给自己加了两个字，严谨。'],
        [6, [0], '点睛', '药没开错，错在小写', '到这儿，CS哥才把规矩讲明白。回头一看，阿绿九秒前已经改对了。这大概就是同门之间的默契。']
      ]
    ],
    [
      '易名',
      '旁人学一句，苏少改了名',
      [
        [0, [3], '原笺', '无名峰议名', '杰哥说到「改个id吧」，还是个提议。再往下看，有人连改名卡都用上了。'],
        [9, [2], '招徒', '迎仙峰开门收人', '注意这个小写的 j。一个多钟头后，CS哥就要在暖妹那儿给大伙儿补这堂课。'],
        [
          12,
          [['2026-12-21 19:57:34', '易惜文O', '群里统一改名jered']],
          '倡议',
          '一哥传来易名帖',
          '1哥提议全群统一改名。至于有几个人真去改了，这一条弹幕可数不出来。'
        ],
        [
          17,
          [['2026-12-21 20:14:22', '涂涂吃饱了', '我改个id吧，涂涂的小狗']],
          '仿句',
          '涂涂席前，先试半句',
          '苏少先在涂涂这儿试了试。名字倒是想好了，发弹幕时用的还是老名字。'
        ],
        [
          6,
          [4],
          '拟名',
          '戒律堂已拟好门号',
          'CS哥连名字都替苏少起好了。可苏少后来真改了名，这一行字，连中间那道横线都没用上。'
        ],
        [
          17,
          [0],
          '旧署',
          '万宝阁递出改名帖',
          '这次连杰哥七天前写的「串到极致」也补齐了。记住苏少现在用的昵称，再看下一条。'
        ],
        [
          17,
          [1, 2],
          '新署',
          '金阙峰换了落款',
          '两条弹幕隔了一分四十九秒，前后用的已经是两个名字。又过了十二分零二秒，苏少才说，最后那几声实在叫不出口。'
        ],
        [
          17,
          [4, ['2026-12-24 13:09:53', '叫我好姑娘吧', '阉割版，后面还有三个叫声，说不出']],
          '出师',
          '赐印金阙，三声缓交',
          '别人照着杰哥学了几句话，苏少连发言时的昵称都改了。准他出师，掌万宝阁。账上只留一笔，欠祖师三声汪，免息。'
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
 <div class="linPage" tabindex="0" role="region" aria-label="本脉原笺与评语">
 <div class="linPaths" role="group" aria-label="选择传承一脉">${scrolls.map(([name], i) => `<button data-vein="${i}"><small>${numeral(i)}</small>${name}</button>`).join('')}</div>
 <div class="linStage">
 <div class="linGuide"><b></b><span>点头像看原话</span></div>
 <div class="linHills" role="group" aria-label="金线循时序，点选人物翻至该折"></div>
 </div>
 <div class="linSheet"></div>
 <p class="linDisclaimer">按时间看同一句话在谁手里变了样。说得像，未必是跟谁学的。我的几句评语，诸位听个乐。</p>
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
    // 矮屏优先露出原笺和观微批曰，长笺始终从标题读起。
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
 <h3>猜猜苏少改成了什么名</h3>
 <span>两条弹幕相隔 ${span} 秒 · 五秒快放</span>
 <strong aria-hidden="true">${span}</strong>
 <div class="linWatch"><span>${first.t.slice(11)}</span><i></i><span>${next.t.slice(11)}</span></div>
 <button data-lin="reveal">揭晓新名字 ${icon('arrow')}</button>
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
 <div class="linNotes"><b>${end() ? '出师判语' : '观微批曰'}</b><p>${note}</p></div>
 </article>`;
    find('.linReader').textContent = [
      scrolls[chapter][0],
      '第' + hanNumber(index + 1) + '折',
      title,
      heading,
      ...rows.map((q) => q.r + ' ' + q.t + ' ' + q.m),
      '观微批曰，' + note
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
