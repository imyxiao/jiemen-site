'use strict';
// 发布版按文件内容标记版本，原始路径继续用于数据校验、下载命名和离线阅读。
function jmAsset(file) {
  const rev = window.JM_ASSETS?.[file];
  return rev ? file + '?v=' + rev : file;
}
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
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
  recent = [],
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
  ['迪士尼o', '迪士尼o-O', '12157371'],
  ['宝姐', '电饭宝OoO', '9046690'],
  ['牛姐', '水牛户外', '水牛渡', '9314167'],
  ['小田', '叫我小田大王吧', '小田大王0125', '麦浪坡', '田间大王', '12846805'],
  ['小冉', '小冉xoxo', '枕月亭', '枕月仙子', '12869858'],
  ['苏阿灿', '苏阿灿户外', '七星营', '掌灯营主', '3903192', '37777'],
  ['隐灾', '隐灾哥', '听雷道人', 'Jered-隐灾'],
  ['充电宝', '充电宝空电版', '听铃道人', '电玩xoxo'],
  ['帅宝', 'Jered-帅', '问扇道人'],
  ['苏州哥', '颜7有鸟', '七星道人', '苏州OPPAI'],
  ['肖哥', '观微真人'],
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
function jmMatches(compact, terms) {
  return terms.every((aliases) =>
    aliases.some((word) => (word === '251' ? /(?:^|\D)251(?!\d)/.test(compact) : compact.includes(word)))
  );
}
for (const p of people) {
  if (!groupOf.has(p.branch)) p.branch = '外门';
  p.g = groupOf.get(p.branch);
  p.old ??= [];
  p.qs ??= [];
  p.title ||= p.n;
  p.pos ||= p.branch;
  p.face = /^(?:头像\/\d+\.(?:jpg|png|webp)|data:image\/svg\+xml;base64,)/.test(p.face) ? p.face : '';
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
      ...p.old,
      p.i === 6 ? '麻将哥 cs 哥' : '',
      p.i === 12 ? '1 哥 一哥' : '',
      p.i === 16 ? '扫把管理员 扫地僧 扫帚 看管扫帚 封尘金锁 金扫把 金扫帚 黄金扫把 黄金扫帚 十五灵石' : '',
      p.i === 4 ? '徐哥 徐凤年' : '',
      p.abode,
      p.i === 2 ? '肖哥 执笔人 记录者 传播者' : '',
      p.uid === '51542735' ? '苏少 金阙峰 厦门王 万宝阁 杰门财神爷' : ''
    ].join(' ')
  );
  p.tags = p.qs.map(([type, t, r, m]) => {
    const q = { id: qs.length, p, type, t, r, m };
    qs.push(q);
    if (type === '本人弹幕' && m.length <= 40) pool.push(q);
    return q;
  });
}
for (const [member, line, term, note] of archive.glosses) {
  people[+member].tags[+line].gloss = { term, note };
}
function annotation(q) {
  const note = q.gloss || window.JMQuotes?.top(q);
  return note
    ? '<aside class="gloss"><b>' + (q.gloss ? '观微批曰' : '镇宗十句') + ' · ' + esc(note.term || note.title) + '</b>' + esc(note.note) + '</aside>'
    : '';
}
const stories = [
  [
    '一笔定高下',
    "杰哥的名字前头有个 Jered。暖妹这儿，好些人跟着挂上了这块招牌。十二月二十一日，阿绿翻完旧话，嫌有人只学会了改名，说话还欠点火候。\n他当场示范。「我命令你！」停五秒。「立刻！」又停五秒。「马上！」观微都站起来了，再等四秒，军令落地，「去吃药！」\n戒律堂的 CS 哥一声没催，等他说完，递上五个字母，Jered。原来阿绿教了一堂规矩，题头的 j 却写小了。\n一秒后，阿绿已把题头换成「严谨的Jered句式」。再过八秒，堂主的批语才到，「第一个要大写」。先生还在批卷，学生先把错改了。",
    [
      [5, 0],
      [5, 1],
      [5, 2],
      [5, 3],
      [5, 4],
      [6, 1],
      [5, 5],
      [6, 0]
    ]
  ],
  [
    '小火龙隔海招人',
    "十二月二十一日下午，大舅哥门前忽然多出好几个 Jered。杰哥原以为大家只是闹着玩，走近一瞧，好家伙，真把他的名号挂到自己名字前头了。\n小畅刚跟杰哥打过包票，二十秒后就来贴招人榜。榜头特地空出四格，后头一行大字，「Jered家族大规模招人」。隔了两秒，他自己又贴一张。\n再过十四秒，远在海外的小火龙也捎来一张。字字相同，开头那四格空白却没了。想来万里传书，纸要省着用。\n观微去数今日招来几位。好大的规模。墙上三张榜，墙下两个人，都是来贴榜的。",
    [
      [9, 6],
      [7, 0]
    ]
  ],
  [
    '双铃同问',
    "英梓这儿有堂课，先生不大肯讲，学生偏爱听。杰哥只要说出一句哄人开心的新鲜话，大伙儿就抄下来，管它叫宗门心法。\n十二月二十二日中午，半梦道人在门里催族长传心法。门外又来了个 1 哥，想进内门，求个旁听的座。两边眼巴巴等了一阵，先生没出声，两串铃倒一齐响了。\n十二点四十九分零三秒，两个人同时问，「族长！面子辣么重要吗？」连那个俏皮的「辣」字都落在同一处。\n守门人原备了三道暗号，第二道便省了。还问什么师承？门里门外，连催老师交功课的口音都一样。",
    [
      [11, 0],
      [12, 0],
      [11, 1],
      [12, 7],
      [8, 3],
      [11, 3]
    ]
  ],
  [
    '半盏茶为师',
    "牛汁哥是来英梓这儿听课的。十二月二十二日，他等了十来分钟，等到杰哥谈起给人送咖啡。管它是谁送的，人家喝得开心就好。\n下午一点刚过八秒，先生讲完。十七秒后，牛汁哥说「学会了」。观微转身去给新弟子沏茶。\n烟皇听着也羡慕，才感慨了一声，要是自己有这本事就好了。十三秒后，有人点了他的名，「烟皇 好好学」。谁呀？刚才那位新弟子。\n从学会到收徒，统共五十八秒。茶端回来，观微临时改了口，先生请。新先生没空喝，正忙着替学生争取开个「+1」，往后按一下就能跟读。",
    [
      [8, 0],
      [8, 1],
      [8, 2]
    ]
  ],
  [
    '墙外有真经',
    "杰哥在英梓这儿说句体贴话，转眼就有一群人跟着学。学的人越多，说的人越不好意思。十二月二十二日午后，杰哥已经在犯愁，刚才的话这么多人都瞧见了，往后还怎么见人？\n温华，就是大伙儿常喊的徐哥，出来替他壮胆。「杰哥，为了心爱的她开心勇敢一次没什么的」。\n过了十一秒，1 哥把这句一字不差地又送了一遍。倒是个好心肠，唯恐杰哥没听清。\n只是杰哥怕的，恰好就是听见的人太多。门里一个徐哥，门外一个 1 哥，里头有漏听的，出门还能再听一遍。",
    [
      [4, 3],
      [12, 2]
    ]
  ],
  [
    '谷主让贤',
    "十二月二十二日夜里，大舅哥这儿有两位格外谦让的客人。一位是罡哥，一位是焚香谷的谷主烟皇。两人都觉得，碰上该说好听话、讨人欢心的时候，理当先请杰哥来。\n听听罡哥怎么请。「杰哥怎么说。这个你先舔」。这个「舔」字，是同门拿彼此打趣，笑谁最肯卖力哄人。\n十秒后，烟皇原样又来一遍。连中间那个句号都留着。前半句听着像商量，停一停再读下半句，差事已经派好了。\n杰哥后来请兄弟们别再调侃他。可惜两位让得太快，头一份都让给了同一个人。",
    [
      [1, 3],
      [3, 3]
    ]
  ]
]
  .concat(archive.extra)
  .map(([title, text, refs], i) => ({ title, text, i, parts: refs.map(([id, k]) => people[id].tags[k]) }));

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
    esc(p.title) +
    (titleNote(p, large) ? '<small>' + esc(titleNote(p, large)) + '</small>' : '') +
    '</div><div class="id"><span>斗鱼 ID</span> ' +
    esc(p.n) +
    '</div>' +
    (large ? '<div class="id">UID　' + esc(p.uid) + '</div>' : '') +
    '</div></div>'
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
    '<time>' +
    esc(q.t.slice(5)) +
    '</time>' +
    '</span>'
  );
}
function copyBtn(q) {
  const button = '<button class="copy" data-copy="' + q.id + '">' + icon('copy') + '复制</button>';
  const share = window.JMQuotes?.share(q);
  return share ? '<span class="jqActions">' + button + share + '</span>' : button;
}
function quote(q, inside = false) {
  return (
    '<div class="' +
    (inside ? 'verse' : 'say') +
    '" style="--tone:' +
    q.p.tone +
    '">' +
    (inside ? '' : author(q.p)) +
    '<blockquote>' +
    esc(q.m) +
    '</blockquote>' +
    (inside ? '' : annotation(q)) +
    '<div class="qbar">' +
    qmeta(q) +
    copyBtn(q) +
    '</div>' + (!inside && tab === 2 ? window.JMRead?.sameQuote(q) || '' : '') + '</div>'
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
$('#rosterSize').textContent = hanNumber(people.length) + '人列传';
$('#photoLabel').textContent = hanNumber(people.length) + '人群像';
function pic(i, scene = false) {
  if (i >= originalSeats) {
    const p = people[i];
    const image = scene === true ? p.scene : p.portrait;
    const thumb = scene === true ? p.sceneThumb : p.portraitThumb;
    const dedicated = /^头像\/\d+-(?:portrait|scene)\.(?:jpg|png|webp)$/.test(image);
    const label = p.title + (dedicated ? (scene === true ? '故事插图' : '仙侠画像') : '头像');
    return (
      '<img class="painting individual" loading="lazy" decoding="async" alt="' +
      esc(label) +
      '" src="' +
      esc(jmAsset(dedicated ? thumb || image : p.face)) +
      '">'
    );
  }
  if (i === 16)
    return (
      '<span class="painting keeper" role="img" aria-label="司尘道人仙侠画像">' +
      '<img alt="" loading="lazy" decoding="async" src="' + esc(jmAsset('素材/掌帚使.webp')) + '"></span>'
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
    '<section class="chapter study"><small>杰学传灯　/　第' +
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
      '</b><small>斗鱼 ID　' +
      esc(p.n) +
      '</small></div></div>' +
      '<div class="lampLine" aria-hidden="true">' +
      fireLamp() +
      '</div><p class="couplet">' +
      esc(item.lines)
        .split('/')
        .map((l, n) => '<span>' + l + (n ? '。' : '，') + '</span>')
        .join('') +
      '</p>' +
      '<h3>杰哥原话</h3>' +
      quote(item.master, true) +
      '<h3>' +
      (id === 0
        ? '开山后记'
        : esc(p.title) + ' · ' + (item.student.type === '水友转引' ? '水友转引' : '本人原话')) +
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
      '</p><small>引文各有出处，师徒对答由观微添笔。</small>' +
      '</section><div class="switch"><button data-lesson="' +
      prev.member.i +
      '">← 上一课</button><button data-toc>' +
      courseCount +
      '课</button><button data-lesson="' +
      next.member.i +
      '">' +
      (k === lessons.length - 1 ? '从头再学' : '下一课') +
      ' →</button></div>',
    '杰学传灯 · ' + item.title,
    replaceCurrent,
    'lesson-' + p.uid
  );
}
function studyList() {
  focusId = -1;
  openPane(
    '<section class="chapter handlist"><small>杰学传灯　/　' +
      courseCount +
      '课</small><h2>一灯传遍' +
      courseCount +
      '席</h2><p>先看杰哥怎么说，再看大伙儿学成什么样。每个人有一课，可以挑着看。</p>' +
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
    '杰学传灯 · 课目', false, 'lessons'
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
    ' ↗</button>'
  );
}
function nightStory(i, replaceCurrent = false) {
  const act = archive.night[i];
  focusId = -1;
  const nav = watches
    .map((name, k) => '<button data-watch="' + k + '" aria-pressed="' + (k === i) + '">' + name + '</button>')
    .join('');
  const quotes = act.refs
    .map(([index, j]) => {
      const q = people[index].tags[j];
      return '<div class="nightQuote">' + author(q.p) + quote(q, true) + '</div>';
    })
    .join('');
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
      '<div class="nightNotes"><details><summary>翻看本更原笺　·　共' +
      numeral(act.refs.length - 1) +
      '则</summary>' +
      quotes +
      '</details>' +
      '<details><summary>采风小记　·　斗鱼出处</summary>' +
      notes +
      '</details></div>' +
      '<p class="nightEnd">' +
      (i === 4 ? '五更已尽　◇　卷中人尚未走远' : '下回　·　' + esc(archive.night[next].name)) +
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
function lecture() {
  const desk = $('#nightDesk');
  desk.hidden = tab !== 1;
  desk.innerHTML = tab === 1 ? nightAd() : '';
  const entry = $('#lecture');
  const id = [0, 12, 2, 7, 8, null, 4, null, null][tab];
  const lesson = lessonFor(id) || lessons[0];
  entry.hidden = id === null || !lesson;
  if (entry.hidden) {
    entry.replaceChildren();
    return;
  }
  entry.innerHTML =
    '<button class="masterLine" data-lesson="' +
    lesson.member.i +
    '"><b>祖师手札</b><span>' +
    esc(lesson.master.m) +
    '</span><strong>学此句 ↗</strong></button><button class="toc" data-toc>' +
    courseCount +
    '课</button>';
}
const vows = [
  ['玉籍留名', '认人看名帖背后的号。烟皇换了好几个名字，名册上仍只占一行。省下的纸，够给他另写一卷曾用名。', 3, 2],
  ['听钟辨师徒', '张震岳连喊五声阿杰，算他一个人来上课。跟来的鹿另算。', 10, 0],
  ['辞山须过桥', '连说两声「走了」，仍算在席。守门人只认桥上的脚印。', 0, 15],
  ['寄盏惜寸墨', '请牛姐送咖啡，可以不署名。碰上那个「又」字，知道是谁的先别抢答。', 0, 1],
  ['一扇一笔账', '罡哥请客，想从阿绿的鱼翅里扣，得先问阿绿。满屏的「+1」不能替他点头。', 1, 5],
  ['执尺先临帖', '写师父的名字，J 要大写。忘了的，去听阿绿把吃药那四句再讲一遍。', 6, 5],
  ['两峰共一堂', '牛汁哥开课，1哥在门外听，照例免收学费。只有一条，等先生说完再交卷。', 8, 12],
  ['借帚不借风', '金扫帚归塞克斯管。若是风先扫净了院子，头功记在秋风名下。掌帚使可以歇一天，不许替秋风领赏。', 14, 16],
  ['半弧待回音', '谁说的话就记在谁名下，转述也要写明。杰哥那句「试探」少了半个括号，CS哥手再痒，也不许补。', 2, 6],
  ['风雨共归舟', '同门真碰上难事，玩笑先停一停。要劝人从头再来，记得像杰哥那样，先说「我们」。', 0, 4]
];
function card(p) {
  const q = p.tags[0];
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
    face(p) +
    '</div><div class="who">' +
    esc(p.title) +
    (titleNote(p) ? '<small>' + esc(titleNote(p)) + '</small>' : '') +
    '</div></div><div class="body"><div class="id"><span>斗鱼 ID</span> ' +
    esc(p.n) +
    '</div>' +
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
    note: '杰哥托牛姐送杯咖啡给英子。谁请的？就说是昨晚惹她生气的水友。第二天再来点单，他只在「惹她生气」前面添了个「又」字。',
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
    note: '烟皇问大鹅，能不能给个房管。满堂都在猜他想封谁，他却先解释了一句「不是 我不封人」。又过了二十来秒，他才补上四个字「我是防封」。',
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
    note: '徐哥告诉文文，这屋里有一位老公粉，他知道是谁，可他不能说。按理说，话停在这儿，嫌疑人还有满满一屋子。',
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
    note: '在暖妹这儿，阿绿教大家学杰哥说话，CS哥就在旁边挑错，连 Jered 的 J 该大写都要管。唯独有一句，谁也没改过谁的。',
    end: '「暖妹天天开心」。单在十二月，观微就数到五回，两人同一秒写下这六个字。平常一个教，一个改。到她跟前，倒像是商量好了一起念。',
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
    note: '十二月四日夜里，1哥刚跟罡哥说家在江西。观微按着他说的在图上点了个圈。才过十二秒，住址就改成了「羊羊在哪我家就在哪，我决定了」。',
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
    '<article class="judge river">' +
    window.riverChapter(i) +
    '<div class="panorama">' +
    f.ids
      .slice(0, 2)
      .map((id) => pic(id))
      .join('') +
    '<div><small>问情谱　·　第' +
    numeral(i) +
    '折　·　' +
    f.lady +
    '</small><h3>' +
    f.peak +
    '</h3><div>' +
    f.line.split('，').join('，<wbr>') +
    '</div></div></div><p>' +
    esc(f.note) +
    '</p>' + (f.end ? '<p class="note">' + esc(f.end) + '</p>' : '') +
    '<div class="refs"><button data-river="' + i + '">读《' + esc(tale.title) + '》 · 共' +
    hanNumber(tale.stages.length) + '折 →</button></div>' +
    (stats
      ? '<div class="where">' + f.peak + '　·　此处发言 / 本人全部发言</div><div class="reckon">' + stats + '</div>'
      : '') +
    (tale.coverId ? '<div class="refs"><button data-read="peak-' + room + '">再听一段 · ' +
      esc(tale.place) + '小志</button><button data-read="painting-' + tale.coverId + '">看画中另一件趣事 →</button></div>' :
    '<details><summary>看原话 · ' +
    f.refs.length +
    ' 条</summary>' +
    f.refs
      .map(getRef)
      .map((q) => '<div class="proof">' + author(q.p) + quote(q, true) + '</div>')
      .join('') +
    '</details><div class="refs"><button data-scene="' +
    f.scene +
    '">' +
    (i === 3 ? '看五回同时落笔' : esc(stories[f.scene].title)) +
    ' ↗</button><button data-book="' +
    f.book +
    '">参《' +
    books[f.book].name +
    '》</button></div>') +
    '<div class="refs">' +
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
function letterMenu(ids, compact = false) {
  if (!ids.length) return '';
  const list = ids
    .map((i) => {
      const rec = archive.letters[i],
        p = people[i],
        k = { 3: 0, 4: 2, 5: 2, 6: 2 }[i];
      const sample = getRef(rec.items[k].line).m;
      return (
        '<button data-letter="' +
        i +
        '">' +
        pic(i) +
        '<span><b>' +
        esc(p.title) +
        ' · ' +
        esc(rec.head) +
        '</b><small>' +
        (compact ? '读他的故事 →' : esc(sample)) +
        '</small></span></button>'
      );
    })
    .join('');
  return (
    '<section class="sidebook' +
    (compact ? ' compact' : '') +
    '">' +
    (compact
      ? ''
      : '<h3>灯下别传　·　' +
        hanNumber(ids.length) +
        '人' +
        hanNumber(ids.reduce((n, id) => n + archive.letters[id].items.length, 0)) +
        '则</h3>') +
    '<div>' +
    list +
    '</div></section>'
  );
}
function letterBook(i, replaceCurrent = false) {
  focusId = -1;
  const p = people[i],
    v = archive.letters[i],
    room = realmFor(i).peak + ' · ' + realmFor(i).lady;
  const entry = (s, n) => {
    const line = getRef(s.line),
      extra = s.refs.map(getRef);
    return (
      '<article class="case"><h3>其' +
      numeral(n) +
      '　' +
      esc(s.title) +
      '</h3>' +
      quote(line, true) +
      '<p>' +
      esc(s.story) +
      '</p><p class="comment">' +
      esc(s.end) +
      '</p>' +
      (extra.length > 1
        ? '<details><summary>看前后几句原话 · ' +
          extra.length +
          ' 条</summary>' +
          extra.map((q) => '<div class="proof">' + author(q.p) + quote(q, true) + '</div>').join('') +
          '</details>'
        : '') +
      '</article>'
    );
  };
  const next = i === 6 ? 3 : i + 1;
  openPane(
    '<section class="chapter letters"><small>问情别传　/　' +
      room +
      '</small><div class="dispatch">' +
      pic(i) +
      '<div><h2>' +
      esc(p.title) +
      ' · ' +
      esc(v.head) +
      '</h2>' +
      esc(v.poem).replace('，', '，<br>') +
      '</div></div><p>' +
      esc(v.intro) +
      '</p><small>原笺照录，故事由观微添笔。没点名的那位，就留给你猜了。</small>' +
      v.items.map(entry).join('') +
      '</section><div class="switch"><button data-person="' +
      i +
      '">← ' +
      esc(p.title) +
      '小传</button><button data-fate="0">问情谱</button><button data-letter="' +
      next +
      '">再访' +
      esc(people[next].title) +
      ' →</button></div>',
    p.title + ' · 问情别传',
    replaceCurrent,
    'letter-' + p.uid
  );
}

function feeling() {
  const tags = ['全部', ...fates.map(x => x.lady.split(' · ').pop())];
  return (
    '<div class="passes" aria-label="选一处读故事">' +
    tags.map((x,k) => '<button data-fate="' + k + '" aria-pressed="' + (filter === k) + '">' + esc(x) + '</button>').join('') +
    '</div>' + window.JMAlbums.index(filter) +
    '<button class="jmAsideTale" data-fun="romance"><b>替他们回一句</b>五篇互动番外，结局由你选。' + icon('arrow') + '</button>' +
    window.JMPlay.promo() + window.JMArt.promo() +
    window.JMPortraitBook.promo() +
    window.JMPortraitBook.guestBook() +
    window.JMPortraitBook.news() +
    (filter ? '' : letterMenu([3, 4, 5, 6]))
  );
}
function tie(id) {
  const i = fates.findIndex((f) => f.ids.includes(id));
  return i === -1
    ? ''
    : '<button class="to" data-fate="' + (i + 1) + '">问情谱 · ' + fates[i].peak + ' →</button>';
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
    '<aside class="freehall"><small>惊雷峰　·　别院</small><h2>逍遥阁</h2><p>牛汁哥立阁规，入座但求一笑。自打塞克斯领了鎏金净尘帚，东院扫完还得扫西院。阁主问他何故不笑。他说，阁规写得明白，入座才笑。您倒是让我坐下呀。</p><div>阁主 ' +
    author(people[8]) +
    '　掌帚 ' +
    author(people[16]) +
    '</div></aside>' +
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
      '<div class="refs">' +
      lessons
        .filter((l) => l.book.i === b.i)
        .map(
          (l) =>
            '<button data-lesson="' +
            l.member.i +
            '">随' +
            esc(l.member.title) +
            '习 · ' +
            esc(l.title) +
            '</button>'
        )
        .join('') +
      '</div>' +
      '<h3>原卷影录</h3>' +
      b.pages.map((q) => '<div class="proof">' + author(q.p) + quote(q, true) + '</div>').join('') +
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
function openRecord(i) {
  focusId = -1;
  openPane('<div class="excerpt">' + story(stories[i], true) + '</div>', '传功实录', false, 'record-' + (i + 1));
}
function story(s, full = false) {
  const refs = JMRead.library().docs.get('record-' + (s.i + 1)).refs;
  const rooms = new Set(refs.map(x => x.room)),
    days = new Set(refs.map(x => x.time.slice(5, 10))),
    multi = rooms.size > 1 || days.size > 1;
  return (
    '<article class="entry" data-story="' + s.i + '"><div class="num">卷' +
    numeral(s.i) +
    '　·　' +
    (multi ? (days.size > 1 ? '几日旧事' : '同日两地') : esc(refs[0].time.slice(5, 10) + '　' + refs[0].room)) +
    '</div><h2>' +
    esc(s.title) +
    '</h2><p>' +
    s.text.split(/\n+/).map(esc).join('</p><p>') +
    '</p><details class="jrAlso jrRecord"' + (full || field.value.trim() ? ' open' : '') + '><summary>当时的原话 · ' + refs.length + '</summary>' +
    refs
      .map(
        (z) =>
          '<div class="group">' +
          (people[z.i] ? author(people[z.i]) : esc(z.guest)) +
          '<time>' +
          esc(multi ? z.room + '　' + z.time.slice(5) : z.time.slice(11)) +
          '</time><p>' +
          esc(z.text) +
          '</p></div>'
      )
      .join('') +
    '</details>' + (full ? JMRead.continuation('record-' + (s.i + 1)) : '<div class="jrRelated"><button data-read="record-' + (s.i + 1) + '">读全篇与出处 →</button></div>') + '</article>'
  );
}
const state = tabs.map(() => ({ f: 0, q: '' }));
const filters = [
  groups,
  ['全部实录', '同场接招', '跨场对照', '宗主出场'],
  ['全阁', '杰哥', '门人', '转引', '有点评'],
  [],
  ['全部秘籍', '情门', '身法', '心法', '号令'],
  [],
  ['镇宗十句', '问情榜', '传功榜'],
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
  if (t === 6) return [ten, ten.slice(0, 3), votes][k];
  return [];
}
function controls() {
  $('.toolbar').hidden = !filters[tab].length;
  $('#finder').hidden = tab === 6;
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
      '搜称谓、斗鱼 ID 或 UID',
      '搜人物、房间、故事',
      '搜原话、人物、房间、点评',
      '',
      '搜秘籍、口诀、原话',
      '',
      '',
      ''
    ][tab] || '';
  field.setAttribute('aria-label', tabs[tab] + '搜索');
  all('[data-tab]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.tab === tab));
}
function render() {
  $('#results').textContent = '';
  window.JMPortraitBook?.doors(tab === 0 && !filter && !field.value.trim());

  grid.className = ['gallery', 'stories', 'quotes', 'diagram', 'library', 'trial', 'rankings', 'fates', 'arts'][
    tab
  ];
  if (tab === 8) {
    renderArts();
    return;
  }
  if (tab === 7) {
    grid.innerHTML = feeling();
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
    grid.innerHTML = ranking();
    window.JMDouBang.mount(grid, filter);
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
      ...p.old,
      ...(realmFor(p.i) ? [realmFor(p.i).peak, realmFor(p.i).lady, ...realmFor(p.i).aliases.split(' ')] : [])
    ].some((label) => label && rosterNames.includes(norm(label).replaceAll(' ', '')));
  const precise = tab === 0 && rosterQuery && people.some(exactMatch);
  const rows = candidates(tab, filter);
  const items = rows.filter((x) => {
    if (precise) return exactMatch(x);
    if (tab === 2 && window.JMQuotes) return window.JMQuotes.matches(x, query);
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
        : tab === 1
          ? [x.title, x.text, ...JMRead.library().docs.get('record-' + (x.i + 1)).refs.map(q => q.search)].join(' ')
          : tab === 2
            ? [text(x), x.gloss?.term, x.gloss?.note].join(' ')
            : [x.name, x.desc, x.back, x.chant, x.chant?.replaceAll('/', ''), ...x.pages.map(text)].join(' ')
    );
  });
  if (tab === 0) showing = items;

  grid.innerHTML = items.map((x) => [card, story, quote, null, volume][tab](x)).join('');
  if (tab === 1) window.JMGuide?.contents(items);
  if (tab === 0 && !filter && !rosterQuery) grid.insertAdjacentHTML('beforeend', nightAd());
  if (tab === 2 && window.JMQuotes) return window.JMQuotes.report(filter, rows.length, items.length);
  $('#results').innerHTML =
    items.length && !field.value.trim()
      ? tab === 4
        ? '杰哥开口，同门提笔。点开一卷，看看这招出自哪句话。'
        : ''
      : (items.length
          ? '找到 ' + items.length + [' 位门人', ' 段实录', ' 条语录', '', ' 卷秘籍'][tab]
          : '未找到相关记录') + '　<button data-reset>清除筛选</button>';
}
const parts = [
  '门人名录',
  hanNumber(stories.length) + '回',
  hanNumber(qs.length) + '则',
  hanNumber(people.length) + '人',
  hanNumber(books.length) + '卷',
  '三卷',
  '掌卷',
  hanNumber(fates.length) + '卷',
  '雅集'
];
const summaries = [
  '',
  '看谁先开口，谁又添了一笔',
  '一笺原话，一笔闲评',
  '认门人、访山头，顺路看一场同游',
  '十卷杰学，从一句原话读起',
  '三卷六十问，先来一盏茶',
  '哪儿最热闹，谁又爱结伴夜游',
  '选名字看谁来过，点画听故事。原话照录，故事由观微添笔。',
  '听一首曲，翻一幅画'
];
function switchTab(n, scroll = true, section = 'rank') {
  if (tab === 8 && n !== 8) stopSongs();
  state[tab] = { q: field.value, f: filter };
  tab = n;
  $('.hero').hidden = n !== 0;
  $('.chapterHead').hidden = !n;
  $('#partName').textContent = tabs[n];
  $('#part').textContent = parts[n];
  $('#partNote').textContent = summaries[n];
  document.body.dataset.page = n;
  filter = state[n].f;
  field.value = state[n].q;
  document.title = '杰门群英录 2.0 · ' + tabs[n];
  window.JMTian?.setup(section);
  controls();
  lecture();
  if (n === 6 && window.JMTian?.extra()) {
    $('.toolbar').hidden = true;
    $('#lecture').hidden = true;
  }
  render();
  $('#filters').scrollLeft = 0;
  if (scroll) {
    window.scrollTo(0, 0);
    $('#shelf').focus({ preventScroll: true });
  }
  window.JMNav?.tab(n);
  window.JMGuide?.section(n);
}
function life(p) {
  const scenes = stories.filter((s) => s.parts.some((q) => q.p.i === p.i)),
    links = books.filter((b) => b.cast.includes(p.i));
  const peers = [
    ...new Set(
      [
        ...scenes.flatMap((s) => s.parts.map((q) => q.p.i)),
        ...(p.i === 14 ? [16] : p.i === 16 ? [14] : []),
        ...vows.filter((v) => v.slice(2).includes(p.i)).flatMap((v) => v.slice(2)),
        ...links.flatMap((b) => b.cast)
      ].filter((x) => x !== p.i)
    )
  ];
  const lesson = lessonFor(p.i);
  const refs = [
    ...links.map((b) => '<button data-book="' + b.i + '">读《' + esc(b.name) + '》</button>'),
    ...scenes.map((s) => '<button data-scene="' + s.i + '">' + esc(s.title) + ' ↗</button>')
  ];
  return (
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
      : '') +
    (lesson
      ? '<div class="lessonHint"><b>祖师手札</b><blockquote>' +
        esc(lesson.master.m) +
        '</blockquote><button class="to" data-lesson="' +
        p.i +
        '">同读第' +
        numeral(lesson.index) +
        '课 · ' +
        esc(lesson.title) +
        ' →</button></div>'
      : '') +
    (peers.length ? '<h3>同门往来</h3>' + tagGroup(peers) : '') +
    (refs.length ? '<div class="refs">' + refs.join('') + '</div>' : '')
  );
}
function photograph() {
  focusId = -1;
  const title = '杰门' + hanNumber(people.length) + '人群像';
  const rows = archive.rows
    .map(
      ([label, name, members]) =>
        '<section class="jmFamilyRow"><h3>' +
        esc(name) +
        '</h3><div class="seats" aria-label="' +
        esc(name) +
        '"><b>' +
        esc(label) +
        '</b>' +
        members
          .map(
            (i) =>
              '<button data-person="' + i + '">' + pic(i) + '<span>' + esc(people[i].title) + '</span></button>'
          )
          .join('') +
        '</div></section>'
    )
    .join('');
  openPane(
    '<div class="family"><h2>' +
      title +
      '</h2><p>点名字看他的故事。　<a class="jmRoom" href="' + esc(jmAsset('杰门群英录_合影.png')) + '" target="_blank" rel="noopener">看群像海报 ↗</a></p>' +
      rows +
      '<h3>冬夜新席 · 五人同框</h3><a class="winterTable" target="_blank" rel="noopener" href="' +
      esc(jmAsset('素材/冬夜新席.webp')) + '"><img loading="lazy" src="' + esc(jmAsset('素材/冬夜新席-小.webp')) +
      '" alt="苏州哥、帅宝、苏少、隐灾哥、充电宝并坐山门"></a>' +
      '<p>苏少拨了三遍算盘。明明只添了四双筷子，怎么还得多备一碟鱼？</p>' +
      '<h3>开山旧影 · 初代十七人</h3><div class="groupFrame"><button class="ensemble" aria-label="放大或还原合影" aria-pressed="false" data-zoom><span>放大合影</span></button></div></div>',
    title, false, 'photo'
  );
}
const gates = [
  [
    '叩山门',
    '某字藏心',
    '外门听经客',
    12,
    '山门只开半扇。莫把「某」字供出全名。',
    '你已识得某字。往后遇见某人，切记装作不识。'
  ],
  [
    '水牛渡',
    '隔夜回甘',
    '水牛渡掌柜',
    1,
    '替祖师送去两盏咖啡，切莫写错账。',
    '牛姐将账房钥匙交予阁下。切记，副族长挂账须阿绿亲临。'
  ],
  [
    '入迷阵',
    '隐身折返',
    '无影留声使',
    15,
    '藏得住行踪，算得清归期，方见真章。',
    '阁下遁术已成。开口之前，请先看一眼，锦鳞道人可在门外。'
  ],
  [
    '登啸月台',
    '灵犬三叠',
    '啸月台司鸣使',
    9,
    '三声之内，听出祖师究竟是何心境。',
    '檐前铜铃自今日起，准其告老还乡。'
  ],
  [
    '问祖师',
    '真假杰语',
    '无字天书传人',
    0,
    '四句话里，找出杰哥亲自发的那一句。',
    '阁主捧卷请祖师验明真身。祖师方要开口，温华抢先一步，敢问此号昨夜借过谁？'
  ]
];
const riddles = [
  [
    '杰哥是杰门的祖师。那天他在英梓这儿说自己没运气，原来好运都用在了哪儿？',
    '遇到某个人',
    '抢头炷香',
    '替阿绿赊账',
    '改一个没人认得的名号',
    '0-223',
    '刚说完没运气，才过二十七秒，杰哥就想起自己运气好在哪儿。问他遇见了谁，他只肯写「某个人」。'
  ],
  [
    '大家都在说给英梓送咖啡的事。杰哥说「谁送的不重要」，接着又说什么？',
    '开心最重要',
    '署名最重要',
    '牛姐保密最重要',
    '阿绿在场最重要',
    '0-1525',
    '这话讲得大方。前几天托牛姐送咖啡，杰哥连该怎么介绍送咖啡的人，都替牛姐想好了。'
  ],
  [
    '杰哥劝英梓「你不用成为其他人」。后半句他怎么说？',
    '你只是你自己',
    '你只需成为杰门中人',
    '你先把我放出来',
    '你先成为榜一',
    '0-29',
    '杰哥劝人做自己。一周后，两位同门把这句缩成三个字，连叹号都打得一模一样。说好的做自己呢？'
  ],
  [
    '杰哥让英梓停下来，把镜头转过去。看过风景，还请她看什么？',
    '看看自己',
    '看看榜一',
    '看看右下的小狗',
    '看看身后的罡哥',
    '0-1204',
    '群山满幅，只得半分。镜头回转，另一半才入了画。'
  ],
  [
    '英梓还在操心房间的事，杰哥劝她早点睡。「没事的」之后，他说谁可以从头再来？',
    '我们',
    '你们',
    '他们',
    '阿绿和他的账房',
    '0-413',
    '换成「你」也通顺，可那样一来，明早起身要重新上路的就只有她一个了。杰哥把自己也写了进去。'
  ],
  [
    '杰哥想请英梓喝咖啡，又不肯留真名。他托哪位熟人转交？',
    '牛姐',
    '牛汁哥',
    '烟皇',
    '西域传道使',
    '0-308',
    '牛姐守着小卖部，牛汁哥爱学杰哥说话。托错了人，英梓没等到咖啡，倒可能先听见第二个杰哥。'
  ],
  [
    '十二月十六日，杰哥托牛姐送咖啡给英梓。要是英梓问谁送的，牛姐该怎么说？',
    '昨晚惹她生气的水友',
    '昨晚睡得太早的小狗',
    '今日绝不惹她生气的人',
    '一位不愿付账的副族长',
    '0-308',
    '别人落款留名，祖师落款留案底。满座都能请咖啡，昨晚还惹过她生气的，能有几位？'
  ],
  [
    '前一天，杰哥自称「昨晚惹她生气的水友」。隔天再请英梓喝咖啡，「惹」字前添了哪个字？',
    '又',
    '未',
    '没',
    '敢',
    '0-372',
    '添「未」可以脱罪，添「又」足以认人。祖师亲手画押。'
  ],
  [
    '杰哥请英梓喝咖啡，当场连回礼也点好了。他盼英梓请他喝什么？',
    '奶茶',
    '拜师酒',
    '忘情水',
    '一碗孟婆汤',
    '0-96',
    '有来有往，才好再见。若选忘情水，明日这档生意还做不做？'
  ],
  [
    '起先，杰哥托牛姐给英梓送咖啡。后来大家也跟着送，他自己倒先纳了闷。哪句是他的原话？',
    '怎么都开始送咖啡了',
    '牛姐，给我留个雅座',
    '阿绿，此事你怎么看',
    '从今日起按杯收束脩',
    '0-1541',
    '十二分钟前，杰哥还说谁送的不重要。等到送咖啡的人一多，头一个打听起来的也是他。'
  ],
  [
    '开了隐身，本来可以悄悄来去。杰哥偏在英梓这儿报了行踪，说自己在哪儿？',
    '我在直播间',
    '我在山门外',
    '我在牛姐柜台下',
    '我在罡哥身后',
    '0-197',
    '形隐而声不隐。此术尚欠一味药，名曰闭口。'
  ],
  [
    '杰哥明明开着隐身，还是叫人认了出来。他说了哪句？',
    '我隐身你都知道我在',
    '我没来你怎么也知道',
    '我隐身了你看谁呢',
    '可是纸飞机泄了密',
    '0-554',
    '若真怕人认出，默默走便是。偏要停下来，细问人家是如何认得的。'
  ],
  [
    '十二月十九日凌晨，杰哥在英梓这儿道别，先报了个气温。他说几度也不会冷？',
    '9°',
    '0°',
    '52°',
    '牛姐手中那杯的温度',
    '0-491',
    '九度不冷，过门却难。掌帚使查过，阶前并无积雪。'
  ],
  [
    '寒夜里，杰哥说完不冷就跟英梓告辞。两声「我走了」，前后相隔多久？',
    '十三秒',
    '一炷香',
    '五十七秒',
    '从冬至走到立春',
    '0-492',
    '前句零时四十九分五十四秒，后句零时五十分七秒。所行几步，无人作证。'
  ],
  [
    '杰哥深夜跟英梓道别，临走又折回来道了一回。第二声「我走了」前，还嘱咐了哪句？',
    '你慢慢跳',
    '你慢慢找',
    '你不必留',
    '我明天又来',
    '0-492',
    '一个慢慢跳，一个慢慢走。四分三十五秒后，原处又见祖师墨迹。'
  ],
  [
    '杰哥在英梓这儿自称小狗。那天他夸英梓长进了，小狗心里是什么滋味？',
    '很欣慰',
    '想升内门',
    '不服戒律堂',
    '嫌今日没有肉骨头',
    '0-74',
    '欣慰二字像极了师父看徒弟。读到最后三声，才知是谁训的谁。'
  ],
  [
    '杰哥把英梓叫作主人。道过晚安，句尾还跟了几声「汪」？',
    '三声',
    '一声',
    '五声阿杰',
    '一声也无，怕吵醒主人',
    '0-90',
    '少一声礼数未周，多一声便要惊动山门接引使。'
  ],
  [
    '送礼用的鱼翅，杰哥给自己定了每天的份额。今天用完了，明天怎么办？',
    '明天继续',
    '明天也没法继续了',
    '明天直接扣阿绿的',
    '明天戒了',
    '0-232',
    '选了「也没法」的，大概读过小畅那一版。杰哥明天还有预算。'
  ],
  [
    '杰哥开玩笑说想换个名字，还要「串到极致」，把玩笑开到底。他想叫什么？',
    '英梓的小狗',
    '啸月堂首席',
    '倾云阙的账房',
    '水牛渡常客',
    '0-20',
    '道号尚可隐姓，此名一挂，连该往哪座台上送信也省得问了。'
  ],
  [
    '杰哥试着叫英梓一声主人，还有点拿不准。在「辛苦了 主人」后，他又敲了什么？',
    '（试探',
    '（试探）',
    '（已撤回）',
    '（奉副族长之命）',
    '0-1582',
    '右边那半弧尚在候她回话。替他补全者，罚回藏经阁重学留白。'
  ],
  [
    '十二月二十三日凌晨，杰哥劝英梓别想得太多。哪句是他的原话？',
    '想这么多 不如停下看看风景',
    '看尽山河不如看我',
    '请先停下，容我打开高德',
    '风景虽好，还是牛姐家近',
    '0-1736',
    '满山传人爱教人往前冲，祖师这一回却请她停一停。'
  ],
  [
    '十二月十八日深夜，杰哥在英梓这儿下了道四个字的禁令。他不许她做什么？',
    '不许叹气',
    '不许小写',
    '不许外门偷听',
    '不许再扣阿绿的',
    '0-460',
    '开口是「不许」，听着挺凶。把后面两个字读完，才知道他是怕人犯愁。'
  ],
  [
    '十二月二十日夜里，杰哥在英梓这儿放了句狠话。哪句是他亲口说的？',
    '所以以后 不会再温柔模式了',
    '明日起我便封心锁爱',
    '我发誓再不请人喝咖啡',
    '以后只当自己的主人',
    '0-1077',
    '当夜十时立誓，次日凌晨一点又教人看风景。此誓的寿数，尚及不上一壶冷茶。'
  ],
  [
    '四选一 · 祖师中了魅惑，如何求援？',
    '我中了魅惑  来个人驱散一下',
    '中了便中了，谁也别来',
    '请大长老替我销了卷宗',
    '快请女君再施一次',
    '0-56',
    '字面上求的是解药。至于盼谁来施法，题中并未明言。'
  ],
  [
    '那晚，大家惦记着怎么保住房间。凌晨快两点了，杰哥怎么劝英梓？',
    '不用担心什么保房这些乱七八糟的 乖乖睡一觉吧',
    '别怕，我替你去找阿绿',
    '今夜全门陪你熬到天亮',
    '你且歇着，我去唤齐五堂人马',
    '0-411',
    '最后一关，收起诸般笑谈。难得有人惦记的头一件事，是她今晚能不能睡个好觉。'
  ]
];
// 引文按原笺编号查找。各卷、抽题和重练共用一套判卷记录。
const trialRefs = {
  2: ['0-29', '12-799', '14-91'],
  7: ['0-308', '0-372'],
  13: ['0-491', '0-492'],
  14: ['0-492', '0-493'],
  17: ['0-232', '9-2808'],
  22: ['0-1077', '0-1203']
};
const regularBook = riddles.map(([ask, a, b, c, d, ref, note], k) => ({
  ask,
  answers: [a, b, c, d],
  refs: trialRefs[k] || [ref],
  note,
  kind: gates[Math.floor(k / 5)][1]
}));
const secondGates = [
  [
    '桃花潭',
    '一字千金',
    '桃潭校书郎',
    10,
    '李白乘舟将欲行，忽闻岸上报排名。',
    '桃花潭水深千尺，藏不住你认得榜一。'
  ],
  [
    '翻旧账',
    '咖啡疑案',
    '水牛渡铁算盘',
    1,
    '牛姐提壶不落盏，先问哪位肯结单。',
    '牛姐准你坐堂。若有人称账记阿绿，须请阿绿到场。'
  ],
  [
    '捉迷藏',
    '隐身现形',
    '巡山照影使',
    12,
    '帘后藏身声难藏，一行小字漏灯光。',
    '今夜巡山不用灯。请祖师隐个身，循着他那声「我在」走便成。'
  ],
  [
    '辨临帖',
    '同门过招',
    '掌卷辨真使',
    8,
    '同门落笔一般齐，时辰差处见高低。',
    '这关要分清哪句是杰哥说的，哪句是水友学的。看到罡哥点咖啡，记得先看谁付钱。'
  ],
  ['守残灯', '深夜接句', '灯下知音', 0, '起时满座笑声喧，夜静谁还在案前？', '半卷供人笑，半卷劝人眠。']
];
const duel = (kind, ask, answers, refs, note) => ({ kind, ask, answers, refs, note });
const arrange = (ask, refs, note) => duel('排笺归时', ask, null, refs, note);
const secondBook = [
  duel(
    '诗坛点榜',
    '八月十九日，杰哥在大舅哥那儿聊唐诗。照他的说法，李白若开播，汪伦是什么身份？',
    ['榜一大哥', '房管大人', '隐身贵宾', '桃花潭摆渡人'],
    ['0-100789'],
    '旁人读《赠汪伦》，读出送别之情。祖师读到「不及」，先把贡献榜排了。'
  ),
  duel(
    '补全原话',
    '在英梓这儿，杰哥替大家把心里话译成一句大白话。「统一翻译」后面写了什么？',
    ['姐姐 想你了', '姐姐 我走了', '姐姐 我在呢', '姐姐 卡了吗'],
    ['0-110961'],
    '「姐姐」叫得清清楚楚，偏把「我」字省了。若问是谁在想，一抬眼，译官还在。'
  ),
  duel(
    '隔屏寻物',
    '祖师说，回头可以给人看看他做练习生时的视频。十一秒后，交代视频藏在何处？',
    ['另一个手机上', '小卖部的电脑里', '牛姐的粉丝群里', '榜一的收藏夹里'],
    ['0-110076', '0-110077'],
    '大长老翻完藏经阁，白忙活。原来祖师的功法分上下两部，得用两部手机。'
  ),
  duel(
    '一字之差',
    '两份「某个人」只差一字。十二月十四日写「我的运都用在……」，十六日把「在」改成什么？',
    ['来', '去', '于', '给'],
    ['0-117519', '0-223'],
    '两日磨成一个字，改来改去，最该填的那个名字依旧空着。'
  ),
  arrange(
    '十二月十六日丑时，祖师先叹运气，后算鱼翅。六分钟里，他发了哪三条？请按时间排好。',
    ['0-222', '0-223', '0-232'],
    '先说没运，再说运往何处去。原以为山穷水尽，末了还有一句「明天继续」。'
  ),

  duel(
    '记一笔',
    '十月十九日，杰哥跟英梓打赌，一分钟上四层。第二回写下「1个火箭」后，他说输了怎么办？',
    ['咖啡+1', '火箭+1', '钻粉+1', '主人+1'],
    ['0-107255', '0-107263'],
    '开头看是登楼，读到中间像要上天。算盘一拨，还是楼下小卖部的生意。'
  ),
  duel(
    '真迹辨伪',
    '杰哥跟英梓打赌，输了要加一杯咖啡。过了十几分钟，杰哥说心疼。哪句和原话一字不差？',
    ['我只心疼我的咖啡没了', '我只心疼我的火箭没了', '我只心疼我的鱼翅没了', '我只心疼我的榜一没了'],
    ['0-107295'],
    '两个月后，杰哥忙着给英梓点咖啡。这会儿他挂心的，还是自己没喝到的那一杯。'
  ),
  duel(
    '看押注',
    '十月二十五日，祖师以半年咖啡为注，要与什么对赌？',
    ['飞船', '超火', '一座水牛渡', '下半年的咖啡'],
    ['0-109510'],
    '别人问一艘飞船合多少鱼翅。祖师抬眼望了望天，报了个数，半年。'
  ),
  duel(
    '断双单',
    '十二月十五日午后，杰哥在牛姐的小卖部连说两遍「hi牛姐 咖啡给英子一杯」。只凭这两句，能确定什么？',
    ['两次发言相隔三十三秒', '牛姐实收了两杯钱', '英子饮尽了两杯', '牛姐找零三十三元'],
    ['0-94', '0-95'],
    '账上可记两声催，杯中未必两份水。时辰有据，收据没有。'
  ),
  arrange(
    '十二月二十二日，杰哥一头问牛姐有没有咖啡，一头在英梓那儿聊谁请客。三句原话怎么排？',
    ['0-1473', '0-1525', '0-1541'],
    '问时怕没有，送时怕留名，回头一看，最怕满街开分店。'
  ),

  duel(
    '自报行踪',
    '十月四日，祖师先以「我在」二字报到。二十二秒后，又亲口报出哪门苦功？',
    ['我24小时 高强度隐身', '我24小时 高强度挂房', '我24小时 高强度下线', '我24小时 高强度路过'],
    ['0-103672', '0-103673'],
    '此功一日十二时辰，从不间断。若问如何验明，须由本人每隔一会儿出来作证。'
  ),
  duel(
    '查一字',
    '送礼用的钱叫鱼翅。杰哥在英梓那儿解释为何隐身时，把鱼翅改了名。「因为不隐身 □翅就外流了」，缺的是哪个字？',
    ['英', '鱼', '金', '鸡'],
    ['0-110492'],
    '旁人家的鱼翅，到了祖师账上竟随了姓。若选鸡翅，请往膳堂领饭。'
  ),
  duel(
    '三息封口',
    '十一月七日，祖师举手自认隐身贵宾。三秒后又发了个什么表情？',
    ['🤫　噤声', '🙋　再举手', '👋　先告辞', '🙈　掩住眼'],
    ['0-111946', '0-111947'],
    '若把这两张笺倒着发，遁术还能多撑三秒。'
  ),
  duel(
    '再说一遍',
    '杰哥在英梓这儿宣布「不隐身了」。过了二十二秒，他又宣布了什么？',
    ['我说 我不隐身了', '我说 我又隐身了', '我说 我从没隐身', '我说 我隐身走了'],
    ['0-786', '0-787'],
    '守门人只敢记作「现身一次，声明两回」。两回都算出勤，戒律堂不答应。'
  ),
  arrange(
    '杰哥放话说以后不再温柔。过了午夜，他又担心英梓错过风景。把这三句话按时间排好。',
    ['0-1077', '0-1203', '0-1204'],
    '十点说从此不温柔。过了三小时一分二十八秒，他又怕她错过风景。'
  ),

  duel(
    '隔空挂账',
    '杰哥托牛姐送咖啡，自称昨晚惹英梓生气的水友。罡哥学他请暖姐，也不留真名，倒写明了让谁付账？',
    ['阿绿', '牛汁哥', '暖姐', '昨晚没睡的祖师'],
    ['0-308', '1-2998'],
    '师父隐去自己姓名，徒弟写明旁人账名。青出于蓝，账出于绿。'
  ),
  duel(
    '师徒对帖',
    '鱼翅到了预定额度，祖师说「明天继续」。小畅还留着「继续」二字，却在前面添了哪三个字？',
    ['也没法', '要加倍', '换阿绿', '先挂账'],
    ['0-232', '9-2808'],
    '汪声一模一样，余钱各有短长。小畅这三个字，连钱包都押上了韵。'
  ),
  duel(
    '寻执笔人',
    '祖师在啸月台写下「你能明白我让你停下来」。当日晚七点，谁把这段话带到了国民大舅哥房里？',
    ['御纸道人', '半梦道人', '锦鳞道人', '唤尊道人'],
    ['0-1203', '15-159'],
    '纸飞机飞了近十八个钟头，到岸一清点，字还齐全，只吹走了两处空格。'
  ),
  duel(
    '查时辰',
    '阿绿谈「严谨的Jered句式」，CS哥谈「第一个要大写」。翻开十二月二十一日旧卷，谁先写出这两句中的一句？',
    ['阿绿早九秒', 'CS哥早九秒', '二人同秒', '阿绿早九分'],
    ['5-7774', '6-6091'],
    '先有严谨，后补规矩。若把前一张里的大写 J 圈出来，便知阿绿早已交了卷。'
  ),
  arrange(
    '杰哥在英梓那儿说起送咖啡的事。不到两分钟，牛汁哥就敢教烟皇了。三句原话先后怎么排？',
    ['0-1525', '8-115', '8-116'],
    '杰哥说开心最重要。不到二十秒，牛汁哥就说学会了。又过了不到一分钟，新出师的徒弟点了烟皇的名，要他好好学。'
  ),

  duel(
    '接下句',
    '十二月二十三日凌晨，杰哥劝英梓「想这么多 不如停下看看风景」。十二秒后，风景还在，他又添了哪句？',
    ['看看风景 串串你的榜一', '看看风景 想想你的榜一', '看看风景 别理你的榜一', '看看风景 换个新的榜一'],
    ['0-1736', '0-1737'],
    '头一句劝人看山水，后一句就教她逗逗榜上排第一的那位。歇口气归歇口气，榜一也别闲着。'
  ),
  duel(
    '辨口风',
    '祖师方才还问「当小狗很享受吗？」三分三十四秒后，他又如何自述？',
    ['已经被当成小狗了', '已经把小狗去掉了', '已经给小狗改名了', '已经替小狗请假了'],
    ['0-234', '0-241'],
    '问的是享不享受，答的是木已成舟。至于所问，至今还是悬案。'
  ),
  duel(
    '星河短札',
    '十二月二十四日零点三十四分，祖师说「在研究宇宙」。两秒后，他回了哪两个字？',
    ['别急', '有了', '无解', '汪汪'],
    ['0-119499', '0-119500'],
    '两秒钟参不透宇宙，倒够安抚一个人。若选「汪汪」，还少一声。'
  ),
  arrange(
    '十二月十八日凌晨，英梓还惦记着保房的事。杰哥劝她早点睡。把四句劝慰按时间排好，看看他第二遍多说了什么。',
    ['0-411', '0-412', '0-413', '0-414'],
    '先教她安睡，又怕她睡不安稳。五十一秒，添了三个字，没舍得删掉「我们」。'
  ),
  duel(
    '合卷留灯',
    '平安夜凌晨，他写「加油吧i播 继续向前奔跑吧~」。一分四十九秒后，他用哪句话收了尾？',
    ['晚安晚安~', '慢点慢点~', '等等我呀~', '明天继续~'],
    ['0-119512', '0-119513'],
    '临别不催人赶路，只把晚安说两遍。愿你前程千里远，今宵一枕到明天。'
  )
];

const banterGates = [
  ['老祖是谁', '', '同席听客', 19, '从小田到文文，苏州哥和帅宝走到哪儿都能碰上。', '橘子还没寄出，瓜子已经嗑完了。'],
  ['小冉起名记', '', '', 21, '隐灾哥替电玩哥取名，后来大家都叫他充电宝。', '']
];
// 开场白、备选原话和揭晓后的整段对话都取自原笺。配对题按题面给出的角色或时间判分。
function nextLine(ask, cue, choices, refs, note) {
  return {
    ...duel('接下一句', ask, choices.map((k) => getRef(k).m), refs, note),
    cue, choices
  };
}
const banterBook = [
  nextLine(
    '凌晨三点多，苏州哥在小田这儿问了一句。九秒后，帅宝怎么答？',
    '18-898',
    ['19-1105', '19-20127', '19-17516', '19-20875'],
    ['18-898', '19-1105', '18-899'],
    '苏州哥等来第二个提问的人，先嫌人家也不知道。至于老祖是谁，两个人还在等。'
  ),
  {
    ...duel(
      '转场寻人',
      '小田这儿，帅宝说苏州哥在画饼，自己要等到零点看哭戏。过了零点，他在哪儿又碰见苏州哥？',
      ['文文那儿', '小田那儿', '苏阿灿那儿', '小冉那儿'],
      ['19-17488', '19-17489', '19-17516'],
      '说要半夜来看，听着像是不信苏州哥会兑现。零点十一分，帅宝在文文那儿喊了声苏州哥。哭戏看没看成不晓得，隔壁倒又坐到了一块儿。'
    ),
    cue: '19-17489'
  },
  {
    ...duel(
      '对号入座',
      '帅宝在苏阿灿这儿把三国讲成一局游戏。刘禅守城，谢彬看诸葛亮舌战群儒，赵云怀里还有个阿斗。谁说了哪句？',
      null,
      ['19-7641', '19-7642', '19-7645'],
      '刘禅问五虎将能不能复活，谢彬光顾着看诸葛亮的扇子。最忙的是赵云，每杀一人，还得腾出地方让阿斗探头报功。'
    ),
    pairs: ['刘禅守成都', '谢彬看辩论', '阿斗在赵云怀里'],
    slips: ['你们都没买活吗？', '诸葛亮这个扇子是什么饰品还挺好看的', '单杀！']
  },
  duel(
    '找计票人',
    '苏州哥在糯糯那儿讲了场怪选举。拖鞋参选，橘子赢了。他怀疑是谁在计票？',
    ['袜子', '鞋垫', '瓜子', '另一只拖鞋'],
    ['18-18103'],
    '旁人要查票数，苏州哥只想查清是哪只袜子。左右两只，到底谁偏心？'
  ),
  {
    ...arrange(
      '文文这儿常聊寄橘子的事。帅宝想再听一遍，连瓜子都备好了。这三句原话怎么排？',
      ['19-20198', '19-20199', '19-20200'],
      '先给杰团军招人，再去拿瓜子。回来就成了头一回上门的新客，连橘子都得从头讲。'
    ),
    cue: '19-20191'
  },
  {
    ...duel(
      '同秒接话',
      '电玩哥想换个名字，隐灾哥给他出主意。有两回，两人在同一秒开口。隐灾哥提到下面两个名字时，电玩哥分别说了什么？',
      null,
      ['jm22-20261029183331', 'jm22-20261029183425'],
      '头一回嫌羞，第二回连说两个不行。过了几分钟，隐灾哥又提了个名字，叫「小冉家的充电宝」。'
    ),
    pairCues: ['jm21-20261029183331', 'jm21-20261029183425'],
    extra: ['jm21-20261029183718']
  },
  nextLine(
    '在小冉这儿，电玩哥挑来挑去，改名叫了充电宝。才过十一秒，刚上任的充电宝又说了什么？',
    'jm22-20261029184130',
    ['jm22-20261029184141', 'jm22-20261029183431', 'jm22-20261203000838', 'jm22-20261219142634'],
    ['jm22-20261029183829', 'jm22-20261029184130', 'jm22-20261029184141'],
    '改名前只说「有点羞羞的」。改完倒好，连说两遍「羞死了」。'
  ),
  duel(
    '诗到嘴边',
    '充电宝在小冉这儿吟诗，「柔条纷冉冉，落叶何翩翩。」第三句忽然变成了大白话。他在夸谁？',
    ['小冉', '隐灾哥', '杰哥', '他自己'],
    ['jm22-20261212203128'],
    '「还是冉子太好看了」。念第一句就把人家的名字叫了两遍，第三句索性说了实话。'
  ),
  nextLine(
    '隐灾哥让小冉先把充电宝驯服，又担心他要反扑。三十九秒后，充电宝说了哪句？',
    'jm21-20261223211038',
    ['jm22-20261223211117', 'jm22-20261223211556', 'jm22-20261223211205', 'jm22-20261223211225'],
    ['jm21-20261223211028', 'jm21-20261223211038', 'jm22-20261223211117', 'jm22-20261223211205', 'jm22-20261223211225'],
    '先表白，再喵三声，最后报上名号。反扑的事且放放，小猫咪得先认主人。'
  ),
  {
    ...arrange(
      '充电宝刚在小冉这儿学完猫叫，又说要做自己。二十来分钟后，他跟隐灾哥聊起了怎么撒娇。三句话怎么排？',
      ['jm22-20261223213614', 'jm21-20261223213642', 'jm22-20261223213724'],
      '说好了要做自己。到头来，自己最想做的还是小冉的猫。隐灾哥猜他要蹭蹭，四十二秒后，充电宝点名要摸下巴。'
    ),
    cue: 'jm22-20261223211556'
  }
];
const originalTrials = [...regularBook, ...secondBook];
const trialCards = [...originalTrials, ...banterBook];
const trialNames = { entry: '入门卷', deep: '亲传卷', banter: '同席卷', draw: '一盏茶', repair: '错题重练' };
const badges = ['云外问津客', '松窗侍墨使', '藏经校书郎', '内门听道使', '亲传执卷使', '代掌山门', '无名道君亲临'];
const thresholds = [0, 5, 10, 15, 19, 23, 25];
const grade = (s) => badges[thresholds.filter((n) => s >= n).length - 1];
const quickRanks = ['水牛渡迷路客', '门前听雨客', '小卖部跑堂', '啸月台值夜使', '藏经阁执笔人', '一盏茶宗师'];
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

const trialSlots = ['entry', 'deep', 'banter', 'draw'];
const trialStore = 'jiemen.trial.v1.';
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
// 同席卷只在旧五十题之后追加，版本独立，旧卷与旧的随机五问仍按原编号续答。
const trialEdition = progressVersion(originalTrials.map(({ refs, answers }) => [refs, answers]));
const banterEdition = progressVersion(banterBook.map(({ refs, answers, pairs, pairCues, slips }) =>
  [refs, answers, pairs, pairCues, slips]));
const trialVersion = (slot) => slot === 'banter' ? banterEdition : trialEdition;
const trialStages = (mode) => mode === 'banter' ? banterGates : mode === 'deep' ? secondGates : gates;

function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function trialRounds(mode) {
  const offset = mode === 'banter' ? originalTrials.length : mode === 'deep' ? regularBook.length : 0;
  return trialStages(mode).map((_, i) => Array.from({ length: 5 }, (_, j) => offset + 5 * i + j));
}
function missedKeys(paper) {
  return paper.log.filter((m) => !m.ok && (paper.last || m.g === paper.g)).map((m) => m.k);
}
function gateStart(g = 0, mode = 'entry', previous = null) {
  let rounds = trialRounds(mode);
  if (mode === 'draw') {
    // 每关抽一题，至少有一道排笺，不会抽到重复题。
    const sortGate = Math.floor(Math.random() * gates.length);
    rounds = [
      rounds.map((ids, i) => {
        const pool = [...ids, ...ids.map((k) => regularBook.length + k)];
        return shuffle(i === sortGate ? pool.filter((k) => !trialCards[k].answers) : pool)[0];
      })
    ];
  }
  if (mode === 'repair') {
    rounds = [missedKeys(previous)];
    previous = previous.previous || previous;
  }
  const order = trialCards.map((t) => {
    const ids = shuffle((t.answers || t.refs).map((_, i) => i));
    if (!t.answers && !t.pairs && !t.pairCues && ids.every((x, i) => x === i)) ids.push(ids.shift());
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
function trialPairs(item) {
  return item.pairs || item.pairCues?.map((key) => getRef(key).m);
}
function trialSequence(paper, k, pick) {
  const item = trialCards[k], pairs = trialPairs(item);
  if (pairs) return pick.map((x, i) => `${pairs[i]}配「${slipText(item, x)}」`).join('，');
  if (k >= originalTrials.length) return pick.map((x) => `「${slipText(item, x)}」`).join(' → ');
  return pick.map((x) => letters[paper.order[k].indexOf(x)]).join(' → ');
}
function trialRecord(paper, k, g, pick) {
  const item = trialCards[k];
  const given = item.answers ? item.answers[pick] : trialSequence(paper, k, pick);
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
    valid(ids.length === gates.length && ids.every((k, i) =>
      k < originalTrials.length && Math.floor((k % regularBook.length) / 5) === i));
    valid(ids.some((k) => !trialCards[k].answers));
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
  const keys = item.pairCues ? item.refs.flatMap((ref, i) => [item.pairCues[i], ref]) : item.refs;
  const refs = [...new Set([item.cue, ...keys, ...(item.extra || [])].filter(Boolean))].map(getRef);
  if (k >= originalTrials.length) refs.sort((a, b) => a.t.localeCompare(b.t));
  const body = refs.map((q, i) => (refs[i - 1]?.p === q.p ? '' : author(q.p)) + quote(q, true)).join('');
  return k < originalTrials.length ? body :
    `<details class="trialEvidence"><summary>看当时的原话和时间 · ${refs.length} 句</summary>${body}</details>`;
}
function trialCue(item) {
  if (!item.cue) return '';
  const q = getRef(item.cue);
  return `<div class="trialCue">${pic(q.p.i)}<div><small>${esc(q.p.title)} · ${esc(q.r)} · ${esc(q.t.slice(5))}</small>
    <blockquote>${esc(q.m)}</blockquote></div></div>`;
}
function trialNote(item, pick) {
  if (!item.choices || !pick) return esc(item.note);
  const q = getRef(item.choices[pick]);
  return `<span class="trialAside">选的这句也说过，在${esc(q.r)}，${esc(q.t.slice(5))}。</span>${esc(item.note)}`;
}
const banterRanks = [
  [0, '听戏过路客', '戏散了也别急着走。去问问苏州哥，老祖到底是谁？'],
  [4, '前排嗑瓜子', '帅宝去拿瓜子了，劳烦替他占个座。回来若说头一回见，千万忍住。'],
  [7, '同席知音', '只听见一声喵，你就知道该挠哪儿。下回有猫来，给你留个靠窗的座。'],
  [10, '满座百晓生', '从凌晨三点追到半夜，句句都接上了。还有一问不计分，老祖到底是谁？']
];
function trialName() {
  if (exam.mode === 'draw') return quickRanks[exam.score];
  if (exam.mode === 'banter') return banterRanks.filter(([n]) => exam.score >= n).pop()[1];
  if (exam.mode === 'repair') return exam.score === exam.total ? '残卷补全' : '再看错题';
  return grade(exam.score);
}
function trialHome() {
  function cover(slot, action, level, description) {
    syncTrial(slot);
    const paper = trialSaved.get(slot);
    const title = trialNames[slot];
    if (paper) {
      const verb = paper.finished && paper.last ? '回看' : '续答';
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
  return `<div class="seal">戒律堂监试　◇　藏经阁命题</div>
    <h2>阁下的杰学，修至第几重？</h2>
    <p>杰哥今天隐身监考。怕大家不知道，刚在门口报了个到。</p>
    <p class="paperRules">${trialLocal ? '各卷分别保存。中途换卷，回来还能接着答。' : '浏览器无法保存进度。可以换卷，刷新后可能要重新答。'}</p>
    <div class="papers">
      ${cover('entry', 'data-start', '初阶 · 二十五问', '补全下半句，猜哪句是杰哥的原话。')}
      ${cover('banter', 'data-banter', '接话 · 十问', '从小田问到小冉。有人要反扑，怎么先喵了一声？')}
      ${cover('deep', 'data-deep', '进阶 · 二十五问', '辨师徒，排先后。杰哥本人来也得翻旧卷。')}
      ${cover('draw', 'data-draw-paper', '随缘 · 抽签五问', '从入门卷和亲传卷里抽五题，先试试手。')}
    </div>
    <div class="jpAside"><button data-fun="mirror">照心鉴 · 测测你是杰门中的谁 ${icon('arrow')}</button><button data-fun="court">杰门刑堂 · 今日你来判 ${icon('arrow')}</button></div>
    ${window.JMPlay.promo()}
    <p class="paperRules">不限时。每题可用一次提示，照常计分，成绩单会记下提示次数。答完能查原话、房间和时间。</p>
    <details class="mistakes"><summary>查看各卷题型和称号</summary>
    <div class="road">${gates.map(([name], i) => `<span><small>第${numeral(i)}关</small><b>${name}</b>${secondGates[i][0]}</span>`).join('')}</div>
    ${trialRanks()}</details>`;
}
function trialRanks() {
  return `<p class="paperRules">入门卷、亲传卷各五关，每关五问。按答对的题数发称号。</p>
    <div class="trialRanks">${badges.map((name, i) => `<span>${thresholds[i]} 题起　${name}</span>`).join('')}</div>
    <p class="paperRules">同席卷两关十问，猜下句、配原话、排先后。「一盏茶」抽五问，另算称号。</p>
    <div class="trialRanks">${banterRanks.map(([n, name]) => `<span>${n} 题起　${name}</span>`).join('')}</div>`;
}
function trialOptions(item) {
  const { key, choice, sequence } = exam,
    done = choice !== null;
  const hint = exam.help[key];
  if (item.answers) {
    return `<div class="options">${exam.order[key]
      .map((x, i) => {
        const muted = !done && hint && x !== 0 && x !== hint;
        const state = done ? (x === 0 ? 'right' : x === choice ? 'wrong' : '') : muted ? 'struck' : '';
        return `<button data-answer="${x}" ${done || muted ? 'disabled' : ''} class="${state}">${letters[i]}　${esc(item.answers[x])}</button>`;
      })
      .join('')}</div>`;
  }
  const count = item.refs.length, pairs = trialPairs(item);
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
  return item.answers ? item.answers[0] : trialSequence(exam, k, item.refs.map((_, i) => i));
}
function trialQuestion() {
  const { g, n, key, choice, score, log, mode, round, total, last } = exam;
  const item = trialCards[key],
    done = choice !== null,
    end = n + 1 === round.length;
  const [stage, , , , verse] = trialStages(mode)[g];
  const full = exam.rounds.length > 1;
  const prompt = full ? `第${numeral(g)}关 · ${stage}` : trialNames[mode];
  const { streak } = trialStats();
  const pairs = trialPairs(item);
  const help = item.answers ? '已排除两个错误答案。' :
    pairs ? `金框里的那句配「${esc(pairs[0])}」。` : '金框里的那条发得最早。';
  const next = !end ? '下一问' : !last ? '领本关令牌' : mode === 'repair' ? '看重修结果' : '揭榜授衔';
  return `<div class="wide"><b>${prompt}</b><span>第 ${n + 1} / ${round.length} 问　·　答中 ${score} 题</span></div>
    <progress aria-label="试炼进度" max="${total}" value="${log.length}"></progress>
    <div class="paperType"><span>${item.kind}</span>${full ? `<small>${verse}</small>` : ''}</div>
    ${trialCue(item)}
    <h2 tabindex="-1">${esc(item.ask)}</h2>
    ${trialOptions(item)}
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
  const [stage, , rank, portrait, , seal] = stages[g];
  const { best, hints } = trialStats();
  const perfect = marks === round.length;
  const name = last ? trialName() : perfect ? rank : marks >= 3 ? rank + '候补' : '松阶洒扫使';
  let remark = perfect
    ? seal
    : marks >= 3
      ? '衣冠已备，尚欠几分火候。令牌先挂腰间，刻名之事缓两日再议。'
      : '雪绒已替阁下借帚。司尘道人尚在验印，趁此工夫，再读两行。';
  if (mode === 'banter') {
    if (last) remark = banterRanks.find(([, title]) => title === name)[2];
    else if (!perfect) remark = '先歇口气。下一关到小冉那儿，帮电玩哥挑个新名字。';
  } else if (last && full) {
    remark = [
      '阿东已替阁下打开高德。沿溪直上，往有三声犬吠的地方走。',
      '准在水牛渡替人题笺。牛姐特嘱，那一个「又」字，先把笔蘸足了再添。',
      '准入阁校经。逢「试探」二字，须将右边半弧留与收信人。',
      '准入内门。若嫌讲得太快，隔墙叩三声，听澜峰主自有副本。',
      '准侍祖师案前。唤尊道人牵来五头鹿，特问阁下愿替哪头点卯。',
      '今夜由阁下代掌山门。宗主在暗处听政，方才已亲口报过行踪。',
      mode === 'deep' ? '祖师接过考卷，沉吟良久，问大长老，往后我说完一句，能不能先请他过目？' : gates[4][5]
    ][badges.indexOf(name)];
  }
  if (mode === 'draw')
    remark = perfect ? '茶还未凉，你已出师。牛姐问这壶茶记谁账上。' : '茶尽且留盏，五问又一番。';
  if (mode === 'repair') remark = '此处只为温故，原卷得分、借灯与封号照旧。';
  const sealText = last ? (score === exam.total ? '大成' : '定品') : perfect ? '全中' : '阅毕';
  const faceId = last && score === exam.total ? 0 : marks >= round.length / 2 ? portrait : 14;
  const figure = `<span class="trialPortrait">${pic(faceId)}<i aria-hidden="true" class="redSeal">${sealText}</i></span>`;
  const again = mode === 'deep' ? 'data-deep' : mode === 'banter' ? 'data-banter' : mode === 'draw' ? 'data-draw-paper' : 'data-start';
  const action =
    mode === 'repair'
      ? 'data-papers>回原卷'
      : last
        ? `${again}>${mode === 'banter' ? '再答十问' : full ? '再走五关' : '再抽五问'}`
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
    ${full ? `<details class="mistakes"><summary>查阅宗门品阶</summary>${trialRanks()}</details>` : ''}`;
}
function quiz() {
  $('.chapterHead').hidden = !!exam;
  const html = !exam ? trialHome() : exam.finished ? trialEnd() : trialQuestion();
  const message = exam && !trialLocal ? '<p class="paperRules" role="status">未能存卷，刷新后进度可能丢失。</p>' : '';
  grid.innerHTML = `<section class="exam ordeal${exam ? '' : ' opening'}">${html}${message}</section>`;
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
  const start = 'start' in d ? 'entry' : 'deep' in d ? 'deep' : 'drawPaper' in d ? 'draw' : 'banter' in d ? 'banter' : null;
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
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if ('lesson' in d) learn(+d.lesson, !!b.closest('.switch') && !!$('.study'));
  if ('toc' in d) studyList();
  if ('watch' in d) nightStory(+d.watch, !!b.closest('.watchNav,.switch'));
  if ('fate' in d) {
    if (pane.open) closePane();
    if (tab === 7) filter = +d.fate;
    else state[7] = { f: +d.fate, q: '' };
    switchTab(7, false);
    const target = $('.passes');
    target.scrollIntoView({ block: 'start' });
    target.querySelector('button[aria-pressed=true],button[data-letter]')?.focus({ preventScroll: true });
  }
  if ('letter' in d) letterBook(+d.letter, !!b.closest('.switch'));
  if ('jump' in d) jumpTo(+d.jump);
  if ('zoom' in d) {
    const expanded = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', expanded);
    b.querySelector('span').textContent = expanded ? '还原合影' : '放大合影';
    b.parentNode.scrollLeft = expanded ? (b.scrollWidth - b.parentNode.clientWidth) / 2 : 0;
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
    openRecord(+d.scene);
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
  ['0-492', '辞山', '两次辞行相隔十三秒。守门人把进出簿翻了个遍，只好将两笔都记在「言」栏，「行」栏照旧空着。', 4],
  ['0-1077', '封山', '观微原打算举手，替杰哥作个证。三小时零一分二十八秒后，他又温温柔柔地请英子停下来看看风景。那只手只好悄悄放下。', 7],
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
    '杰哥托牛姐送咖啡，罡哥也会。认错的理由换成了昨晚睡太早，收咖啡的换成了暖妹。末了，连付钱的人都换成了阿绿。前九分是杰学，最后这一分，罡哥自立门户。',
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
    '徐哥才劝完杰哥，十一秒后，1 哥已经能一字不差地再劝一遍。这是他嘴里那个「学不会」的水平。',
    '4-360',
    null
  ]
];
function ranking() {
  if (filter === 1)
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
  if (filter === 2)
    return (
      sectionTitle(
        '传功榜 · 谁最得真传',
        '照抄算入门，改三个字算登堂。能替自己点的那杯咖啡另找一位施主，才有资格坐头席。'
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
      hanNumber(people[0].tags.length) + '则原话里，观微挑了十句。起先想挑一句给英子，剩下九句留给大伙儿学。又读了一遍，十句好像都得给她看。'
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
function lessonButton(id, caption, style = '') {
  const lesson = lessonFor(id);
  return lesson
    ? '<button class="to' +
        style +
        '" data-lesson="' +
        id +
        '">' +
        caption +
        ' · ' +
        esc(lesson.title) +
        ' ↗</button>'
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
      nightLink(p.i) +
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
        : '</h2><small>观微手记 · 据原话改编</small></div></div>') +
    [first, second]
      .filter(Boolean)
      .map((part) => '<p>' + esc(part) + '</p>')
      .join('') +
    (line ? '<p class="note">' + esc(line) + '</p>' : '') +
    (prop
      ? (p.i === 16
          ? '<details><summary>看他当初怎么自荐的</summary><div class="verse"><p>塞克斯向观微自荐，说什么差事都肯接，哪怕替扫地僧看管扫把也成。</p><span class="meta">群中转述 · 入门自荐</span></div>'
          : '<details><summary>看这段故事里的原话</summary>') +
        author(prop.p) +
        quote(prop, true) +
        '</details>'
      : '') +
    (cast ? '<button class="to" data-person="' + cast.i + '">移步访 · ' + esc(cast.title) + ' →</button>' : '') +
    lessonButton(p.i, '传灯', ' learnHere') +
    nightLink(p.i) +
    tie(p.i) +
    letterMenu(archive.letters[p.i] ? [p.i] : [], true) +
    '</section>'
  );
}

const inner = $('#inner');
const frames = [];
let currentPane = null;
function panelLabel(label) {
  $('#panelName').textContent = label;
  pane.setAttribute('aria-label', label);
  $('#back').hidden = !frames.length;
  $('#notify').textContent = '';
}
function openPane(html, label, replaceCurrent = false, route = null) {
  if (!pane.open) frames.length = 0;
  else if (!replaceCurrent) {
    frames.push({
      ...currentPane,
      scroll: inner.scrollTop,
      nodes: Array.from(inner.childNodes),
      active: document.activeElement
    });
    if (frames.length > 12) frames.shift();
  }
  currentPane = { label, focusId, cycle, route };
  inner.innerHTML = html;
  if (route && /^(record|book|lesson|letter|night|folio|portrait)-|^parallel$/.test(route)) {
    const further = window.JMRead?.more(route);
    if (further) inner.insertAdjacentHTML('beforeend', '<aside class="jrFurther">' + further + '</aside>');
  }
  panelLabel(label);
  if (!pane.open) pane.showModal();
  inner.scrollTop = 0;
  inner.focus({ preventScroll: true });
  if (route) window.JMNav?.panel(route, replaceCurrent);
  else $('#jmSharePanel').hidden = true;
}
function backPane() {
  const last = frames.pop();
  if (!last) return closePane();
  currentPane = { label: last.label, focusId: last.focusId, cycle: last.cycle, route: last.route };
  focusId = last.focusId;
  cycle = last.cycle;
  inner.replaceChildren(...last.nodes);
  panelLabel(last.label);
  inner.dispatchEvent(new CustomEvent('jm:resume'));
  window.JMNav?.returnPane(last.route);
  inner.scrollTop = last.scroll;
  (inner.contains(last.active) ? last.active : $('#close')).focus({ preventScroll: true });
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
function syncTextSize(enlarged) {
  document.documentElement.classList.toggle('large', enlarged);
  $('#size').setAttribute('aria-pressed', enlarged);
  $('#size').setAttribute('aria-label', enlarged ? '恢复标准字号' : '放大正文');
  $('#size').textContent = enlarged ? '标准' : '大字';
  $('#size').title = enlarged ? '恢复标准字号' : '放大正文';
}
try {
  syncTextSize(localStorage.getItem('jiemen.large') === '1');
} catch {}
$('#size').onclick = () => {
  const enlarged = !document.documentElement.classList.contains('large');
  syncTextSize(enlarged);
  try {
    localStorage.setItem('jiemen.large', enlarged ? '1' : '0');
  } catch {}
  toast(enlarged ? '已放大正文' : '已恢复标准字号');
};
const motionBtn = $('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let still = false;
try {
  still = localStorage.getItem('jiemen.still') === '1';
} catch {}
function syncMotion() {
  const off = still || reduced.matches;
  document.documentElement.classList.toggle('still', off);
  motionBtn.setAttribute('aria-pressed', String(!off));
  motionBtn.title = reduced.matches ? '已跟随系统减少动态效果' : off ? '开启动效' : '关闭动效';
}
syncMotion();
reduced.addEventListener('change', syncMotion);
motionBtn.onclick = () => {
  if (reduced.matches) return toast('已跟随系统减少动态效果');
  still = !still;
  try {
    localStorage.setItem('jiemen.still', still ? '1' : '0');
  } catch {}
  syncMotion();
  toast(still ? '已关闭动效' : '已开启动效');
};
const topBtn = $('#toTop');
function updateTop() {
  topBtn.hidden = window.scrollY < Math.max(480, window.innerHeight * 0.85);
}
window.addEventListener('scroll', updateTop, { passive: true });
topBtn.onclick = () => {
  window.scrollTo(0, 0);
  $('[data-tab][aria-pressed=true]').focus({ preventScroll: true });
};
const profileSections = ['.tale', '.stats', '.ode, .sutra', '.sourceTitle', '.jmTogether'];
function jumpTo(n) {
  const target = inner.querySelector(profileSections[n]);
  if (!target) return;
  const gap = inner.querySelector('.bookmarks').offsetHeight + 12;
  inner.scrollTop += target.getBoundingClientRect().top - inner.getBoundingClientRect().top - gap;
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
}

let cycle = [];
function profile(id, step = false) {
  if (!step) {
    const keep = pane.open && focusId >= 0 && cycle.includes(id);
    if (!keep) cycle = (tab === 0 && showing.some((p) => p.i === id) ? showing : people).map((p) => p.i);
  }
  focusId = id;
  const p = people[id],
    allReported = p.tags.every((q) => q.type === '水友转引'),
    head = allReported ? '水友转引' : p.tags.some((q) => q.type === '水友转引') ? '原话与转引' : '本人原话';
  const info = p.old.length
    ? '<details><summary>曾用名 · ' + p.old.length + '</summary>' + p.old.map(esc).join('　/　') + '</details>'
    : '';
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
    [4, '同游'],
    [1, stats && '法宝'],
    [2, p.poem ? '题诗' : p.chant && '心诀'],
    [3, p.tags.length && '原话']
  ];
  const homepage = /^https:\/\/yuba\.douyu\.com\/member\/[a-z0-9]+(?:\/|$)/i.test(p.url)
    ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">鱼吧主页 ↗</a>'
    : '';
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
          (window.JMTian?.has(id) ? '<button data-ming="' + id + '">命簿</button>' : '') +
          '</div>'
        : '') +
      '<div class="bio">' +
      (p.i === 7
        ? '<div class="fireVerse">' +
          fireLamp() +
          '<p>赤鳞辞故里，一炬照流沙。<br>夜过焚天岭，灯明便是家。</p></div>'
        : '') +
      (window.JMPortraitBook?.teaser(p) || '') +
      tale(p) +
      '<section class="jmTogether"><h3>与' + esc(p.title) + '同游</h3>' +
      JMRead.more('member-' + p.uid) +
      artsLinks(p) +
      window.fateLinks(p) +
      window.JMPortraitBook.trails(id) +
      window.JMArt.strip(id) +
      '</section>' +
      (stats ? '<div class="stats">' + stats + '</div>' : '') +
      (p.story ? '<p>' + esc(p.story) + '</p>' : '') +
      (p.legend ? '<p class="note">' + esc(p.legend) + '</p>' : '') +
      info +
      life(p) +
      (p.tags.length
        ? '<h3 class="sourceTitle">' +
          icon('book') +
          head +
          ' · ' +
          p.tags.length +
          '</h3>' +
          (allReported ? '<p class="meta">以下为水友转引，所列时间为转引时间。</p>' : '') +
          p.tags.map((q) => quote(q, true)).join('')
        : '') +
      '</div><div class="switch"><button data-step="-1" ' +
      (cycle.length === 1 ? 'disabled' : '') +
      '>← 上一位</button>' +
      homepage +
      '<button data-step="1" ' +
      (cycle.length === 1 ? 'disabled' : '') +
      '>下一位 →</button></div></div>',
    p.title + ' · 人物小传',
    step,
    'member-' + p.uid
  );
  highlightSection();
}
function highlightSection() {
  const bar = inner.querySelector('.profile .bookmarks');
  if (!bar) return;
  const stops = [...bar.querySelectorAll('[data-jump]')];
  const line = inner.getBoundingClientRect().top + bar.offsetHeight + 20;
  const passed = stops.filter((button) => {
    const target = inner.querySelector(profileSections[button.dataset.jump]);
    return target && target.getBoundingClientRect().top <= line;
  });
  const active = passed[passed.length - 1] || stops[0];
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
function draw(chosen) {
  focusId = -1;
  const key = (q) => norm(q.m.trim());
  let candidates = pool.filter((q) => !recent.includes(key(q)));
  if (!candidates.length) {
    recent = recent.slice(-1);
    candidates = pool.filter((q) => !recent.includes(key(q)));
  }
  const q = chosen || candidates[Math.floor(Math.random() * candidates.length)];
  recent.push(key(q));
  openPane(
    '<div class="lot"><div class="slips" aria-hidden="true"><i></i><i></i><i>杰</i><i></i><i></i></div><div class="place">◇　杰门灵签　·　第 ' +
      String(q.id + 1).padStart(2, '0') +
      ' 签　◇</div><h2>「' +
      esc(q.m) +
      '」</h2>' +
      author(q.p) +
      qmeta(q) +
      annotation(q) +
      lessonButton(q.p.i, '同参') +
      '<div class="controls">' +
      copyBtn(q) +
      '<button class="ornate" data-again>' +
      icon('cast') +
      '再抽一签</button></div></div>',
    '杰门灵签',
    !!currentPane?.route?.startsWith('lot-'),
    'lot-' + q.id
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
  const q = qs[id],
    text = q.m + '\n——' + q.p.title + (q.type === '水友转引' ? '（水友转引）' : '') + '　' + q.r + '　' + q.t;
  try {
    await navigator.clipboard.writeText(text);
    toast('已复制原话与出处');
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
        box.setAttribute('aria-label', '原话及出处');
        host.append(box);
      }
      box.value = text;
      box.focus();
      box.select();
    }
    toast(ok ? '已复制原话与出处' : '已选中文字，请手动复制');
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button,a');
  if (!b) return;
  const d = b.dataset;
  if ('tab' in d) {
    switchTab(+d.tab);
    if (tab === 0) window.JMGuide?.roster();
  }
  if ('filter' in d) {
    filter = +d.filter;
    all('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    render();
  }
  if ('reset' in d) {
    field.value = '';
    filter = 0;
    if (tab === 2) window.JMQuotes?.reset();
    controls();
    render();
    field.focus({ preventScroll: true });
  }
  if ('person' in d) profile(+d.person);
  if ('step' in d) turn(+d.step);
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
    if (e.key === 'Escape') {
      e.preventDefault();
      field.value = '';
      render();
      field.blur();
    }
    return;
  }
  if (e.target.closest('input, select, [contenteditable], dialog')) return;
  if (!$('.toolbar').hidden && !$('#finder').hidden && e.key === '/' && !e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    field.scrollIntoView({ block: 'center', behavior: 'instant' });
    field.focus({ preventScroll: true });
  }
});
field.addEventListener('input', render);
$('#sparks').innerHTML = Array.from({ length: 38 }, () => {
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
