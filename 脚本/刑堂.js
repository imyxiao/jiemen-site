// 卷宗只索引站内的本人弹幕。堂上问答、拟罪与判词皆为戏作。
(() => {
  const docket = [
    {
      title: '咖啡无名案',
      seat: 0,
      plate: 1,
      refs: '0-308 0-371 0-372',
      hinge: 2,
      brief:
        '牛姐连收两张单子，都没留大名。头一日尚有满堂嫌疑人，次日偏在「惹」字前添了一笔，众人纷纷洗清了自己。',
      ask: '这杯咖啡，当真没署名？',
      note: '重读一个「又」。别人送咖啡得留姓，他只消留个副词。',
      rulings: [
        [
          '无名无姓，准他匿名',
          '客簿上大笔一挥，改作「昨晚那位」。牛姐抬眼道，昨晚哪一位？满堂齐答，还是前晚那一位。'
        ],
        ['传那个「又」上堂', '罚「又」字独坐一桌。席未暖，杰哥推门来问，怎么只给它点了一杯，英子的呢？'],
        [
          '封「又」为祖师私印',
          '自此牛姐柜上不问贵姓，只问今日是「惹」还是「又惹」。祖师连夜托人，添了个「哄好」的选项。'
        ]
      ]
    },
    {
      title: '隐身自首案',
      seat: 0,
      plate: 1,
      refs: '0-103673 0-111946 0-197 0-554',
      hinge: 1,
      brief: '贵宾席空无一人，公屏上却有人举手，细讲席中如何藏人。刑堂不敢轻信，遂请那位看不见的先生再说两句。',
      ask: '隐身的人，能否出庭作证？',
      note: '旁人隐身靠静，他隐身靠举例。举的还是自己。',
      rulings: [
        ['只隐名帖，没说隐嘴', '准祖师继续隐身。衙役问散堂时可要替他留门，帘后飘出一行金字，留着吧，我在。'],
        ['罚他潜水一盏茶', '茶才沏上，公屏先来一句「我开始潜了」。掌柜叹气，把水倒回壶里，重新烧。'],
        ['授隐身堂首座', '首堂课只教一个字，静。台下学得真快，至今只见先生一人连发七条，问大家听明白没有。']
      ]
    },
    {
      title: '三声超支案',
      seat: 0,
      plate: 1,
      refs: '0-232 0-234 0-419',
      hinge: 1,
      brief: '账房报称，今日鱼翅已到定额。门外却接连响了三声，众弟子忙翻账簿，始终查不出这三笔走的哪一栏。',
      ask: '鱼翅有上限，三声汪算哪一项？',
      note: '看时辰，报完额度，不到两分钟便开始替自己申辩。越申辩，越像个会说话的品种。',
      rulings: [
        ['嗓门自带，免记此账', '账房退还三声。祖师捧回啸月台，不消一眨眼，又原封不动交了出去。'],
        ['明日只准用一个汪', '祖师领命。次日晚间打出一个「汪」，后头的波浪号从啸月台一直摇到了白发台。'],
        ['列作本门独传口令', '往后入山须对暗号。守门人只喊了半声「主」，山上滚下来三声回音，还有一声抢了拍。']
      ]
    },
    {
      title: '一枕排骨案',
      seat: 0,
      plate: 1,
      refs: 'jm1-20261218180226 jm1-20261218180304 jm1-20261218180516 jm1-20261218181801 jm1-20261218182021',
      hinge: 1,
      brief: '祖师告假半小时，还特意嘱咐有事再唤。值夜弟子刚要翻沙漏，告假的人已经回到席上。',
      ask: '说好眯半小时，谁偷了他这一觉？',
      note: '第一笺到第二笺只隔三十八秒。人没睡着，倒把糖醋排骨从一碗看成了两碗。',
      rulings: [
        ['判糖醋排骨勾人', '传菜的师傅说冤。他进门时，祖师已经看了好一会儿。堂上改判，排骨只算后来居上。'],
        ['补足余下二十九分二十二秒', '枕头放好，帘子拉严。里面伸出一只手，悄悄把手机架到了枕头的另一边。'],
        ['授夜巡御膳使', '从此啸月台有两份菜单。英子点一份，另一份不必写，隔半条街自有人照抄。']
      ]
    },
    {
      title: '温柔封印案',
      seat: 0,
      plate: 1,
      refs: '0-1077 0-1203 0-1403',
      hinge: 1,
      brief: '昨夜，祖师亲自封了温柔一脉。三更一过，山口忽见有人搬来一整片风景。门房说，来客自称只管修摄像头。',
      ask: '让她翻转镜头，算不算私开温柔模式？',
      note: '开关倒是关了。谁成想，他把温柔接到了后置摄像头上。',
      rulings: [
        ['风景无主，准他借看', '判山水自行入镜，与祖师无关。唯独那句「看看自己」，山水坚持说自己没长嘴。'],
        ['没收嘴硬开关一枚', '拆开一瞧，正面刻着「关」，背面连着晚霞。师傅来回拨了三次，天边红了三回。'],
        ['准立晚霞一派', '门规只留两行。世人举镜看山河，偏有一人看你看山河。']
      ]
    },
    {
      title: '二十息守密案',
      seat: 4,
      plate: 5,
      refs: '4-104911 4-104912',
      hinge: 1,
      brief: '徐哥自称识得子墨楼那位神秘的 LGF，且答应绝不说破。文文还没来得及摆上茶，证人自己又递了一张纸。',
      ask: '从「我不能说」到「我问心有愧」，这秘密守住了么？',
      note: '两笺相隔整整二十秒。问情剑君从头到尾没提姓名，偏把「我」字用了个痛快。',
      rulings: [
        ['并未点名，算他守口', '命书记把姓名一栏留白。徐哥伸头一看，低声问道，这一格，能不能也替我藏好？'],
        ['罚他替鼠鼠看一夜粮仓', '衙役次晨去查，粮仓一粒未少。门闩上刻满了「我不能说」，落款倒是工工整整。'],
        ['擢为守密司掌印', '上任头一日，他把卷宗封了七层。第八层贴了一行字，倘若诸位果真想知道呢？']
      ]
    },
    {
      title: '谷主求官案',
      seat: 3,
      plate: 4,
      refs: '3-134 3-138 3-139',
      hinge: 1,
      brief: '焚香谷主远赴留灯渡，向大鹅讨一顶房管帽。问他欲管何人，答得极快，竟把差事越说越小。',
      ask: '求了房管却不封人，所为何来？',
      note: '旁人求的是手中一把剑，烟皇想要的是头顶一把伞。渡口风大，这层意思倒说得透亮。',
      rulings: [
        ['准领一顶纸帽', '纸帽只遮得住头发，遮不住公屏。谷主试戴半晌，问大鹅能不能再往下拉两行。'],
        ['罚抄「防封」到墨干', '抄至半夜，满纸都是「防风」。大鹅门前果然多了道屏风，背后还藏着半个举笔的人。'],
        ['敕封留灯渡护身房管', '印信只许向内用。他一抬手护住自己，另一只手倒先伸出去，替渡口那盏灯挡了风。']
      ]
    },
    {
      title: '四令一丸案',
      seat: 5,
      plate: 6,
      refs: '5-7769 5-7770 5-7771 5-7772 5-7773',
      hinge: 4,
      brief:
        '阿绿在暖妹座下亲授杰学。头一道令出，众将披甲。第二道令出，战马嘶鸣。第三道令出，连药铺掌柜都探出头来。',
      ask: '这般兴师动众，该派谁去接最后一道令？',
      note: '前头三道催得人以为要取关隘，末了只取一个「药」字。满堂都在听他发号施令，他只怕暖妹没听。',
      rulings: [
        ['请掌柜收令，众将回营', '众将散去，阿绿仍立帐前。有人问他等谁，答曰，等她回个「好」，好收兵。'],
        [
          '罚传功堂主一句说完',
          '他张口试了三回。第四回倒真是一句，只是「暖妹天天开心」连写五遍，中间没打句号。'
        ],
        ['封一字千军大将军', '新军旗正面绣令，背面绣暖。风往哪头吹都不要紧，反正将军的马只认倾云阙。']
      ]
    },
    {
      title: '江湖再见案',
      seat: 6,
      plate: 7,
      refs: '6-102976 6-338 jm7-20261208204053',
      hinge: 1,
      brief: '戒律堂主向暖姐作别，留下「江湖再见」四字。隔了些时日，巡山弟子在倾云阙门前发现了一顶帐篷。',
      ask: '人已远走江湖，帐篷何以安在原处？',
      note: '八月辞行，十一月搬帐，十二月忧降温。CS哥口中的江湖，恰好落在暖姐房间里。',
      rulings: [
        ['江湖很大，恰好绕回', '准他路过。衙役量了量地上的脚印，报说这位过客绕得颇圆，连帐篷绳都没走出去。'],
        ['罚他校勘「再见」二字', '他提笔在二字中间点了个顿号。再，见。读完又见一回，暖姐说这标点下得真勤。'],
        ['授倾云阙常驻游侠', '别的游侠仗剑天涯，他在帐内只仗一床棉被。堂前送来一匹快马，问能不能换个暖炉。']
      ]
    },
    {
      title: '五金提亲案',
      seat: 12,
      plate: 13,
      refs: 'yang-8 yang-9 yang-10 yang-11',
      hinge: 1,
      brief:
        '锦鳞道人在羊羊门前备礼。媒人摊开红纸，问要三金还是五金。他把算盘一推，豪气得连街口的铺子都惊动了。',
      ask: '这门亲事若只在戏里办，礼单该送往哪一家？',
      note: '三金五金尚未议定，五金店先到了。再往下读，店是找着了，随份子的两位倒不见了。',
      rulings: [
        ['准带一把同心锁', '锁归羊羊，钥匙归他。开张头日他便来换货，问有没有两把钥匙都交给她的。'],
        [
          '罚去五金店寻那两位',
          '掌柜从柜台底下递出两把扳手。人没拧回来，倒把门前那块「我找到家了」钉得格外牢。'
        ],
        ['授栖铃汀营造使', '新居图纸只有一张。问他宅子朝南还是朝北，他说先别急着定，得看羊羊站哪儿。']
      ]
    },
    {
      title: '第一深情案',
      seat: 1,
      plate: 2,
      refs: '1-2052 1-2904',
      hinge: 1,
      brief: '副族长欲领「斗鱼第一深情」匾额。山门定制，匾额每人一方。木匠却连夜来问，落款的地方够不够宽？',
      ask: '这块「第一深情」的匾，该往哪座山上挂？',
      note: '前一笺把头名让得干脆，后一笺又往自家名帖上写。百变真君不愁匾大，只愁落款太挤。',
      rulings: [
        ['暂寄山门，来者皆见', '匾一挂上，过路人都以为在夸自己。罡哥很满意，省下了挨家解释的工夫。'],
        ['罚他亲写十封专一书', '十封书只差抬头。先生看完说，副族长这手字，数「唯一」两个字写得最熟。'],
        ['赐一柄随身折扇', '十根扇骨，面面深情。旁人问哪一面是真，他啪地一合，指着扇柄说，握着它的这位。']
      ]
    },
    {
      title: '财神欠声案',
      seat: 17,
      plate: 18,
      refs: '17-116982 17-116983 17-116984',
      hinge: 2,
      brief: '苏少在暖妹门前报了新名号，又替小狗写好了感言。掌财大尊落笔如飞，独到最后三声，金算盘忽然卡住了。',
      ask: '金阙峰什么都不缺，偏偏结不清哪笔账？',
      note: '改名、欣慰，样样都学得像。真到开口那一关，才知祖师那三声，连财神都得赊。',
      rulings: [
        ['准以尾巴抵账', '衙役请他摇三下。他问可否先在袖里摇，暖姐笑时再拿出来验收。'],
        ['罚向祖师借一声', '祖师说借一还三。大尊默默拨了半宿算盘，头回觉得自己不大适合管钱。'],
        ['封守口如金使', '库门从此改用声锁。外头的人进不来，里头的大尊也出不去，最后只好请杰哥路过一趟。']
      ]
    }
  ];

  const types = ['开释', '留堂', '加封'];
  const titles = ['春风堂主', '铁面掌刑使', '满山封官使'];
  const slot = 'court.v1';
  const picks = new Map();
  const valid = (v) => Number.isInteger(v) && v >= 0 && v < types.length;
  for (const [i, file] of docket.entries()) {
    file.n = i + 1;
    file.key = 'court-' + file.n;
    file.name = file.seat === 4 ? '徐哥' : people[file.seat].title;
    file.proof = file.refs.split(' ').map(getRef);
    file.art = archive.outings.find((a) => a.id === file.plate);
  }
  // 十二案各自落印。别页新判的案子也要并入本次判卷。
  function readPicks() {
    const past = JMFun.load(slot, {});
    picks.clear();
    for (const { n } of docket) if (valid(past?.[n])) picks.set(n, past[n]);
  }
  let stored = true;
  function heading() {
    const counts = types.map((_, i) => [...picks.values()].filter((k) => k === i).length);
    const best = Math.max(...counts);
    if (!best) return '新任掌印';
    if (counts.filter((n) => n === best).length > 1) return '端水大宗师';
    return titles[counts.indexOf(best)];
  }
  function next(start) {
    for (let i = 0; i < docket.length; i++) {
      const item = docket[(start + i) % docket.length];
      if (!picks.has(item.n)) return item;
    }
    return docket[start % docket.length];
  }
  const stamp = (label) => '<span class="jcStamp"><b>杰门</b><b>' + label + '</b></span>';
  const count = (file) => '第' + hanNumber(file.n) + '案';
  const meta = (file) => count(file) + '　·　' + esc(file.name);
  const art = (file) =>
    '<img loading="lazy" decoding="async" alt="" src="' + esc(jmAsset('素材/' + file.art.thumb)) + '">';
  function list() {
    readPicks();
    const all = picks.size === docket.length;
    return (
      '<section class="jmPlay jmCourt"><div class="jcMast">' +
      stamp('刑堂') +
      '<div><small>戒律堂 · 公案十二卷</small><h2>今日，你来断案</h2><p>只审嘴硬几分，不问真心几两。</p></div></div>' +
      '<div class="jcStats"><span><b>' +
      heading() +
      '</b><small>已判 ' +
      picks.size +
      ' / ' +
      docket.length +
      ' 案' +
      (stored ? '' : ' · 本页暂存') +
      '</small></span>' +
      '<button class="jpBtn primary" data-jc-file="' +
      next(0).n +
      '">' +
      (all ? '重审首案' : picks.size ? '接着判' : '升堂') +
      ' ' +
      icon('arrow') +
      '</button></div>' +
      (all
        ? '<p class="jcSummary">十二案毕。' +
          types
            .map((label, i) => label + ' ' + [...picks.values()].filter((x) => x === i).length + ' 案')
            .join('，') +
          '。<button data-jc-report>复制掌印战报</button></p>'
        : '') +
      '<div class="jcShelf">' +
      docket
        .map((file) => {
          const decided = picks.get(file.n);
          return (
            '<button data-jc-file="' +
            file.n +
            '"><span><small>' +
            meta(file) +
            '</small><b>' +
            file.title +
            '</b></span>' +
            (valid(decided) ? '<i>' + types[decided] + '</i>' : icon('arrow')) +
            '</button>'
          );
        })
        .join('') +
      '</div><p class="jcFine">只取本人弹幕作原笺。案情与判词为宗门戏作，判过的案子也可重审。</p></section>'
    );
  }
  function notes(file, from, to) {
    return file.proof
      .slice(from, to)
      .map(
        (q) =>
          '<div class="jcSlip"><small>' +
          esc(q.r) +
          '　<time>' +
          esc(q.t) +
          '</time></small><blockquote>' +
          esc(q.m) +
          '</blockquote></div>'
      )
      .join('');
  }
  const shelfBtn = '<button class="jcShelfBtn" data-jc-index>‹ 十二案</button>';
  function banner(file) {
    return (
      '<div class="jcScene">' +
      art(file) +
      '<div>' +
      shelfBtn +
      '<small>' +
      meta(file) +
      '</small><h2>' +
      file.title +
      '</h2></div></div><p class="jcBrief">' +
      file.brief +
      '</p>'
    );
  }
  function evidence(file) {
    return (
      '<section class="jcNotes" aria-label="本案原笺"><div class="jcMin">' +
      author(people[file.seat]) +
      '<span>本人弹幕 · 原笺 ' +
      file.proof.length +
      ' 张</span></div>' +
      notes(file, 0, file.hinge) +
      '<button class="jcReveal" data-jc-reveal>再传' +
      hanNumber(file.proof.length - file.hinge) +
      '张原笺　' +
      icon('book') +
      '</button></section>'
    );
  }
  function choices(file) {
    return (
      '<section class="jcOptions"><small>升堂 · 三选一</small><h3 tabindex="-1">' +
      file.ask +
      '</h3>' +
      file.rulings
        .map(
          ([label], k) =>
            '<button data-jc-pick="' +
            k +
            '"><i>' +
            types[k] +
            '</i><b>' +
            label +
            '</b>' +
            icon('arrow') +
            '</button>'
        )
        .join('') +
      '</section>'
    );
  }
  function hear(file, replace) {
    const last = picks.get(file.n);
    focusId = -1;
    openPane(
      '<article class="jmPlay jmCourt" data-jc-open="' +
        file.n +
        '" data-jc-prior="' + (last ?? '') + '">' +
        banner(file) +
        evidence(file) +
        (valid(last)
          ? '<p class="jcFormer"><button data-jc-view="' +
            last +
            '">上回判了「' +
            file.rulings[last][0] +
            '」 · 看判帖 ↗</button></p>'
          : '') +
        '<p class="jcFine">堂上皆演义。先读原笺，再落朱批。</p></article>',
      '杰门刑堂',
      replace,
      file.key
    );
  }
  function reveal(root, file, b) {
    b.outerHTML = '<div class="jcExtra">' + notes(file, file.hinge) + '</div>';
    root.querySelector('.jcNotes').insertAdjacentHTML('afterend', choices(file));
    root.querySelector('h3').focus({ preventScroll: true });
    const extra = root.querySelector('.jcExtra');
    if (root.querySelector('.jcOptions').getBoundingClientRect().bottom > inner.getBoundingClientRect().bottom)
      inner.scrollTop += extra.getBoundingClientRect().top - inner.getBoundingClientRect().top - 16;
  }
  function related(file) {
    const line = { 0: 1, 3: 2, 4: 3, 5: 4, 6: 4, 12: 5 }[file.seat];
    if (file.n === 1) return '<button data-fun="translate-3">替祖师写杯套 ↗</button>';
    if (line)
      return (
        '<button data-fun="romance-' +
        line +
        '">续写' +
        esc(archive.heroines[line - 1].place) +
        '番外 ↗</button>'
      );
    return '<button data-fun="mirror">照心鉴 · 你像谁 ↗</button>';
  }
  function verdict(file, k, replace, justRuled = false) {
    const [label, ending] = file.rulings[k];
    const yours = picks.get(file.n) === k;
    const path = file.key + '-' + (k + 1);
    focusId = -1;
    openPane(
      '<article class="jmPlay jmCourt" data-jc-open="' +
        file.n +
        '" data-jc-chosen="' +
        k +
        '"><div class="jcReturn">' +
        shelfBtn +
        '<span>' +
        meta(file) +
        '</span></div><section class="jcVerdict">' +
        stamp(types[k]) +
        '<small>' +
        file.title +
        ' · ' +
        (justRuled ? '当堂落印' : yours ? '重阅判帖' : '来帖呈堂') +
        '</small><h2>' +
        label +
        '</h2><p>' +
        ending +
        '</p></section>' +
        '<p class="jcComment"><b>肖哥夹批</b>' +
        file.note +
        '</p>' +
        '<div class="jcActions"><button class="jpBtn primary" data-jc-file="' +
        next(file.n).n +
        '">' +
        (picks.size === docket.length ? '再审一案' : '下一案') +
        ' ' +
        icon('arrow') +
        '</button><button class="jpBtn" data-jc-retry>' +
        (yours ? '改判此案' : '我来判') +
        '</button><button class="jpBtn" data-jc-save>存判帖</button><button class="jpBtn" data-share-route="' +
        path +
        '">分享判帖</button></div>' +
        (!stored ? '<p class="jcFine">浏览器未能存卷，本页可继续断案。</p>' : '') +
        '<details class="jcReview"><summary>重看' +
        esc(file.name) +
        '的原笺 · ' +
        file.proof.length +
        ' 张</summary>' +
        notes(file, 0) +
        '</details>' +
        '<div class="jcFoot"><button data-plate="' +
        file.plate +
        '">同游图 · ' +
        esc(file.art.title) +
        ' ↗</button>' +
        related(file) +
        '<button data-person="' +
        file.seat +
        '">访' +
        esc(file.name) +
        ' ↗</button></div>' +
        '<p class="jcFine">杰门刑堂 · 戏说一场。判帖只供一笑，原笺另列。</p></article>',
      '杰门刑堂',
      replace,
      path
    );
  }
  function open(key = 'court') {
    if (key === 'court') {
      focusId = -1;
      openPane(list(), '杰门刑堂', false, key);
      return true;
    }
    const match = /^court-([1-9]\d?)(?:-([123]))?$/.exec(key);
    const file = match && docket[Number(match[1]) - 1];
    if (!file) return false;
    readPicks();
    if (match[2]) verdict(file, +match[2] - 1, false);
    else hear(file, false);
    return true;
  }
  // 以原文字宽折行，不截断判词。判帖不包含答题历史、账号或外部图源。
  function printCard(file, k) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const face = '"Songti SC","STSong","SimSun",serif';
    const [title, text] = file.rulings[k];
    function lines(value, max, font) {
      ctx.font = font;
      const rows = [];
      let line = '';
      for (const ch of value) {
        if (ctx.measureText(line + ch).width > max && !/[。，？！、」]/.test(ch)) {
          rows.push(line);
          line = '';
        }
        line += ch;
      }
      if (line) rows.push(line);
      return rows;
    }
    const bodyFont = '46px ' + face,
      noteFont = '39px ' + face;
    const body = lines(text, 820, bodyFont),
      note = lines(file.note, 800, noteFont);
    canvas.width = 1080;
    canvas.height = 905 + body.length * 79 + note.length * 67;
    const h = canvas.height,
      ink = '#202f2a',
      seal = '#a53d2c',
      bronze = '#947348';
    const paper = ctx.createLinearGradient(0, 0, 100, h);
    paper.addColorStop(0, '#f2dfb9');
    paper.addColorStop(0.42, '#fff6dc');
    paper.addColorStop(1, '#e5d5b0');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1080, h);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#688c8540', '#355b5433', '#193b393b'][i];
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= 1080; x += 3)
        ctx.lineTo(
          x,
          h -
            120 +
            i * 38 -
            26 * Math.cos(x / 130 + 2 * i) -
            20 * Math.cos(x / 70 + i) -
            9 * Math.sin(x / 18 + i)
        );
      ctx.lineTo(1080, h);
      ctx.fill();
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.strokeRect(32, 32, 1016, h - 64);
    ctx.strokeStyle = bronze;
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 46, 988, h - 92);
    const write = (s, x, y, f, c = ink, max = 870) => {
      ctx.fillStyle = c;
      ctx.font = f;
      ctx.fillText(s, x, y, max);
    };
    write('杰 门 刑 堂　·　判 帖', 110, 151, 'bold 46px ' + face);
    write(count(file) + '　 /　' + file.title, 110, 235, '39px ' + face, bronze);
    ctx.save();
    ctx.translate(885, 190);
    ctx.rotate(-0.1);
    ctx.fillStyle = seal;
    ctx.fillRect(-77, -77, 154, 154);
    ctx.strokeStyle = '#f8e6c5';
    ctx.strokeRect(-70, -70, 140, 140);
    write('杰门', -59, -8, 'bold 58px ' + face, '#fff2cc');
    write(types[k], -59, 54, 'bold 58px ' + face, '#fff2cc');
    ctx.restore();
    ctx.fillStyle = bronze;
    ctx.fillRect(108, 305, 864, 2);
    write('堂 下  ·  ' + file.name, 110, 388, '37px ' + face, seal);
    write(title, 106, 496, 'bold 68px ' + face);
    let y = 604;
    for (const s of body) {
      write(s, 110, y, bodyFont);
      y += 79;
    }
    ctx.fillStyle = bronze;
    ctx.fillRect(108, y - 21, 864, 2);
    write('肖 哥 夹 批', 110, y + 52, 'bold 38px ' + face, seal);
    for (const s of note) {
      y += 67;
      write(s, 110, y + 52, noteFont);
    }
    ctx.textAlign = 'center';
    write('杰门群英录　·　宗门戏作，博君一笑', 540, h - 119, '32px ' + face);
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = '杰门判帖_' + file.name + '_' + file.title + '.png';
    a.target = '_blank';
    a.rel = 'noopener';
    a.click();
  }
  function report() {
    return [
      '【杰门刑堂 · ' + heading() + '】',
      ...docket.map((file) => file.name + '《' + file.title + '》　' + file.rulings[picks.get(file.n)][0]),
      '十二案毕，散堂吃饭。你来可会改判？'
    ].join('\n');
  }
  inner.addEventListener('jm:resume', () => {
    if (currentPane?.route === 'court') inner.innerHTML = list();
  });
  inner.addEventListener('click', (e) => {
    const root = e.target.closest('.jmCourt');
    const b = e.target.closest('button');
    if (!root || !b) return;
    const d = b.dataset;
    readPicks();
    if ('jcFile' in d) {
      const file = docket[+d.jcFile - 1];
      const replace = !!root.dataset.jcOpen;
      if (!replace && valid(picks.get(file.n))) verdict(file, picks.get(file.n), false);
      else hear(file, replace);
      return;
    }
    if ('jcIndex' in d) {
      if (frames[frames.length - 1]?.route === 'court') backPane();
      else openPane(list(), '杰门刑堂', true, 'court');
      return;
    }
    if ('jcReport' in d && picks.size === docket.length) return JMFun.copy(report(), b);
    const file = docket[+root.dataset.jcOpen - 1];
    if (!file) return;
    if ('jcRetry' in d) hear(file, true);
    if ('jcReveal' in d) reveal(root, file, b);
    if ('jcView' in d) verdict(file, +d.jcView, true);
    if ('jcPick' in d && valid(+d.jcPick)) {
      const latest = picks.get(file.n);
      if (valid(latest) && String(latest) !== root.dataset.jcPrior) {
        verdict(file, latest, true);
        toast('另一页已判此案。若要改判，请再升堂');
        return;
      }
      picks.set(file.n, +d.jcPick);
      stored = JMFun.save(slot, Object.fromEntries(picks));
      verdict(file, +d.jcPick, true, true);
    }
    if ('jcSave' in d) {
      try {
        printCard(file, +root.dataset.jcChosen);
      } catch {
        toast('此浏览器未能存图，仍可分享判帖链接');
      }
    }
  });
  window.JMCourt = { open };
})();
