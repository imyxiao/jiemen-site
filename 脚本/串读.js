// 每折指向已有篇目。人物、房间与原话从正文取，不另抄第二份名册。
(() => {
  const threads = [
    ['coffee', '谁把咖啡记在自己账上了？', 39, '杰哥想请英子喝咖啡，常去牛姐的小卖部点单。大家觉得他那套说辞有意思，一句一句跟着学。谁知学了九天，有人连请客的差事也想替他办了。', [
      ['十二月十五日 · 水牛渡', '一张单子来了两遍', '午后一点五十七分，杰哥来替英子点咖啡。过了三十三秒，还是杰哥，还是英子，连字缝都没挪。牛姐这边若要问一句「到底几杯」，得去啸月台找人。那位已经在讨奶茶了。', 'painting-33', 'night-1'],
      ['十六至十七日 · 英梓席上', '落款多了个「又」', '第二天，牛姐得了一句暗号，「昨晚惹她生气的水友」。到晚上，罡哥已经能凭这句暗号，隔着山头问英子甜不甜。第三天，杰哥亲自在「惹」前头添了个「又」。', 'record-8', 'folio-2', 'painting-1'],
      ['二十至二十一日 · 罡哥接过笔', '请客的三条规矩', '罡哥也学会了。请迪姐喝，先约定她不能真要。请暖妹喝，先约定从阿绿账上扣。两分四十四秒后，又添了第三条。前两条若都不灵，只好自己掏。', 'record-14', 'painting-35', 'night-2'],
      ['二十二日 · 啸月台开课', '谁教的？', '一点整，杰哥说「谁送的不重要 开心最重要」。十三秒后，徐哥收录。再过四秒，牛汁哥学会。等杰哥把跟读的「＋1」打开，牛汁哥都带上徒弟了。到一点十二分，先生自己举了手。「怎么都开始送咖啡了」', 'painting-9', 'record-25'],
      ['二十三日 · 英子与牛姐两处', '暗号叫人改了', '小茉莉替英子点了一杯，钱扣她的，就说是「那个生气的水友」送的。观微还在找少掉的「惹她」两个字，牛姐那边已经收到杰哥的一架御金飞机。才十二秒。前一日先生还在教「谁送的不重要」，今日这堂课，倒想请先生再讲一遍。', 'painting-39'],
      ['同日下午 · 两地对时', '一杯留到明天', '小茉莉说「那不扣我的了」。三秒后，杰哥说「我存着吧」。后来他特意解释，用手机切去牛姐那儿时，还不知道小茉莉也要请。观微便把账本上那个「抢」字划了，改成「巧」。又蘸了点墨，在前头添了个「真」。', 'painting-39', 'book-2', 'parallel']
    ]],
    ['cat', '小冉捡到一只充电宝', 44, '在小冉这儿，充电宝是个人。十月里大伙儿还喊他电玩哥，他想换个名字，让人一眼就瞧出他喜欢谁。好心帮他出主意的那位叫隐灾哥。两个月后，头一个请小冉管管他的，也是隐灾哥。', [
      ['十月廿九 · 小冉席上', '两只钟，一样准', '隐灾哥写「小冉爱玩电玩」，同一秒，电玩哥写「有点羞羞的」。五十四秒后，一个把「爱玩」改成「用上」，另一个又恰巧在这一秒写了「不行不行」。两只钟倒是商量好了，人还没有。', 'record-22', 'painting-44'],
      ['十月至十二月', '名字终于用上了', '电玩哥嫌名字太露骨，又怕含蓄过了头，旁人瞧不出他是谁家的。隐灾哥折中，给他取了个「小冉家的充电宝」。到了十二月，倒不怕人来拿了。「空电了 拿了也没用」', 'record-23'],
      ['十二月二十日 · 子夜', '晚安，等一下', '十九日下午，充电宝说心碎。四分四十四秒后，亲自把它划入日常。隐灾哥守到过了子夜，连说两声晚安。四十六秒后，今日头一张请帖到了。「我能心碎吗 隐灾哥」', 'record-24'],
      ['二十三日 · 晚九点', '枕月亭来了一封急报', '隐灾哥请小冉先把充电宝管住。话说到这里，停了十秒。观微看他脸色，悄悄把茶盏往桌心挪了挪。', 'painting-42', 'drama-19'],
      ['同夜 · 九点三十七分', '且听当事人怎么说', '充电宝要做自己。隐灾哥等了二十分钟，才等到下半句。原来他想做小冉的猫。想蹭蹭吗？这回只等了四十二秒。', 'painting-43', 'drama-20']
    ]],
    ['orange', '老祖没找着，先抓把瓜子', 45, '苏州哥和帅宝在小田那儿认识，起因是两人都没听懂旁人在说谁。后来一个讲故事，一个爱追问。到文文这儿，连明明听过的故事，帅宝也有本事当成头一回听。', [
      ['八月 · 小田席上', '老祖是谁', '苏州哥问了一句。九秒后来了位好心人，把题目念了一遍，表示自己也不会。两日后再碰见，苏州哥已经喊上了帅宝宝。老祖且慢找，先把这位同窗记住。', 'record-20'],
      ['十月 · 苏阿灿帐前', '七盏灯，一把扇', '苏州哥讲三国，头一段讲谢彬点起七星灯，向天借寿。眼看就要借着了，帐门一掀，徐杰进来了。', 'peak-3903192', 'painting-40', 'drama-17'],
      ['十二月 · 再访小田', '三个圈是何意', '苏州哥夸帅宝太帅，五秒后，帅宝回了三个圈。过了五天催他改名，五秒后，还是三个圈。到了二十日，苏州哥问「谁是帅宝」。隔了四秒，真正的帅宝也跟着打听。', 'painting-45'],
      ['二十一日晚 · 文文席上', '新人自带瓜子', '帅宝整整两天没听寄橘子这出戏，催着文文再讲一回。苏州哥说自己来得少都听过了。帅宝跟着抱怨了一遍，起身拿把瓜子，再落座就成了头一回来。', 'record-21', 'peak-11518380'],
      ['当晚 · 从文文到徐不快乐', '一个晚上，两副嗓门', '八点零九分，帅宝在文文门前吆喝「杰团军招人」。夜里十一点三十一分，到了徐不快乐这里，先小声打听「在这边搞杰学会被刀不」。观微把招人的幌子翻了个面，蘸足墨，替他写了四个字。路过，借火。', 'member-19835248'],
      ['二十二日凌晨 · 小田席上', '再借一本书壮胆', '帅宝摸回小田这里，半夜翻出《杰学语录》。挑了两句，拿来一试。抄完那句「我吃点亏吧」，他盯着书看了十四秒。', 'painting-41', 'drama-18']
    ]],
    ['su', '姓苏的，麻烦站开些', 18, '苏少特地说了自己不是苏州哥。观微原本分得清，直到读了小马那两张夜帖。', [
      ['十一月初三 · 凌晨', '还没点歌，先认人', '苏少跟一二约好，明晚有空来点歌。手上攒了十多首英语歌，一直找不到人唱。观微以为下一行准是外文，凑近一看，六个汉字，外加两张板着的脸。「我不是苏州哥😐😐」', 'peak-12899563'],
      ['十二月十八 · 小马席上', '一人少睡一个钟头', '四点五十二分，苏少抱怨平常四点就睡，今天给留到五点，明天还怎么上班。十八秒后，苏州哥交来一张字字相同的状子。人是分清了，欠觉的账可得赔双份。', 'peak-11229160'],
      ['廿二日上午 · 少施施席上', '苏州多了三点水', '苏州哥倒有个省事的办法，把「苏」跟「洲」合成一位「苏洲」。观微刚磨好墨，下午暖妹那头又递来一张新名帖。', 'peak-12860332'],
      ['同日下午 · 暖妹席上', '苏少自己动了笔', '上回杰哥光说想换个名字。苏少照着写了一句。一分四十九秒后，名帖真换了。观微只好从头再点一次名。这回谁也别答「到」，汪三声就成。', 'record-17', 'painting-18']
    ]],
    ['warm', '阿绿这一笔，谁来改？', 6, '暖妹这里有两位热心人。阿绿爱学杰哥，越关心人，越要摆出发号施令的架势。CS 哥爱挑错字，旁人还忙着听阿绿说什么，他已经盯上了题头。', [
      ['十一月十八日 · 暖妹案前', '堂主准了谁的假', '半夜网络不通，CS 哥说「别搞了」。十八秒后，他接着讲弱电箱。一会儿又讲起码率。观微翻了翻批条，准予收工的，只有暖妹一人。', 'portrait-1264107'],
      ['十一月二十九日 · 晚膳', '晚饭端给谁', 'CS 哥请侯爷用晚膳。七秒后，雪绒跟着请。又过十二秒，侯爷成了猴哥，肚子饿的成了八戒。堂主撂下筷子，今夜要改的怕不止一个字。', 'painting-15', 'letter-1264107'],
      ['十二月二十至二十一日', '一份祝词，两份笔迹', '阿绿和 CS 哥各给暖妹写了六个字。「暖妹天天开心」。观微接连退回去四趟，叫他们别抄。到第五趟才想明白，五回都写在同一秒，怎么分得出谁先落笔？', 'record-15', 'folio-5', 'river4-4'],
      ['二十一日傍晚 · 倾云阙', '一匹马白牵了', '阿绿开讲，教大家学杰哥说话。「我命令你！」「立刻！」「马上！」观微解了缰绳，正等他说去哪儿。等来三个字，去吃药。CS 哥把四道军令推回去，圈住题头那个小写的 j。', 'record-1', 'painting-6', 'book-9'],
      ['二十四日 · 凌晨一点四十九', '先生自己改了', '苏少要听一句想你。阿绿同秒落笔，「徒弟我想你了」。只隔六秒，又写一遍，「徒弟，我想你了」。这回没劳烦 CS 哥。叫徒弟听清楚是谁想他，比改那个大写的 J 要紧。', 'record-18', 'letter-28478604']
    ]],
    ['school', '杰门到底招了几个人', 11, '一群人学杰哥说话，连名字前头都添了个 Jered，自称杰团军。观微去大舅哥的白发台点人数，先看见三张招人榜。数到散学，人没点清，倒欠下几捆草。', [
      ['大舅哥门前', '三张榜', '小畅贴了一张，两秒后又糊一张。再过十四秒，小火龙也来贴。观微揭下来往窗上一照，头两张完全重合。第三张呢？字倒是一个没少，只是整行往左挪了四格。', 'painting-10', 'record-2', 'night-4'],
      ['啸月台 · 同门交卷', '这两份也算一份吗', '半梦道人催族长拿心法，1哥想拜进内门。两人写「面子辣么重要吗」时，连那个辣字都想在同一秒。观微把两张纸捻了捻，这回可真是两个人。', 'record-3', 'painting-12'],
      ['轮到张震岳点名', '一口气喊五遍', '张震岳说来听课，五分钟后倒替先生点起了名。满纸五个阿杰，一个后头缀一头鹿。照这算法，杰门人数倒好算，麻烦的是明早得多备几捆草。', 'painting-11', 'night-5'],
      ['下课以后', '头一个跑的', '御纸道人早说好了，杰团军打过来他头一个跑。真喊起出征，果然快过烟皇四十四秒。再看他带走的那句话，长长一段风景，跑丢了两个空格。', 'record-7', 'record-9', 'gazette-1-tales-0']
    ]],
    ['geese', '烟皇求官，朱印盖谁？', 4, '留灯渡上，烟皇先问大鹅出门带齐了东西没，转头就向她讨个房管当。房管能让人暂时闭嘴。平时最爱接话的那位忽然想管人，观微倒想听听，他头一个要管谁。', [
      ['十一月二十八日 · 大鹅席上', '先找护腰', '烟皇头一句问，护腰可放进包里了？两分半钟后，话锋一转，「能不能给我个房管」。观微替他铺开一张纸，预备记下谷主上任头一件要办的案子。', 'painting-4', 'folio-6'],
      ['二十六秒后', '先护哪一位', '谷主催得急，说自己马上要挨封。又特地分辩，「不是 我不封人」。观微把案卷上原告、被告两栏都让他瞧了瞧。二十四秒后，谷主说「我是防封」。印还没领，倒先拿印盒挡了一下。', 'river2-2', 'letter-5941343'],
      ['到了十二月', '谷主也收作业', '烟皇问，谁能汪得出来啊？苏少在暖妹那儿试了一回，到了大鹅这儿又试一回。两份都端端正正写到「小狗很欣慰」，笔尖就悬住了。', 'record-19', 'painting-18', 'river2-5']
    ]],
    ['mouse', '徐哥借号，谁替他值夜', 5, '文文的子墨楼，温华常来，徐凤年常来，徐哥也常来。新来的伙计搬了三把椅子，观微让他撤掉两把。三张名帖都归一个人。至于一个人怎么能说出三个人的话，且从那晚的秘密听起。', [
      ['十二月十二日 · 子墨楼', '保密二十秒', '徐哥说知道是谁，不能讲。二十秒后，他把「倘若我问心有愧呢」搁在了桌上。文文连惊堂木都不用拍，底下这位已经开始自己问自己了。', 'painting-5', 'river3-2'],
      ['四天后 · 梦里来客', '名帖又添一张', '温华和徐凤年，喊徐哥都应。如今他说梦见文文成了哥布林，十秒后又补了一句，连自己的名字也跟着改。阿东说，打开高德就能定位。可谁家的地图能搜到梦里？', 'letter-142202974', 'painting-14', 'night-3'],
      ['二十二日 · 晚七点', '先查查借条', '徐哥说，今天学了好多杰学。四十四秒后，「说的人又不是我，都是别人上我号」。观微把温华和徐凤年写在借条两端，左看右看，没敢叫人按手印。', 'record-16', 'folio-4', 'gazette-1-tales-2']
    ]],
    ['wedding', '铃一响，份子钱往哪儿送', 36, '九月，1 哥跟羊羊告辞，说要回家。十月再走，只说回那边。到了十二月，观微不敢替他填住址了。', [
      ['十二月八日 · 羊羊席上', '提亲的先认门', '阿绿闻讯赶来，头一句就问是不是有人求婚。过了两分多钟，1 哥说「我找到家了」。观微才把门牌钉牢，他又问起三金还是五金。', 'painting-36', 'painting-13', 'river5-2', 'peak-12512098'],
      ['九点零五分', '礼单写到第二行', '1 哥说「五金店小意思」。阿绿说再替他添一百。观微提笔记下两份，照例往后多画了两格，给罡哥和屠门哥留着。那两格空到了散席。', 'painting-13', 'river5-3'],
      ['九点一刻', '席上少了一双钳子', '份子钱还没齐，1 哥先问羊羊爱不爱吃梭子蟹。过了十五秒，连请客的日子都有了着落。观微翻开历书，准备挑个好日子。', 'river5-4', 'drama-15', 'folio-7'],
      ['九点十六分 · 客簿翻到背面', '劳驾，保人住哪儿', '四天前，罡哥在小晴那儿求收留，1 哥还叫他先跟柿子决斗。今晚倒好，两个都归他安置。观微在客簿上填了两位房客，一位保人，写到保人住址，笔停了。九点零九分，他在羊羊这里说「这里是家回不去了」。九点十三分，暖妹那儿又有他两个字，「回家」。', 'painting-34']
    ]],
    ['road', '出门在外，当心脚下', 17, '小火龙本想教暖妹说几句伦敦话。到了二十三日，山门外头有人跑来，瞧着要贴地滑过来。小火龙一着急，喊出的头一句，连隔壁扫地的塞克斯都听懂了。', [
      ['暖妹席上 · 起了个头', '劳驾，说两句郊区的', '小火龙要听伦敦口音，特意指定郊区。隔天自己打起了头阵，头半句还在海外，后半句已经回到暖妹身边。', 'painting-8'],
      ['十二月二十三日 · 午后两点', '十秒传完三道警报', '小火龙喊了声小心滑铲。隔了四秒，塞克斯也喊。再过六秒，阿绿又来一声。观微单脚站在门口等了半天，怎么就没人肯说，从哪边来？', 'painting-17'],
      ['九分二十八秒后', '衣着另议', '阿绿总算添了句管用的，说不穿防铲裤很危险。观微在门口支了个摊，一边卖裤子，一边请塞克斯拿扫帚把地扫一扫。扫干净了，今儿第一笔买卖怕也就黄了。', 'painting-17', 'portrait-21679303', 'painting-38']
    ]]
  ].map(([id, title, cover, lead, scenes]) => ({ key: 'thread-' + id, title, cover, lead, scenes }));

  // 同游图里的接话另有时地。串读只取本折的人和原笺，其余仍可在画下或目录查到。
  const excerpts = {
    'painting-33': q => q.time.startsWith('2026-12-15'),
    'painting-35': q => q.time.startsWith('2026-12-21'),
    'painting-9': q => q.time.startsWith('2026-12-22 13:0'),
    'painting-10': q => q.time.startsWith('2026-12-21 14:43'),
    'painting-8': q => q.rid === '8727436' && q.i === 7 && /口音|Bingo/.test(q.text),
    'painting-11': q => q.i === 10 && q.time.startsWith('2026-12-22'),
    'painting-5': q => q.time.startsWith('2026-12-12'),
    'member-19835248': q => ['2026-12-21 20:09:05','2026-12-21 23:31:25'].includes(q.time),
    'portrait-1264107': q => q.time.startsWith('2026-11-18'),
    'member-1229036': q => q.time === '2026-12-21 19:10:29',
    'painting-13': q => q.time < '2026-12-08 21:15',
    'painting-42': q => q.i === 20 || q.i === 21,
    'painting-14': q => q.i === 13 && q.text.includes('高德'),
    'letter-142202974': q => q.text.includes('哥布林')
  };
  const combine = {
    'painting-9': ['record-25'], 'record-7': ['record-9'], 'painting-36': ['painting-13','peak-12512098'],
    'painting-43': ['member-1229036'], 'peak-3903192': ['painting-40'],
    'letter-142202974': ['painting-14'], 'painting-5': ['river3-3']
  };
  // 问心戏先留悬念。愿意直接读下去的，展开本折原笺即可。
  const turns = {
    'drama-15': ['猜猜哪天请客', '「改天请美羊羊吃梭子蟹」。观微从正月翻到腊月，愣是没找着这一天。倒是前头那家五金店，总算知道该往席上送把什么钳子了。'],
    'drama-17': ['徐杰进帐，第一件事做什么？', '一口气吹了个干净。军师向天借寿，徒弟谢他做寿。帅宝赶紧把谢彬送去江东听孔明舌战群儒。那边还没辩出输赢，这位先打听起了扇子。'],
    'drama-18': ['猜抄书人给了句什么评语', '「哇 这杰学太变态了」。观微翻开底本一查，原来帅宝把杰哥的两句倒着念了。好端端一本书，开卷第一声就是狗叫。'],
    'drama-19': ['猜隐灾哥报的什么信', '隐灾哥说，充电宝要反扑。三十九秒后，充电宝喊了声主人。又过四十八秒，帘后响起三声喵。再等二十秒，他自己认领了。「我是小猫咪」。观微提笔回报，军情属实，来的是只家猫。'],
    'drama-20': ['猜猫儿求的是什么', '「想被摸下巴」。隐灾哥还在替他猜，观微却在旧纸堆里翻出了二十一日那张申请。连该由谁来摸，人家早两天就填好了。']
  };
  const uidIndex = new Map(people.map(p => [String(p.uid), p.i]));
  const button = (key, label) => '<button type="button" data-read="' + esc(key) + '">' + esc(label) + '</button>';
  const fromTag = q => {
    const time = archive.sourceTimes[q.p.i + '-' + q.p.tags.indexOf(q)] || q.t;
    if (q.type !== '本人弹幕') return {guest:q.type, time, room:q.r, text:q.m};
    return {i:q.p.i, time, room:q.r, text:q.m, archived:q.t !== time ? q.t : ''};
  };
  const fromSeat = q => ({ i:q.seat - 1, time:q.时间, room:q.房间, rid:q.房间号, text:q.发言 });
  const pair = ([i, j]) => fromTag(people[i].tags[j]);
  const speaker = q => people[q.i]?.title || q.guest;
  const compact = s => norm(s).replaceAll(' ', '');
  const alias = new Map();
  function roomId(name) {
    return alias.get(norm(name)) || '';
  }
  // 同日到访只计入足迹。串作同一句的，须本人、房间、秒数、原字四项都对得上。
  function signature(q) {
    return JSON.stringify([q.guest || q.i, q.rid || roomId(q.room) || q.room, q.time, q.text]);
  }
  let index;
  function library() {
    if (index) return index;
    const docs = new Map(), lines = new Map(), names = new Map();
    const addAlias = (name, id) => {
      const key = norm(name);
      if (key) alias.set(key, alias.has(key) && alias.get(key) !== id ? '' : id);
    };
    for (const [id, name] of Object.entries(JMStats.rooms)) {
      if (!JMPeaks.has(id)) continue;
      for (const label of [name, JMTian.room(id), JMPeakNotes[id]?.alias]) addAlias(label, id);
    }
    for (const a of [...archive.outings, ...archive.drama]) {
      for (const q of a.quotes) if (q.房间号) addAlias(q.房间, String(q.房间号));
    }
    for (const [id, entry] of Object.entries(JMPeakNotes)) {
      for (const ref of entry.refs) addAlias(ref.room, id);
    }
    function register(key, kind, title, refs = [], cast = [], rooms = []) {
      const doc = { key, kind, title, refs:[], cast:new Set(cast), rooms:new Set(rooms.map(String)), related:new Set() };
      docs.set(key, doc);
      for (const ref of refs) {
        const code = signature(ref);
        let q = lines.get(code);
        if (!q) {
          q = { ...ref, rid:ref.rid || roomId(ref.room), sources:new Set() };
          lines.set(code, q);
        }
        if (ref.archived) q.archived = ref.archived;
        if (q.sources.has(key)) continue;
        if (people[q.i]) doc.cast.add(q.i);
        if (q.rid) doc.rooms.add(q.rid);
        q.sources.add(key);
        doc.refs.push(q);
      }
      return doc;
    }
    for (const a of archive.outings) {
      const events = (a.events || []).map(q => ({guest:q.guest, time:q.时间, room:q.房间, text:q.发言 || q.礼物, gift:!!q.礼物}));
      register('painting-' + a.id, '同游图', a.title,
        [...a.quotes.map(fromSeat), ...events, ...a.related.flatMap(r => r.quotes.map(fromSeat))],
        [a.seat, ...(a.companions || [])].map(s => s - 1), [a.room, ...(a.otherRooms || [])]).words =
          [a.host, a.alias, a.place, ...a.story, ...a.related.flatMap(r => [r.title, r.story])].join(' ');
    }
    // 把同一场里的接话直接编回实录，保留个人选录与旧签号。register 按人、地点、时刻和原文去重。
    const recordedAt = {2:'painting-10', 14:'painting-35', 25:'painting-9'};
    for (const s of stories) {
      const after = docs.get(recordedAt[s.i + 1]);
      const refs = s.parts.map(fromTag);
      if (after) refs.push(...after.refs.filter(excerpts[after.key]));
      const doc = register('record-' + (s.i + 1), '实录', s.title, refs);
      doc.refs.sort((a, b) => a.time.localeCompare(b.time));
      doc.words = s.text;
      doc.after = after;
    }
    for (const a of archive.folios)
      register(a.route, '镜中人', a.title, a.quotes.map(q => ({...q, i:uidIndex.get(q.uid)})), [], [a.room, ...(a.otherRooms || [])]).words =
        [a.id, a.head, a.lead, a.caption, ...a.paragraphs].join(' ');
    archive.heroines.forEach((a, i) => a.stages.forEach((act, j) =>
      register('river' + (i + 1) + (j ? '-' + (j + 1) : ''), a.place, act.name,
        (act.lines || act.refs.map(k => fromTag(getRef(k)))).concat(act.context ? [{ ...act.context, guest:'席间接话' }] : []),
        [], [a.room]).words = a.who + ' ' + act.body));
    for (const [i, a] of Object.entries(archive.letters))
      register('letter-' + people[i].uid, '别传', a.head, a.items.flatMap(item => item.refs.map(k => fromTag(getRef(k)))), [+i]).words =
        [a.intro, ...a.items.flatMap(row => [row.title, row.story, row.end])].join(' ');
    archive.night.forEach((a, i) => register('night-' + (i + 1), watches[i], a.name, a.refs.map(pair), a.cast).words = a.body.join(' '));
    archive.drama.forEach((a, i) => register('drama-' + (i + 1), '问心戏', a.title, a.quotes.map(fromSeat), [], [a.room]).words = a.story.join(' '));
    for (const [id, a] of Object.entries(JMPeakNotes))
      register('peak-' + id, JMTian.room(id), a.title, a.refs.map(q => ({ ...q, rid:id })), [], [id]).words = a.note;
    for (const a of archive.portraits) {
      const i = uidIndex.get(a.uid);
      register('portrait-' + a.uid, '写照', people[i].title, a.examples.flat().map(q => ({ ...q, i })), [i]).words =
        [a.title, a.reading, ...a.story, ...a.traits].join(' ');
    }
    for (const b of books) register('book-' + (b.i + 1), '心法', b.name, b.pages.map(fromTag)).words = [b.desc, b.back, b.chant].join(' ');
    for (const l of lessons)
      register('lesson-' + l.member.uid, '传灯', l.title, [l.master,l.student].map(fromTag), [l.member.i]).words = [l.note, l.lines, l.link].join(' ');
    for (const issue of JMNewsData) {
      const route = 'gazette-' + issue.no;
      const news = ([i,time,rid,text]) => ({i,time,rid,room:JMStats.rooms[rid],text});
      register(route, '邸报', issue.lead.title, issue.lead.quotes.map(news));
      issue.stories.forEach((a, i) => register(route + '-tales-' + i, '邸报', a.title, a.quotes.map(news)));
      register(route + '-quotes', '邸报', '第' + issue.no + '期杰语', issue.quotes.map(row => news(row.q)));
    }
    register('parallel', '观微手记', '查猪与杰哥', [], [0, 2],
      ['5135383','12899567','9667590'].filter(id => JMPeaks.has(id))).words = '阿雅 查猪与阿雅 射箭 上桌 对比图 山外对读 原文长图';
    for (const p of people) register('member-' + p.uid, '小传', p.title, p.tags.map(fromTag), [p.i]);
    for (const t of threads) {
      t.cast = new Set();
      t.rooms = new Set();
      t.sheets = t.scenes.map(([,,, first, ...keys]) => {
        for (const key of [first, ...keys]) docs.get(key).related.add(t);
        const refs = new Set([first, ...(combine[first] || [])].flatMap(key => {
          const filter = excerpts[key];
          return filter ? docs.get(key).refs.filter(filter) : docs.get(key).refs;
        }));
        // 同一幅里若有前因后果，分别把证词搁回对应的折子。
        const rows = [...refs].filter(q => {
          if (first === 'painting-39') return keys.includes('parallel') ? q.time.slice(11) >= '15:58:36' : q.time.slice(11) < '15:58:36';
          if (first === 'painting-17') return keys.includes('portrait-21679303') ? q.time.slice(11) >= '14:25' : q.time.slice(11) < '14:25';
          if (first === 'painting-36') return q.time < '2026-12-08 21:05';
          if (first === 'painting-13') return q.time >= '2026-12-08 21:05';
          if (first === 'painting-4') return q.time.slice(11) < '14:51';
          return true;
        });
        for (const q of rows) {
          if (people[q.i]) t.cast.add(q.i);
          if (q.rid) t.rooms.add(q.rid);
        }
        return rows.sort((a,b) => a.time.localeCompare(b.time));
      });
      if (t.key === 'thread-school') t.cast.add(2); // 执笔人点名，只入故事，不计传音。
      const entry = register(t.key, '串读', t.title, t.sheets.flat(), t.cast, [...t.rooms]);
      entry.words = t.lead + ' ' + t.scenes.map(s =>
        [...s.slice(0,3), ...s.slice(3).map(key => turns[key]?.[1])].join(' ')).join(' ');
      for (const i of t.cast) docs.get('member-' + people[i].uid).related.add(t);
      for (const id of t.rooms) docs.get('peak-' + id)?.related.add(t);
    }
    // 人物页先引到自己戏份最多的一卷，避免配角的过场盖过本传。
    for (const p of people) {
      const person = docs.get('member-' + p.uid);
      const weight = t => t.sheets.flat().filter(q => q.i === p.i).length;
      person.related = new Set([...person.related].sort((a,b) => weight(b) - weight(a)));
    }
    for (const p of people) names.set(p.i, [p.title,p.a,p.dao,p.n,...p.old].join(' '));
    const findNames = doc => [...doc.cast].map(i => names.get(i)).join(' ');
    const places = doc => [...doc.rooms].map(id => id + ' ' + JMStats.rooms[id]).join(' ');
    for (const doc of docs.values())
      doc.search = compact([doc.kind, doc.title, doc.words, findNames(doc), places(doc),
        ...doc.refs.map(q => q.guest)].join(' '));
    for (const q of lines.values())
      q.search = compact([names.get(q.i),q.guest,q.room,q.rid,q.time,q.archived,q.time.slice(5,10).replace('-','/'),q.time.slice(5,10).replace('-','.'),q.text].join(' '));
    index = {docs, lines};
    return index;
  }
  const label = d => d.kind + ' · ' + d.title;
  const links = list => '<div class="jrLinks">' + list.map(d => button(d.key, label(d))).join('') + '</div>';
  function original(q, showLinks = false) {
    const who = people[q.i] ? button('member-' + people[q.i].uid, speaker(q)) : esc(speaker(q));
    const room = JMPeaks.has(q.rid) ? button('peak-' + q.rid, q.room) : esc(q.room);
    return '<div class="jrLine"><div>' + who + room + '<time>' + esc(q.time.slice(5)) + '</time></div>' +
      (q.archived ? '<small>旧选录记作 ' + esc(q.archived.slice(11)) + '，与合档同属一条。</small>' : '') +
      '<blockquote>' + (q.gift ? '赠礼 · ' : '') + esc(q.text) + '</blockquote>' +
      (showLinks ? links([...q.sources].map(k => index.docs.get(k))) : '') + '</div>';
  }
  function sameQuote(q) {
    const {docs,lines} = library();
    const line = lines.get(signature(fromTag(q)));
    const others = [...(line?.sources || [])].filter(key => !key.startsWith('member-')).map(k => docs.get(k));
    return others.length ? '<details class="jrAlso"><summary>这句话还见于 ' + others.length + ' 处</summary>' + links(others) + '</details>' : '';
  }
  function more(key) {
    const {docs} = library();
    const doc = docs.get(key);
    if (!doc) return '';
    const matches = new Set(doc.related);
    const rest = new Set();
    const member = key.startsWith('member-');
    for (const q of doc.refs) for (const k of q.sources) {
      if (k === key || k.startsWith('member-')) continue;
      if (k.startsWith('thread-')) matches.add(threads.find(t => t.key === k));
      else if (!member) rest.add(docs.get(k));
    }
    if (member) {
      const i = [...doc.cast][0];
      for (const other of docs.values()) {
        if (other.cast.has(i) && (other.refs.some(q => q.i === i) || i === 2) &&
            !/^(member|portrait|lesson|thread)-/.test(other.key)) rest.add(other);
      }
    }
    const list = [...matches].map(t => docs.get(t.key));
    const head = list.length ? '<div class="jrRelated">' + button(list[0].key, '串读 · ' + list[0].title + ' →') + '</div>' : '';
    const related = [...list.slice(1), ...rest];
    const rooms = /^(member|peak)-/.test(key) ? [] : [...doc.rooms].filter(id => JMPeaks.has(id));
    const places = rooms.map(id => button('peak-' + id, JMTian.room(id) + '小志')).join('');
    const group = rows => {
      if (rows.length <= 10) return links(rows);
      const sections = new Map();
      for (const row of rows) {
        const kind = row.key.startsWith('peak-') ? '诸峰小志' : row.kind;
        if (!sections.has(kind)) sections.set(kind, []);
        sections.get(kind).push(row);
      }
      return [...sections].map(([kind, items]) => items.length > 3 ?
        '<details class="jrAlso"><summary>' + esc(kind) + ' · ' + items.length + ' 篇</summary>' + links(items) + '</details>' :
        links(items)).join('');
    };
    if (!related.length && !places) return head;
    return head + '<details class="jrAlso"><summary>' + (member ? '其他篇目' : '循着原话接着读') +
      (related.length ? ' · ' + related.length + ' 篇' : '') + '</summary>' +
      (places ? '<div class="jrLinks">' + places + '</div>' : '') + group(related) + '</details>';
  }
  function continuation(key) {
    const doc = library().docs.get(key);
    if (!doc?.after) return '';
    return '<div class="jrRelated">' + button(doc.after.key, '看同游图 · ' + doc.after.title + ' →') + '</div>';
  }
  function highlight(key) {
    const t = library().docs.get(key)?.related.values().next().value;
    return t ? '<div class="jrRelated">' + button(t.key, '串读 · ' + t.title + ' →') + '</div>' : '';
  }
  function peak(id) {
    const doc = library().docs.get('peak-' + id);
    if (!doc) return '';
    const refs = doc.refs;
    return '<details class="jrAlso jrProof"><summary>翻看当时的 ' + refs.length + ' 句原话</summary>' +
      refs.map(q => original(q)).join('') + '</details>' + more(doc.key);
  }
  function search(text, offset = 0, acceptLine = null) {
    const terms = jmTerms(text);
    if (!terms.length) return '';
    const {docs,lines} = library();
    const titles = acceptLine ? [] : [...docs.values()].filter(d => jmMatches(d.search, terms) && !d.key.startsWith('member-'))
      .sort((a,b) => Number(b.key.startsWith('thread-')) - Number(a.key.startsWith('thread-')));
    const hits = [...lines.values()].filter(q => jmMatches(q.search, terms) && (!acceptLine || acceptLine(q))).sort((a,b) => a.time.localeCompare(b.time));
    if (!titles.length && !hits.length) return '';
    const limit = 5;
    const block = (items, caption, render, first) => {
      if (!items.length) return '';
      const nav = (n, text) => '<button data-read-page="' + n + '">' + text + '</button>';
      const last = Math.ceil(items.length / limit) - 1;
      const page = Math.min(offset, last);
      return '<details class="jrAlso" ' + (first ? 'open' : '') + '><summary>' + caption + ' · ' + items.length +
        '</summary>' + render(items.slice(page * limit, (page + 1) * limit)) + (last ?
          '<div class="jrPages">' + (page ? nav(page - 1, '上一页') : '') + '<small>' + (page + 1) + ' / ' + (last + 1) +
          '</small>' + (page < last ? nav(page + 1, '下一页') : '') + '</div>' : '') + '</details>';
    };
    return block(titles, '相关篇目', links, titles.length < 5) +
      block(hits, acceptLine ? '故事里的原话' : '原话与出处', items => items.map(q => original(q, true)).join(''), hits.length < 5 || !titles.length);
  }
  function cover(t) {
    return jmAsset('素材/' + archive.outings.find(a => a.id === t.cover).thumb);
  }
  function open(key) {
    const t = threads.find(row => row.key === key);
    if (!t && key !== 'threads') return;
    focusId = -1;
    if (!t) {
      const cards = threads.map((row, i) => '<button data-read="' + row.key + '"><img loading="lazy" alt="" src="' +
        esc(cover(row)) + '"><span><small>卷' + numeral(i) + '　·　' + hanNumber(row.scenes.length) +
        '折</small><b>' + esc(row.title) + '</b><span>' + esc(row.lead) + '</span></span></button>').join('');
      return openPane('<article class="jrBook"><small>观微说书</small><h2>从头读</h2><p>初来山门，先听听牛姐那笔咖啡账。认得老朋友的，挑一卷揭他的短。</p>' +
        '<div class="jrCards">' + cards + '</div></article>', '故事串读', false, key);
    }
    const {docs} = library();
    const scenes = t.scenes.map(([time, name, story, ...keys], i) => {
      const quiz = keys.find(key => turns[key]);
      const chapters = links(keys.filter(key => key !== quiz).map(k => docs.get(k)));
      const refs = t.sheets[i];
      const ask = quiz ? '<div class="jrQuestion">' + button(quiz, turns[quiz][0] + ' →') + '</div>' : '';
      const answer = quiz ? '<p class="jrEnding">' + esc(turns[quiz][1]) + '</p>' : '';
      return '<section><small>' + esc(time) + '</small><h3>' + esc(name) + '</h3><p>' + esc(story) + '</p>' +
        ask + '<details class="jrAlso"><summary>' + (quiz ? '看下文与原笺' : '当时的原笺') + ' · ' + refs.length +
        '</summary>' + answer + refs.map(q => original(q)).join('') + (quiz ? chapters : '') +
        '</details>' + (quiz ? '' : chapters) + '</section>';
    }).join('');
    const next = threads[threads.indexOf(t) + 1];
    const verse = {
      'thread-coffee': '一杯未饮香犹在，隔岸灯明又一回。',
      'thread-su': '姑苏城外钟声早，两个苏郎各欠眠。',
      'thread-geese': '修得神通八万种，唯求今日莫封吾。'
    }[t.key];
    openPane('<article class="jrBook"><div class="jrTop">' + button('threads', '← 全部故事') +
      '<small>观微演义　·　卷' + numeral(threads.indexOf(t)) + '</small></div><h2>' + esc(t.title) + '</h2>' +
      '<p>' + esc(t.lead) + '</p><button class="jrArt" data-read="painting-' + t.cover + '"><img alt="展开这幅同游图" src="' +
      esc(cover(t)) + '"></button>' + scenes +
      (verse ? '<p class="jrVerse">' + esc(verse) + '</p>' : '') + '<div class="jrTop">' + button('threads', '全部故事') +
      (next ? button(next.key, '下卷 · ' + next.title + ' →') : '') + '</div></article>', '故事串读', false, key);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-read]');
    if (!b) return;
    const key = b.dataset.read;
    // 从卷内展画时让原卷留在画下，收画仍回到先前读的那一折。
    if (pane.open && /^painting-\d+$/.test(key)) JMArt.open(+key.slice(9));
    else JMNav.visit(key);
  });
  window.JMRead = { open, search, original, more, continuation, highlight, peak, sameQuote, library, threads };
})();
