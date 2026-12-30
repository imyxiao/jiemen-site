'use strict';
// 发布版按文件内容标记版本，原始路径继续用于数据校验、下载命名和离线阅读。
function jmAsset(file) {
  const rev = window.JM_ASSETS?.[file];
  return rev ? file + '?v=' + rev : file;
}
// 直达卷页时 WebKit 可能为隐藏的懒加载图重新发请求。先留在模板里，回到对应目录才挂图。
function jmHomeArt(img) {
  return document.documentElement.classList.contains('jrOpening')
    ? '<template data-home-art>' + img + '</template>' : img;
}
function jmShowHomeArt() {
  if (document.documentElement.matches('.jrOpening, .jmUnderlay')) return;
  const root = tab ? grid : $('#home');
  for (const t of root.querySelectorAll('template[data-home-art]')) t.replaceWith(t.content);
}
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
// 图幅和版本均取自公开清单。浏览器按展示宽度、像素密度选图，缩略图不直连原稿。
function jmReadingSet(file) {
  const sizes = window.JM_READING?.[file];
  if (!sizes) return '';
  const [width, , large] = sizes;
  return jmAsset(file) + ' ' + width + 'w, ' + jmAsset('previews/reading/' + file) + ' ' + large + 'w';
}
function jmReadingSource(file, sizes) {
  const set = sizes && jmReadingSet(file);
  return (set ? ' sizes="' + esc(sizes) + '" srcset="' + esc(set) + '"' : '') +
    ' src="' + esc(jmAsset(file)) + '"';
}
// 浏览器选中高清图后若请求失败，不会自动重试 src。画册自带逐级回退，交给它自己的处理器。
document.addEventListener('error', ({target}) => {
  if (target instanceof HTMLImageElement && !target.onerror && target.srcset.includes('previews/reading/'))
    target.removeAttribute('srcset');
}, true);
// 优先在句读处分行，长句仍能在窄屏内换行。
const titleParts = (text) => '<span>' + esc(text).replace(/([，？！])(?=.)/g, '$1</span><span>') + '</span>';
const icon = (n) => '<svg class="ico" aria-hidden="true"><use href="#' + n + '"/></svg>';
const groups = ['全部门人', '宗门中枢', '峰谷长席', '三堂二使', '门下弟子'],
  shades = ['', '#e9bf7b', '#ec9e76', '#7fcfba', '#a3bfde'];
// 席号是引文、故事与旧画的永久索引，所属堂口只决定分类。
const branches = ['祖师', '执掌山门', '峰谷长席', '三堂', '二使', '亲传与内门', '外门'];
const groupOf = new Map(branches.map((b, i) => [b, [1, 1, 2, 3, 3, 4, 4][i]]));
const originalSeats = 17;
const tabs = ['门人名录', '传功实录', '语录阁', '宗门图', '藏经阁', '入门试炼', '天机阁', '问情谱', '听曲赏画'];
const qs = [],
  pool = [],
  pane = $('#panel'),
  field = $('#query'),
  grid = $('#content');
let tab = 0,
  filter = 0,
  focusId = -1,
  showing = [],
  timer;
const norm = (s) =>
  String(s ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
// 别称只用于检索，房间、名帖与弹幕均按原字呈现。独立词才扩展，避免把 UID 中的 251 当房名。
const jmAliases = new Map();
for (const names of [
  ['英梓', '英子', '狼王', 'zyz英梓', '啸月女君', '啸月台', '12899567'],
  ['暖子', '暖妹', '暖妹QWQ', '一姐', '九霄帝姬', '倾云阙', '8727436'],
  ['文文', '251', '鼠鼠', '易惜文O', '子墨仙姝', '子墨楼', '11518380'],
  ['徐哥', '温华', '徐凤年', '温华1234', '徐凤年1234', '问情剑君'],
  ['大鹅', '大鹅uvuv', '叫我好姑娘吧', '云汀仙子', '留灯渡', '9088841'],
  ['羊羊', '羊羊ou', '栖铃汀', '铃汀仙子', '12512098'],
  ['毛毛mum', '毛毛ma', '12875865'],
  ['白毛', '白发台', '国民大舅哥', '182102'],
  ['迪士尼o', '迪士尼o-O', '12157371'],
  ['宝姐', '电饭宝OoO', '9046690'],
  ['牛姐', '水牛户外', '水牛渡', '9314167'],
  ['小田', '叫我小田大王吧', '小田大王0125', '麦浪坡', '田间大王', '12846805'],
  ['小冉', '小冉xoxo', '枕月亭', '枕月仙子', '12869858'],
  ['苏阿灿', '苏阿灿户外', '七星营', '掌灯营主', '3903192', '37777'],
  ['奶嘴', '奶嘴宝宝', '只偏心糯糯的奶嘴宝宝', '报晓真人', '晌午台'],
  ['聚拢', '超聚拢', '糯糯的超聚拢', '长明真人', '未眠台'],
  ['泰妍', '泰哥', '不熟长老', '初见真人', 'TaeyeonMF7', 'Jered-泰', '初见峰'],
  ['糯糯', '糯糯p', '糯香坞', '白衣小师妹', '12598324'],
  ['徐不快乐', '识客栈', '翻簿掌柜', '7300160'],
  ['林菜儿', '菜儿', '竞帆台', '掌帆仙子', '10920229'],
  ['熊圆圆', '熊圆圆ouo', '圆圆', '圆队', '照名堂', '执印仙子', '12899573'],
  ['小鱼问问', '小鱼', '迎客汀', '迎宾仙子', '12897727'],
  ['七七不熬夜', '七七不熬夜a', '七七', '待晓楼', '抱兔仙子', '12118254'],
  ['白牛', '白牛ovo', '慧仪hya', '灯影台', '绛幕仙子', '12899580'],
  ['一哥', '1哥', '锦鳞道人', '美羊羊的小金鱼'],
  ['隐灾', '隐灾哥', '听雷道人', 'Jered-隐灾'],
  ['充电宝', '充电宝空电版', '听铃道人', '电玩xoxo'],
  ['帅宝', 'Jered-帅', '问扇道人'],
  ['苏州哥', '颜7有鸟', '七星道人', '苏州OPPAI'],
  ['小畅', '阿畅'],
  ['杰哥', 'Jered-杰', '无名道君']
]) {
  const group = names.map(norm);
  for (const name of group) jmAliases.set(name, group);
}
function jmTerms(text) {
  return norm(text)
    .replace(/(cs|1) +哥/g, '$1哥')
    .split(' ')
    .filter(Boolean)
    .map((word) => jmAliases.get(word) || [word]);
}
// 日期和房名 251 要按完整数字匹配，避免 2 月命中 12 月、12/1 命中 12/15。
const jmDateTerm = /^(?:\d{4}[-./年])?\d{1,2}[-./月]\d{1,2}日?$/;
function jmWordBoundary(text, word, at) {
  if (word !== '251' && !jmDateTerm.test(word)) return true;
  return !/\d/.test(text[at - 1]) && (word.endsWith('日') || !/\d/.test(text[at + word.length]));
}
function jmMatches(compact, terms) {
  return terms.every(aliases => aliases.some(word => {
    for (let at = compact.indexOf(word); at >= 0; at = compact.indexOf(word, at + 1)) {
      if (jmWordBoundary(compact, word, at)) return true;
    }
    return false;
  }));
}
// 字段内可省空格，字段间保留边界，避免把日期、时刻、房号连成一串数字。
function jmFields(fields) {
  return fields.map(value => norm(value).replaceAll(' ', '')).join('\n');
}
// 全站原话和语录阁共用日期写法。原始时间仍保留在索引中。
function jmDateWords(day) {
  const [year, month, date] = day.split('-').map(Number);
  return [
    `${month}月${date}日`, `${month}/${date}`, `${month}.${date}`, `${month}-${date}`,
    `${year}年${month}月${date}日`, `${year}/${month}/${date}`, `${year}.${month}.${date}`, `${year}-${month}-${date}`,
    day, day.replaceAll('-', '/'), day.replaceAll('-', '.'), day.replaceAll('-', ''),
    day.slice(5).replace('-', '/'), day.slice(5).replace('-', '.')
  ];
}
// 复制用当前数组下标，签号保留已撤下的空位，避免旧链接打开另一条原笺。
const retiredLots = new Set(archive.retiredLots);
let nextLot = 0;
for (const p of people) {
  if (!groupOf.has(p.branch)) p.branch = '外门';
  p.g = groupOf.get(p.branch);
  p.old ??= [];
  // 搜索和小传共用命簿中已审过的署名。按本人取名，不把别人的同名或近似名扩成全站同义词。
  const observed = (JMStats.aliases[p.i] || []).map(row => row[0]);
  p.former = [...new Set([...observed, ...p.old])].filter(name => name !== p.n);
  p.qs ??= [];
  p.title ||= p.n;
  p.pos ||= p.branch;
  p.face = /^(?:avatars\/\d+\.(?:jpg|png|webp)|data:image\/svg\+xml;base64,)/.test(p.face) ? p.face : '';
  p.tone = shades[p.g];
  p.words = norm(
    [
      p.a,
      p.n,
      p.uid,
      p.pos,
      p.branch,
      p.dao,
      p.ling,
      p.honor,
      p.school,
      p.mountain && p.mountain + '主',
      p.bao,
      p.gong,
      ...p.former,
      p.i === 6 ? '麻将哥 cs 哥' : '',
      p.i === 12 ? '1 哥 一哥' : '',
      p.i === 16 ? '扫把管理员 扫地僧 扫帚 看管扫帚 封尘金锁 金扫把 金扫帚 黄金扫把 黄金扫帚 十五灵石' : '',
      p.i === 4 ? '徐哥 徐凤年' : '',
      p.abode,
      p.i === 2 ? '执笔人 记录者 传播者' : '',
      p.uid === '51542735' ? '苏少 金阙峰 厦门王 万宝阁 杰门财神爷' : ''
    ].join(' ')
  );
  p.tags = p.qs.map(([type, t, r, m]) => {
    while (retiredLots.has(nextLot)) nextLot++;
    const q = { id: qs.length, lot: nextLot++, p, type, t, r, m };
    qs.push(q);
    if (type === '本人弹幕' && m.length <= 40) pool.push(q);
    return q;
  });
}
for (const [member, line, term, note] of archive.glosses) {
  people[+member].tags[+line].gloss = { term, note };
}
function annotation(q, inArchive = false) {
  const note = q.gloss || window.JMQuotes?.top(q);
  return note
    ? '<aside class="gloss"><b>' + (q.gloss || inArchive ? '观微批曰' : '镇宗十句') + ' · ' + esc(note.term || note.title) + '</b>' + esc(note.note) + '</aside>'
    : '';
}
const stories = [
  [
    '一笔定高下',
    "12月21日，暖妹的直播间开课了。阿绿往黑板上写了一行字。\n「标准的jered句式是这样的」\n阿绿先发一句「我命令你！」\n五秒后，「立刻！」\n又过五秒，「马上！」\n观微都站起来了。马上干什么？\n再等四秒。\n「去吃药！」\n戒律堂的 CS 哥听完，先回了五个字母。\n「Jered」\n我还当他在点杰哥的名。抬头一看黑板，阿绿开头那个 j 写小了。\n一秒后，阿绿交上来一份「严谨的Jered句式」。又过八秒，CS 哥才把评语写完。「第一个要大写」\n评语还在路上，作业已经改完了。这就叫立刻、马上。",
    [
      [5, 0],
      [5, 1],
      [5, 2],
      [5, 3],
      [5, 4],
      [6, 1],
      [5, 5],
      [6, 0]
    ],
    '阿绿把一道命令拆成四句。CS 哥还在盯着黑板上第一个字母。'
  ],
  [
    '小火龙隔海招人',
    "12月21日下午，大舅哥的直播间里，罡哥、小畅的名字里都多了同一串字母。Jered，杰哥网名里的那五个字母。\n杰哥自己倒吃了一惊。「卧槽 你们还真改id啊」\n二十六秒后，落款「钱包未满Jered-畅汪汪汪」的这位回话了。\n「包改的杰哥」\n又过二十秒，小畅贴了一张告示。\n「    Jered家族大规模招人」\n两秒后，原样又贴一张，开头四个空格也没动。\n七秒后，泰妍挤进来了。一条弹幕里喊了四遍招人，每喊一遍还要汪三声。\n再过七秒，小火龙贴上第四张。空格省了，汪也省了。\n十六秒，四张告示，七声招呼，十二声汪。\n我掰着指头数了半天，竟忘了问正主。还好，小火龙记得。\n「杰哥，团不团」",
    [
      [9, 6],
      [7, 0],
      [7, 5]
    ],
    '小畅、小火龙忙着贴告示，泰妍一口气汪了十二声。还差哪位没报名？'
  ],
  [
    '双铃同问',
    "杰哥一开口哄主播英梓，底下就有人跟着抄。大伙儿管杰哥叫族长，管抄下来的话叫宗门心法。\n这门课最难的一步，是让族长开口。\n12月22日中午，半梦在英梓的直播间催他。「宗门心法拿出来啊」\n一哥也来凑热闹。「我们想进内门 族长」\n十二点四十九分零三秒，两条一模一样的弹幕一起跳出来。一个署名半梦，一个署名一哥。\n「族长！面子辣么重要吗？」\n一哥，别在门口等了，进来吧。\n入门第一课，照着同门写。你俩连「辣」字都对上了。\n一哥只消讲明白一件事。你俩同一秒交的卷，到底谁照着谁写的？",
    [
      [11, 0],
      [12, 0],
      [11, 1],
      [12, 7],
      [8, 3],
      [11, 3]
    ],
    '半梦催杰哥传授心法，一哥忙着拜师。两个人各喊各的，怎么忽然齐了？'
  ],
  [
    '半盏茶为师',
    "12月22日中午，英梓的直播间有人要退学费。\n「学费都交了」\n七秒后，烟皇催了一遍。「退钱！」\n三分二十秒后，杰哥终于肯讲了。大伙儿在猜咖啡是谁送的，他只写了一行。\n「谁送的不重要 开心最重要」\n十七秒后，牛汁哥说「学会了」。我去给新同学倒杯茶。\n烟皇也不提退钱的事了，先记上一笔「技能加一」，接着又感慨「我要有这本事」。\n十三秒后，有人点了他的名。\n「烟皇 好好学」\n我端着茶回来一看，点名的正是五十八秒前才说「学会了」的牛汁哥。\n忙把茶盘往上抬了抬。先生，请。",
    [
      [0, 51],
      [8, 0],
      [8, 1],
      [8, 2]
    ],
    '牛汁哥刚坐下听课。倒杯茶的工夫，回来该管他叫什么？'
  ],
  [
    '墙外有真经',
    "要让英梓跟杰哥单独说两句话，直播间里这么多人怎么办？\n12月22日下午一点十三分，徐哥出了个主意。\n「聊偏了 英子 你能不能当我们不存在」\n四秒后，牛汁哥也这么说。再过八秒，半梦跟了一遍。\n十二秒里，三个人抢着声明自己不存在。徐哥还嫌屋里不够静。\n「别老念这个鱼仔的弹幕了，现在直播间只有你跟杰哥」\n杰哥倒是真想清静一会儿。「让我安安静静的看直播就好」\n八秒后，牛汁哥把这句也转了一遍。\n一点二十分，徐哥又来劝他。「杰哥，为了心爱的她开心勇敢一次没什么的」\n十一秒后，一哥照着念了一遍。\n英子，刚才说屋里只剩你俩的那位，还在吗？",
    [
      [4, 3],
      [12, 2]
    ],
    '徐哥想让英子和杰哥单独说会儿话。第一步，得让满屋的人都消失。'
  ],
  [
    '谷主让贤',
    "12月22日晚上十点零六分，大舅哥的直播间里，罡哥把一道难题递给了杰哥。\n「杰哥怎么说。这个你先舔」\n大伙儿拿「舔」打趣，看谁最肯卖力哄人。罡哥那句「怎么说」后面，落的是个句号。\n十秒后，烟皇照原样又念了一遍。句号还在。\n要换个问号，杰哥兴许还能想想怎么说。一落句号，连谁先上都定了。\n又过了一分多钟，罡哥连杰哥的台词也替他想好了。\n「杰哥说5分钟之内不去上药，已经在输删牌子的验证码了」\n牌子是粉丝牌。再不去上药，小心杰哥要退粉。这一串狠话，从头到尾落的都是罡哥的款。\n七秒后，杰哥本人总算开了口。\n「看规则了兄弟们 别调侃我了」\n瞧，台词都替他写到输验证码了，正主还在看规则。",
    [
      [1, 3],
      [3, 3]
    ],
    '罡哥和烟皇都说杰哥先请。客气到这份上，杰哥得先问问请他干什么。'
  ]
]
  .concat(archive.extra)
  .map(([title, text, refs, lead], i) => {
    const parts = refs.map(([id, k]) => people[id].tags[k]);
    for (const note of archive.recordNotes[i + 1] || []) {
      const q = { p: people[note.i], type: '本人弹幕', t: note.time, r: note.room, m: note.text };
      parts.push(q);
      // 补笺有自己的固定签号，不改变个人选录、语录阁和旧分享的编号。
      if (note.lot) pool.push(Object.assign(q, { id: -note.lot, lot: note.lot }));
    }
    return { title, text, lead, i, parts };
  });

function titleNote(p, large = false) {
  if (p.a === '待定') {
    if (large) return p.school || p.branch;
    return p.dao && p.dao !== '待定' ? '道号' : '';
  }
  return p.dao && p.dao !== '待定' && p.dao !== p.title ? p.dao : '';
}
function face(p) {
  return '<img alt="" loading="lazy" decoding="async" src="' + esc(jmAsset(p.face)) + '">';
}
function extraPeak(p) {
  return p.mountain && !p.pos.includes(p.mountain);
}
function who(p, large = false) {
  const homepage = large && /^https:\/\/yuba\.douyu\.com\/member\/[a-z0-9]+(?:\/|$)/i.test(p.url)
    ? '<a class="profileHome" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">鱼吧主页 ↗</a>'
    : '';
  return (
    '<div class="identity"><div class="portrait">' +
    face(p) +
    (/^\d{1,4}$/.test(p.lv) ? '<span>Lv. ' + esc(p.lv) + '</span>' : '') +
    '</div><div class="info"><div class="rank">' +
    esc(p.pos) +
    (p.uid === '51542735' ? '<span class="honor">杰门财神爷</span>' : '') +
    (extraPeak(p) ? '<span class="honor">兼任 · ' + esc(p.mountain) + '主</span>' : '') +
    (p.honor
      ? '<span class="honor">尊号 · ' + esc(p.honor) + '</span>'
      : p.school
        ? '<span class="honor">流派 · ' + esc(p.school) + '</span>'
        : '') +
    '</div><div class="who">' +
    (large && p.uid === '1959059' ? '<button data-wonder="name" title="再换一张名帖">' + esc(p.title) + '</button>' : esc(p.title)) +
    (titleNote(p, large) ? '<small>' + esc(titleNote(p, large)) + '</small>' : '') +
    '</div><div class="profileIds"><div class="id"><span>斗鱼 ID</span> ' +
    esc(p.profileId || p.n) +
    '</div>' +
    (large ? '<div class="id">UID　' + esc(p.uid) + '</div>' : '') +
    homepage + '</div></div></div>'
  );
}
function author(p) {
  return (
    '<button class="inline" style="--tone:' +
    p.tone +
    '" data-person="' +
    p.i +
    '"><img class="mini" alt="" loading="lazy" decoding="async" src="' +
    esc(jmAsset(p.face)) +
    '">' +
    esc(p.title) +
    '</button>'
  );
}
function qmeta(q) {
  return (
    '<span class="meta">' +
    (q.type === '水友转引' ? '<i>水友转引</i>' : '') +
    esc(q.r) +
    inkTime(q.t, {short:true}) +
    '</span>'
  );
}
// 单独成段且有原笺可对照的引语才另排。演义里的对白、赠礼记录仍按正文读。
function inkCited(line, rows) {
  const quote = /^「(.+)」$/.exec(line);
  return !!quote && rows.some(q => !q.gift && !q.礼物 && (q.text ?? q.发言)?.includes(quote[1]));
}
// 连发只收起重复署名。换房、改名、跨日、间隔超过五分钟或引句另起一行。
// 每四条重新署名，长段落翻屏也能认出说话人。检索命中时按原样展开。
function inkLines(rows, render, source = row => row) {
  let turns = 0, prev;
  return rows.map(item => {
    const row = source(item);
    const follows = turns < 4 && row.uid != null && row.uid !== '' && row.uid === prev?.uid &&
      row.byline === prev.byline && row.room === prev.room && row.rid === prev.rid &&
      !row.key && !prev.key && !row.gift && !prev.gift &&
      row.time.slice(0, 10) === prev.time.slice(0, 10) && row.time >= prev.time &&
      Date.parse(row.time.replace(' ', 'T') + '+08:00') - Date.parse(prev.time.replace(' ', 'T') + '+08:00') <= 300000;
    turns = follows ? turns + 1 : 1;
    prev = row;
    return render(item, follows);
  }).join('');
}
function inkTime(time, {short = false, showDate = true, sameDay = false, context} = {}) {
  const label = context && esc([...context, time].filter(Boolean).join(' · '));
  const title = label ? ' aria-label="' + label + '" title="' + label + '"' :
    (short || !showDate ? ' title="' + esc(time) + '"' : '');
  const day = showDate ? '<span' + (sameDay ? ' class="jrSameDay"' : '') + '>' +
    esc(time.slice(short ? 5 : 0, 11)) + '</span>' : '';
  return '<time datetime="' + esc(time.replace(' ', 'T')) + '+08:00"' + title + '>' +
    day + esc(time.slice(11)) + '</time>';
}
// 同游图以有序列表记时，其他摘录用独立引文。刑堂已在整组上方标明人名。
function inkQuotes(rows, {className = '', timeline = false, short = timeline} = {}) {
  const tag = timeline ? 'li' : 'figure', caption = timeline ? 'div' : 'figcaption';
  return inkLines(rows, (q, follows) => {
    const classes = ['inkQuote', className, q.key && 'jdKey', follows && 'inkNext'].filter(Boolean).join(' ');
    return `<${tag} class="${esc(classes)}">
      <${caption} class="inkHead"><span class="inkSource">${q.byline ? '<b>' + esc(q.byline) + '</b>' : ''}${q.key ? '<em>谜底</em>' : ''}<span>${esc(q.room)}</span></span>
        ${inkTime(q.time, {short, context:follows && [q.byline, q.room]})}</${caption}>
      ${q.gift ? '<strong class="jgGift">礼物记录　·　' + esc(q.gift) + '</strong>' :
        '<blockquote>' + esc(q.text) + '</blockquote>'}</${tag}>`;
  });
}
function inkQuote(byline, room, time, text, className) {
  return inkQuotes([{byline, room, time, text}], {className});
}
function quoteSourceName(q) {
  return q.type === '水友转引' ? '水友转引' : '原笺';
}
function copyBtn(q, shareLabel) {
  const button = '<button class="copy" aria-label="复制' + quoteSourceName(q) + '" data-copy="' + q.id + '">' + icon('copy') + '复制</button>';
  const share = window.JMQuotes?.share(q, shareLabel);
  return share ? '<span class="jqActions">' + button + share + '</span>' : button;
}
function quote(q, inside = false, byline = '', sources = '', terms) {
  return (
    '<div class="' +
    (inside ? 'verse' : 'say') +
    '" style="--tone:' +
    q.p.tone +
    '">' +
    (inside ? '' : byline || author(q.p)) +
    '<blockquote>' +
    (terms?.length ? JMRead.marked(q.m, terms) : esc(q.m)) +
    '</blockquote>' +
    (inside ? '' : annotation(q, !!byline)) +
    '<div class="qbar">' +
    qmeta(q) +
    copyBtn(q) +
    '</div>' + (!inside && tab === 2 ? JMRead.sameQuote(q) : sources) + '</div>'
  );
}
function hanNumber(n, formal = false) {
  if (n >= 10000) return String(n);
  const digits = formal ? '零壹贰叁肆伍陆柒捌玖' : '零一二三四五六七八九';
  const units = formal ? ['', '拾', '佰', '仟'] : ['', '十', '百', '千'];
  if (n < 10) return digits[n];
  let out = '',
    gap = false;
  for (let i = 3; i >= 0; i--) {
    const v = Math.floor(n / 10 ** i) % 10;
    if (!v) {
      if (out) gap = true;
      continue;
    }
    if (gap) out += digits[0];
    gap = false;
    if (out || i !== 1 || v !== 1) out += digits[v];
    out += units[i];
  }
  return out;
}
const numeral = (k) => hanNumber(k + 1, true);
$('#rosterSize').textContent = '门人名录 · ' + people.length + ' 人';
function pic(i, scene = false) {
  if (i >= originalSeats) {
    const p = people[i];
    const image = scene === true ? p.scene : p.portrait;
    const thumb = scene === true ? p.sceneThumb : p.portraitThumb;
    const dedicated = /^avatars\/\d+-(?:portrait|scene)\.(?:jpg|png|webp)$/.test(image);
    const label = p.title + (dedicated ? (scene === true ? '故事插图' : '仙侠画像') : '头像');
    const source = dedicated ? thumb || image : p.face;
    const [w, h] = window.JM_READING?.[source] || [3, 2];
    const wide = dedicated && scene === true && w > h;
    const kind = wide ? ' landscapeArt' : dedicated && scene !== true ? ' portraitArt' : '';
    const sizes = wide ? 'auto, (max-width:640px) 90vw, min(40vw,478px)' : 'auto, min(40vw,308px)';
    return '<img class="painting individual' + kind + '" loading="lazy" decoding="async" alt="' +
      esc(label) + '"' + jmReadingSource(source, scene === true && sizes) + '>';
  }
  if (i === 16)
    return (
      '<span class="painting keeper" role="img" aria-label="司尘道人仙侠画像">' +
      '<img alt="" loading="lazy" decoding="async" src="' + esc(jmAsset('assets/掌帚使.webp')) + '"></span>'
    );
  return (
    '<span class="painting" style="--x:' +
    ((i % 4) * 100) / 3 +
    '%;--y:' +
    (Math.floor(i / 4) * 100) / 3 +
    '%" role="img" aria-label="' +
    esc(people[i].title) +
    '仙侠画像"></span>'
  );
}
function poem(v) {
  return (
    '<div class="shi">' +
    v
      .split('/')
      .map((l, k) => '<span>' + esc(l) + (k % 2 ? '。' : '，') + '</span>')
      .join('') +
    '</div>'
  );
}
const getRef = (k) => {
  const [i, j] = archive.idx[k];
  return people[i].tags[j];
};
const books = archive.books.map(([name, school, keys, chant, desc, back, match, cast], i) => ({
  i,
  name,
  school,
  chant,
  desc,
  back,
  cast: cast.split(' ').map(Number),
  pages: keys.split(' ').map(getRef)
}));
const lessons = archive.lessons.map(([id, key, j, volume, title, lines, note, link], index) => ({
  index,
  member: people[+id],
  master: getRef(key),
  student: people[+id].tags[+j],
  book: books[+volume],
  title,
  lines,
  note,
  link
}));
const courseCount = hanNumber(lessons.length);
const lessonFor = (id) => lessons.find((l) => l.member.i === id);
function fireLamp() {
  return `<svg class="beacon" viewBox="0 0 48 60" aria-hidden="true">
    <g class="wick"><path fill="#f89f4a" d="M24 39C6 34 27 18 21 4c7 6 8 16 7 19l4-7c5 13 4 19-8 23Z"/>
    <path fill="#fff2ae" d="M24 39c-8-2 1-12 1-16 1 5 8 12-1 16Z"/></g>
    <g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.5">
    <path d="M4 34q20 9 40 0-19 23-40 0Zm9 21q11-2 11-9 0 7 11 9zm2-10q9 6 18 0"/></g>
    <g fill="#ffdb84"><circle cx="11" cy="26" r="1.3"/><circle cx="37" cy="27" r="1.6"/><circle cx="15" cy="18" r="1"/></g>
  </svg>`;
}
function learn(id, replaceCurrent = false) {
  focusId = -1;
  const item = lessonFor(id);
  if (!item) return;
  const p = item.member,
    k = item.index;
  const next = lessons[(k + 1) % lessons.length],
    prev = lessons[(k + lessons.length - 1) % lessons.length];
  const identity = [p.title, p.a === '待定' ? '' : titleNote(p), extraPeak(p) ? p.mountain + '主' : p.pos]
    .filter(Boolean)
    .join(' · ');
  openPane(
    '<section class="chapter study"><small>传灯　/　第' +
      numeral(k) +
      '课　共' +
      courseCount +
      '课</small>' +
      '<div class="lessonTitle">' +
      pic(id) +
      '<div><h2>' +
      esc(item.title) +
      '</h2><b>' +
      esc(identity) +
      '</b>' + (p.profileId ? '' : '<small>斗鱼 ID　' + esc(p.n) + '</small>') +
      '</div></div>' +
      '<div class="lampLine"><button data-wonder="light" aria-label="熄灯">' +
      fireLamp() +
      '</button></div><p class="couplet">' +
      esc(item.lines)
        .split('/')
        .map((l, n) => '<span>' + l + (n ? '。' : '，') + '</span>')
        .join('') +
      '</p>' +
      '<h3>杰哥 · 原笺</h3>' +
      quote(item.master, true) +
      '<h3>' +
      (id === 0
        ? '开山后记'
        : esc(p.title) + ' · ' + (item.student.type === '水友转引' ? '水友转引' : '原笺')) +
      '</h3>' +
      quote(item.student, true) +
      '<h3>藏经阁评</h3><p>' +
      esc(item.note) +
      '</p>' +
      (p.i === 7 ? '<p class="vigil">焚天峰不灭，西域便有山门。</p>' : '') +
      '<div class="refs"><button data-book="' +
      item.book.i +
      '">研读《' +
      esc(item.book.name) +
      '》</button><button data-person="' +
      p.i +
      '">访' +
      esc(p.title) +
      ' →</button></div>' +
      '<p class="passing">' +
      esc(item.link) +
      '</p><small>两条原笺各有出处。把它们凑成一堂课，是观微开的玩笑。</small>' +
      '</section><div class="switch"><button data-lesson="' +
      prev.member.i +
      '">← 上一课</button><button data-toc>传灯课目</button><button data-lesson="' +
      next.member.i +
      '">' +
      (k === lessons.length - 1 ? '从头再学' : '下一课') +
      ' →</button></div>',
    '传灯 · ' + item.title,
    replaceCurrent,
    'lesson-' + p.uid
  );
}
function studyList() {
  focusId = -1;
  openPane(
    '<section class="chapter handlist"><small>共' +
      courseCount +
      '课</small><h2>一灯传遍' +
      courseCount +
      '席</h2><p>一课读两条原笺。先看杰哥怎么说，再看同门把这句话学成了什么样。</p>' +
      lessons
        .map(
          (l) =>
            '<button data-lesson="' +
            l.member.i +
            '"><small>' +
            numeral(l.index) +
            '</small><span>' +
            esc(l.title) +
            '</span><b>' +
            esc(l.member.title) +
            '</b></button>'
        )
        .join('') +
      '</section>',
    '传灯课目', false, 'lessons'
  );
}
const nightCastSize = new Set(archive.night.flatMap((act) => act.cast)).size;
const watches = ['初更', '二更', '三更', '四更', '五更'];
function nightAd() {
  return (
    '<button class="nightAd" data-watch="0"><small>五更外传　·　' +
    hanNumber(nightCastSize) +
    '人合卷</small><strong>一盏咖啡两道单</strong><span>两张单子相隔三十三秒。<br>牛姐今夜，该收几杯的钱？</span><b>提灯查案　→</b></button>'
  );
}
function nightLink(i) {
  const n = archive.night.findIndex((act) => act.cast.includes(i));
  if (n < 0) return '';
  return (
    '<button class="to nightLink" data-watch="' +
    n +
    '">五更外传 · ' +
    watches[n] +
    '赴' +
    esc(archive.night[n].place) +
    icon('arrow') + '</button>'
  );
}
function nightStory(i, replaceCurrent = false) {
  const act = archive.night[i];
  focusId = -1;
  const nav = watches
    .map((name, k) => '<button data-watch="' + k + '" aria-pressed="' + (k === i) + '">' + name + '</button>')
    .join('');
  const quotes = JMRead.selectedLines(act, true);
  const notes = act.notes
    .map(
      ([title, url, line]) =>
        '<p><a target="_blank" rel="noopener noreferrer" href="' +
        esc(url) +
        '">' +
        esc(title) +
        ' ↗</a>　' +
        esc(line) +
        '</p>'
    )
    .join('');
  const next = (i + 1) % watches.length,
    prev = (i + watches.length - 1) % watches.length;
  openPane(
    '<article class="chapter nightScroll" data-part="' +
      i +
      '"><div class="watchNav" role="group" aria-label="五更目录">' +
      nav +
      '</div>' +
      '<div class="nightOpening"><div class="scene">' +
      pic(act.scene, true) +
      '</div><div><small>' +
      watches[i] +
      '　·　' +
      esc(act.place) +
      '</small><h2>' +
      esc(act.name) +
      '</h2><p>' +
      esc(act.verse).replace('/', '，<br>') +
      '。</p></div></div>' +
      '<small>五更外传　·　观微把几日旧闻串成一夜，人物对白是戏说。</small>' +
      '<div class="nightTale">' +
      act.body.map((line) => '<p>' + esc(line) + '</p>').join('') +
      '</div>' +
      '<div class="nightCast">' +
      tagGroup(act.cast) +
      '</div>' +
      JMRead.proof(quotes, {title:'这一更的原笺'}) +
      '<div class="nightNotes"><details><summary>采风小记　·　斗鱼出处</summary>' +
      notes +
      '</details></div>' +
      '<p class="nightEnd">' +
      (i === 4 ? '<button data-wonder="sixth">五更已尽　◇　卷中人尚未走远</button>' : '下回　·　' + esc(archive.night[next].name)) +
      '</p></article>' +
      '<div class="switch"><button data-watch="' +
      prev +
      '">← ' +
      (i === 0 ? '看结局' : '上一更') +
      '</button><span>' +
      watches[i] +
      ' / 五更</span><button data-watch="' +
      next +
      '">' +
      (i === 4 ? '重读' : '下一更') +
      ' →</button></div>',
    '五更外传 · ' + act.name,
    replaceCurrent,
    'night-' + (i + 1)
  );
}
// 一轮读遍每课。几位门人有时同用一句杰语，避免连着抽到相同原话。
const lecture = $('#lecture');
let unreadLessons = [], featuredLesson;
function nextLesson() {
  if (!unreadLessons.length) unreadLessons = shuffle(lessons);
  const counts = new Map();
  for (const {master} of unreadLessons) counts.set(master.m, (counts.get(master.m) || 0) + 1);
  const choices = unreadLessons.filter(item => item.master.m !== featuredLesson?.master.m);
  // 某一句已占余课的一半以上，须先读它，才有别句可以穿插。
  featuredLesson = choices.find(item => counts.get(item.master.m) * 2 > unreadLessons.length)
    || choices[0] || unreadLessons[0];
  unreadLessons.splice(unreadLessons.indexOf(featuredLesson), 1);

  const {member, master, title} = featuredLesson;
  lecture.querySelector('blockquote').textContent = master.m;
  lecture.querySelector('.lessonName').textContent = member.title + ' · ' + title;
  const read = lecture.querySelector('[data-lesson]');
  read.dataset.lesson = member.i;
  read.setAttribute('aria-label', '读这一课 · ' + member.title + '《' + title + '》');
}
function showHandnote() {
  lecture.hidden = tab !== 4 || filter !== 0 || !!field.value.trim() || !lessons.length;
  if (lecture.hidden || lecture.childElementCount) return;
  // 各句叠放在同一格内，由当前字号下最高的一句撑开，换课时按钮和书架都不移动。
  const words = [...new Set(lessons.map(item => item.master.m))];
  lecture.innerHTML =
    '<h2><button data-wonder="light" aria-label="熄灯">' + fireLamp() + '</button>祖师手札</h2>' +
    '<button data-shuffle-lesson>换一则</button>' +
    '<button data-toc aria-haspopup="dialog">传灯课目' + icon('arrow') + '</button>' +
    '<div class="lessonPreview" aria-live="polite" aria-atomic="true">' +
      '<div class="lessonWords"><b aria-hidden="true">杰哥</b><blockquote aria-label="杰哥原笺"></blockquote>' +
        words.map(m => '<span aria-hidden="true">' + esc(m) + '</span>').join('') +
      '</div><span class="lessonName"></span></div>' +
    '<button data-lesson aria-haspopup="dialog">读这一课' + icon('arrow') + '</button>';
  const change = lecture.querySelector('[data-shuffle-lesson]');
  change.hidden = lessons.length < 2;
  change.onclick = nextLesson;
  nextLesson();
}
const vows = [
  ['玉籍留名', '认人看斗鱼 UID。烟皇换了好几个名字，名册上仍只占一行。省下的纸，够给他另写一卷曾用名。', 3, 2],
  ['听钟辨师徒', '张震岳连喊五声阿杰，算他一个人来上课。跟来的鹿另算。', 10, 0],
  ['辞山须过桥', '连说两声「走了」，仍算在席。守门人只认桥上的脚印。', 0, 15],
  ['寄盏惜寸墨', '请牛姐送咖啡，可以不署名。碰上那个「又」字，知道是谁的先别抢答。', 0, 1],
  ['一扇一笔账', '罡哥请客，想从阿绿的鱼翅里扣，得先问阿绿。满屏的「+1」不能替他点头。', 1, 5],
  ['执尺先临帖', '写师父的名字，J 要大写。忘了的，去听阿绿把吃药那四句再讲一遍。', 6, 5],
  ['两峰共一堂', '牛汁哥开课，一哥在门外听，照例免收学费。只有一条，等先生说完再交卷。', 8, 12],
  ['借帚不借风', '金扫帚归塞克斯管。若是风先扫净了院子，头功记在秋风名下。掌帚使可以歇一天，不许替秋风领赏。', 14, 16],
  ['半弧待回音', '谁说的话就记在谁名下，转述也要写明。杰哥那句「试探」少了半个括号，CS哥手再痒，也不许补。', 2, 6],
  ['风雨共归舟', '同门真碰上难事，玩笑先停一停。要劝人从头再来，记得像杰哥那样，先说「我们」。', 0, 4]
];
function card(p) {
  const q = p.tags[0];
  const old = p.former.find(n => norm(n) === norm(field.value));
  return (
    '<button class="card" style="--tone:' +
    p.tone +
    '" data-person="' +
    p.i +
    '" aria-label="查看' +
    esc(p.title) +
    '的人物小传"><div class="paint">' +
    pic(p.i) +
    '<div class="scrollRank">' +
    esc(p.mountain ? p.mountain + '主' : p.pos.split(' · 兼管')[0].replace(/ +/g, '')).replace(
      '大长老兼藏经阁主',
      '大长老<span class="secondPost">兼藏经阁主</span>'
    ) +
    '</div><div class="real">' +
    jmHomeArt(face(p)) +
    '</div><div class="who">' +
    esc(p.title) +
    (titleNote(p) ? '<small>' + esc(titleNote(p)) + '</small>' : '') +
    '</div></div><div class="body"><div class="id">' +
    (p.profileId ? '<span>驻地</span> ' + esc(p.abode) : '<span>斗鱼 ID</span> ' + esc(p.n)) +
    '</div>' +
    (old ? '<div class="id"><span>曾用名</span> ' + esc(old) + '</div>' : '') +
    (p.i === 7
      ? '<div class="famous westPoem"><span>独掌焚天镇西极，<br>孤火传道入万沙。</span></div>'
      : q
        ? '<div class="famous"><span>' +
          esc(q.m) +
          '</span>' +
          (q.type === '水友转引' ? '<small>转引</small>' : '') +
          '</div>'
        : '<div class="famous unquoted"><span>' +
          esc(
            p.poem?.split('/').slice(0, 2).join('，') ||
              p.story ||
              p.legend ||
              p.branch + ' · 第' + numeral(p.i) + '席'
          ) +
          '</span></div>') +
    '<div class="line">' +
    icon('book') +
    esc(p.gong || '展读小传') +
    icon('arrow') +
    '</div></div></button>'
  );
}
function tagGroup(ids) {
  return '<div class="friends">' + [...new Set(ids)].map((i) => author(people[i])).join('') + '</div>';
}
function sectionTitle(a, b) {
  return '<div class="folio">' + (a ? '<h2>' + a + '</h2>' : '') + '<p>' + b + '</p></div>';
}
function branch(id) {
  const p = people[id];
  return (
    '<button data-person="' +
    id +
    '" style="--tone:' +
    p.tone +
    '">' +
    pic(id) +
    '<span><b>' +
    esc(p.title) +
    '</b><small>' +
    esc(p.pos).replace('大长老兼藏经阁主', '大长老<wbr>兼藏经阁主').replace('焚天峰主兼', '焚天峰主<br>兼') +
    (extraPeak(p) ? '<br>兼' + esc(p.mountain) + '主' : '') +
    '</small></span></button>'
  );
}
const fates = [
  {
    peak: '啸月台',
    lady: '啸月女君 · 英梓',
    ids: [0],
    aliases: '狼王',
    line: '满山屏息候狼王，月上梢头第一汪。',
    note: '英梓，水友也叫她英子。杰哥托牛姐送杯咖啡给她。谁请的？就说是昨晚惹她生气的水友。第二天再来点单，他只在「惹她生气」前面添了个「又」字。',
    end: '观微替牛姐捏了把汗。头一回还能替他保密，第二回怕是刚念到「又」，英子就知道该找谁算账了。',
    refs: ['0-74', '0-308', '0-372', '0-554'],
    book: 1,
    scene: 7
  },
  {
    peak: '留灯渡',
    lady: '云汀仙子 · 大鹅',
    ids: [3],
    aliases: '大鹅 叫我好姑娘吧',
    line: '渡口新官一袖红，求来朱印只防封。',
    note: '烟皇想当大鹅直播间的房管。房管能给人禁言，大家都在猜他要封谁。他却说「不是 我不封人」。隔了二十来秒，他才把那枚官印翻过来。背面刻着四个字，「我是防封」。',
    end: '再往前翻，他还在问大鹅，护腰是不是忘了放进包里。难怪他要保住这张嘴。明天她再出门，总得有人多问一句。',
    refs: ['3-111854', '3-112035', '3-134', '3-138', '3-139'],
    book: 9,
    scene: 5
  },
  {
    peak: '子墨楼',
    lady: '子墨仙姝 · 文文',
    ids: [4],
    aliases: '鼠鼠 文文',
    line: '原为看戏坐前排，戏到三更自上台。',
    note: '文文的直播间里聊起了「老公粉」，就是爱管主播叫老婆的水友。徐哥说，他知道一位，可他不能说。话停在这儿，满屋子的人都有嫌疑。',
    end: '偏偏才过二十秒，他自己又发了一句「倘若我问心有愧呢」。徐哥，方才没人审你啊。',
    refs: ['4-104911', '4-104912', '4-282', '4-365', '4-366', '4-405'],
    book: 3,
    scene: 15
  },
  {
    peak: '倾云阙',
    lady: '九霄帝姬 · 暖妹',
    ids: [5, 6, 17],
    aliases: '一姐 歪嘴',
    line: '天门只为一人开，唇角轻扬北斗歪。',
    note: '在暖妹这儿，阿绿教大家学杰哥说话，CS哥就在旁边挑错，连 Jered 的 J 该大写都要管。偏有一句，两人的字帖摞在一起，连下笔的时辰都对得上。',
    end: '「暖妹天天开心」。光是12月20日和21日，观微就找出了五对同一秒发出的祝福。平常一个教，一个改。到她跟前，倒像是商量好了一起念。',
    refs: ['5-6886', '5-6820', '6-5523', '6-102976', '6-102977', '6-134272'],
    book: 8,
    scene: 14
  },
  {
    peak: '栖铃汀',
    lady: '铃汀仙子 · 羊羊',
    ids: [12],
    aliases: '羊羊 美羊羊 羊羊ou',
    line: '一声铃起过桥东，才出山门又入峰。',
    note: '十二月四日夜里，一哥刚跟罡哥说家在江西。观微按着他说的在图上点了个圈。才过十二秒，住址就改成了「羊羊在哪我家就在哪，我决定了」。',
    end: '观微只好搁笔。万一羊羊出门散个步，岂不得跟在后头改地图？',
    refs: ['yang-1', 'yang-2', 'yang-4', 'yang-5', 'yang-7', 'yang-8', 'yang-9', 'yang-14'],
    book: 8,
    scene: 4
  },
  ...archive.heroines.filter(s => s.coverId).map(s => ({
    peak:s.place, lady:s.who.split(' · ').pop() + ' · ' + s.name, aliases:s.aliases.join(' '),
    ids:s.cast, line:s.rhyme, note:s.lead, end:s.end
  }))
];
function realmFor(id) {
  return fates.find((f) => f.ids.includes(id));
}
// 与天机命簿同口径。日期取本人的全期首末发言日，不能用首次到访该房的日期作分母起点。
function fateTally(id, room) {
  const data = window.JMStats;
  const row = data?.periods?.all?.rows.find((r) => r.i === id);
  if (!room || !row?.total) return '';
  const dates = Object.keys(data.days[id] || {}).filter((d) => data.days[id][d] > 0).sort();
  if (!dates.length) return '';
  const first = dates[0], last = dates[dates.length-1];
  const compact = first.slice(0, 4) === last.slice(0, 4);
  const date = (day) => day.slice(compact ? 5 : 0).replaceAll('-', '.');
  const count = row.rooms.find(([rid]) => rid === room)?.[1] ?? 0;
  const percent = 100 * count / row.total;
  const ratio = percent > 0 && percent < 0.1 ? '不足 0.1%' : percent.toFixed(1) + '%';
  return (
    '<div class="tally"><div>' + author(people[id]) +
    '<span title="' + esc(first + ' 至 ' + last) + '">' + esc(date(first) + ' — ' + date(last)) + '</span></div><b>' +
    count.toLocaleString('zh-CN') + ' <small>/ ' + row.total.toLocaleString('zh-CN') +
    ' 条</small></b><strong>' + ratio + '</strong><div class="measure"><i style="width:' +
    percent + '%"></i></div></div>'
  );
}
function affection(i) {
  const f = fates[i];
  const tale = archive.heroines[i], room = tale.room;
  const stats = f.ids.map((id) => fateTally(id, room)).join('');
  return (
    '<article class="judge river"><div class="jaNoteBody"><div>' +
    '<div class="panorama">' +
    f.ids
      .slice(0, 2)
      .map((id) => pic(id))
      .join('') +
    '<div><h3>' +
    f.peak +
    '</h3><div>' +
    f.line.split('，').join('，<wbr>') +
    '</div></div></div><p>' +
    esc(f.note) +
    '</p>' + (f.end ? '<p class="note">' + esc(f.end) + '</p>' : '') +
    '</div>' +
    (stats ? '<aside><div class="where">' + esc(f.peak) +
      '　·　此处原笺 / 本人全部原笺</div><div class="reckon">' + stats + '</div></aside>' : '') +
    '</div>' +
    (tale.coverId ? '' : JMRead.proof(f.refs.map(getRef))) +
    '<div class="refs">' +
    (tale.coverId ? '<button data-read="peak-' + room + '">再听一段 · ' +
      esc(tale.place) + '小志</button><button data-read="painting-' + tale.coverId + '">看画中另一件趣事 →</button>' :
    '<button data-scene="' +
    f.scene +
    '">' +
    (i === 3 ? '看五回同时落笔' : esc(stories[f.scene].title)) +
    ' ↗</button><button data-book="' +
    f.book +
    '">参《' +
    books[f.book].name +
    '》</button>') +
    f.ids
      .filter((id) => lessonFor(id))
      .map(
        (id) =>
          '<button data-lesson="' +
          id +
          '">随' +
          esc(people[id].title) +
          '习 · ' +
          esc(lessonFor(id).title) +
          '</button>'
      )
      .join('') +
    '</div>' +
    letterMenu(
      f.ids.filter((id) => archive.letters[id]),
      true
    ) +
    '</article>'
  );
}
// 别传依照已收录的席次翻阅。旧卷保留原先选作题签的那句话，新卷默认取第一则。
const letterSeats = Object.keys(archive.letters).map(Number);
const letterSamples = { 4: 2, 5: 2, 6: 2 };
function letterPlace(i) {
  const { refs } = JMRead.library().docs.get('letter-' + people[i].uid);
  const rooms = new Set(refs.map(q => q.rid || q.room));
  if (rooms.size === 1) return refs[0].rid ? JMTian.room(refs[0].rid) : refs[0].room;
  return (rooms.size === 2 ? '两' : hanNumber(rooms.size)) + '个直播间';
}
function letterIndex() {
  focusId = -1;
  openPane(letterMenu(letterSeats), '灯下别传', false, 'letters');
}
function letterMenu(ids, compact = false) {
  if (!ids.length) return '';
  const count = ids.reduce((n, i) => n + archive.letters[i].items.length, 0);
  const list = ids.map(i => {
    const {head, items} = archive.letters[i];
    const person = esc(people[i].title);
    const sample = getRef(items[letterSamples[i]]?.line || items[0].line).m;
    const subtitle = compact ? '灯下别传' : letterPlace(i);
    return (
      '<button data-letter="' + i + '" aria-haspopup="dialog">' + pic(i) +
      '<span class="letterTitle"><b>' + esc(head) + '</b><small>' + person +
        (subtitle ? ' · ' + esc(subtitle) : '') + '</small>' +
      '</span><span class="letterRead">读' + hanNumber(items.length) + '则' + icon('arrow') + '</span>' +
      (compact ? '' : '<span class="letterSample">' + esc(sample) + '</span>') + '</button>'
    );
  }).join('');
  return (
    '<section class="sidebook' + (compact ? ' compact' : '') + '">' +
    (compact ? '' :
      '<h3>' + fireLamp() + '灯下别传<small>' + hanNumber(ids.length) + '人' + hanNumber(count) + '则</small></h3>' +
      '<p>选一位门人，读他几次来访的趣事。</p>') +
    '<div>' + list + '</div></section>'
  );
}
function letterBook(i, replaceCurrent = false) {
  focusId = -1;
  const p = people[i], v = archive.letters[i];
  const room = letterPlace(i);
  const entry = (s, n) => {
    const line = getRef(s.line);
    return (
      '<article class="case"><h3><span>其' + numeral(n) + '</span>' + esc(s.title) + '</h3>' +
      quote(line, true) +
      '<p>' + esc(s.story) + '</p>' +
      '<p class="comment"><b>观微批曰</b>' + esc(s.end) + '</p>' +
      JMRead.letterProof(s, line) +
      '</article>'
    );
  };
  const next = letterSeats[(letterSeats.indexOf(i) + 1) % letterSeats.length];
  openPane(
    '<section class="chapter letters"><div class="dispatch">' + pic(i) +
      '<div><small>' + esc(room) + '</small><h2>' + esc(p.title) + ' · ' + esc(v.head) + '</h2>' +
      esc(v.poem).replace('，', '，<br>') + '</div></div><p>' + esc(v.intro) +
      '</p><small>引句照录，故事由观微添笔。</small>' +
      v.items.map(entry).join('') +
      '</section><div class="switch"><button data-person="' + i + '">← ' + esc(p.title) +
      '小传</button><button data-letter-index>别传目录</button>' +
      (next === i ? '' : '<button data-letter="' + next + '">再访' + esc(people[next].title) + ' →</button>') +
      '</div>',
    p.title + ' · 灯下别传',
    replaceCurrent,
    'letter-' + p.uid
  );
}

function tie(id) {
  const i = fates.findIndex((f) => f.ids.includes(id));
  return i === -1
    ? ''
    : '<button class="to" data-fate="' + (i + 1) + '">问情谱 · ' + fates[i].peak + icon('arrow') + '</button>';
}

function chart() {
  const inBranch = (name) => people.filter((p) => p.branch === name).map((p) => p.i);
  const cols = branches.slice(1).map((name) => [name, inBranch(name)]);
  return (
    '<div id="mountainMap"></div><section class="tree"><div class="trunk">' +
    inBranch('祖师').map(branch).join('') +
    '</div><div class="limbs">' +
    cols
      .map(([name, ids]) => '<section><h3>' + name + '</h3>' + ids.map(branch).join('') + '</section>')
      .join('') +
    '</div></section>' +
    '<section id="jmLore" aria-labelledby="jlTitle" tabindex="-1"></section>' +
    sectionTitle('杰门十约', '惊雷峰上一声响，听澜峰下已成章。两峰共用一间讲堂，戒律堂特添第七约。') +
    '<div class="vows">' +
    vows
      .map(
        ([name, text, a, b], i) =>
          '<article><b>第' +
          numeral(i) +
          '条</b><h3>' +
          name +
          '</h3><p>' +
          text +
          '</p>' +
          tagGroup([a, b]) +
          '</article>'
      )
      .join('') +
    '</div>'
  );
}
function volume(b) {
  return (
    '<button class="book" data-book="' +
    b.i +
    '" style="--ink:' +
    ['#214c47', '#2a374e', '#622e29', '#3c354a'][b.i % 4] +
    '"><span class="binding"></span><span class="leaf">第' +
    numeral(b.i) +
    '卷　/　' +
    b.school +
    '</span><strong>' +
    b.name +
    '</strong>' +
    poem(b.chant) +
    '<span class="bottom">开卷拆招 ' +
    icon('arrow') +
    '</span></button>'
  );
}
function bookView(id, replaceCurrent = false) {
  const b = books[id];
  focusId = -1;
  openPane(
    '<section class="chapter"><small>杰学十卷　/　第' +
      numeral(id) +
      '卷　·　' +
      b.school +
      '</small><h2>' +
      b.name +
      '</h2>' +
      poem(b.chant) +
      '<h3>拆招</h3><p>' +
      b.desc +
      '</p><h3>观微批曰</h3><p>' +
      b.back +
      '</p><h3>同门参悟</h3>' +
      tagGroup(b.cast) +
      '<div class="chapterLessons">' +
      lessons
        .filter((l) => l.book.i === b.i)
        .map(
          (l) =>
            '<button data-lesson="' +
            l.member.i +
            '"><span><small>随' +
            esc(l.member.title) +
            '习</small>' +
            esc(l.title) +
            '</span>' + icon('arrow') + '</button>'
        )
        .join('') +
      '</div>' +
      JMRead.proof(b.pages, {title:'本卷原笺', open:true}) +
      '</section><div class="switch"><button data-book="' +
      ((id + books.length - 1) % books.length) +
      '">← 上一卷</button><button data-shelf="4">全部秘籍</button><button data-book="' +
      ((id + 1) % books.length) +
      '">下一卷 →</button></div>',
    b.name,
    replaceCurrent,
    'book-' + (id + 1)
  );
}
function openRecord(i, replaceCurrent = false) {
  focusId = -1;
  // 在搜出的几回之间翻阅。由其它卷直达时，沿实录原序读下去。
  const hits = tab === 1 ? [...grid.querySelectorAll('.entry[data-story]')].map(el => +el.dataset.story) : [];
  const order = hits.includes(i) ? hits : stories.map(s => s.i);
  const pos = order.indexOf(i);
  const step = (n, text) => order[n] == null ? '<button disabled>' + text + '</button>' :
    '<button data-scene="' + order[n] + '" title="' + esc(stories[order[n]].title) + '">' + text + '</button>';
  const nav = order.length < 2 ? '' :
    '<nav class="switch recordNav" aria-label="翻阅实录">' + step(pos - 1, '← 上一回') +
      '<span>' + (order.length < stories.length ? '所选 ' : '') + (pos + 1) + ' / ' + order.length + '</span>' +
      step(pos + 1, '下一回 →') + '</nav>';
  openPane('<div class="excerpt">' + story(stories[i], true) + '</div>' + nav,
    '传功实录', replaceCurrent, 'record-' + (i + 1));
}
function story(s, full = false) {
  const key = 'record-' + (s.i + 1);
  const refs = JMRead.library().docs.get(key).refs;
  const rooms = new Set(refs.map(x => x.room)),
    days = new Set(refs.map(x => x.time.slice(5, 10))),
    multi = rooms.size > 1 || days.size > 1;
  if (!full) {
    const terms = jmTerms(field.value);
    // 先取命中的整句，跨句组合搜索则让读者看到匹配片段。原话仍按时间收在同一篇实录里。
    const matchesPart = line => terms.some(term => jmMatches(line, [term]));
    const hit = terms.length && (refs.find(q => jmMatches(q.search, terms)) || refs.find(q => matchesPart(q.search)));
    const first = hit || refs[0];
    const room = first.room + (rooms.size > 1 ? ' 等' + rooms.size + '处' : '');
    const date = first.time.slice(5, 10) + (!hit && days.size > 1 ? ' 至 ' + refs[refs.length - 1].time.slice(5, 10) : '');
    const lines = s.text.split(/\n+/);
    const lead = hit ? (people[hit.i]?.title || hit.guest) + '「' + hit.text + '」' :
      lines.find(line => matchesPart(norm(line).replaceAll(' ', ''))) || s.lead || lines[0];
    return '<article class="entry" data-story="' + s.i + '"><button data-read="' + key + '">' +
      '<span class="num">卷' + numeral(s.i) + '　·　' + JMRead.marked(date + '　' + room, terms) + '</span>' +
      '<strong>' + JMRead.marked(s.title, terms) + '</strong><span class="recordIntro">' +
      JMRead.marked(lead, terms, lead.length > 72) + '</span><span class="recordLink">读全篇 · ' +
      refs.length + ' 条原笺 ' + icon('arrow') + '</span></button></article>';
  }
  return (
    '<article class="entry" data-story="' + s.i + '"><div class="num">卷' +
    numeral(s.i) +
    '　·　' +
    (multi ? (days.size > 1 ? '几日旧事' : '同日两地') : esc(refs[0].time.slice(5, 10) + '　' + refs[0].room)) +
    '</div><h2>' +
    esc(s.title) +
    '</h2>' +
    s.text.split(/\n+/).map(line =>
      '<p' + (inkCited(line, refs) ? ' class="recordVoice"' : '') + '>' + esc(line) + '</p>'
    ).join('') +
    JMRead.proof(refs, {className:'jrRecord', open:true}) + JMRead.continuation(key) + '</article>'
  );
}
const state = tabs.map(() => ({ f: 0, q: '' }));
const rankPages = [
  ['rank', '风云擂台'],
  ['rank-ten', '镇宗十句'],
  ['rank-love', '问情榜'],
  ['rank-teach', '传功榜']
];
const filters = [
  groups,
  ['全部实录', '同场接招', '跨场对照', '宗主出场'],
  ['全阁', '杰哥', '门人', '转引', '有点评'],
  [],
  ['全部秘籍', '情门', '身法', '心法', '号令'],
  [],
  rankPages.map(([, name]) => name),
  [],
  []
];
const isCross = (s) => new Set(s.parts.map((q) => q.t.slice(0, 10) + q.r)).size > 1;
function candidates(t, k) {
  if (t === 0) return people.filter((p) => !k || p.g === k);
  if (t === 1) return stories.filter((s) => [true, !isCross(s), isCross(s), s.parts.some((q) => q.p.i === 0)][k]);
  if (t === 2)
    return qs.filter(
      (q) => [true, q.p.i === 0 && q.type === '本人弹幕', q.p.i !== 0 && q.type === '本人弹幕', q.type === '水友转引', !!q.gloss][k]
    );
  if (t === 4) return books.filter((b) => !k || b.school === filters[4][k]);
  if (t === 6) return [JMDouBang.boards, ten, ten.slice(0, 3), votes][k];
  return [];
}
function controls() {
  $('.toolbar').hidden = !filters[tab].length;
  $('#finder').hidden = tab === 6;
  window.JMQuotes?.setup();
  $('#filters').innerHTML = filters[tab]
    .map(
      (o, k) =>
        '<button data-filter="' +
        k +
        '" aria-pressed="' +
        (filter === k) +
        '">' +
        o +
        '<span>' +
        candidates(tab, k).length +
        '</span></button>'
    )
    .join('');
  field.placeholder =
    [
      '搜门人、别名或 UID',
      '搜人物、房间、故事',
      '搜原笺、人物、房间、点评',
      '',
      '搜秘籍、口诀、原笺',
      '',
      '',
      ''
    ][tab] || '';
  field.setAttribute('aria-label', tabs[tab] + '搜索');
  all('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.tab === tab));
}
function render() {
  $('#results').textContent = '';
  showHandnote();

  grid.className = ['gallery', 'stories', 'quotes', 'diagram', 'library', 'trial', 'rankings', 'fates', 'arts'][
    tab
  ];
  if (tab === 8) {
    renderArts();
    return;
  }
  if (tab === 7) {
    grid.innerHTML = JMAlbums.picker(filter) + JMAlbums.index(filter);
    JMAlbums.bindPicker();
    return;
  }
  if (tab === 3) {
    grid.innerHTML = chart();
    renderMountains();
    return;
  }
  if (tab === 5) {
    quiz();
    return;
  }
  if (tab === 6) {
    if (window.JMTian?.extra()) return JMTian.mount(grid);
    grid.innerHTML = filter ? ranking() : '';
    if (!filter) JMDouBang.mount(grid);
    return;
  }
  const query = jmTerms(field.value),
    match = (s) => jmMatches(norm(s).replaceAll(' ', ''), query);
  const text = (q) => q.p.words + ' ' + q.t + ' ' + q.r + ' ' + q.m;
  const rosterQuery = norm(field.value).replaceAll(' ', '');
  const rosterNames = jmAliases.get(rosterQuery) || [rosterQuery];
  const exactMatch = (p) =>
    [
      p.title,
      p.dao,
      p.n,
      p.uid,
      p.honor,
      p.mountain,
      p.mountain && p.mountain + '主',
      ...p.former,
      ...(realmFor(p.i) ? [realmFor(p.i).peak, realmFor(p.i).lady, ...realmFor(p.i).aliases.split(' ')] : [])
    ].some((label) => label && rosterNames.includes(norm(label).replaceAll(' ', '')));
  const precise = tab === 0 && rosterQuery && people.some(exactMatch);
  const rows = candidates(tab, filter);
  if (tab === 2 && window.JMQuotes) return JMQuotes.report(filter, rows, query);
  const items = rows.filter((x) => {
    if (precise) return exactMatch(x);
    if (tab === 1) {
      const refs = JMRead.library().docs.get('record-' + (x.i + 1)).refs;
      return jmMatches([jmFields([x.title, x.lead, x.text]), ...refs.map(q => q.search)].join('\n'), query);
    }
    return match(
      tab === 0
        ? [
            x.words,
            // 房间关联只在门人名录生效，避免温华在别处的每句话也被计入子墨楼。
            x.i === 0 ? '白毛 国民大舅哥 白发台 英子' : '',
            x.uid === '51542735' ? '暖子的小狗' : '',
            window.JMArt?.words(x.i),
            x.poem?.replaceAll('/', ''),
            x.chant?.replaceAll('/', ''),
            x.story,
            x.legend,
            ...(archive.tales[x.i] || []).slice(0, 4),
            realmFor(x.i)?.peak,
            realmFor(x.i)?.lady,
            realmFor(x.i)?.aliases,
            lessonFor(x.i)?.title
          ].join(' ')
        : tab === 2
          ? [text(x), x.gloss?.term, x.gloss?.note].join(' ')
          : [x.name, x.desc, x.back, x.chant, x.chant?.replaceAll('/', ''), ...x.pages.map(text)].join(' ')
    );
  });
  if (tab === 0) showing = items;

  grid.innerHTML = items.map((x) => [card, story, quote, null, volume][tab](x)).join('');
  if (tab === 1) window.JMGuide?.contents(items);
  if (tab === 0 && !filter && !rosterQuery) grid.insertAdjacentHTML('beforeend', nightAd());
  $('#results').innerHTML =
    items.length && !field.value.trim()
      ? ''
      : (items.length
          ? '找到 ' + items.length + [' 位门人', ' 段实录', ' 条原笺', '', ' 卷秘籍'][tab]
          : '没找到匹配的' + ['门人', '实录', '', '', '秘籍'][tab]) + '　<button data-reset>清除筛选</button>' +
        (!items.length && field.value.trim() ? '<button data-browse-query>去全站搜 →</button>' : '');
}
const parts = [
  '门人名录',
  hanNumber(stories.length) + '回',
  hanNumber(qs.length) + '条',
  hanNumber(people.length) + '人',
  hanNumber(books.length) + '卷',
  '四卷',
  '掌卷',
  hanNumber(fates.length) + '卷',
  '雅集'
];
const summaries = [
  '',
  '按人名、房间或原笺找故事',
  '查原笺、日期和出处',
  '认门人、访山头，顺路看一场同游',
  '从一句原话，读懂一招心法',
  '四卷八十问，只考杰哥',
  '读邸报、查榜单、看同游',
  '按主播找故事和插画',
  '听一首曲，翻一幅画'
];
function switchTab(n, scroll = true, section) {
  if (tab === 8 && n !== 8) stopSongs();
  if (tab === 7 && (n !== 7 || (section && section !== JMAlbums.shelfRoute(filter)))) JMAlbums.rememberPicker();
  state[tab] = { q: field.value, f: filter };
  tab = n;
  $('.hero').hidden = n !== 0;
  $('.chapterHead').hidden = !n;
  $('#partName').textContent = tabs[n];
  $('#part').textContent = parts[n];
  $('#partNote').textContent = summaries[n];
  document.body.dataset.page = n;
  if (!n) jmShowHomeArt();
  filter = state[n].f;
  field.value = state[n].q;
  if (n === 7 && section) filter = JMAlbums.shelfIndex(section);
  document.title = '杰门群英录 2.0 · ' + tabs[n];
  if (n === 7 && filter) document.title = JMAlbums.host(filter-1) + '的画册 · 问情谱｜杰门';
  if (n === 6) {
    // 从主导航回来沿用上次所选榜单，目录和分享的明确地址优先。
    section ||= rankPages[filter][0];
    const rank = rankPages.findIndex(([key]) => key === section);
    if (rank >= 0) filter = rank;
  }
  window.JMTian?.setup(section);
  controls();
  const desk = $('#nightDesk');
  desk.hidden = tab !== 1;
  desk.replaceChildren();
  if (tab !== 4) lecture.replaceChildren();
  if (n === 6 && window.JMTian?.extra()) $('.toolbar').hidden = true;
  render();
  $('#filters').scrollLeft = 0;
  if (scroll) {
    window.scrollTo(0, 0);
    $('#shelf').focus({ preventScroll: true });
  }
  window.JMGuide?.section(n);
  const realm = n === 3 && JMRealm.match(section);
  if (realm) JMRealm.visit(realm);
  const place = n === 3 && JMLore.match(section);
  if (place) JMLore.visit(place.i);
  else window.JMNav?.tab(n, section);
}
// 同游的入口按读法分组，人数、画数和篇数各用自己的单位。
function profileFold(name, count, content, cls = '') {
  return '<details class="jrAlso jmFold ' + cls + '"><summary>' + esc(name) +
    '<small>' + esc(count) + '</small></summary>' + content + '</details>';
}
function companions(p) {
  const photos = archive.companions.filter(item => item.uids.includes(String(p.uid)));
  const scenes = stories.filter((s) => s.parts.some((q) => q.p.i === p.i)),
    links = books.filter((b) => b.cast.includes(p.i));
  const peers = [
    ...new Set(
      [
        ...scenes.flatMap((s) => s.parts.map((q) => q.p.i)),
        ...(p.i === 14 ? [16] : p.i === 16 ? [14] : []),
        ...vows.filter((v) => v.slice(2).includes(p.i)).flatMap((v) => v.slice(2)),
        ...links.flatMap((b) => b.cast),
        ...photos.flatMap(item => item.uids.map(uid => memberByUid(uid).i))
      ].filter((x) => x !== p.i)
    )
  ];
  const cards = photos.map(item =>
    `<button class="familyLink" data-read="photo-${item.id}">
      <img loading="lazy" alt="" src="${esc(jmAsset('previews/companions/' + item.id + '-240.webp'))}">
      <span><small>同门合影 · ${esc(photoNames(item))}</small>${esc(item.title)}</span>${icon('arrow')}
    </button>`).join('');
  return peers.length ? profileFold('同门往来', peers.length + ' 人', cards + tagGroup(peers), 'jmPeers') : '';
}
function life(p) {
  const lesson = lessonFor(p.i);
  const verses =
    (p.poem
      ? '<div class="ode">' +
        pic(p.i) +
        '<div><small>题　' +
        esc(p.dao && p.dao !== '待定' ? p.dao : p.title) +
        '</small>' +
        poem(p.poem) +
        '</div></div>'
      : '') +
    (p.chant
      ? '<div class="sutra"><h3>' +
        (p.gong ? '《' + esc(p.gong) + '》 · ' : '') +
        '心诀</h3>' +
        poem(p.chant) +
        '</div>'
      : '');
  return (
    (verses ? '<div class="profilePoetry">' + verses + '</div>' : '') +
    (lesson
      ? '<div class="lessonHint"><b>祖师手札</b><blockquote>' +
        esc(lesson.master.m) +
        '</blockquote><button class="to" data-lesson="' +
        p.i +
        '">同读第' +
        numeral(lesson.index) +
        '课 · ' +
        esc(lesson.title) +
        icon('arrow') + '</button></div>'
      : '')
  );
}
function memberByUid(uid) {
  return people.find(p => String(p.uid) === uid);
}
function photoNames(photo) {
  return photo.uids.map(uid => memberByUid(uid).title).join('、');
}
function photograph(id) {
  focusId = -1;
  // 海报每排最多七人。屏幕按席次分组，同一组的续排接在原排后面。
  const groups = new Map();
  for (const [label, name, members] of archive.rows) {
    if (!groups.has(name)) groups.set(name, {label, seats:[]});
    groups.get(name).seats.push(...members);
  }
  const rows = [...groups].map(([name, {label, seats}]) =>
    `<section class="seats" aria-label="${esc(name)}">
      <h3><b>${esc(label)}</b>${esc(name)}</h3>
      <div class="familyFaces">${seats.map(i =>
        `<button data-person="${i}" aria-label="读${esc(people[i].title)}小传">${pic(i)}<span>${esc(people[i].title)}</span></button>`
      ).join('')}</div>
    </section>`
  ).join('');
  const albums = { pairs: archive.companions.map(item => ({
    ...item, seats: photoNames(item), file: 'assets/companions/' + item.id + '.webp',
    preview: 'previews/companions/' + item.id + '-920.webp', mini: 'previews/companions/' + item.id + '-240.webp'
  })), history: [
    {
      id: 'winter', title: '冬夜新席', seats: '五人同框', file: 'assets/冬夜新席.webp', preview: 'assets/冬夜新席-小.webp',
      alt: '苏州哥、帅宝、苏少、隐灾、充电宝并坐山门',
      note: '苏少拨了三遍算盘。明明只添了四双筷子，怎么还得多备一碟鱼？'
    },
    {
      id: 'founders', title: '开山旧影', seats: '初代十七人', file: 'assets/合影.webp',
      alt: '杰哥手捧长卷，初代十七人在月下山巅合影',
      note: '十七人排好了座次。抬头一看，明月也在后排。'
    }
  ]};
  const selected = Object.keys(albums).find(key => albums[key].some(photo => photo.id === id));
  const poster = jmAsset('杰门群英录_合影.png');
  openPane(
    `<div class="family">
      <div class="familyBar" role="group" aria-label="群像浏览">
        <button aria-pressed="true" aria-controls="familySeats">门人席次</button>
        ${albums.pairs.length ? '<button data-album="pairs" aria-pressed="false" aria-controls="familyPhotos">同门合影</button>' : ''}
        <button data-album="history" aria-pressed="false" aria-controls="familyPhotos">历次合影</button>
        <a href="${esc(poster)}" target="_blank" rel="noopener" aria-label="看原图 · 群像海报">群像海报 ↗</a>
      </div>
      <div id="familySeats"${selected ? ' hidden' : ''}>${rows}</div>
      <div id="familyPhotos" hidden>
        <figure aria-live="polite">
          <div class="familyPrint">
            <div class="groupFrame"><button class="ensemble" aria-pressed="false" aria-label="放大合影"></button></div>
            <span aria-hidden="true">放大</span>
          </div>
          <figcaption></figcaption>
        </figure>
        <div class="familyPrints" role="group" aria-label="选一幅合影"></div>
      </div>
    </div>`,
    '门人群像', false, selected ? 'photo-' + id : 'photo'
  );
  const bar = inner.querySelector('.familyBar');
  const original = bar.querySelector('a');
  const album = inner.querySelector('#familyPhotos');
  const prints = album.querySelector('.familyPrints');
  const frame = album.querySelector('.groupFrame');
  const zoom = frame.querySelector('button');
  const positions = { pairs: 0, history: 0 };
  let photos, picks, current;
  function magnify(on) {
    if (on) zoom.querySelector('img').src = original.href;
    zoom.setAttribute('aria-pressed', on);
    zoom.setAttribute('aria-label', on ? '还原合影' : '放大合影');
    album.querySelector('.familyPrint span').textContent = on ? '还原' : '放大';
    frame.scrollLeft = on ? (frame.scrollWidth - frame.clientWidth) / 2 : 0;
    frame.scrollTop = on ? (frame.scrollHeight - frame.clientHeight) / 2 : 0;
  }
  function showPrint(photo) {
    // 直接在旧图上换 src 时，慢网会把上一对门人留在新题签上。先复用选片栏的小图。
    const image = new Image();
    const small = photo.mini ? picks[current].querySelector('img').src : '';
    const preview = jmAsset(photo.preview || photo.file);
    if (small) {
      image.style.aspectRatio = 'auto 3 / 2';
      image.style.background = `center / contain no-repeat url("${small}")`;
      image.style.color = 'transparent';
    }
    image.alt = photo.alt;
    image.onload = () => {
      image.style.background = '';
      image.style.color = '';
      image.classList.add('ready');
    };
    image.onerror = () => {
      if (!image.isConnected) return;
      if (photo.preview && image.src === original.href) image.src = preview;
      else if (small && image.src !== small) image.src = small;
      else image.style.color = '';
    };
    image.src = preview;
    zoom.replaceChildren(image);
  }
  function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    positions[album.dataset.album] = current;
    const photo = photos[current];
    original.href = jmAsset(photo.file);
    original.textContent = '看原图 ↗';
    original.setAttribute('aria-label', '看原图 · ' + photo.title);
    showPrint(photo);
    const caption = album.querySelector('figcaption');
    caption.textContent = photo.note;
    if (photo.story) {
      const links = photo.uids.map(uid =>
        `<button data-read="member-${uid}">${esc(memberByUid(uid).title)}</button>`).join('');
      caption.insertAdjacentHTML('afterbegin', `<div class="familyStory"><b>${esc(photo.title)}</b>${links}
        <button data-read="${photo.story}">读这段故事${icon('arrow')}</button></div>`);
    }
    picks.forEach((button, i) => button.setAttribute('aria-pressed', i === current));
    magnify(false);
    JMNav.panel('photo-' + photo.id, true);
  }
  prints.onclick = event => {
    const button = event.target.closest('[data-family-photo]');
    if (button) showPhoto(+button.dataset.familyPhoto);
  };
  zoom.onclick = () => magnify(zoom.getAttribute('aria-pressed') !== 'true');
  album.onkeydown = e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    if (e.target !== zoom && !picks.includes(e.target)) return;
    if (e.target === zoom && zoom.getAttribute('aria-pressed') === 'true') return;
    e.preventDefault();
    e.stopPropagation();
    showPhoto(current + (e.key === 'ArrowLeft' ? -1 : 1));
    if (picks.includes(e.target)) picks[current].focus({ preventScroll: true });
  };
  // 放大后保留原生拖动，只有整幅可见时才横滑换画。
  let start;
  frame.addEventListener('touchstart', e => {
    start = e.touches.length === 1 && zoom.getAttribute('aria-pressed') === 'false' ? e.touches[0] : null;
  }, { passive: true });
  frame.addEventListener('touchend', e => {
    const from = start;
    start = null;
    if (!from || e.touches.length || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - from.clientX;
    const dy = e.changedTouches[0].clientY - from.clientY;
    if (Math.abs(dx) < 40 || Math.abs(dx) < 1.4 * Math.abs(dy)) return;
    if (e.cancelable) e.preventDefault();
    showPhoto(current + (dx < 0 ? 1 : -1));
  }, { passive: false });
  function switchAlbum(key) {
    for (const button of bar.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', button.dataset.album === key);
    }
    inner.querySelector('#familySeats').hidden = !!key;
    album.hidden = !key;
    if (album.hidden) {
      original.href = poster;
      original.textContent = '群像海报 ↗';
      original.setAttribute('aria-label', '看原图 · 群像海报');
      JMNav.panel('photo', true);
    } else {
      album.dataset.album = key;
      photos = albums[key];
      prints.innerHTML = photos.map((photo, i) => `<button data-family-photo="${i}" aria-label="${esc(photo.title + ' · ' + photo.seats)}">
        <img loading="lazy" decoding="async" src="${esc(jmAsset(photo.mini || photo.preview || photo.file))}" alt="">
        <span>${esc(photo.title)}<small>${esc(photo.seats)}</small></span>
      </button>`).join('');
      picks = [...prints.children];
      showPhoto(positions[key]);
    }
    inner.scrollTop = 0;
  }
  bar.onclick = event => {
    const next = event.target.closest('button');
    if (next && next.getAttribute('aria-pressed') !== 'true') switchAlbum(next.dataset.album);
  };
  if (selected) {
    positions[selected] = albums[selected].findIndex(photo => photo.id === id);
    switchAlbum(selected);
  }
}
// 试炼只取杰哥本人的原笺。接话题的四个选项也都从原笺读取。
function trialItem(kind, ask, answers, refs, note, extra = {}) {
  return { kind, ask, answers, refs, note, ...extra };
}
function nextLine(kind, ask, choices, refs, note) {
  return trialItem(kind, ask, choices.map(key => getRef(key).m), refs, note, { cue: refs[0], choices });
}
const gates = [
  ['叩山门', '补全名句', '山门听客', '一句话留半句，看你能不能接上。', '杰哥刚写了个「某」字，你已经替他收好了笔。'],
  ['点咖啡', '认出咖啡梗', '无名掌柜', '这张单子，最难填的是落款。', '请你看店，账本上那一个「又」字可千万别漏了。'],
  ['学隐身', '听他自报行踪', '巡夜使', '人藏起来了，话还在往外冒。', '你已经会找杰哥了。只管等他自己开口。'],
  ['听门铃', '辨认小狗暗号', '司铃使', '铃铛还没响，门外倒先有了动静。', '恭喜出师，今夜山门的铜铃可以歇了。'],
  ['开讲堂', '猜他的神回复', '开山弟子', '连唐诗也能让他说出新花样。', '杰哥说要隐身监考。你一进门，就听见他问你考得怎么样。']
];
const regularBook = [
  trialItem('某字诀', '杰哥叹自己没运气。他把好运都花在哪儿了？',
    ['遇到某个人', '抢到最后一杯咖啡', '抽到一个火箭', '排上了榜一'], ['0-222', '0-223'],
    '运气的去向交代得清清楚楚。到了收件人这一栏，只肯写个「某」。'),
  trialItem('填半句', '「谁送的不重要」，杰哥紧接着把什么摆在了第一位？',
    ['开心', '排面', '口味', '价钱'], ['0-1525'],
    '这张单子最难填的是送礼人，最好填的是心愿。',
    { source: 'painting-39' }),
  trialItem('补全原话', '杰哥劝人「你不用成为其他人」。接下来，他又说了两个「你」。是哪一句？',
    ['你只是你自己', '你还有你的明天', '你得相信你自己', '你有你的小脾气'], ['0-29'],
    '前半句替人卸了担子，后半句连功课也免了。',
    { source: 'thread-care' }),
  trialItem('镜头一转', '「bingo 看看风景」，杰哥还请英梓看看谁？',
    ['自己', '榜一', '杰哥', '路人'], ['0-1204'],
    '镜头转了一圈，末了还是要照见自己。'),
  trialItem('并肩走', '说起从头再来，杰哥在前面添了哪两个字，把自己也算进去了？',
    ['我们', '你们', '大家', '下次'], ['0-412'],
    '只写「加油」，他可以站在岸上喊。写了「我们」，橹就得一人摇一边。'),
  trialItem('小卖部', '杰哥在小卖部打完招呼，紧跟着就下单。哪一行是他亲手写的？',
    ['hi牛姐 咖啡给英子一杯', 'hi牛姐 咖啡给我一杯', 'hi牛姐 给英子一杯奶茶', 'hi牛姐 两杯咖啡打包'], ['0-94'],
    '进门先打招呼，下一句连单都点好了。',
    { source: 'painting-33' }),
  trialItem('匿名落款', '杰哥不肯在咖啡单上签名，倒肯在落款里认领哪桩事？',
    ['昨晚惹她生气', '昨晚忘了打卡', '昨晚睡着了', '昨晚唱跑了调'], ['0-308'],
    '别人匿名是怕被认出来。杰哥匿名，先交代昨晚犯的事。',
    { source: 'record-8' }),
  trialItem('昨日重现', '昨天落款是「昨晚惹她生气的水友」。今天杰哥只加一个字，就把前情也续上了。哪个字？',
    ['又', '没', '敢', '怕'], ['0-308', '0-372'],
    '一个「又」字，上一杯有了下集。',
    { source: 'painting-46' }),
  trialItem('礼尚往来', '「我请你喝咖啡」，杰哥替对方挑的回礼是什么？',
    ['奶茶', '果汁', '可乐', '咖啡'], ['0-96'],
    '连回礼都替人点好。两杯若真摆在一起，刚好一人一杯。',
    { source: 'painting-1' }),
  trialItem('开山立派', '本来只是自己点咖啡，后来满屏都在点。最先犯嘀咕的杰哥说了什么？',
    ['怎么都开始送咖啡了', '怎么都不加糖了', '怎么都记我账上了', '怎么都不喝奶茶了'], ['0-1541'],
    '好好的一个人情，怎么开成了连锁店？',
    { source: 'record-25' }),
  trialItem('隐身第一式', '「我隐身出去一躺」，杰哥还没走远，就把自己的位置报了出来。他在哪儿？',
    ['直播间', '小卖部', '车站', '练习室'], ['0-197'],
    '藏得住进场提示，藏不住自己那一句「我在直播间」。'),
  trialItem('当场现形', '隐身还被认出来了。杰哥本人是哪句反应？',
    ['我隐身你都知道我在', '我进来你都没发现', '隐身还要排队吗', '我什么时候来的'], ['0-554'],
    '对方也许还在猜。这条一发，杰哥亲自把答案交了。'),
  trialItem('举手作证', '杰哥想证明贵宾能隐身。他举了谁当例子？',
    ['他自己', '隔壁榜一', '房管', '主播'], ['0-111946'],
    '「比如我」后面还举了手。隐身示范到此结束。'),
  trialItem('主动退场', '杰哥说「算了 我也懒得隐身了」。这回他打算怎么应付喷子？',
    ['让喷子喷去吧', '一个个解释清楚', '假装自己掉线', '再开个小号'], ['0-800'],
    '宣布收功也要大大方方，免得有人以为他还在藏。'),
  trialItem('告辞两遍', '杰哥说「我走了」，十来秒后又说一遍。这回临走还叮嘱了什么？',
    ['你慢慢跳', '你慢慢吃', '你早点睡', '你别回头'], ['0-491', '0-492'],
    '她慢慢跳，他慢慢走。连告辞都分两趟。'),
  trialItem('改个名号', '杰哥说要把玩笑开到极致，打算给自己改个什么名字？',
    ['英梓的小狗', '英梓的榜一', '英梓的闹钟', '英梓的房管'], ['0-20'],
    '「我改个id吧」还像在商量，后面连新名牌都写好了。',
    { source: 'painting-18' }),
  trialItem('听声落款', '「主人晚安」后面，杰哥给自己盖了哪枚声音做的印？',
    ['汪汪汪', '喵喵喵', '啾啾啾', '咩咩咩'], ['0-90'],
    '两字称呼，两字道别，末了三声自报家门。'),
  trialItem('今日份额', '杰哥说今天的鱼翅到预定额度了。他给明天留的四个字是什么？',
    ['明天继续', '明天再说', '下次一定', '到此为止'], ['0-232'],
    '今日限额管得住今日。过了子时，那就是另一笔账了。',
    { source: 'painting-41' }),
  trialItem('小狗心事', '「i播成长了」，杰哥替小狗报了个什么心情？',
    ['很欣慰', '很失落', '很紧张', '很惭愧'], ['0-74'],
    '听着像老父亲看成绩单。读到最后三声，才知道家长是哪位。'),
  trialItem('求援暗号', '杰哥中了「魅惑」，把直播间当成了游戏队伍。他喊人来干什么？',
    ['驱散一下', '再加一层', '开个传送', '帮忙打野'], ['0-56'],
    '说的是中了魅惑，求的是队友解控。至于舍不舍得解，他没说。'),
  trialItem('四字禁令', '听着挺凶，细看倒像在哄人。杰哥说的是「不许」什么？',
    ['叹气', '下播', '隐身', '认输'], ['0-460'],
    '这道禁令只有四个字，读到最后两个，声音自然就轻了。'),
  trialItem('统一翻译', '轮到杰哥替大伙儿「统一翻译」。千言万语缩成哪一句？',
    ['姐姐 想你了', '姐姐 看这里', '姐姐 该醒了', '姐姐 我先走了'], ['0-110961'],
    '「姐姐」喊得清清楚楚，偏偏把谁在想省了。'),
  trialItem('古诗新解', '李白乘舟将欲行。按杰哥的直播间版《赠汪伦》，岸上的汪伦得排什么位置？',
    ['榜一大哥', '头号房管', '首席黑粉', '连麦嘉宾'], ['0-100789'],
    '桃花潭水深千尺，不及汪伦榜上那一格。'),
  trialItem('练习生往事', '团播一练起来，杰哥说练习生都练成了什么生？',
    ['体育生', '医学生', '研究生', '复读生'], ['0-116876'],
    '前半句还在选秀，后半句已经开始体测。末尾那滴泪算训练心得。'),
  trialItem('祖师出山', '眼看「Jered家族」都有了，杰哥觉得自己真该去做什么了？',
    ['做主播', '开咖啡店', '办培训班', '去当导演'], ['0-1194'],
    '别人先开播，再攒粉丝。杰哥一觉醒来，家族先到了。')
];
const secondGates = [
  ['差一个字', '对读两次落笔', '灯下校书郎', '同一句话，他隔几天会怎么写？', '两次相遇只差一字。名字那一栏，还请照旧空着。'],
  ['重开账本', '核对赌注与订单', '铁算盘', '先把赌注看清，再听他心疼什么。', '账目已清，唯独咖啡还欠一句「喝到了」。'],
  ['现身说法', '识破隐身术', '照影使', '看他怎样把隐身说得人尽皆知。', '隐身的人亲自出面，给你颁了这块令牌。'],
  ['温柔几时休', '找出前后照应', '回灯人', '把狠话和夜里的叮嘱摆在一起读。', '原来有些开关，得等过了午夜再查一遍。'],
  ['翻案收卷', '拼回整段故事', '执卷人', '从考场到饭桌，末了回到那句「我们」。', '最后一盏灯留给阅卷的杰哥。']
];
const secondBook = [
  trialItem('一字之差', '同一句「某个人」，杰哥先写「我的运都用在遇到某个人了」。隔两天再写，哪处变了？',
    ['用在 → 用来', '我的 → 所有', '遇到 → 碰到', '某个人 → 一个人'], ['0-117519', '0-223'],
    '运的用法改了，人的名字还是没写。'),
  trialItem('辨真迹', '都是在劝人别叹气。十二月十四日那条比十八日那条，偏偏多了哪个字？',
    ['了', '再', '呀', '啊'], ['0-117501', '0-460'],
    '先是「不许叹气了」，再是「不许叹气」。少了一个字，口气倒更像一道命令。'),
  trialItem('两张存单', '二十一日杰哥写「存着吧」。过了两天，他在同一家小卖部给这句话添了一个字。多交代了什么？',
    ['由谁来存', '到底存几杯', '要存到哪天', '留给谁喝'], ['jm1-20261221134106', 'jm1-20261223155839'],
    '多出来的「我」把存的人领走了。至于喝的人，单凭这两句还不能定。',
    { source: 'painting-33' }),
  trialItem('识破暗号', '杰哥解释为啥要隐身，连送礼用的「鱼翅」也偷偷换了个字。他打的是哪一版？',
    ['因为不隐身 英翅就外流了', '因为不隐身 鱼翅就外流了', '因为不隐身 英翅就飞走了', '因为一隐身 英翅就外流了'], ['0-110492'],
    '只换了一个「英」，这笔鱼翅就好像有了专门的去处。'),
  trialItem('排笺归时', '运气和鱼翅都快见底了。那晚杰哥先算哪笔账？把三条原笺排好。',
    null, ['0-222', '0-223', '0-232'],
    '运气用光了，鱼翅也到额度了。只有「明天继续」还宽裕。'),
  trialItem('赌约初稿', '同样是一分钟上四层。杰哥第一次开价，写在「失败你给我点杯咖啡」前面的筹码是什么？',
    ['钻粉', '火箭', '飞船', '超帝'], ['0-107255'],
    '这会儿还写着钻粉。再翻一张笺，赌注就要升空了。'),
  trialItem('赌约改稿', '杰哥把筹码换成「1个火箭」。再看赌约的后半截，他把咖啡写成了哪种算法？',
    ['输了咖啡+1', '赢了咖啡+1', '输了咖啡翻倍', '输了咖啡清零'], ['0-107263'],
    '上半句用火箭计价，下半句的单位还是杯。'),
  trialItem('大宗买卖', '把杰哥十月的赌约摊在一起，看到「半年咖啡」这四个字，对面该摆哪一样？',
    ['飞船', '火箭', '钻粉', '绿钻'], ['0-109510'],
    '咖啡点到一定境界，就从按杯算变成按半年算了。'),
  trialItem('账房复核', '两次「hi牛姐 咖啡给英子一杯」后，杰哥又提到奶茶。只按他的原话，哪一项能入账？',
    ['提过让对方回请奶茶', '收到了两杯奶茶', '付了两次咖啡钱', '对方只喝了一杯'], ['0-94', '0-95', '0-96'],
    '两次点单的话，一次回请的提议。柜台没把收据夹进原笺。',
    { source: 'painting-33' }),
  trialItem('排笺归时', '十月那回赌约从开价到改价，最后只剩一句心疼。替杰哥把三页账本装订好。',
    null, ['0-107255', '0-107263', '0-107295'],
    '钻粉换成火箭，赌注越抬越高。末了他只心疼没喝到的咖啡。'),
  nextLine('接一句真话', '才说完「我在」，杰哥又给自己的隐身术报了个强度。接哪句？',
    ['0-103673', '0-554', '0-800', '0-111946'], ['0-103672', '0-103673'],
    '亲自出面，证明自己一直在躲。还特地给隐身加了个「高强度」。'),
  trialItem('无声胜有声', '杰哥举手拿自己示范隐身。下一条没打字，哪个表情才是他的收尾？',
    ['🤫', '🙈', '🤐', '🫣'], ['0-111946', '0-111947'],
    '第一条把自己供了出来，第二条才想起要保密。'),
  trialItem('找出改口', '杰哥第一次说「不隐身了」，后面还提到有人在开玩笑。他再说一遍，句首先添了什么？',
    ['我说', '算了', '其实', '好了'], ['0-786', '0-787'],
    '四个字没让人听清，再说一次，先给自己加个引号。',
    { source: 'record-11' }),
  trialItem('原话配场面', '杰哥有时想藏，有时又自己关掉了隐身。把三句话配回各自的情境。',
    null, ['0-554', '0-800', '0-764'],
    '一回惊讶，一回懒得再躲，还有一回把开关研究成了操作手册。',
    { pairs: ['被人认出来', '嫌躲着太麻烦', '隐身影响了扣分'] }),
  trialItem('排笺归时', '午后他宣布现身，怕人没听清又强调一次。到傍晚，连喷子也顾不上了。按先后排好。',
    null, ['0-786', '0-787', '0-800'],
    '从「不隐身了」到「我说 我不隐身了」，最后索性「让喷子喷去吧」。'),
  trialItem('反复叮咛', '杰哥把「我们 从头再来」连说两回。第二回多出的安慰放在哪儿？',
    ['句首加「没事的」', '句尾加「别担心」', '句首加「别急」', '句尾加「我在」'], ['0-412', '0-413'],
    '同一句话，他又递回来一次。这一次，先把人接稳。'),
  trialItem('开饭时辰', '上回说「看你吃饭是一种享受」。这回杰哥把看吃饭排进了日程，说「接下来是」什么？',
    ['享受时间', '享受时光', '幸福时间', '幸福时光'], ['0-117706', '0-119363'],
    '一次说「是一种享受」，另一次索性单给这段时间取了名字。'),
  trialItem('隔日回声', '「别忘了 我让你翻转摄像头的……」杰哥隔天又提起镜头。他惦记着哪件事？',
    ['转镜头的用意', '手机的角度', '画面的清晰度', '开播的时间'], ['0-1203', '0-1403'],
    '前一晚，他把「意思」说给她听。隔天再提，写成了「意义」。'),
  nextLine('隔日再读', '到了十二月二十三日，杰哥又说起风景。这回他劝人怎么做？',
    ['0-1736', '0-793', '0-1403', '0-119216'], ['0-790', '0-1736'],
    '先问「风景好 心情不好怎么办？」隔了几天，还是请人停下来看看。算不算答案，留给看风景的人。'),
  trialItem('排笺归时', '杰哥说以后不再温柔。过了午夜，再看这句话还算不算数？请按先后排好。',
    null, ['0-1077', '0-118726', '0-1203', '0-1204'],
    '说好关掉温柔模式，没过多久，连风景该怎么看都讲了两遍。'),
  trialItem('考官翻车', '杰哥说对方故意答错几题，是心疼他。后来他又惊呼「坏了」，最后一句透露了什么？',
    ['她好像前35', '她已经交了白卷', '她根本没去考试', '她已经稳拿第一'], ['jm1-20261029233451', 'jm1-20261029233647', 'jm1-20261029233652'],
    '「好像」也得算进去。他当时是在估名次，没给人发成绩单。'),
  trialItem('配回原句', '先看左半句的意思，再把杰哥亲手敲的句尾配回去。',
    null, ['jm1-20261029233451', 'jm1-20261029233525', 'jm1-20261029233414'],
    '嘴上说懂她，手上已经要调卷了。',
    { pairs: ['故意答错几题', '要把试卷发群里', '心意到了'], slips: ['我懂你 respect', '让兄弟们看下', '超帝省了 谢谢i播'] }),
  trialItem('排笺归时', '杰哥提前庆功，夸完人又想调卷。看到名次前，他到底说了些什么？请按先后排好。',
    null, ['jm1-20261029233414', 'jm1-20261029233451', 'jm1-20261029233525', 'jm1-20261029233652'],
    '开头一个舒舒服服的笑脸，末尾一个不太确定的「好像」。中间只隔了两分多钟。'),
  trialItem('排笺归时', '从要去眯半小时，到决定加一道菜。先留下看饭，还是先说睡了会倒时差？把这四次决定排好。',
    null, ['jm1-20261218180226', 'jm1-20261218180304', 'jm1-20261218180516', 'jm1-20261218182021'],
    '这半小时还没过完，困意已经换成了食欲。要睡的觉没睡，倒给晚饭加了一道菜。'),
  trialItem('收卷一问', '那晚杰哥劝人别惦记保房。两次说「从头再来」，两次提到睡觉。把四句话排好，听听他怎么收尾。',
    null, ['0-411', '0-412', '0-413', '0-414'],
    '先劝她歇一歇，再把「你」换成「我们」。说了这么多，最后还是想让她睡个好觉。')
];
const banterGates = [
  ['接得上吗', '接话与配场面', '同席听客', '话全是杰哥说的，得看当时聊到了哪儿。', '杰哥打完上半句，发现下半句已经在公屏上了。'],
  ['话音未落', '拼句与反转', '同席知音', '话是他放的，改口也是他亲自来的。', '给你留个前排座。下回他要走，先别忙着收杯子。']
];
const banterBook = [
  nextLine('接下一句', '三十八秒后，杰哥决定把这觉往后挪挪。他给自己找了什么理由？',
    ['jm1-20261218180304', 'jm1-20261218180516', '0-145', '0-119500'], ['jm1-20261218180226', 'jm1-20261218180304'],
    '走之前先看一会儿。至于这一会儿有多久，他没给闹钟打招呼。'),
  nextLine('接下一句', '杰哥醒来这一看，究竟是什么事把他吓了一跳？',
    ['jm1-20261221144249', '0-1194', '0-1541', 'jm1-20261029233647'], ['jm1-20261221143913', 'jm1-20261221144249'],
    '一个人说改名是玩笑。醒来一看，怎么真有人动了手？'),
  trialItem('对号入座', '话都出自杰哥。照这三个场面，替他把话递到该递的地方。',
    null, ['0-115379', 'jm1-20261222144624', '0-56'],
    '第一句急着撇清，第二句大方借绿钻。轮到自己中了魅惑，先找队友。',
    { pairs: ['听见鼻音', '朋友要听歌', '自己中了招'] }),
  nextLine('接下一句', '题目这么大，进度可不能催。两秒后，杰哥回了哪句？',
    ['0-119500', '0-119513', '0-685', 'jm1-20261029233647'], ['0-119499', '0-119500'],
    '研究范围是宇宙，进度汇报只有两个字。'),
  nextLine('接下一句', '视频还没放，杰哥先交代了一件事。哪一句跟在后面？',
    ['0-110077', '0-112070', '0-116876', '0-108000'], ['0-110076', '0-110077'],
    '履历已经报了，片子也有了。偏偏证据和人分居两部手机。'),
  trialItem('排笺归时', '杰哥对当小狗这件事，到底是怎么想的？把他的反问和自述按时间排好。',
    null, ['0-234', '0-241'],
    '问句还有余地，「已经」两个字把余地堵上了。'),
  nextLine('接下一句', '十来秒后，杰哥又给这趟散心加了哪项活动？',
    ['0-1737', '0-1204', '0-793', '0-1403'], ['0-1736', '0-1737'],
    '前半句适合写在山水画上。后半句一出来，原来还开着直播。'),
  trialItem('配回原句', '每句都被从中剪了一刀。照开头的顺序，把杰哥的三个句尾接回去。',
    null, ['0-413', '0-96', '0-1077'],
    '三句里，一句要陪人重来，一句要人回请，还有一句在放狠话。',
    { pairs: ['没事的', '我请你喝咖啡', '所以以后'], slips: ['我们 从头再来', '你请我喝奶茶吧', '不会再温柔模式了'] }),
  trialItem('临场变卦', '杰哥亲口说可以开的玩笑，怎么又亲自喊停了？把这三句排回去。',
    null, ['jm1-20261221182502', 'jm1-20261221182955', 'jm1-20261221183011'],
    '「串一串更健康」这张通行证，遇到「他+1我的…」就开始动摇了。'),
  nextLine('收场白', '平安夜凌晨，杰哥给人加完油，还要把今晚收一收。选他那天留下的道别。',
    ['0-119513', '0-90', '0-145', '0-492'], ['0-119512', '0-119513'],
    '前一句「向前奔跑吧~」，后一句「晚安晚安~」。两道小尾巴，一道送行，一道收灯。')
];
const seekGates = [
  ['画外有话', '看画找破绽', '画中听客', '图上是演义，答案得听杰哥怎么说。', '小狗把笔叼回来了。你猜它敢不敢替杰哥补上右括号？'],
  ['话里藏心', '找出话外音', '听弦人', '有些话，听到后半句才知道他在操心谁。', '杰哥在门外清了清嗓子，问你听没听出鼻音。'],
  ['操心日常', '猜他怎么做', '随行参谋', '帮人收拾行李，他比要出门的还忙。', '行李是打包好了，劳烦阁下再把表格过一遍。'],
  ['笑声背后', '读懂他的用意', '照心使', '闹哄哄的公屏上，他偏挑自己打趣。', '下回他说随便串，你知道该先留意谁的心情了。']
];
const seekBook = [
  trialItem('看图找破绽', '杰哥叫了声「主人」，又在后面写下「试探」。小狗叼着笔等了半天，还差哪一笔？',
    ['右括号', '左括号', '试字', '探字'], ['0-1582'],
    '「（试探」只写了半边。像把手伸出去，又停在了半空。',
    { source: 'painting-37', picture: 37, alt: '小狗叼着笔，纸上只画了一道弧' }),
  trialItem('看图查账', '画上杯子一长排。翻回杰哥连发的两条一模一样的订单，每条写的是几杯？',
    ['一杯', '两杯', '半杯', '没写杯数'], ['0-94', '0-95'],
    '原笺能证明同一句发了两遍。至于柜台到底做了几杯，还得另问。',
    { source: 'painting-33', picture: 33, alt: '柜台上排着一长串杯子和红签' }),
  trialItem('看图听话', '画里的小狗都跳出来了。杰哥问「当小狗很享受吗？」后面那半句是什么口气？',
    ['嘴上不认', '主动报名', '催人改名', '夸自己乖'], ['0-234'],
    '把问号后面的「我又不是M」也读完。这一刻的杰哥，嘴还挺硬。',
    { source: 'painting-41', picture: 41, alt: '一本摊开的书里跳出一只小狗' }),
  trialItem('看图送礼', '画中人把两杯都安排好了。这回杰哥说「我请你喝咖啡」，他给自己留了哪个身份？',
    ['等人回请的', '替人跑腿的', '只管结账的', '来收账的'], ['0-96'],
    '「你请我喝奶茶吧」。他连这场人情的下半场都约好了。',
    { source: 'painting-1', picture: 1, alt: '两人隔桌捧杯，中间探出一只小狗' }),
  trialItem('看图读信', '纸飞机飞过茶桌。若要在纸上抄下杰哥说的两件事，哪件在前，哪件在后？',
    ['谁送的、开心', '开心、谁送的', '谁付钱、谁送的', '开心、谁付钱'], ['0-1525'],
    '先把自己的名字划掉，再把「开心」圈起来。',
    { source: 'painting-39', picture: 39, alt: '一架纸飞机正飞向对面' }),
  trialItem('听出弦外音', '「不是想你了 是你有感冒前兆」。杰哥为了证明自己只在问诊，紧接着搬出什么证据？',
    ['听出了鼻音', '看见了药盒', '量过了体温', '发现她穿得少'], ['0-115379', '0-115380'],
    '越想证明没在想她，越得承认自己听得有多仔细。'),
  trialItem('隔空问诊', '一句「别担心」之前，杰哥说自己已经为她的膝盖做了什么？',
    ['问过专业的人', '查过明天的天气', '订好一副护膝', '找到了旧药方'], ['0-834'],
    '先替她问，再回来报平安。把这四个字放在句尾，分量就足了。'),
  trialItem('生日那晚', '有人陪过生日，杰哥却惦记着屏幕外的阿姨。他想让她也看一眼，图什么？',
    ['让她放心', '请她来切蛋糕', '提醒她早点睡', '请她也许个愿'], ['jm1-20261125235430'],
    '热闹是给过生日的人看的。杰哥想让惦记她的人也看见。'),
  trialItem('借你一听', '想听周杰伦，杰哥说只有 QQ 音乐才有。他准备把什么借出去？',
    ['自己的绿钻', '另一个手机', '一副耳机', '一张演唱会门票'], ['jm1-20261222144546', 'jm1-20261222144624'],
    '从指出去哪儿听，到把通行证也包了，只用了两句话。',
    { source: 'painting-1' }),
  trialItem('自愿当靶', '别人拿他开玩笑，杰哥说要是能让大家笑笑，还能顺便做什么，就再好不过了？',
    ['分摊点火力', '抢回个榜一', '练练打字速度', '混个房管当当'], ['0-118845'],
    '笑声背后还有后半句。有人把目光挪向他，另一边就能松口气。'),
  trialItem('打包行李', '出门带袜子，杰哥的办法一举解决了洗衣问题。他怎么安排？',
    ['带二十双，一天一扔', '只带一双，天天洗', '寄两箱到酒店', '穿拖鞋，不带袜子'], ['jm1-20261014172007'],
    '把换洗的「洗」字去了，行李箱得先腾出半层。'),
  trialItem('越帮越忙', '问完带不带热夹板，杰哥自己都嫌东西多了。他说这架势像要干什么？',
    ['搬家', '开店', '摆摊', '办演唱会'], ['jm1-20261014173509', 'jm1-20261014173537'],
    '一边帮忙往箱子里添东西，一边惊叹怎么装了这么多。'),
  trialItem('替人算时间', '杰哥估计「半小时起码」。让他这么没信心的是酒店里哪样东西？',
    ['吹风机', '电梯', '洗衣机', '热水壶'], ['jm1-20261014173646'],
    '一句「你这么长头发」，连估时的依据都给齐了。'),
  trialItem('临行复查', '从袜子一路操心到头发，临了杰哥说「别急」，还要替人过一遍什么？',
    ['Excel 表格', '天气预报', '登机广播', '酒店评价'], ['jm1-20261014173509', 'jm1-20261014180847'],
    '本以为是随口叮嘱。听到 excel，才发现这趟出门还有个项目经理。'),
  trialItem('补觉变加餐', '杰哥原打算去眯半小时。看着看着，最后决定给自己点什么？',
    ['糖醋排骨', '咖啡和奶茶', '一碗面', '一份炒饭'], ['jm1-20261218180226', 'jm1-20261218180304', 'jm1-20261218181801', 'jm1-20261218182021'],
    '原计划闭眼，实际睁眼看了十几分钟，还把自己看饿了。'),
  trialItem('换个说法', '杰哥刚说「你不用成为其他人」，又说拿别人的药方治自己的问题是毒药。两句都在劝人别做什么？',
    ['把别人的办法照搬过来', '有心事就去问别人', '身体不舒服就去看病', '暂时停下来歇一歇'], ['0-29', '0-31'],
    '先说人，再打个药方的比方。同一个意思，他怕一句没说透。',
    { source: 'thread-care' }),
  trialItem('约法三章', '杰哥提到帮忙保房，趁机想跟对方约法三章。他明说要她学会哪件事？',
    ['过滤弹幕', '关掉直播', '记住每位贵宾', '把榜单藏起来'], ['0-118300'],
    '说到三章，这一条能在原笺里找到。其余的，别替他补。'),
  trialItem('谁在逞强', '前一句说以后不开温柔模式，后一句就搬出温室里的花。杰哥拿什么理由解释这番狠话？',
    ['花在温室里长不大', '花浇多了容易坏', '开花要等到春天', '花得自己选地方'], ['0-1077', '0-118726'],
    '狠话只撑了半分钟，就忍不住补上一段园艺课。'),
  trialItem('看懂他的开心', '「要天天开心啊」，杰哥怕这话太空，拿哪一幕来举例？',
    ['大家拿他玩梗时笑起来', '他自己抢到榜一', '大家抽中了礼物', '练习生终于下了课'], ['0-118922'],
    '找个现成的笑话说明什么是开心。他拿自己举了例。'),
  trialItem('临时救场', '杰哥说以后要是碰到不知道怎么办的时候，有个随时能用的办法。是什么？',
    ['拿杰哥开玩笑', '先关掉摄像头', '装作信号不好', '立刻宣布下播'], ['jm1-20261222185935'],
    '「你就串我」后面还跟着「随便串好吧」。连使用次数都没限。')
];
const trialCards = [...regularBook, ...secondBook, ...banterBook, ...seekBook];
const trialNames = { entry: '入门卷', deep: '亲传卷', banter: '同席卷', seek: '寻踪卷', draw: '一盏茶', repair: '错题重练' };
const badges = ['云外问津客', '松窗侍墨使', '藏经校书郎', '内门听道使', '亲传执卷使', '代掌山门', '无名道君亲临'];
const thresholds = [0, 5, 10, 15, 19, 23, 25];
const quickRanks = ['山门过客', '听梗学徒', '灯下听客', '同席接话人', '藏经阁执笔人', '一盏茶宗师'];
const letters = '甲乙丙丁';
// 各玩法保存最近一次实际读写的内容。旧标签页先接回新进度，禁用存储时仍可在本页继续。
function progressSlot(key) {
  let last;
  return {
    sync(apply) {
      let text;
      try {
        text = localStorage.getItem(key);
      } catch {
        return false;
      }
      if (text === last) return false;
      last = text;
      let data = null;
      try {
        if (text && text.length <= 65536) data = JSON.parse(text);
      } catch {
        // 只忽略本项的损坏记录。
      }
      apply(data);
      return true;
    },
    save(value) {
      const text = value == null ? null : JSON.stringify(value);
      try {
        if (text === null) localStorage.removeItem(key);
        else localStorage.setItem(key, text);
        last = text;
        return true;
      } catch {
        return false;
      }
    }
  };
}

const trialBooks = {
  entry: { stages: gates, offset: 0, action: 'data-start' },
  deep: { stages: secondGates, offset: regularBook.length, action: 'data-deep' },
  banter: { stages: banterGates, offset: regularBook.length + secondBook.length, action: 'data-banter' },
  seek: { stages: seekGates, offset: regularBook.length + secondBook.length + banterBook.length, action: 'data-seek' }
};
const trialSlots = [...Object.keys(trialBooks), 'draw'];
// 新卷不沿用旧题的对错，也不覆盖旧版留在本机的存档。
const trialStore = 'jiemen.trial.v2.';
const trialSaved = new Map();
let exam = null;
let trialLocal = true;

// 只跟随题号、选项顺序和判卷依据更新，换图、添人、改评语均不影响续答。
function progressVersion(rows) {
  const text = JSON.stringify(rows);
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
const editions = {};
for (const [slot, {offset, stages}] of Object.entries(trialBooks)) {
  const items = trialCards.slice(offset, offset + stages.length * 5);
  editions[slot] = progressVersion(items.map(({ refs, answers, pairs, slips }) => [refs, answers, pairs, slips]));
}
editions.draw = progressVersion(Object.values(editions));
const trialVersion = slot => editions[slot];
const trialStages = (mode) => trialBooks[mode]?.stages || gates;

function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function trialRounds(mode) {
  const { stages, offset } = trialBooks[mode];
  return stages.map((_, i) => Array.from({ length: 5 }, (_, j) => offset + 5 * i + j));
}
const drawModes = ['entry', 'seek', 'banter', 'deep', 'deep'];
const drawPools = Object.fromEntries(Object.keys(trialBooks).map(mode => [mode, trialRounds(mode).flat()]));
const isTimeline = (k) => !trialCards[k].answers && !trialCards[k].pairs;
function drawFive() {
  // 先留好压轴的长题，再往前选。五问从易到难，前一问的解说不能直接送出后一问的原笺。
  const used = new Set();
  return drawModes.slice().reverse().map((mode, i) => {
    const candidates = drawPools[mode].filter(k =>
      isTimeline(k) === (i === 0) && trialCards[k].refs.every(ref => !used.has(ref)));
    const key = shuffle(candidates)[0];
    trialCards[key].refs.forEach(ref => used.add(ref));
    return key;
  }).reverse();
}
function missedKeys(paper) {
  return paper.log.filter((m) => !m.ok && (paper.last || m.g === paper.g)).map((m) => m.k);
}
function gateStart(g = 0, mode = 'entry', previous = null) {
  let rounds;
  if (mode === 'draw') rounds = [drawFive()];
  else if (mode === 'repair') {
    rounds = [missedKeys(previous)];
    previous = previous.previous || previous;
  } else rounds = trialRounds(mode);
  const order = trialCards.map((t) => {
    const ids = shuffle((t.answers || t.refs).map((_, i) => i));
    if (!t.answers && ids.every((x, i) => x === i)) ids.push(ids.shift());
    return ids;
  });
  return trialPaper(mode, previous, rounds, g, order);
}
function trialPaper(mode, previous, rounds, g, order) {
  return {
    mode,
    previous,
    rounds,
    order,
    g,
    n: 0,
    choice: null,
    sequence: [],
    log: [],
    help: {},
    get score() {
      return this.log.filter((m) => m.ok).length;
    },
    get total() {
      return this.rounds.flat().length;
    },
    get last() {
      return this.g === this.rounds.length - 1;
    },
    get round() {
      return this.rounds[this.g];
    },
    get finished() {
      return this.n === this.round.length;
    },
    get key() {
      return this.round[this.n];
    }
  };
}
function slipText(item, x) {
  return item.slips?.[x] || getRef(item.refs[x]).m;
}
function trialSequence(k, pick) {
  const item = trialCards[k], pairs = item.pairs;
  if (pairs) return pick.map((x, i) => `${pairs[i]}配「${slipText(item, x)}」`).join('，');
  // 错简里不再显示随机排列的甲乙丙，直接按顺序列出每句原话。
  return pick.map((x) => `「${slipText(item, x)}」`).join(' → ');
}
function trialRecord(paper, k, g, pick) {
  const item = trialCards[k];
  const given = item.answers ? item.answers[pick] : trialSequence(k, pick);
  const ok = item.answers ? pick === 0 : pick.every((x, i) => x === i);
  return { k, g, pick, given, ok, helped: !!paper.help[k] };
}
// 每卷保留一局。错简连同原卷保存，二次重练仍只嵌一层。分数、称号和文字从题库重算。
function packTrial(paper) {
  const { mode, g, n, sequence, previous } = paper;
  return {
    mode, g, n, sequence,
    rows: paper.rounds.flat().map((k, i) => [k, paper.order[k], paper.help[k] || 0, paper.log[i]?.pick ?? null]),
    previous: previous && packTrial(previous)
  };
}
function unpackTrial(raw, slot, nested = false) {
  const { mode, g, n, sequence, rows, previous } = raw;
  const valid = (ok) => {
    if (!ok) throw Error('旧卷与题册不符');
  };
  const index = (x, length) => Number.isInteger(x) && x >= 0 && x < length;
  const list = (values, length) =>
    Array.isArray(values) && values.length <= length && new Set(values).size === values.length &&
    values.every((x) => index(x, length));
  valid(mode === slot || (!nested && mode === 'repair'));
  valid(Array.isArray(rows) && rows.length > 0 && rows.length <= regularBook.length);
  const ids = rows.map((row) => row[0]);
  valid(list(ids, trialCards.length));
  const parent = mode === 'repair' ? unpackTrial(previous, slot, true) : null;
  let rounds;
  if (parent) {
    const misses = missedKeys(parent);
    valid(parent.finished && ids.every((k) => misses.includes(k)));
    rounds = [ids];
  } else if (mode === 'draw') {
    valid(ids.length === drawModes.length && ids.every((k, i) => drawPools[drawModes[i]].includes(k) && isTimeline(k) === (i === ids.length - 1)));
    rounds = [ids];
  } else {
    rounds = trialRounds(mode);
    valid(ids.join() === rounds.flat().join());
  }
  valid(index(g, rounds.length) && index(n, rounds[g].length + 1));
  const paper = trialPaper(mode, parent, rounds, g, []);
  paper.n = n;
  const cursor = rounds.slice(0, g).flat().length + n;
  rows.forEach((row, i) => {
    valid(Array.isArray(row) && row.length === 4);
    const [k, order, hint, pick] = row;
    const { answers, refs } = trialCards[k];
    const count = (answers || refs).length;
    valid(list(order, count) && order.length === count && index(hint, 4));
    paper.order[k] = order;
    const current = i === cursor && !paper.finished;
    if (i >= cursor && !current) return valid(!hint && pick === null);
    if (hint) paper.help[k] = hint;
    if (pick === null) return valid(current);
    if (answers) valid(index(pick, count) && (!hint || !pick || pick === hint));
    else valid(list(pick, count) && pick.length === count);
    const mark = trialRecord(paper, k, rounds.findIndex((round) => round.includes(k)), pick);
    paper.log.push(mark);
    if (current) paper.choice = answers ? pick : Number(!mark.ok);
  });
  const current = trialCards[paper.key];
  valid(list(sequence, current && !current.answers ? current.refs.length : 0));
  if (current && !current.answers && paper.choice !== null) valid(sequence.join() === paper.log[paper.log.length - 1].pick.join());
  paper.sequence = sequence;
  return paper;
}
const trialRecords = new Map(trialSlots.map((slot) => [slot, progressSlot(trialStore + slot)]));
function syncTrial(slot) {
  return trialRecords.get(slot)?.sync((saved) => {
    trialSaved.delete(slot);
    if (saved?.edition !== trialVersion(slot)) return;
    try {
      trialSaved.set(slot, unpackTrial(saved.paper, slot));
    } catch {
      // 单卷损坏时仍可读取其他卷。
    }
  });
}
function saveTrial() {
  const slot = exam?.previous?.mode || exam?.mode;
  if (exam) trialSaved.set(slot, exam);
  try {
    if (exam) {
      trialLocal = trialRecords.get(slot).save({ edition: trialVersion(slot), paper: packTrial(exam) });
      if (trialLocal) localStorage.setItem(trialStore + 'active', slot);
    } else localStorage.removeItem(trialStore + 'active');
  } catch {
    trialLocal = false;
  }
}
try {
  trialSlots.forEach(syncTrial);
  exam = trialSaved.get(localStorage.getItem(trialStore + 'active')) || null;
} catch {
  trialLocal = false;
}
function trialStats() {
  let streak = 0,
    best = 0,
    hints = 0;
  for (const m of exam.log) {
    streak = m.ok ? streak + 1 : 0;
    best = Math.max(best, streak);
    if (m.helped) hints++;
  }
  return { streak, best, hints };
}
function evidence(k) {
  const item = trialCards[k];
  const refs = item.refs.map(getRef).sort((a, b) => a.t.localeCompare(b.t));
  const doc = item.source && JMRead.library().docs.get(item.source);
  const tail = doc ? `<button class="trialOrigin" data-read="${esc(doc.key)}" aria-haspopup="dialog">${esc(doc.kind)} · ${esc(doc.title)} ${icon('arrow')}</button>` : '';
  // 旧选录与同游图相差一秒的原笺按合档时刻展示，保留原选录时刻和复制入口。
  const lines = refs.map(q => {
    const matched = doc?.refs.find(r => r.i === q.p.i && r.archived === q.t && r.text === q.m);
    return matched ? { ...matched, tag: q } : q;
  });
  return JMRead.proof(lines, {className: 'trialEvidence', tail});
}
function trialCue(item) {
  if (item.picture) {
    const plate = archive.outings.find(p => p.id === item.picture);
    return `<img class="trialScene" alt="${esc(item.alt)}"${jmReadingSource('assets/' + plate.thumb, 'auto, min(40vw,420px)')}
      width="1536" height="1024" decoding="async" loading="lazy">`;
  }
  if (!item.cue) return '';
  const q = getRef(item.cue);
  return `<div class="trialCue">${pic(q.p.i)}<div>
    <small class="inkSource"><b>${esc(q.p.title)}</b><span>${esc(q.r)}</span>${inkTime(q.t, {short:true})}</small>
    <blockquote>${esc(q.m)}</blockquote></div></div>`;
}
function trialNote(item, pick) {
  if (!item.choices || !pick) return esc(item.note);
  const q = getRef(item.choices[pick]);
  return `<span class="trialAside">选的这句也说过，在${esc(q.r)}，${esc(q.t.slice(5))}。</span>${esc(item.note)}`;
}
const banterRanks = [
  [0, '邻桌听客', '先别急着替他接话。上半句要走，下半句就可能坐回来了。'],
  [4, '接话学徒', '杰哥一说要走，你就知道这张椅子还得给他留一会儿。'],
  [7, '同席知音', '下回他说「别念了」，你知道该在哪儿停笔了。'],
  [10, '杰哥的下半句', '杰哥把手从键盘上拿开了。反正下一句你都会。']
];
const seekRanks = [
  [0, '山门访客', '下回听到杰哥说没想谁，记得再等一句。'],
  [5, '听风学徒', '能听出杰哥的嘴硬，就离听出他的心软不远了。'],
  [10, '寻踪使', '行李还没打包完，你已经替他打开了表格。'],
  [15, '照影先生', '别人听见一句玩笑，你还听得见他想替谁分点火力。'],
  [20, '弦外知音', '杰哥说自己没想谁。你没拆穿，顺手递过去一盒感冒药。']
];
// 授衔和查表共用各卷的起始分数。重练只看这次是否全对，不重算原卷称号。
const fullRanks = badges.map((title, i) => [thresholds[i], title]);
const trialRanks = {
  entry: fullRanks, seek: seekRanks, banter: banterRanks, deep: fullRanks,
  draw: quickRanks.map((title, score) => [score, title])
};
function trialName({mode, score, total} = exam) {
  if (mode === 'repair') return score === total ? '残卷补全' : '再看错题';
  return trialRanks[mode].filter(([n]) => score >= n).pop()[1];
}
function trialHome() {
  const choices = [
    ['draw', '先试五题', '从一句口头禅，到一整段反转。'],
    ['entry', '第一重 · 二十五问', '某个人、匿名咖啡、开口就破的隐身术。'],
    ['seek', '第二重 · 二十问', '看图找破绽，听听他嘴硬时在操心什么。'],
    ['banter', '第三重 · 十问', '四句都出自杰哥，你接得上下半句吗？'],
    ['deep', '第四重 · 二十五问', '辨一字之差，把他的改口和反转拼回去。']
  ];
  trialSlots.forEach(syncTrial);
  const unfinished = (slot) => {
    const paper = trialSaved.get(slot);
    return paper && !(paper.finished && paper.last);
  };
  function cover(slot, level, description) {
    const action = trialBooks[slot]?.action || 'data-draw-paper';
    const paper = trialSaved.get(slot);
    const title = trialNames[slot];
    if (paper) {
      const verb = unfinished(slot) ? '继续答题' : '回看';
      level = `${verb} · ${paper.log.length} / ${paper.total}`;
      const place = paper.previous ? '错题重练' : slot === 'draw' ? '随缘五问' : `第${numeral(paper.g)}关`;
      description = `${place} · 已答中 ${paper.score} 题`;
    }
    return `<div class="paperChoice" data-kind="${slot}">
      <button class="paperFront" ${paper ? `data-resume="${slot}"` : action}>
        <small>${level}</small><b>${title} ${icon('arrow')}</b><span>${description}</span>
      </button>
      ${paper ? `<button class="paperRestart" ${action}>重开${title}</button>` : ''}
    </div>`;
  }
  // 待续卷优先，每份卷只列一次。
  const papers = choices.filter(([slot]) => unfinished(slot)).concat(choices.filter(([slot]) => !unfinished(slot)));
  return `<h2>阁下的杰学，修至第几重？</h2>
    <p class="paperRules">${trialLocal ? '初来先试一盏茶。各卷都能随时停下，回头接着答。' : '浏览器无法保存进度。可以换卷，刷新后可能要重新答。'}</p>
    <div class="papers">${papers.map(args => cover(...args)).join('')}</div>
    <p>杰哥今日隐身监考。怕大家不知道，刚在门口报了个到。</p>
    <div class="jpAside"><button data-fun="mirror">照心鉴 · 测测你是杰门中的谁 ${icon('arrow')}</button><button data-fun="court">杰门刑堂 · 今日你来判 ${icon('arrow')}</button></div>
    ${window.JMPlay.promo()}
    <p class="paperRules">不限时。每题可用一次提示，照常计分，成绩单会记下提示次数。答完能查看原笺、房间和时间。</p>
    ${trialGuide('entry')}`;
}
function trialGuide(selected) {
  const choices = Object.keys(trialRanks).map(mode =>
    `<button type="button" data-guide-book="${mode}" aria-pressed="${mode === selected}">${trialNames[mode]}</button>`);
  return `<details class="trialGuide"><summary>${icon('book')}查看各卷题型和称号${icon('chevron')}</summary>
    <div class="guideBooks" role="group" aria-label="选择试卷查看规则">${choices.join('')}</div>
    <div class="guidePage" aria-live="polite">${trialGuidePage(selected)}</div></details>`;
}
function trialGuidePage(mode) {
  const stages = trialBooks[mode]?.stages;
  const ranks = trialRanks[mode];
  const total = stages ? stages.length * 5 : quickRanks.length - 1;
  const guide = stages ? `<table class="guidePath"><thead><tr><th>关次</th><th>关名</th><th>本关考什么</th></tr></thead>
    <tbody>${stages.map(([name, topic], i) => `<tr><th scope="row">第${numeral(i)}关</th><td>${name}</td><td>${topic}</td></tr>`).join('')}</tbody></table>` :
    `<div class="guideDraw"><h3>怎么抽题</h3>
      <p>先认梗，再看情境、接原话，最后两问出自亲传卷。</p>
      <p>五问由浅入深，最后一问把原笺排回去。</p></div>`;
  return `<p class="guideMeta">${stages ? `${stages.length} 关 · 每关 5 题` : '四重递进'} · 共 ${total} 题</p>
    <div class="guideColumns">${guide}
      <table class="guideRanks"><thead><tr><th>答对题数</th><th>全卷称号</th></tr></thead>
        <tbody>${ranks.map(([from, title], i) => {
          const to = ranks[i + 1] ? ranks[i + 1][0] - 1 : total;
          const current = exam?.mode === mode && exam.last && exam.score >= from && exam.score <= to;
          return `<tr${current ? ' aria-current="true"' : ''}><th scope="row">${from === to ? from : from + '–' + to}</th><td>${title}</td></tr>`;
        }).join('')}</tbody></table>
    </div>`;
}
function trialOptions(item) {
  const { key, choice, sequence } = exam,
    done = choice !== null;
  const hint = exam.help[key];
  if (item.answers) {
    const width = item.picture ? ` style="--answer-length:${Math.max(...item.answers.map(s => [...s].length))}em"` : '';
    return `<div class="options"${width}>${exam.order[key]
      .map((x, i) => {
        const muted = !done && hint && x !== 0 && x !== hint;
        const state = done ? (x === 0 ? 'right' : x === choice ? 'wrong' : '') : muted ? 'struck' : '';
        const lead = item.picture ? '<span>' + letters[i] + '</span>' : letters[i] + '　';
        return `<button data-answer="${x}" ${done || muted ? 'disabled' : ''} class="${state}">${lead}${esc(item.answers[x])}</button>`;
      })
      .join('')}</div>`;
  }
  const count = item.refs.length, pairs = item.pairs;
  const targets = pairs ? `<div class="trialPairs" aria-live="polite">
    <small>${done ? '你配的原话' : '照下面的顺序点选原话，再点一次可撤回。'}</small>
    ${pairs.map((label, i) => {
      const x = sequence[i];
      const active = i === sequence.length;
      const mark = x == null ? (active ? '请选' : '待选') : letters[exam.order[key].indexOf(x)];
      return `<span class="${active ? 'current' : ''}">${i + 1}. ${esc(label)} <em>${mark}${done ? x === i ? ' ✓' : ' ×' : ''}</em></span>`;
    }).join('')}
    </div>` : '';
  const slips = exam.order[key]
    .map((x, i) => {
      const place = sequence.indexOf(x);
      const mark = place < 0 ? '·' : place + 1;
      const state = done ? (x === place ? 'right' : 'wrong') : x === 0 && hint ? 'litSlip' : '';
      return `<button data-slip="${x}" class="${state}" aria-pressed="${place >= 0}" ${done ? 'disabled' : ''}><b>${letters[i]}</b><span>${esc(slipText(item, x))}</span><i>${mark}</i></button>`;
    })
    .join('');
  const order = sequence.map((x) => letters[exam.order[key].indexOf(x)]).join(' → ');
  const prompt = pairs ? (pairs[sequence.length] ? `请给「${esc(pairs[sequence.length])}」选一句` : '已配好') :
    order ? '所排　' + order : '由早到晚点选，再点可撤回。';
  return `${targets}<div class="sortSlips">${slips}</div>
    <div class="slipOrder"><span aria-live="polite">${prompt}</span>
    ${done ? '' : `<button class="ornate" data-submit-slips ${sequence.length !== count ? 'disabled' : ''}>交卷　${sequence.length} / ${count}</button>`}</div>`;
}
function trialAnswer(k) {
  const item = trialCards[k];
  return item.answers ? item.answers[0] : trialSequence(k, item.refs.map((_, i) => i));
}
function trialQuestion() {
  const { g, n, key, choice, score, log, mode, round, total, last } = exam;
  const item = trialCards[key],
    done = choice !== null,
    end = n + 1 === round.length;
  const [stage, , , verse] = trialStages(mode)[g];
  const full = exam.rounds.length > 1;
  const prompt = full ? `第${numeral(g)}关 · ${stage}` :
    mode === 'draw' ? '一盏茶 · ' + trialNames[drawModes[n]] : trialNames[mode];
  const { streak } = trialStats();
  const pairs = item.pairs;
  const help = item.answers ? '已排除两个错误答案。' :
    pairs ? `金框里的那句配「${esc(pairs[0])}」。` : '金框里的那条发得最早。';
  const next = !end ? '下一问' : !last ? '领本关令牌' : mode === 'repair' ? '看重修结果' : '揭榜授衔';
  return `<div class="wide"><b>${prompt}</b><span>第 ${n + 1} / ${round.length} 问　·　答中 ${score} 题</span></div>
    <progress aria-label="试炼进度" max="${total}" value="${log.length}"></progress>
    <div class="paperType"><span>${item.kind}</span>${full ? `<small>${verse}</small>` : ''}</div>
    <div class="${item.picture ? 'trialIllustrated' : 'trialPrompt'}">${trialCue(item)}
      <div><h2 tabindex="-1">${esc(item.ask)}</h2>
      ${trialOptions(item)}</div></div>
    ${
      done
        ? `<div class="feedback"><div aria-live="polite" class="explain" tabindex="-1">
      <b>${choice === 0 ? (streak > 1 ? `连中${hanNumber(streak)}问！` : '答对了！') : '差一点，再看看原话。'}　正解 · ${esc(trialAnswer(key))}</b>
      <p>${trialNote(item, choice)}</p></div>${evidence(key)}
      <button class="ornate" data-next>${next}${icon('arrow')}</button></div>`
        : ''
    }
    <div class="trialFoot">
    ${
      done
        ? `<span>${trialNames[mode]}　·　已答 ${log.length} / ${total}</span>`
        : exam.help[key]
          ? `<span role="status">${help}</span>`
          : `<button data-trial-hint>借灯 · ${item.answers ? '划去两项' : pairs ? '提示第一对' : '指明首句'}</button>`
    }
    ${mode === 'repair' ? '<button data-papers>回原卷</button>' : ''}
    <button ${mode === 'repair' ? 'data-paper-list' : 'data-papers'}>换卷</button></div>`;
}

function trialEnd() {
  const { mode, g, round, log, last, score } = exam;
  const marks = log.filter((m) => m.g === g && m.ok).length;
  const miss = log.filter((m) => !m.ok && (last || m.g === g));
  const full = exam.rounds.length > 1;
  const stages = trialStages(mode);
  const [stage, , rank, , seal] = stages[g];
  const { best, hints } = trialStats();
  const perfect = marks === round.length;
  const name = last ? trialName() : perfect ? rank : marks >= 3 ? rank + '候补' : '松阶洒扫使';
  let remark = perfect
    ? seal
    : marks >= 3
      ? '衣冠已备，尚欠几分火候。令牌先挂腰间，刻名之事缓两日再议。'
      : '杰哥说再给你一次机会。把错简摊开，看看他当时怎么说。';
  if (mode === 'seek') {
    if (last) remark = seekRanks.find(([, title]) => title === name)[2];
    else if (!perfect) remark = '不急着走。看一眼错简，杰哥的话常常还藏着后半句。';
  } else if (mode === 'banter') {
    if (last) remark = banterRanks.find(([, title]) => title === name)[2];
    else if (!perfect) remark = '下一关，留心杰哥什么时候改口。';
  } else if (last && full) {
    remark = [
      '先记住一件事。听见杰哥说「我走了」，不必急着关门。',
      '准在水牛渡替人题笺。牛姐特嘱，那一个「又」字，先把笔蘸足了再添。',
      '准入阁校经。逢「试探」二字，须将右边半弧留与收信人。',
      '杰哥准你入内门听讲。找不到他时，问一句谁在隐身。',
      '准侍祖师案前。杰哥刚说去眯一会儿，你已经替他备好了筷子。',
      '今夜由阁下代掌山门。宗主在暗处听政，方才已亲口报过行踪。',
      mode === 'deep' ? '祖师接过考卷，沉吟良久，问大长老，往后我说完一句，能不能先请他过目？' : gates[4][4]
    ][badges.indexOf(name)];
  }
  if (mode === 'draw')
    remark = perfect ? '茶还未凉，你已出师。牛姐问这壶茶记谁账上。' : '茶尽且留盏，五问又一番。';
  if (mode === 'repair') remark = '此处只为温故，原卷得分、借灯与封号照旧。';
  const sealText = last ? (score === exam.total ? '大成' : '定品') : perfect ? '全中' : '阅毕';
  const figure = `<span class="trialPortrait">${pic(0)}<i aria-hidden="true" class="redSeal">${sealText}</i></span>`;
  const again = trialBooks[mode]?.action || 'data-draw-paper';
  const action =
    mode === 'repair'
      ? 'data-papers>回原卷'
      : last
        ? `${again}>${mode === 'banter' ? '再答十问' : full ? '再走' + hanNumber(stages.length) + '关' : '再抽五问'}`
        : `data-proceed>下一关 · ${stages[g + 1][0]}`;
  const review = miss
    .map((m) => {
      const item = trialCards[m.k];
      return `<article>${trialCue(item)}<p>${esc(item.ask)}</p><p>所答　${esc(m.given)}</p>
      <p class="answerKey">正解　${esc(trialAnswer(m.k))}</p><p>${trialNote(item, m.pick)}</p>${evidence(m.k)}</article>`;
    })
    .join('');
  return `<div class="final">${figure}<div>
    <small class="paperScore"><span>${trialNames[mode]}</span>${full ? `<span>${stage} ${marks} / 5</span>` : ''}<span>共中 ${score} / ${log.length}</span></small>
    <h2>${name}</h2><p>${remark}</p></div></div>
    <div class="paperMarks" aria-label="各题成绩">${log
      .map(
        (m, i) =>
          `<span class="${m.ok ? 'hit' : 'miss'}" title="第${i + 1}问${m.ok ? '答对' : '答错'}">${m.ok ? '✓' : '×'}</span>`
      )
      .join('')}</div>
    <p class="paperStats"><span>最多连中 ${best} 问</span><span>借灯 ${hints} 次</span><span>失手 ${log.length - score} 问</span></p>
    <div class="trialnav"><button class="ornate" ${action}${icon('arrow')}</button>
    ${last && mode !== 'repair' ? '<button class="to" data-result>抄录战帖</button>' : ''}
    ${miss.length ? `<button class="to" data-repair>只练错简 · ${miss.length} 问</button>` : ''}
    ${full && marks < 5 ? '<button class="to" data-retry>重修此关</button>' : ''}
    <button class="to" ${mode === 'repair' ? 'data-paper-list' : 'data-papers'}>换卷</button></div>
    ${miss.length ? `<details class="mistakes"><summary>${last ? '全卷' : '本关'}错简 · ${miss.length} 问</summary>${review}</details>` : ''}
    ${mode === 'repair' ? '' : trialGuide(mode)}`;
}
function quiz() {
  $('.chapterHead').hidden = !!exam;
  const html = !exam ? trialHome() : exam.finished ? trialEnd() : trialQuestion();
  const message = exam && !trialLocal ? '<p class="paperRules" role="status">未能存卷，刷新后进度可能丢失。</p>' : '';
  grid.innerHTML = `<section class="exam ordeal${exam ? '' : ' opening'}">${html}${message}</section>`;
  grid.querySelector('.trialGuide')?.addEventListener('toggle', ({target}) => {
    if (target.open && target.getBoundingClientRect().bottom > innerHeight)
      target.scrollIntoView({ block: 'nearest' });
  });
}
function trialRefresh(focus) {
  saveTrial();
  quiz();
  if (focus) {
    const element = grid.querySelector(focus);
    element?.focus({ preventScroll: true });
    if (focus === 'h2' && element && element.getBoundingClientRect().top < ($('.mastHead')?.offsetHeight || $('header').offsetHeight)) {
      element.scrollIntoView({ block: 'start' });
    }
    return;
  }
  grid.focus({ preventScroll: true });
  $('#shelf').scrollIntoView();
}
function trialMark(pick) {
  const mark = trialRecord(exam, exam.key, exam.g, pick);
  exam.choice = Array.isArray(pick) ? Number(!mark.ok) : pick;
  exam.log.push(mark);
  trialRefresh('.explain');
  window.JMWonders?.answered(exam.log);
  const feedback = $('.feedback'),
    rect = feedback.getBoundingClientRect();
  const safe = ($('.mastHead')?.offsetHeight || $('header').offsetHeight) + 10;
  if (rect.bottom > innerHeight - 18 || rect.top < safe) {
    window.scrollBy(0, rect.height > innerHeight - safe - 18 ? rect.top - safe : rect.bottom - innerHeight + 18);
  }
}
function trialShare(button) {
  const { score, mode, total } = exam,
    { best, hints } = trialStats();
  const lines = [
    `【杰门试炼战帖 · ${trialNames[mode]}】`,
    `在下答中 ${score} / ${total} 问，获封「${trialName()}」。`,
    `最多连中 ${best} 问，${hints ? `借灯 ${hints} 次` : '未借一灯'}。`,
    score === total
      ? '祖师怀疑我借了他的号。'
      : score >= total * 0.75
        ? '请祖师亲自下场，莫再隐身。'
        : '人虽出了考场，心还留在水牛渡。',
    '诸位同门，谁来应战？'
  ];
  const area = document.createElement('textarea');
  area.readOnly = true;
  area.value = lines.join('\n');
  area.setAttribute('aria-label', '试炼战帖');
  area.className = 'challenge';
  grid.querySelector('.challenge')?.remove();
  button.parentNode.after(area);
  area.select();
  copyChallenge(area);
}
function trialClick(button) {
  const d = button.dataset;
  if (d.guideBook) {
    const guide = button.closest('.trialGuide');
    for (const item of guide.querySelectorAll('[data-guide-book]')) item.setAttribute('aria-pressed', item === button);
    guide.querySelector('.guidePage').innerHTML = trialGuidePage(d.guideBook);
    return;
  }
  const start = 'drawPaper' in d ? 'draw' :
    Object.keys(trialBooks).find(slot => button.hasAttribute(trialBooks[slot].action));
  const slot = start || d.resume || exam?.previous?.mode || exam?.mode;
  if (slot && syncTrial(slot)) {
    exam = trialSaved.get(slot) || null;
    quiz();
    toast('另一页已更新此卷，请从新进度继续');
    return;
  }
  if (start) {
    exam = gateStart(0, start);
  } else if ('resume' in d && trialSaved.has(d.resume)) {
    exam = trialSaved.get(d.resume);
  } else if (!exam) {
    return;
  } else if ('papers' in d || 'paperList' in d) {
    exam = 'papers' in d ? exam.previous : null;
  } else if (exam.finished) {
    if ('result' in d && exam.last) return trialShare(button);
    if ('repair' in d) {
      exam = gateStart(0, 'repair', exam);
    } else if ('retry' in d) {
      exam.log = exam.log.filter((m) => m.g !== exam.g);
      const fresh = gateStart().order;
      for (const k of exam.round) {
        delete exam.help[k];
        exam.order[k] = fresh[k];
      }
      exam.n = 0;
    } else if ('proceed' in d && !exam.last) {
      exam.g++;
      exam.n = 0;
    } else return;
  } else if ('next' in d && exam.choice !== null) {
    exam.n++;
    exam.choice = null;
    exam.sequence = [];
  } else if (exam.choice === null) {
    const { key, sequence } = exam,
      item = trialCards[key];
    if ('trialHint' in d && !exam.help[key]) {
      exam.help[key] = 1 + Math.floor(Math.random() * 3);
      return trialRefresh('h2');
    }
    if ('answer' in d && item.answers) return trialMark(+d.answer);
    if ('slip' in d && !item.answers) {
      const index = sequence.indexOf(+d.slip);
      if (index < 0) sequence.push(+d.slip);
      else sequence.splice(index, 1);
      return trialRefresh(`[data-slip="${d.slip}"]`);
    }
    if ('submitSlips' in d && !item.answers && sequence.length === item.refs.length) {
      return trialMark(sequence.slice());
    }
    return;
  } else return;
  trialRefresh();
  if (exam?.finished && exam.score === exam.total) window.JMWonders?.perfect();
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if ('lesson' in d) learn(+d.lesson, !!b.closest('.switch') && !!$('.study'));
  if ('toc' in d) studyList();
  if ('watch' in d) nightStory(+d.watch, !!b.closest('.watchNav,.switch'));
  if ('fate' in d) {
    JMNav.visit(JMAlbums.shelfRoute(+d.fate));
  }
  if ('letter' in d) letterBook(+d.letter, !!b.closest('.switch'));
  if ('letterIndex' in d) {
    if (frames[frames.length - 1]?.route === 'letters') backPane();
    else letterIndex();
  }
  if ('jump' in d) jumpTo(+d.jump);
  if ('profileTop' in d) {
    inner.scrollTop = 0;
    inner.focus({ preventScroll: true });
    highlightSection();
  }
  if (b.id === 'photo') photograph();
  if ('book' in d) bookView(+d.book, !!b.closest('.switch'));
  if ('shelf' in d) {
    closePane();
    state[4] = { f: 0, q: '' };
    if (tab === 4) {
      field.value = '';
      filter = 0;
    }
    switchTab(4);
  }
  if ('scene' in d) {
    openRecord(+d.scene, !!b.closest('.recordNav'));
  }
  if (b.closest('.ordeal')) trialClick(b);
});
const ten = [
  [
    '0-223',
    '藏名',
    '若只说自己运气差，底下总有人劝他转转运。后半句一出来，谁还好意思劝？这点运气，他自己花得挺满意。',
    0
  ],
  ['0-372', '续盏', '第一杯咖啡，落款是昨晚惹她生气的水友。到了第二杯，只添了个「又」。牛姐手里端的是咖啡，嘴里还得替他报个前科。', 1],
  ['0-1203', '回眸', '观微最喜欢这句里的「停下来」。好看的风景，他隔着屏幕已经看见了。举着手机一路往前走的那个人，还没看。', 2],
  ['0-413', '并肩', '换作观微，多半只想得到一句「没事的」。杰哥在这句后面空了一格，把自己也算了进去。后面那段路，就成了两个人的事。', 9],
  ['0-554', '藏形', '隐身是怕别人看见。偏又开口，生怕别人不知道，英子看见了。', 3],
  ['0-74', '欣慰', '头半句，像个终于等到学生出师的老先生。读到最后三声才知道，刚才摇的那几下，原来是尾巴。', 5],
  ['0-232', '续缘', '今天花多少，他给自己定了个上限。明天还来不来，他倒是没给自己留商量的余地。', 6],
  ['0-492', '辞山', '两次辞行才隔了十来秒。守门人把进出簿翻了个遍，只好将两笔都记在「言」栏，「行」栏照旧空着。', 4],
  ['0-1077', '封山', '观微原打算举手，替杰哥作个证。才过三个钟头，他就来跟英子解释，那回请她停下来，是想让她也看看风景。那只手只好悄悄放下。', 7],
  ['0-1582', '悬笔', '「主人」都喊出口了，才想起来补个「试探」。写到这儿，杰哥把笔搁下了。那半边括号，像给英子的回音留了扇门。', 5]
];
const votes = [
  [
    17,
    '金印特席',
    '改名入道',
    '杰哥提议改名叫英梓的小狗。苏少把英梓换成暖子，过了一分四十九秒，连落款都换好了。倒是最后那三声，他说实在叫不出口。',
    '0-20',
    '17-116982'
  ],
  [
    1,
    '传功魁首',
    '得意而能变',
    '杰哥托牛姐送咖啡，罡哥也会。认错的理由换成了昨晚睡太早，收咖啡的换成了暖妹。末了，倒想把账记到阿绿头上。前九分是杰学，最后这一分，罡哥自立门户。',
    '0-308',
    '1-2998'
  ],
  [
    9,
    '点化第一',
    '三字翻经',
    '杰哥花到上限，明天继续。小畅多写了「也没法」三个字，明天的预算也交代清楚了。难得的是，末尾那三声，一声都没打折。',
    '0-232',
    '9-2808'
  ],
  [
    15,
    '临帖第一',
    '飞笺传神',
    '杰哥劝英子看看风景，御纸道人把整句话带到了大舅哥那儿。观微来回看了两遍，字倒是一个不缺，就路上掉了两个空格。',
    '0-1203',
    '15-159'
  ],
  [
    12,
    '隔墙第一',
    '未入其门先得其文',
    '徐哥刚劝完杰哥，才过十来秒，一哥已经能一字不差地再劝一遍。过两天，一哥在羊羊那儿还自称外门弟子。门外可真是个听课的好位置。',
    '4-360',
    null
  ]
];
function ranking() {
  if (filter === 2)
    return (
      sectionTitle(
        '问情榜 · 情深几许',
        '此榜不量鱼翅，不数灯牌。只看风雨到门前，谁肯在「你」字旁边，再添一个人。'
      ) +
      [
        ['0-413', '榜首 · 我们', '劝人重来，容易。把「你」换成「我们」，明天一早，还得陪她再来一趟。', 9],
        ['0-223', '次席 · 某个人', '满纸无卿名，满纸皆卿影。杰哥写下「某个人」，倒是给满屋子的人出了道最容易的谜。', 0],
        ['0-1203', '第三席 · 一眼风景', '千山长在，迟看何妨？最怕赶路的人，连片刻歇脚的工夫也不肯留给自己。', 2]
      ]
        .map(
          ([k, label, desc, b], i) =>
            '<section class="judge"><h3>' +
            label +
            '</h3>' +
            quote(getRef(k), true) +
            '<p>' +
            desc +
            '</p><button class="to" data-book="' +
            b +
            '">翻《' +
            books[b].name +
            '》 →</button></section>'
        )
        .join('')
    );
  if (filter === 3)
    return (
      sectionTitle(
        '传功榜 · 谁最得真传',
        '照抄算入门，改三个字算登堂。能替自己点的那杯咖啡想好上哪儿报账，才有资格坐头席。'
      ) +
      votes
        .map(
          ([id, title, subtitle, desc, k, j]) =>
            '<article class="judge"><h3>' +
            title +
            '　·　' +
            esc(people[id].title) +
            '</h3><p>' +
            subtitle +
            '。' +
            desc +
            '</p><div class="pair">' +
            [getRef(k), j ? getRef(j) : people[12].tags[2]]
              .map((q) => '<div>' + author(q.p) + quote(q, true) + '</div>')
              .join('') +
            '</div></article>'
        )
        .join('')
    );
  return (
    sectionTitle(
      '镇宗十句 · 宗主亲笔',
      hanNumber(people[0].tags.length) + '条原笺里，观微挑了十句。起先想挑一句给英子，剩下九句留给大伙儿学。又读了一遍，十句好像都得给她看。'
    ) +
    ten
      .map(
        ([ref, name, aside, i], k) =>
          '<article class="judge"><h3>第' +
          numeral(k) +
          '席　·　' +
          name +
          '</h3>' +
          quote(getRef(ref), true) +
          '<p>' +
          aside +
          '</p><button class="to" data-book="' +
          i +
          '">参悟《' +
          books[i].name +
          '》 →</button></article>'
      )
      .join('')
  );
}
function lessonButton(id, caption) {
  const lesson = lessonFor(id);
  return lesson
    ? '<button class="to" data-lesson="' +
        id +
        '">' +
        caption +
        ' · ' +
        esc(lesson.title) +
        icon('arrow') + '</button>'
    : '';
}
function tale(p) {
  const chapter = archive.tales[p.i];
  if (!chapter) {
    const name = p.dao && p.dao !== '待定' ? p.dao : p.title;
    return (
      '<section class="tale"><div class="taleHead register"><div class="scene">' +
      pic(p.i, true) +
      '</div><div><small>门人志　·　第' +
      numeral(p.i) +
      '席</small><h2>' +
      esc(name) +
      '</h2><small>' +
      esc(p.branch) +
      '</small></div></div>' +
      '<div class="taleLinks">' + nightLink(p.i) + '</div>' +
      '</section>'
    );
  }
  const [name, first, second, line, peer, key] = chapter;
  const prop = Object.hasOwn(archive.idx, key) ? getRef(key) : null;
  const cast = /^\d+$/.test(peer) ? people[peer] : null;
  return (
    '<section class="tale"><div class="taleHead"><div class="scene">' +
    pic(p.i, true) +
    '</div><div><small>人物志　·　第' +
    numeral(p.i) +
    '回</small><h2>' +
    esc(name).replace('/', '<br>') +
    (p.i === 2
      ? '</h2><small>观微手记 · 宗门演义</small></div></div>'
      : p.i === 16
        ? '</h2><small>观微手记 · 据群中自荐改编</small></div></div>'
        : '</h2><small>观微手记 · 据原笺改编</small></div></div>') +
    [first, second]
      .filter(Boolean)
      .map((part) => '<p>' + esc(part).replaceAll('\n', '<br>') + '</p>')
      .join('') +
    (line ? '<p class="note">' + esc(line) + '</p>' : '') +
    (prop ? JMRead.proof([prop], p.i === 16 ? {
      currentMember: p.i, title: '自荐和原笺',
      tail: '<aside class="jrRetold"><b>群中转述 · 入门自荐</b><p>塞克斯向观微自荐，说什么差事都肯接，哪怕替扫地僧看管扫把也成。</p></aside>'
    } : {currentMember: p.i}) : '') +
    '<div class="taleLinks">' +
    (cast ? '<button class="to" data-person="' + cast.i + '">移步访 · ' + esc(cast.title) + icon('arrow') + '</button>' : '') +
    nightLink(p.i) +
    tie(p.i) +
    '</div>' +
    letterMenu(archive.letters[p.i] ? [p.i] : [], true) +
    '</section>'
  );
}

const inner = $('#inner');
const frames = [];
let currentPane = null;
// 翻到长列表中段才在原有顶栏露出回程。回到筛选区时不弹出手机键盘。
function listReturn(scroller, bar, controls) {
  const jump = document.createElement('button');
  jump.className = 'jmListReturn';
  jump.innerHTML = '回筛选' + icon('chevron');
  bar.append(jump);
  jump.onclick = () => {
    controls.scrollIntoView({block:'start', behavior:'instant'});
    scroller.focus({preventScroll:true});
  };
  const update = () => {
    jump.hidden = controls.getBoundingClientRect().bottom > scroller.getBoundingClientRect().top;
  };
  scroller.onscroll = update;
  jump.hidden = true;
  requestAnimationFrame(update);
}
// 只在当前卷窗内记阅读位置。横竖屏换行后，原来的像素距离可能已经落在另一段。
// 只查卷窗的直接子项，滚动长目录时不遍历所有检索结果。
function readingPage() {
  for (const node of inner.children) {
    if (node.matches('.jmRiver, .inkPage:not(.inkBook), .chapter, .excerpt, .profile, .jmPeakBook, .jmCourt, .jmMing, .jrBook[data-thread]'))
      return node;
    if (node.matches('.jdTheatre, .jmRomance')) return node.querySelector('article');
  }
}
function readingLineAt(x, y) {
  const node = document.elementFromPoint(x, y);
  // 署名、原话和时刻会重新折行。落在其中任意一处都以该条原笺为准。
  return node?.closest('.jrLine, .inkQuote, .verse, .jrPhrase') ||
    node?.closest('p, h2, h3, h4, summary, blockquote, li, figure, .shi span, .jrArt, .jrSceneHead, ' +
      '.inkOpening, .inkFront, .jmChapterBar, .jgOpening, .mbCard, .jpMonths > div, .rxProgress') ||
    node?.closest('button, a, img, [role="img"], small, strong, .shi');
}
function rememberPaneReading(book, target, scroller = inner) {
  const rect = scroller.getBoundingClientRect();
  if (!target && scroller.scrollTop > 0) {
    // 读到段间距或两列之间时，再往下一行、偏左一点找。只查眼前的元素。
    const y = rect.top + Math.min(68, rect.height / 4);
    target = readingLineAt(rect.left + rect.width / 2, y) || readingLineAt(rect.left + rect.width * .42, y + 24);
  }
  book.readingAnchor = scroller.scrollTop > 0 && target && book.contains(target) ?
    {target, offset:target.getBoundingClientRect().top - rect.top, width:scroller.clientWidth} : null;
}
function followReading(book, scroller = inner) {
  if (!book || book.readingTop === scroller.scrollTop) return;
  // 转屏可能先触发滚动。等排版稳定后再用新位置替换原段落。
  if (book.readingAnchor && book.readingAnchor.width !== scroller.clientWidth) return;
  book.readingTop = scroller.scrollTop;
  rememberPaneReading(book, null, scroller);
}
function fitReadingPosition(book, scroller = inner) {
  const point = book?.readingAnchor;
  if (!point || point.width === scroller.clientWidth) return;
  if (!point.target.getClientRects().length) return rememberPaneReading(book, null, scroller);
  const offset = Math.min(point.offset, scroller.clientHeight * .4);
  scroller.scrollTop += point.target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - offset;
  book.readingTop = scroller.scrollTop;
  point.width = scroller.clientWidth;
}
function fitReadingPage() {
  if (!pane.open) return;
  const book = readingPage();
  if (book?.matches('.jmRiver') && !book.querySelector('.jaAlbum').hidden) return JMAlbums.fit(book);
  fitReadingPosition(book);
}
new ResizeObserver(fitReadingPage).observe(inner);
inner.addEventListener('scroll', () => {
  // 串读在记录选折进度时另记段落。放大看图时不改变正文位置。
  if (!pane.open) return;
  const book = readingPage();
  if (!book || book.matches('.jrBook, .jmRiver:has(.jaAlbum:not([hidden]))')) return;
  followReading(book);
}, {passive:true});
function panelLabel(label) {
  const name = $('#panelName');
  name.textContent = label;
  inner.onscroll = null;
  const filters = inner.querySelector('.jrShelf .jrModes, .inkBook .jmListSearch, .jdTheatre .jmListSearch');
  if (filters) listReturn(inner, name, filters);
  pane.setAttribute('aria-label', label);
  $('#back').hidden = !frames.length;
  $('#notify').textContent = '';
}
// 离开这一页时记住点过的那一行。下一页改变窗口大小或旋转屏幕后，原滚动距离会落在别处。
function panePosition() {
  const scroll = inner.scrollTop;
  const active = document.activeElement;
  const keepActive = inner.contains(active) && active !== inner && !active.closest('.switch,.bookmarks');
  if (!scroll && !keepActive) return { scroll, active };
  const box = inner.getBoundingClientRect();
  const anchor = keepActive ? active : document.elementFromPoint(box.left + box.width / 2, box.top + box.height * .4);
  if (!anchor || anchor === inner || !inner.contains(anchor)) return { scroll, active };
  return { scroll, active, anchor, offset:anchor.getBoundingClientRect().top - box.top,
    width:inner.clientWidth, height:inner.clientHeight };
}
function openPane(html, label, replaceCurrent = false, route = null) {
  if (!pane.open) frames.length = 0;
  else if (!replaceCurrent) {
    frames.push({
      ...currentPane,
      ...panePosition(),
      nodes: Array.from(inner.childNodes)
    });
    if (frames.length > 12) frames.shift();
  }
  currentPane = { label, focusId, cycle, route };
  inner.innerHTML = html;
  // 写照、镜中人和山外对读自有画目或前后篇。
  // 五更外传按更次连读，读完最后一更再引出卷外故事。
  if (route && (/^(record|book|lesson|letter)-/.test(route) || route === 'night-' + watches.length)) {
    const linked = [...inner.querySelectorAll('[data-read],[data-book],[data-lesson]')].map(({dataset: d}) => {
      if (d.book != null) return 'book-' + (+d.book + 1);
      if (d.lesson != null) return 'lesson-' + people[d.lesson].uid;
      return d.read;
    });
    const further = window.JMRead?.more(route, linked);
    if (further) {
      const nav = inner.querySelector(':scope > .switch');
      (nav || inner).insertAdjacentHTML(nav ? 'beforebegin' : 'beforeend', '<aside class="jrFurther">' + further + '</aside>');
    }
  }
  panelLabel(label);
  if (!pane.open) pane.showModal();
  inner.scrollTop = 0;
  inner.focus({ preventScroll: true });
  if (route) window.JMNav?.panel(route, replaceCurrent);
  else $('#jmSharePanel').hidden = true;
  window.JMWonders?.opened(route);
}
// 先保留原位置。换屏后只有按钮移出视野或被固定栏遮住，才将它移至中央。
function restorePaneFocus(button, resized) {
  button.focus({preventScroll:true});
  if (!resized) return;
  const r = button.getBoundingClientRect();
  if (!button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) {
    inner.scrollTop += r.top - inner.getBoundingClientRect().top - (inner.clientHeight - r.height) / 2;
  }
}
function backPane() {
  const last = frames.pop();
  if (!last && window.JMNav?.canBackToList()) return history.back();
  if (!last) return closePane();
  currentPane = { label: last.label, focusId: last.focusId, cycle: last.cycle, route: last.route };
  focusId = last.focusId;
  cycle = last.cycle;
  inner.replaceChildren(...last.nodes);
  panelLabel(last.label);
  const resized = last.anchor && (last.width !== inner.clientWidth || last.height !== inner.clientHeight);
  const checkFocus = resized && last.anchor === last.active;
  if (resized && last.anchor.getClientRects().length) {
    last.scroll = inner.scrollTop + last.anchor.getBoundingClientRect().top - inner.getBoundingClientRect().top - last.offset;
  }
  // 列表刷新后可将原来的焦点和滚动偏移交给对应的新节点。
  inner.dispatchEvent(new CustomEvent('jm:resume', { detail: last }));
  window.JMNav?.returnPane(last.route);
  inner.scrollTop = last.scroll;
  if (inner.contains(last.active)) restorePaneFocus(last.active, checkFocus);
  else $('#close').focus({preventScroll:true});
}
function closePane() {
  pane.close();
  frames.length = 0;
  currentPane = null;
}
pane.addEventListener('cancel', (e) => {
  e.preventDefault();
  backPane();
});
$('#back').onclick = backPane;
// 默认开启动效，只随系统的减少动态效果偏好切换。
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function syncMotion() {
  document.documentElement.classList.toggle('still', reduced.matches);
}
syncMotion();
reduced.addEventListener('change', syncMotion);
const topBtn = $('#toTop');
function updateTop() {
  topBtn.hidden = window.scrollY < Math.max(480, window.innerHeight * 0.85);
}
window.addEventListener('scroll', updateTop, { passive: true });
topBtn.onclick = () => {
  window.scrollTo(0, 0);
  $('[data-tab][aria-pressed=true]').focus({ preventScroll: true });
};
const profileSections = ['.tale', '.stats', '.profilePoetry', '.sourceTitle', '.jmTogether'];
function jumpTo(n) {
  const target = inner.querySelector(profileSections[n]);
  if (!target) return;
  const gap = inner.querySelector('.bookmarks').offsetHeight + 12;
  inner.scrollTop += target.getBoundingClientRect().top - inner.getBoundingClientRect().top - gap;
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  highlightSection();
}

let cycle = [];
// 小传和写照只在当前弹窗筛选，返回时原节点和输入值一起恢复。
function filterInPane(before, items, hint, words) {
  const bar = document.createElement('div');
  bar.className = 'jmListSearch';
  bar.innerHTML = icon('search') + '<input type="search" maxlength="90" enterkeyhint="search" aria-label="搜索' +
    esc(hint) + '" placeholder="' + esc(hint) + '"><span role="status"></span>';
  before.before(bar);
  const input = bar.querySelector('input');
  const status = bar.querySelector('span');
  const index = [...items].map((item, i) => jmFields(words(item, i)));
  const empty = document.createElement('div');
  empty.className = 'jmListEmpty';
  empty.innerHTML = '没找到，试试少写几个字。<button type="button">清空重找</button>';
  bar.after(empty);
  empty.querySelector('button').onclick = () => {
    input.value = '';
    apply();
    input.focus({preventScroll:true});
  };
  function apply() {
    const terms = jmTerms(input.value);
    let count = 0;
    items.forEach((item, i) => {
      item.hidden = !jmMatches(index[i], terms);
      if (item.hidden) return;
      count++;
      const quote = item.querySelector('blockquote');
      if (quote && (terms.length || quote.querySelector('mark'))) {
        quote.innerHTML = terms.length ? JMRead.marked(quote.textContent, terms) : esc(quote.textContent);
      }
    });
    empty.hidden = !!count;
    status.textContent = count ? count + ' / ' + items.length : '无匹配';
  }
  input.addEventListener('input', apply);
  apply();
}
function profileSwitch(id) {
  const index = cycle.indexOf(id);
  function neighbor(step) {
    if (cycle.length < 2) return '';
    const name = esc(people[cycle[(index + step + cycle.length) % cycle.length]].title);
    return '<button data-step="' + step + '" aria-label="' + (step < 0 ? '上一位' : '下一位') + '，' + name + '">' +
      (step < 0 ? icon('arrow') + name : name + icon('arrow')) + '</button>';
  }
  return '<div class="switch" role="navigation" aria-label="翻阅人物小传">' + neighbor(-1) +
    '<span class="profileCount">' + (index + 1) + ' / ' + cycle.length + '</span>' +
    '<button data-profile-top hidden>' + icon('up') + '回卷首</button>' + neighbor(1) + '</div>';
}
function profile(id, step = false, nickname) {
  if (!step) {
    const keep = pane.open && focusId >= 0 && cycle.includes(id);
    if (!keep) cycle = (tab === 0 && showing.some((p) => p.i === id) ? showing : people).map((p) => p.i);
  }
  focusId = id;
  const p = people[id],
    allReported = p.tags.every((q) => q.type === '水友转引'),
    head = allReported ? '水友转引' : p.tags.some((q) => q.type === '水友转引') ? '原笺与转引' : '本人原笺';
  const query = pane.open ? ($('#jmFind')?.value || '') : tab === 0 ? field.value : '';
  const info = JMRead.nameHistory(p, nickname || query);
  const stats = [
    ['灵根', p.ling],
    ['本命法宝', p.bao],
    ['独门心法', p.gong]
  ]
    .filter(([, v]) => v)
    .map(([k, v]) => '<span><small>' + k + '</small>' + esc(v) + '</span>')
    .join('');
  const sections = [
    [0, '小传'],
    [1, stats && '法宝'],
    [2, p.poem ? '题诗' : p.chant && '心诀'],
    [4, '同游'],
    [3, p.tags.length && (allReported ? '转引' : '原笺')]
  ];
  openPane(
    '<div class="profile" style="--tone:' +
      p.tone +
      '">' +
      who(p, true) +
      (sections.filter(([, title]) => title).length > 1
        ? '<div class="bookmarks" role="group" aria-label="小传章节">' +
          sections
            .map(([k, title]) => (title ? '<button data-jump="' + k + '">' + title + '</button>' : ''))
            .join('') +
          (window.JMTian?.has(id) ? '<button data-ming="' + id + '">命簿' + icon('arrow') + '</button>' : '') +
          '</div>'
        : '') +
      '<div class="bio">' +
      info +
      (p.i === 7
        ? '<div class="fireVerse">' +
          fireLamp() +
          '<p>赤鳞辞故里，一炬照流沙。<br>夜过焚天岭，灯明便是家。</p></div>'
        : '') +
      tale(p) +
      (stats ? '<div class="stats">' + stats + '</div>' : '') +
      (p.story ? '<p>' + esc(p.story) + '</p>' : '') +
      (p.legend ? '<p class="note">' + esc(p.legend) + '</p>' : '') +
      life(p) +
      '<section class="jmTogether"><div class="jmTogetherHead"><h3>与' + esc(p.title) + '同游</h3>' +
      '<button data-read="threads-' + p.uid + '" title="可选一人或两人">按人物找故事' + icon('arrow') + '</button></div>' +
      (window.JMPortraitBook?.teaser(p) || '') +
      JMRead.more('member-' + p.uid) +
      companions(p) +
      window.fateLinks(p) +
      '</section>' +
      (p.tags.length
        ? '<section class="memberQuotes"><h3 class="sourceTitle">' +
          icon('book') +
          head +
          ' · ' +
          p.tags.length +
          ' 条</h3>' +
          (allReported ? '<p class="meta">以下为水友转引，所列时间为转引时间。</p>' : '') +
          p.tags.map((q) => quote(q, true, '', JMRead.sameQuote(q, true))).join('') + '</section>'
        : '') +
      '</div>' + profileSwitch(id) + '</div>',
    p.title + ' · 人物小传',
    step,
    'member-' + p.uid
  );
  if (p.tags.length >= 12) {
    const lines = inner.querySelectorAll('.memberQuotes > .verse');
    filterInPane(lines[0], lines, '原笺、房间、日期', (_, i) => {
      const q = p.tags[i];
      return [q.m, q.r, q.t, ...jmDateWords(q.t.slice(0, 10))];
    });
  }
  highlightSection();
}
function highlightSection() {
  const bar = inner.querySelector('.profile .bookmarks');
  if (!bar) return;
  const stops = [...bar.querySelectorAll('[data-jump]')];
  const line = inner.getBoundingClientRect().top + bar.offsetHeight + 20;
  const scrolled = inner.scrollTop > 0;
  inner.querySelector('.profileCount').hidden = scrolled;
  inner.querySelector('[data-profile-top]').hidden = !scrolled;
  const passed = stops.filter((button) => {
    const target = inner.querySelector(profileSections[button.dataset.jump]);
    return target && target.getBoundingClientRect().top <= line;
  });
  // 有些小传只有两句原话，滚到底也无法让末节贴顶。
  const atEnd = scrolled && inner.scrollHeight - inner.scrollTop - inner.clientHeight < 2;
  const active = atEnd ? stops[stops.length - 1] : passed[passed.length - 1] || stops[0];
  for (const button of stops) {
    if (button === active) button.setAttribute('aria-current', 'location');
    else button.removeAttribute('aria-current');
  }
}
inner.addEventListener('scroll', highlightSection, { passive: true });
function turn(n) {
  if (focusId >= 0 && cycle.length > 1)
    profile(cycle[(cycle.indexOf(focusId) + n + cycle.length) % cycle.length], true);
}
// 原签号用于打开旧分享。新抽签只在逐句挑过的本人原笺中取，引用和故事共用同一份原文。
const lotBooks = [
  [
    '0-223', '0-1582', '0-20', '0-29', '0-37', '0-56', '0-63', '0-74', '0-90', '0-96',
    '0-197', '0-232', '0-233', '0-308', '0-372', '0-411', '0-413', '0-414', '0-460', '0-554',
    '0-790', '0-834', '0-1203', '0-1204', '0-1525', '0-1736', '0-103673', '0-110961',
    '0-119512', '0-115379', '0-118922', '0-119216', '0-119363', '0-117706', '0-118823', '0-118845',
    'jm1-20261014173646', 'jm1-20261029233451', 'jm1-20261125235430', 'jm1-20261218180304',
    'jm1-20261222185935', 'jm1-20261222144624'
  ],
  [
    // 咖啡、风景、小狗和「立刻马上」的同门仿句。
    '1-2413', '15-159', '9-3114', '9-2987', '9-2808', '17-116982', '17-116983',
    'jm18-20261221201422', 'jm23-20261222125012', 'jm23-20261223004406',
    // 情话单独抽出来也得读得懂。
    'jm5-20260830003706', '5-7102', '5-150979', '6-367', '6-134272', 'yang-2', 'yang-5', 'yang-14',
    'jm15-20260925011409', 'jm22-20261029183506', 'jm22-20261212203128', 'jm22-20261221191029',
    'jm22-20261223213614', 'jm23-20261222135730', 'jm23-20261223171839', 'jm23-20261224125639',
    'jm25-20261211010912', 'jm25-20261029131738', 'jm25-20261106140038', 'jm25-20261208185029'
  ]
].map(keys => ({ lines: keys.map(getRef).filter(q => pool.includes(q)), seen: new Set() }));
for (const q of pool) {
  if (q.id < 0) lotBooks[q.p.i === 0 ? 0 : 1].lines.push(q);
}

function pickLot(random = Math.random) {
  // 两筒各自抽完再放回，不因祖师签快抽完就连出几十支同门签。
  const book = lotBooks[random() < 0.8 ? 0 : 1];
  const candidates = book.lines.filter(q => !book.seen.has(q));
  return candidates[Math.floor(random() * candidates.length)];
}
function draw(chosen) {
  focusId = -1;
  const q = chosen || pickLot();
  const book = lotBooks[q.p.i === 0 ? 0 : 1];
  if (book.lines.includes(q)) {
    book.seen.add(q);
    if (book.seen.size === book.lines.length) {
      book.seen.clear();
      book.seen.add(q);
    }
  }
  openPane(
    '<div class="lot"><button class="slips" data-wonder="king" aria-label="摇一摇签筒"><i></i><i></i><i>杰</i><i></i><i></i></button><div class="place">◇　杰门灵签　·　第 ' +
      String(q.lot + 1).padStart(2, '0') +
      ' 签　◇</div><h2>「' +
      esc(q.m) +
      '」</h2>' +
      author(q.p) +
      qmeta(q) +
      annotation(q) +
      lessonButton(q.p.i, '同参') +
      '<div class="controls">' +
      copyBtn(q, '分享原笺') +
      '<button class="ornate" data-again>' +
      icon('cast') +
      '再抽一签</button></div></div>',
    '杰门灵签',
    !!currentPane?.route?.startsWith('lot-'),
    'lot-' + q.lot
  );
}
function toast(s) {
  const box = $(pane.open ? '#notify' : '#notice');
  clearTimeout(timer);
  $('#notice').textContent = $('#notify').textContent = '';
  box.textContent = s;
  timer = setTimeout(() => (box.textContent = ''), 1900);
}
async function copyChallenge(area) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(area.value);
    ok = true;
  } catch {
    try {
      area.focus();
      area.select();
      ok = document.execCommand('copy');
    } catch {}
  }
  toast(ok ? '战帖已抄，可邀同门应试' : '长按选中文字，便可复制战帖');
}
async function copy(id, b) {
  const q = id < 0 ? pool.find(row => row.id === id) : qs[id],
    source = quoteSourceName(q),
    text = q.m + '\n——' + q.p.title + (q.type === '水友转引' ? '（水友转引）' : '') + '　' + q.r + '　' + q.t;
  try {
    await navigator.clipboard.writeText(text);
    toast('已复制' + source);
  } catch {
    if (!b.isConnected) return;
    const input = document.createElement('textarea');
    input.value = text;
    input.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
    (pane.open ? pane : document.body).append(input);
    input.focus({ preventScroll: true });
    input.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {}
    input.remove();
    b.focus({ preventScroll: true });
    if (!ok) {
      const host = b.closest('.lot,.verse,.say');
      if (!host) return;
      let box = host.querySelector('.manual');
      if (!box) {
        box = document.createElement('textarea');
        box.className = 'manual';
        box.readOnly = true;
        box.setAttribute('aria-label', source + '及出处');
        host.append(box);
      }
      box.value = text;
      box.focus();
      box.select();
    }
    toast(ok ? '已复制' + source : '已选中' + source + '，请手动复制');
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button,a');
  if (!b) return;
  const d = b.dataset;
  if ('tab' in d) {
    if (tab === 7 && d.tab === '7' && filter) JMNav.visit('love');
    else switchTab(+d.tab);
    if (tab === 0) window.JMGuide?.roster();
  }
  if ('filter' in d) {
    filter = +d.filter;
    all('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    if (tab === 6) {
      JMTian.setup(rankPages[filter][0]);
      JMGuide.section(tab);
      JMNav.tab(tab);
    }
    render();
  }
  if ('browseQuery' in d) JMGuide.open(field.value.trim());
  if ('reset' in d) {
    field.value = '';
    filter = 0;
    if (tab === 2) window.JMQuotes?.reset();
    controls();
    render();
    field.focus({ preventScroll: true });
  }
  if ('person' in d) profile(+d.person);
  if ('step' in d && pane.open && b.closest('.profile')) turn(+d.step);
  if ('copy' in d) copy(+d.copy, b);
  if ('again' in d || b.id === 'draw') draw();
  if (b.id === 'close') closePane();
  if (b.classList.contains('brand')) {
    e.preventDefault();
    if (tab === 0) {
      field.value = '';
      filter = 0;
    }
    state[0] = { f: 0, q: '' };
    switchTab(0);
  }
});
pane.addEventListener('click', (e) => {
  if (e.target === pane) closePane();
});
document.addEventListener('keydown', (e) => {
  if (e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.target.tagName === 'TEXTAREA') return;
  if (pane.open) {
    if (e.target.closest('input, select, [contenteditable], .jmPlay')) return;
    if (e.key === 'ArrowRight') turn(1);
    if (e.key === 'ArrowLeft') turn(-1);
    return;
  }
  if (e.target === field) {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (tab === 2 && JMGuide.isClassics(field.value)) {
        JMQuotes.open();
      } else if (tab === 0 && field.value.trim() && showing.length === 1) {
        const card = grid.querySelector('.card');
        card.focus({ preventScroll: true });
        card.click();
      } else {
        field.blur();
        $('.toolbar').scrollIntoView({block:'start', behavior:'instant'});
      }
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      field.value = '';
      render();
      field.blur();
    }
    return;
  }
  if (e.target.closest('input, select, [contenteditable], dialog')) return;
  if (e.key === '/' && window.JMGuide && !document.querySelector('dialog[open]')) {
    e.preventDefault();
    const input = tab === 7 ? $('#jaHost') :
      !$('.toolbar').hidden && !$('#finder').hidden ? field : null;
    if (!input) return JMGuide.open();
    input.scrollIntoView({ block: 'center', behavior: 'instant' });
    input.focus({ preventScroll: true });
  }
});
field.addEventListener('input', render);
// jmShowHomeArt 挂图前先监听。直达内页不取横幅，慢网下等画面就绪再放飞鹤群。
const skyArt = $('.sky template').content.querySelector('.skyArt');
skyArt.onload = () => { $('.hero').dataset.painted = ''; };
skyArt.onerror = () => { skyArt.hidden = true; };
$('#sparks').innerHTML = Array.from({ length: 20 }, () => {
  let size = 1 + Math.random() * 2;
  return (
    '<i style="width:' +
    size +
    'px;height:' +
    size +
    'px;left:' +
    Math.random() * 95 +
    '%;top:' +
    Math.random() * 100 +
    '%;animation-delay:-' +
    Math.random() * 15 +
    's;animation-duration:' +
    (7 + Math.random() * 12) +
    's"></i>'
  );
}).join('');
// 名录在首页下方。背景拼图没有原生懒加载，接近名录时再取一次。
if (typeof IntersectionObserver === 'function') {
  const sky = $('.hero');
  new IntersectionObserver(([entry]) => {
    sky.toggleAttribute('data-away', !entry.isIntersecting);
  }).observe(sky);
  grid.dataset.waitPortraits = '';
  const portraits = new IntersectionObserver(([entry]) => {
    if (!(entry.isIntersecting ?? entry.intersectionRatio > 0)) return;
    delete grid.dataset.waitPortraits;
    portraits.disconnect();
  }, { rootMargin: '480px 0px' });
  // 专题和新绘入口稍后才插入名录上方，等它们就位后再测距离。
  document.addEventListener('DOMContentLoaded', () => portraits.observe(grid), { once: true });
}
switchTab(0, false);
let ctx,
  master,
  clock,
  on = false,
  at = 0;
const score = [
  50,
  57,
  62,
  64,
  66,
  null,
  69,
  66,
  64,
  62,
  null,
  57,
  59,
  null,
  54,
  57,
  47,
  54,
  59,
  62,
  64,
  null,
  66,
  69,
  71,
  69,
  null,
  64,
  62,
  57,
  null,
  null
];
function pluck() {
  if (!on || document.hidden) return;
  const note = score[at++ % score.length];
  if (note === null) return;
  const t = ctx.currentTime,
    f = 440 * 2 ** ((note - 69) / 12);
  for (const [ratio, vol, dur] of [
    [1, 0.27, 4.3],
    [2.002, 0.09, 2.4],
    [3.004, 0.04, 1.4],
    [4.01, 0.014, 0.68]
  ]) {
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.frequency.value = f * ratio;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.013);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
}
$('#sound').onclick = async () => {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
    }
    if (!on) stopSongs();
    await ctx.resume();
    on = !on;
    clearInterval(clock);
    master.gain.setTargetAtTime(on ? 0.32 : 0, ctx.currentTime, 0.05);
    if (on) {
      pluck();
      clock = setInterval(pluck, 820);
    }
    $('#sound').setAttribute('aria-pressed', on);
    $('#sound').title = (on ? '关闭' : '开启') + '山间琴音';
    toast('琴音已' + (on ? '开启' : '关闭'));
  } catch {
    toast('当前浏览器无法播放琴音');
  }
};
document.addEventListener('visibilitychange', () => {
  if (ctx && on) {
    if (document.hidden) ctx.suspend();
    else ctx.resume();
  }
});
