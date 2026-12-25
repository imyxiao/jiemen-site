// 每折指向已有篇目。人物、房间与原话从正文取，不另抄第二份名册。
(() => {
  const threads = [
    ['coffee', '谁把咖啡记在自己账上了？', 39, '杰哥不肯留名，小茉莉倒把账认了。牛姐这杯该扣谁的？', [
      ['十二月十五日 · 水牛渡', '一张单子来了两遍', '牛姐若在一点五十八分才低头看一眼，准得犯难。三十三秒前杰哥点了一杯，现在又来一张，一字不差。正想追着问他一声，人已经跑去找英子讨奶茶了。', 'painting-33', 'night-1'],
      ['十六至十七日 · 英梓席上', '落款多了个「又」', '杰哥让牛姐只说是昨晚惹她生气的水友送的。罡哥当天就去打听甜不甜。隔天又来一杯，这回杰哥亲自替罡哥把问题改好了。劳驾，在「惹」前头添个「又」。', 'record-8', 'folio-2', 'painting-1'],
      ['二十一日 · 罡哥也来点单', '阿绿的名字先别擦', '前几天还替人问甜不甜，轮到自己点给暖妹，罡哥连扣谁的钱都写好了。阿绿这名字在账上待了两分四十四秒。等牛姐再低头，罡哥自己说，蹭不成，只好自己刷。', 'painting-35', 'record-14', 'night-2'],
      ['二十二日 · 午后', '先学会，再发问', '杰哥说，谁送的不重要，开心最重要。徐哥忙着收录，牛汁哥说学会了，转身便教烟皇。一屋子人抢着抄完，杰哥才给开了「＋1」。等到大伙儿照着办，先问起怎么人人都送咖啡的，偏是杰哥。', 'painting-9', 'record-25'],
      ['二十三日 · 两地对时', '这回，生气的是谁？', '小茉莉说扣她的。仔细看，她写的是「那个生气的水友」。前几天惹人生气的那位，这回倒成了受气包。十二秒后，牛姐那儿记下杰哥一架御金飞机。这两张单子来得太快，牛姐的笔还停在「扣」字后头。', 'painting-39'],
      ['同日下午 · 英子与牛姐两处', '账上还剩一句话', '三点五十八分三十六秒，小茉莉改口，那不扣我的了。三秒后，杰哥在牛姐那儿说「我存着吧」。回到英子这边，他才解释，手机切过去时还不知道这头有人请。观微替牛姐一合账本，杯子洗了，明天见面的由头还在。', 'painting-39', 'book-2', 'parallel']
    ]],
    ['cat', '小冉捡到一只充电宝', 43, '十月来改名的是电玩哥。十二月来讨摸下巴的，怎么是只猫？', [
      ['十月廿九 · 小冉席上', '两只钟，一样准', '隐灾哥写「小冉爱玩电玩」，同一秒，电玩哥写「有点羞羞的」。五十四秒后，一个把「爱玩」改成「用上」，另一个又恰巧在这一秒写了「不行不行」。两只钟倒是商量好了，人还没有。', 'record-22', 'painting-44'],
      ['十月至十二月', '名字终于能用了', '一会儿怕太直白，一会儿又怕人家认不出他跟谁来的。隐灾哥提了充电宝，腿哥的主意也得了夸。好容易改好了，十一秒后还在害羞。一个多月后，名字总算用上了。人家来拿，他说空电了。', 'record-23'],
      ['十二月廿日 · 零点', '晚安得说几遍', '前一天下午，充电宝已经把心碎列作日常。半夜隐灾哥刚说了两声晚安，四十六秒后，有人追上来，问他能不能心碎。隐灾哥今夜只好把第三声晚安留到下班再说。', 'record-24'],
      ['廿三日 · 晚九点', '隐灾哥料事如神', '隐灾哥掐指一算，充电宝近来要反扑。三十九秒后，那边果然先叫了一声主人。又过了不到一分钟，连物种都交代了。观微赶忙把「扑」字底下的去处空出来，等他自己填。', 'painting-42', 'drama-19'],
      ['二十一时三十七分', '下巴朝上', '二十来分钟后，充电宝已经把「我要做自己」想清楚了。他想做小冉的猫。隐灾哥问要不要蹭蹭，他把下巴递了过来。先前那个「扑」字，可以落笔了。', 'painting-43', 'drama-20']
    ]],
    ['orange', '老祖没找着，先抓把瓜子', 40, '苏州哥和帅宝从小田问到文文，一路上谁也没耽误谁装糊涂。', [
      ['八月 · 小田席上', '老祖是谁', '苏州哥问了一句。九秒后来了位好心人，把题目念了一遍，表示自己也不会。两日后再碰见，苏州哥已经喊上了帅宝宝。老祖且慢找，先把这位同窗记住。', 'record-20'],
      ['十月 · 苏阿灿帐前', '军师只剩一柄扇子', '苏州哥替军师点了七星灯，偏有人当成寿烛，一口气吹了。轮到帅宝接着讲，孔明凭一张嘴驳倒满堂，遇上谢彬照样没辙。人家不谈国事，要打听扇子。再等两秒，烟皇也看中了同一把。', 'peak-3903192', 'painting-40', 'drama-17'],
      ['十二月 · 再访小田', '三个圈是何意', '苏州哥夸帅宝太帅，五秒后，帅宝回了三个句号。过了五天催他改名，五秒后，又赏三个圈。到了二十日，苏州哥索性问谁是帅宝。四秒后，帅宝也想知道。', 'painting-45'],
      ['廿一日晚 · 文文席上', '新人自带瓜子', '这回换苏州哥嫌寄橘子的旧事讲得太勤。帅宝九秒就把这句抱怨抄走了。几分钟后他去抓了把瓜子，回来客客气气地请教，头一回来，什么是吃橘子？', 'record-21', 'peak-11518380'],
      ['廿二日凌晨 · 小田席上', '这回认得字了', '嘴上还装生客，翻起书来倒熟门熟路。帅宝开口先找杰学语录，翻到杰哥那句「我吃点亏吧」，当堂试了。十四秒后，读书人先受不了了。', 'painting-41', 'drama-18']
    ]],
    ['su', '姓苏的，麻烦站开些', 18, '苏少特地说了自己不是苏州哥。观微原本分得清，直到读了小马那两张夜帖。', [
      ['十一月初三 · 凌晨', '还没点歌，先认人', '苏少跟一二约好，明晚有空来点歌。手上攒了十多首英语歌，一直找不到人唱。观微以为下一行准是外文，凑近一看，六个汉字，外加两张板着的脸。「我不是苏州哥😐😐」', 'peak-12899563'],
      ['十二月十八 · 小马席上', '一人少睡一个钟头', '四点五十二分，苏少抱怨平常四点就睡，今天给留到五点，明天还怎么上班。十八秒后，苏州哥交来一张字字相同的状子。人是分清了，欠觉的账可得赔双份。', 'peak-11229160'],
      ['廿二日上午 · 少施施席上', '苏州多了三点水', '苏州哥倒有个省事的办法，把「苏」跟「洲」合成一位「苏洲」。观微刚磨好墨，下午暖妹那头又递来一张新名帖。', 'peak-12860332'],
      ['同日下午 · 暖妹席上', '苏少自己动了笔', '上回杰哥光说想换个名字。苏少照着写了一句。一分四十九秒后，名帖真换了。观微只好从头再点一次名。这回谁也别答「到」，汪三声就成。', 'record-17', 'painting-18']
    ]],
    ['warm', '阿绿这一笔，谁来改？', 6, '暖妹席上有位爱发号施令的先生，还有位专等他写错字的先生。', [
      ['十二月廿一 · 倾云阙开课', '一匹马白牵了', '阿绿要教杰哥的口气。「我命令你！」接着是立刻，马上。观微解了缰绳，正等他说去哪儿。等来三个字，去吃药。CS哥连药方都没看，先把开头的字母圈了。', 'record-1', 'painting-6', 'book-9'],
      ['往前翻到十一月廿九 · 晚膳', '晚饭端给谁', 'CS哥请侯爷用晚膳。七秒后，雪绒跟着请。又过十二秒，侯爷成了猴哥，肚子饿的成了八戒。今夜要改的怕不止一个字。', 'painting-15', 'letter-1264107'],
      ['十二月廿日至廿一日', '一份祝词，两份笔迹', '唯独写给暖妹的六个字，谁也挑不出毛病。两个人前后撞上五次，次次连秒数都对得上。要说谁抄谁的，得找一只走得更细的钟。', 'record-15', 'folio-5', 'river4-4'],
      ['廿四日 · 凌晨一点四十九', '先生亲自改了', '苏少要听一句想你，阿绿与他同秒落笔，徒弟我想你了。才六秒，阿绿又写了一遍。这趟没等CS哥来。他把徒弟往前请了一步，在身后添了个逗号。', 'record-18', 'letter-28478604']
    ]],
    ['school', '杰门到底招了几个人', 11, '小畅和小火龙贴了三张榜。到点名的时候，却跑来五头鹿。', [
      ['大舅哥门前', '三张榜', '小畅贴了一张，两秒后又糊一张。再过十四秒，小火龙也来贴。观微揭下来往窗上一照，头两张完全重合。第三张呢？字倒是一个没少，只是整行往左挪了四格。', 'painting-10', 'record-2', 'night-4'],
      ['啸月台 · 同门交卷', '这两份也算一份吗', '半梦道人催族长拿心法，1哥想拜进内门。两人写「面子辣么重要吗」时，连那个辣字都想在同一秒。观微把两张纸捻了捻，这回可真是两个人。', 'record-3', 'painting-12'],
      ['轮到张震岳点名', '一口气喊五遍', '张震岳说来听课，五分钟后倒替先生点起了名。满纸五个阿杰，一个后头缀一头鹿。照这算法，杰门人数倒好算，麻烦的是明早得多备几捆草。', 'painting-11', 'night-5'],
      ['下课以后', '头一个跑的', '御纸道人早说好了，杰团军打过来他头一个跑。真喊起出征，果然快过烟皇四十五秒。再看他带走的那句话，长长一段风景，跑丢了两个空格。', 'record-7', 'record-9', 'gazette-1-tales-0']
    ]],
    ['geese', '谷主只求一枚保命印', 4, '大鹅还没答应给官做，烟皇已经在交代自己上任后绝不干什么。', [
      ['十一月廿八 · 大鹅席上', '先找护腰', '烟皇先盘问行李，护腰可放进包里了？过了两分半钟，轮到他自己想找件护身的东西。他想求个房管。', 'painting-4', 'folio-6'],
      ['二十六秒后', '一张等不得的委任状', '催得这样急，想来有个人马上要挨封。果然，正是求官的这位。等他把用途说清，案上的朱印也不用盖别人了。', 'river2-2', 'letter-5941343'],
      ['到了十二月', '谷主也收作业', '烟皇问，谁能汪得出来啊？苏少在暖妹那儿试了一回，到了大鹅这儿又试一回。两份都端端正正写到「小狗很欣慰」，笔尖就悬住了。', 'record-19', 'painting-18', 'river2-5']
    ]],
    ['mouse', '徐哥借号，谁替他值夜', 5, '文文案头摆着三张名帖，问来问去，只够凑一把椅子。', [
      ['十二月十二日 · 子墨楼', '保密二十秒', '徐哥说知道是谁，不能讲。二十秒后，他把「倘若我问心有愧呢」搁在了桌上。文文连惊堂木都不用拍，底下这位已经开始自己问自己了。', 'painting-5', 'river3-2'],
      ['四天后 · 梦里来客', '名帖又添一张', '温华和徐凤年，喊徐哥都应。如今他说梦见文文成了哥布林，十秒后又补了一句，连自己的名字也跟着改。阿东说，打开高德就能定位。可谁家的地图能搜到梦里？', 'letter-142202974', 'painting-14', 'night-3'],
      ['廿二日 · 晚七点', '先查查借条', '徐哥说今天学了好多杰学。四十四秒后就用上了，说话的是借号的人。观微拿着三张名帖去讨借条，写到「借给」二字，三张都没声了。', 'record-16', 'folio-4', 'gazette-1-tales-2']
    ]],
    ['wedding', '铃一响，份子钱往哪儿送', 36, '1哥才说找到家，阿绿便张罗随礼，最忙的倒是门口那家五金铺。', [
      ['十二月初八 · 羊羊席上', '提亲的先认门', '阿绿听说有人求婚，赶来打听。两分多钟后，1哥才说找到家。不到一分钟，已经从认门问到了三金还是五金。', 'painting-36', 'painting-13', 'river5-2'],
      ['九点零五分', '添一间铺子', '问完五金，1哥干脆许出一家五金店。阿绿说再替他交一百。轮到催另外两份，方才还满堂的人，忽然就有两位找不到了。', 'painting-13', 'river5-3'],
      ['九点一刻', '到头来惦记一双钳子', '观微正对着礼单犯愁，1哥已经在问羊羊爱不爱吃梭子蟹。十五秒后，连改天请她吃的话都说了。五金铺先别关，劳驾寻一把能开蟹壳的。', 'river5-4', 'drama-15', 'folio-7']
    ]],
    ['road', '出门在外，先护好裤子', 17, '暖妹收到三声提醒。小火龙、塞克斯和阿绿，谁想得最周全？', [
      ['暖妹席上 · 起了个头', '借一口乡音', '小火龙要听伦敦口音，特意指定郊区。隔天自己打起了头阵，头半句还在海外，后半句已经回到暖妹身边。', 'painting-8'],
      ['十二月廿三 · 午后两点', '十秒传完三道警报', '这回连翻译也省了。小火龙喊小心滑铲。四秒后塞克斯接上，又隔六秒阿绿也喊了一遍。十秒钟里连响三回，观微脚都抬酸了，硬是没敢往下踩。', 'painting-17'],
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
    'painting-36': q => q.time < '2026-12-08 21:05',
    'painting-13': q => q.time < '2026-12-08 21:15',
    'painting-42': q => q.i === 20 || q.i === 21,
    'painting-14': q => q.i === 13 && q.text.includes('高德'),
    'letter-142202974': q => q.text.includes('哥布林')
  };
  const combine = {
    'painting-9': ['record-25'], 'record-7': ['record-9'], 'painting-36': ['painting-13'],
    'letter-142202974': ['painting-14'], 'painting-5': ['river3-3']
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
    for (const s of stories) register('record-' + (s.i + 1), '实录', s.title, s.parts.map(fromTag)).words = s.text;
    for (const a of archive.folios)
      register(a.route, '镜中人', a.title, a.quotes.map(q => ({...q, i:uidIndex.get(q.uid)})), [], [a.room]).words =
        [a.id, a.head, a.lead, a.caption, ...a.paragraphs].join(' ');
    archive.heroines.forEach((a, i) => a.stages.forEach((act, j) =>
      register('river' + (i + 1) + (j ? '-' + (j + 1) : ''), a.place, act.name,
        act.refs.map(k => fromTag(getRef(k))).concat(act.context ? [{ ...act.context, guest:'席间接话' }] : []),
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
    for (const [number, plate] of [[2,10],[14,35],[25,9]]) {
      docs.get('record-' + number).after = docs.get('painting-' + plate);
    }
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
          if (first === 'painting-36') return q.time.slice(11) < '21:05';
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
      entry.words = t.lead + ' ' + t.scenes.map(s => s.slice(0,3).join(' ')).join(' ');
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
      q.search = compact([names.get(q.i),q.guest,q.room,q.rid,q.time,q.archived,q.time.slice(5,10),q.text].join(' '));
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
    const refs = doc.after.refs.filter(excerpts[doc.after.key]).filter(q => !doc.refs.includes(q));
    return '<details class="jrAlso"><summary>再翻一页 · ' + esc(doc.after.title) + '</summary>' +
      refs.map(q => original(q)).join('') + links([doc.after]) + '</details>';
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
  function search(text, offset = 0) {
    const terms = jmTerms(text);
    if (!terms.length) return '';
    const {docs,lines} = library();
    const titles = [...docs.values()].filter(d => jmMatches(d.search, terms) && !d.key.startsWith('member-'))
      .sort((a,b) => Number(b.key.startsWith('thread-')) - Number(a.key.startsWith('thread-')));
    const hits = [...lines.values()].filter(q => jmMatches(q.search, terms)).sort((a,b) => a.time.localeCompare(b.time));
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
      block(hits, '原话与出处', items => items.map(q => original(q, true)).join(''), hits.length < 5 || !titles.length);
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
      return openPane('<article class="jrBook"><small>观微说书</small><h2>从头读</h2><p>挑一桩趣事，从头慢慢读。每折都能翻看原话，也能跟着说话的人去别处逛逛。</p>' +
        '<div class="jrCards">' + cards + '</div></article>', '故事串读', false, key);
    }
    const {docs} = library();
    const scenes = t.scenes.map(([time, name, story, ...keys], i) => {
      const chapters = keys.map(k => docs.get(k));
      const refs = t.sheets[i];
      return '<section><small>' + esc(time) + '</small><h3>' + esc(name) + '</h3><p>' + esc(story) + '</p>' +
        (refs.length ? '<details class="jrAlso"><summary>当时的原笺 · ' + refs.length + '</summary>' +
          refs.map(q => original(q)).join('') + '</details>' : '') + links(chapters) + '</section>';
    }).join('');
    const next = threads[threads.indexOf(t) + 1];
    const verse = {
      'thread-coffee': '一杯未饮香犹在，隔岸灯明又一回。',
      'thread-su': '姑苏城外钟声早，两个苏郎各欠眠。'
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
  window.JMRead = { open, search, more, continuation, highlight, peak, sameQuote, library, threads };
})();
