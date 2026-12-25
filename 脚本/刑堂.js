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
        '一连两天，牛姐都接到一桩怪生意。给英子送咖啡，杯套上不许写名字，却非得写明昨晚干过什么。第二天，客人又添了一个字。',
      ask: '这杯咖啡，当真没署名？',
      note: '第一杯还能猜猜昨晚谁惹了英子。第二杯多了个「又」，往前数两晚，还能剩谁？',
      rulings: [
        [
          '无名无姓，准他匿名',
          '客簿上大笔一挥，改作「昨晚那位」。牛姐抬眼道，昨晚哪一位？满堂齐答，还是前晚那一位。'
        ],
        ['传那个「又」上堂', '罚「又」字独坐一桌。凳子还没坐热，杰哥就推门来问，怎么只给它点了一杯，英子的呢？'],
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
      brief: '有人指着空席问，贵客都去哪儿了？帘后有人答，贵客会隐身。堂上请他举个例子，帘后慢慢举起一只手。',
      ask: '隐身的人，能否出庭作证？',
      note: '杰哥证明了两件事。贵宾席确实能隐身，英子也确实知道他来了。',
      rulings: [
        ['只隐名帖，没说隐嘴', '准祖师继续隐身。衙役问散堂时可要替他留门，帘后飘出一行金字，留着吧，我在。'],
        ['罚他潜水一盏茶', '茶才沏上，水底便冒出一串泡泡。「诸位，开始潜了。」掌柜叹气，把水倒回壶里，重新烧。'],
        ['授隐身堂首座', '首堂课只教一个字，静。台下学得真快，至今只见先生一人连发七条，问大家听明白没有。']
      ]
    },
    {
      title: '三声超支案',
      seat: 0,
      plate: 1,
      refs: '0-232 0-234 0-419',
      hinge: 1,
      brief: '杰哥说今天给自己定的鱼翅份额花完了，明天继续。账房刚把账本合上，门外又响了三声。大伙儿翻遍账本，也没找到这三声该记在哪一栏。',
      ask: '鱼翅有上限，三声汪算哪一项？',
      note: '从主动汪三声，到反问当小狗有什么好享受的，只用了八十一秒。两天后，他怕大家忘了，又补了三声。',
      rulings: [
        ['嗓门自带，免记此账', '账房说这三声不收，原路退回。杰哥一回到啸月台，看见英子，原封不动又送出去了。'],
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
      brief: '杰哥说要去眯半小时，有事再叫他。值夜的弟子刚替他关上门，一回头，人已经坐回去了。',
      ask: '说好眯半小时，谁偷了他这一觉？',
      note: '说好眯半小时，三十八秒后改成看英子吃饭。再看下去，英子桌上的排骨就进了他的外卖订单。',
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
      brief: '杰哥亲口宣布，以后不开温柔模式了。三个钟头后，他又劝英子停一停，把镜头转过去看看风景。',
      ask: '让她翻转镜头，算不算私开温柔模式？',
      note: '劝她看风景，还能推说是顺口。隔了一天，又怕她把这番用意忘了。那道封印怕是只封住了「温柔」两个字。',
      rulings: [
        ['风景无主，准他借看', '山水自己入了镜，如何怪得祖师？堂下山神不服，山在这儿住了几千年，头一回有人催它去哄姑娘。'],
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
      brief: '温华，人称徐哥。他说子墨楼里有人想当文文的夫君，自己知道是谁，却不能说。堂上还没问，证人先添了一句。',
      ask: '从「我不能说」到「我问心有愧」，这秘密守住了么？',
      note: '徐哥确实守口如瓶。二十秒过去了，硬是一个名字也没提。倒是那个「我」，前前后后出现了三次。',
      rulings: [
        ['并未点名，算他守口', '命书记把姓名一栏留白。徐哥伸头一看，低声问道，这一格，能不能也替我藏好？'],
        ['罚他替鼠鼠看一夜粮仓', '衙役次晨去查，粮仓一粒未少。门闩上刻满了「我不能说」，落款倒是工工整整。'],
        ['封他做守密司掌印', '上任头一日，他把卷宗封了七层。第八层贴了一行字，倘若诸位果真想知道呢？']
      ]
    },
    {
      title: '谷主求官案',
      seat: 3,
      plate: 4,
      refs: '3-134 3-138 3-139',
      hinge: 1,
      brief: '烟皇跑去留灯渡，向大鹅讨个房管当，好管住那些乱说话的人。大家替他列了一张名单，偏偏漏了一个人。',
      ask: '不打算封人，干吗非要当房管？',
      note: '从「我不封人」到「我是防封」，只隔了二十五秒。整座焚香谷最需要保护的人，原来就是谷主。',
      rulings: [
        ['准领一顶纸帽', '谷主试戴半晌，嫌纸帽太浅。大鹅替他往下一拉，恰好盖住了嘴。好，这下谁也封不着他了。'],
        ['罚抄「防封」到墨干', '抄至半夜，满纸都是「防风」。大鹅门前果然多了道屏风，背后还藏着半个举笔的人。'],
        ['封他做护身房管', '印信只许向内用。他一抬手护住自己，另一只手倒先伸出去，替渡口那盏灯挡了风。']
      ]
    },
    {
      title: '四令一丸案',
      seat: 5,
      plate: 6,
      refs: '5-7769 5-7770 5-7771 5-7772 5-7773',
      hinge: 4,
      brief:
        '阿绿在倾云阙开坛，教大家说杰语。喊到「立刻」时，将士们披了甲。喊到「马上」时，连马都牵来了。',
      ask: '第四道令下来，到底谁该动身？',
      note: '从第一道令到最后一道，只隔了十四秒。满堂人马都惊动了，他偏怕楼上那个姑娘没听见。',
      rulings: [
        ['请掌柜收令，众将回营', '众将散了，阿绿还站在帐前。问他等什么，他说，等暖妹回个「好」，好收兵。'],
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
      brief: 'CS哥向暖妹道别，说以后江湖再见。过了些日子，巡山的弟子在暖妹门前发现了一顶帐篷，里头放着戒律堂那把眼熟的尺子。',
      ask: '说好了去闯江湖，怎么又住回来了？',
      note: '八月说再见，十一月搬帐篷，十二月开始担心降温。观微翻遍山河图，才把这片江湖圈出来。墨点没干，整片江湖都给盖住了。',
      rulings: [
        ['江湖很大，恰好绕回', '准他路过。衙役量了量地上的脚印，报说这位过客绕得颇圆，连帐篷绳都没走出去。'],
        ['罚他重写「再见」', 'CS哥提笔把「再见」改成了「明天见」。想了想，又把「明天」划掉，改成「待会儿」。'],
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
        '1哥要去羊羊那儿提亲。媒人问，金首饰买三件还是五件？他一听「五金」，扭头就去了街口最响的那家店。',
      ask: '照1哥的买法，礼盒里该放什么？',
      note: '三金五金尚未议定，五金店先到了。再往下读，店是找着了，随份子的两位倒不见了。',
      rulings: [
        ['准带一把同心锁', '锁归羊羊，钥匙归他。开张头日他便来换货，问有没有两把钥匙都交给她的。'],
        [
          '罚去五金店寻那两位',
          '掌柜从柜台底下递出两把扳手。人没拧回来，门前那块「我找到家了」倒是拧得格外牢。'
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
      brief: '罡哥要挂块「斗鱼第一深情」的匾。木匠听说他上周刚把这名号让给别人，连夜来问，落款那块木头要不要做成活的？',
      ask: '这块「第一深情」的匾，该往哪座山上挂？',
      note: '七天前，第一深情只认点哥。七天后，再问第一深情是谁，罡哥让大家看他的名字。木匠想了想，还是按周结账吧。',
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
      brief: '苏少跟着杰哥学，把名字改成了暖子的小狗，连「小狗很欣慰」都写得像模像样。到了最后三声，他停了笔。',
      ask: '苏少连名字都改了，欠下的三声怎么算？',
      note: '打出「小狗很欣慰」以后，苏少又想了十二分零二秒。最后还是没能开口。财神爷头一回欠账，欠了杰哥三声汪。',
      rulings: [
        ['准以尾巴抵账', '衙役请他摇三下。他问可否先在袖里摇，暖姐笑时再拿出来验收。'],
        ['罚向祖师借一声', '祖师说借一还三。大尊默默拨了半宿算盘，头回觉得自己不大适合管钱。'],
        ['封守口如金使', '库门从此改用声锁。外头的人进不来，里头的大尊也出不去，最后只好请杰哥路过一趟。']
      ]
    }
  ];
  // 续案只往后添。以 UID 查当事人，旧案号和旧判帖仍用原来的位置。
  const more = [
    {
      uid: '2650126',
      title: '橘子求译案',
      plate: 40,
      refs: '18-23087 18-23088 18-23089 18-23092',
      hinge: 3,
      brief: '子墨楼说起寄橘子，苏州哥连问两遍，又请了位通译。先生连夜赶到，带齐了各地方言的辞书。一听要译的是「橘子」，当场把书放下了。',
      ask: '两个字，还请先生跑一趟，苏州哥冤不冤？',
      note: '众人忙着猜送橘子有什么深意。三分四十二秒后，苏州哥给了最简单的解法。问问收橘子的人，爱不爱吃。',
      rulings: [
        ['准他当水果吃', '通译剥了一只，分给堂下诸位。众人齐说好甜。苏州哥举手，先生，这个「甜」也照字面解吗？'],
        ['留堂逐瓣译完', '每吃一瓣，须交一行译文。前九行都是「甜」，第十行写了「酸」。满堂凑过来问，谁酸了？'],
        ['封为橘案通译', '上任头一天，文文递来一筐橘子。苏州哥提笔译作「一筐橘子」。先生看罢长叹，这俸禄原来这么好挣。']
      ]
    },
    {
      uid: '19835248',
      title: '头回来的熟客案',
      plate: 41,
      refs: '19-20191 19-20199 19-20200',
      hinge: 2,
      brief: '文文那段寄橘子的旧事，帅宝隔了两天没听，想请她重讲。苏州哥说，连自己这不常来的都听过了。帅宝去拿了把瓜子，回来便有了主意。',
      ask: '这位客人，该请他去新客席，还是送回老座？',
      note: '从「两天没听」到「第一次来」，只隔了八分四十七秒。难怪他要取瓜子，空着两只手，怎么好意思装生客。',
      rulings: [
        ['新客入座，瓜子另算', '准帅宝头回来。茶童照例问新客贵姓，他还没答，后排的苏州哥便喊，帅宝，老位子给你留着呢。'],
        ['罚他从头讲一遍', '帅宝刚起了个头，文文端着瓜子坐到了第一排。她也说是头回来，请先生从橘子还没结果那年讲起。'],
        ['封为迎新使', '次日山门前排起长队，熟面孔一个接一个。帅宝拱手道，诸位昨日初来，今日初来，明日也请趁早。']
      ]
    },
    {
      uid: '1988007',
      title: '永远分身案',
      plate: 42,
      refs: 'jm21-20261222202508 jm21-20261222202630',
      hinge: 1,
      brief: '小冉席上，隐灾哥说起自己给小哈尼送过的一句「永远支持」。书记刚把这四个字刻上石碑，堂下又来了一份一模一样的碑文。',
      ask: '一位隐灾哥，两份永远。这石碑怎么刻？',
      note: '两件往事讲到小冉这里，前后只隔一分二十二秒。幸亏书记刻得慢，第二块石碑还来得及留出空白。',
      rulings: [
        ['准刻在碑的两面', '哈尼和虎姐各看一面，果然都对。两人绕到侧面，还看见一行小字，隐灾哥叮嘱刻工，替小冉留着。'],
        ['罚他亲自扛碑', '隐灾哥肩头扛着两份永远，见了人只好点头。众人第一次见他话这么少，赶紧又抬来一块空碑备用。'],
        ['封为长久司掌印', '从此谁来问永远有多远，他都亲自带路。从哈尼那里一路走到小虎门前，顺便拐去小冉那儿讲给她听。']
      ]
    },
    {
      uid: '1229036',
      title: '含蓄改名案',
      plate: 44,
      refs: 'jm22-20261029183431 jm22-20261029183506 jm22-20261029184130 jm22-20261029184141',
      hinge: 2,
      brief: '充电宝那时还叫电玩哥。他想换个名字，隐灾哥和腿哥都来帮忙。写名帖的先生只问了一句，客官，你这份心思，究竟想藏几分？',
      ask: '最后挂出「小冉家的充电宝」，算不算够含蓄？',
      note: '从「还是含蓄点」到「太含蓄了」，用了三十五秒。从改好到害羞，只用了十一秒。先生放下笔，幸亏没等墨干才递给他。',
      rulings: [
        ['准用此名，算他含蓄', '小冉家的什么，毕竟没让人一眼猜中。过了些日子，门外传来三声喵。先生听罢点头，果然还藏了一手。'],
        ['罚他当众报三遍', '头一遍报完「小冉家的」，后排已经替他喊完了。先生又试了两遍，记下判词，全堂都会背，当事人仍只会半句。'],
        ['封为名帖司掌印', '新客来求个含蓄的名字。掌印先铺一张纸，恭恭敬敬问道，客官，您想叫人一眼看出是谁家的？']
      ]
    }
  ];
  for (const file of more) {
    const person = people.find((p) => String(p.uid) === file.uid);
    if (person && file.refs.split(' ').every((id) => archive.idx[id]?.[0] === person.i))
      docket.push({ ...file, seat: person.i });
  }
  const size = hanNumber(docket.length);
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
  // 各案各自落印。别页新判的案子也要并入本次判卷。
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
      '<div><small>戒律堂 · 公案' + size + '卷</small><h2>今日，你来断案</h2><p>只审嘴硬几分，不问真心几两。</p></div></div>' +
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
        ? '<p class="jcSummary">' + size + '案毕。' +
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
      '</div><p class="jcFine">先读当事人的原话，再挑一种判法。案情、判词皆为戏作，旧案也能重审。</p></section>'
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
  const shelfBtn = '<button class="jcShelfBtn" data-jc-index>‹ ' + size + '案</button>';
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
      '<span>本人原话 · 共' +
      file.proof.length +
      ' 条</span></div>' +
      notes(file, 0, file.hinge) +
      '<button class="jcReveal" data-jc-reveal>再传余下' +
      hanNumber(file.proof.length - file.hinge) +
      '条原笺　' +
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
        '<p class="jcFine">原笺传齐，便可断案。判得不尽兴，还能重审。</p></article>',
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
    if (file.uid) {
      const scene = archive.drama.findIndex((a) => a.seat === file.seat + 1);
      if (scene >= 0)
        return '<button data-dp="' + scene + '">猜' + esc(file.name) + '的下一句 ↗</button>';
    }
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
        '<p class="jcComment"><b>观微批曰</b>' +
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
        (!stored ? '<p class="jcFine">进度未能保存，本页仍可继续断案。</p>' : '') +
        '<details class="jcReview"><summary>重看' +
        esc(file.name) +
        '的原话 · ' +
        file.proof.length +
        ' 条</summary>' +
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
        '<p class="jcFine">杰门刑堂 · 原笺为证，判词供诸君一笑。</p></article>',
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
    const face = getComputedStyle(document.documentElement).getPropertyValue('--serif').trim();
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
    write('观 微 批 曰', 110, y + 52, 'bold 38px ' + face, seal);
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
      size + '案毕，散堂吃饭。你来可会改判？'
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
  window.JMCourt = { open, count: docket.length };
})();
