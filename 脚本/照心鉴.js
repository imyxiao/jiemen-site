// 九镜题与签词均为演义。签下原笺只按已公开的固定引文号查取。
(() => {
  'use strict';
  const scenes = [
    ['啸月台', 3, '英子刚叹了口气，满堂都在等人哄她。你先做什么？', [
      '挨着坐一会儿，替她挡挡风。',
      '学三声小狗。她若笑了，算我赢。',
      '翻旧卷，查上回是谁哄好的。',
      '喊上师兄弟！今日满山都许提前下课。'
    ]],
    ['水牛渡', 2, '牛姐又送来一杯咖啡。念到「昨晚又惹她生气」时，特意咬重了一个字。', [
      '先验账。这两杯可都记在我头上？',
      '请教牛姐，送前一杯的那位，如今可好？',
      '接过杯子，把少冰的那杯推给她。',
      '拿朱笔圈住「又」字，传给后排。'
    ]],
    ['无影阁', 3, '隐身符刚贴上，台上就问你来了没有。', [
      '赶紧发一句「我没来」。',
      '屏住气，等她真有事再现身。',
      '提笔记下，隐身符失灵，今夜第三回。',
      '托隔壁代答，说我还在路上。'
    ]],
    ['山门前', 2, '祖师开坛，跟前只剩一只蒲团。师兄弟们把你围住了。', [
      '先坐下，再问要捐几座山头。',
      '不抢座。喊师父，喊到他认我为止。',
      '退到扫帚旁，那里听得最清楚。',
      '抬条长凳来，都往旁边挤一挤。'
    ]],
    ['藏经阁', 4, '祖师刚落笔，转眼就把纸揉成一团。你只瞥见一个「爱」字。', [
      '替他补全，末尾照例添一句晚安。',
      '先辨字迹。看清了，是「爱」还是「受」？',
      '把纸摊开，折架纸飞机送去隔壁。',
      '把帘子放下。那半句留给她一个人看。'
    ]],
    ['倾云阙', 2, '阿绿和CS哥同一秒写下「暖妹天天开心」。两人都说自己快，你怎么判？', [
      '且看谁落款工整。先拿戒尺来。',
      '我也跟一句，好事成三。',
      '翻旧卷，查查他们上回差了几秒。',
      '谁先都成，开心归她便好。'
    ]],
    ['子墨楼', 3, '新来的同门问路去子墨楼。半炷香后，他第三次从你眼前经过。', [
      '我带你去。真巧，我也正好顺路。',
      '收一文引路钱，再迷路包退。',
      '一拍醒木，开讲山路十八弯。',
      '借他一只传音螺，走错了就喊我。'
    ]],
    ['落霞渡', 2, '英子正要合窗，天边却烧起一片极好的晚霞。', [
      '请她抬头看一眼，信明天再读。',
      '不催。天黑以前，替她留一盏灯。',
      '画下来。年月日、时辰，一样不能少。',
      '领全堂汪三声，恭送太阳下山。'
    ]],
    ['封心关', 4, '你当众立誓封心。才过一更，啸月台又亮了灯。', [
      '牛姐，今日还有咖啡么？',
      '悄悄入座，誓书折好垫在茶杯底下。',
      '翻到末条。只说封心，没说封眼。',
      '把师兄们都叫起来，见证我破戒。'
    ]]
  ];
  // 签谱依次为斗鱼 UID、九镜取向、签名、签诗、判词、相契同门 UID、合批与原笺号。
  // 以 UID 相认，名册改称谓、增减席位不挪签。执笔人只写记录者一面。
  const lots = [
    ['989610', 'ACABADAAA', '封心留缝', '三重门闩锁青山，偏放飞笺问晚安。',
      '你亲手给山门上了三道闩，又在门上凿了个小洞。说是透气，大小正好够递一杯咖啡。',
      '5941343', '一人把晚安写到三更，一人把炉火留到天明。', '0-94'],
    ['1959059', 'DAAACBCDD', '令到人先到', '五色旌旗未出关，报功快马已回山。',
      '杰哥刚说「要不咱们……」，你已经带着五路人马办完了事，回来问这一趟的飞机给不给报销。',
      '132461678', '他一拍醒木，你就交卷。先生还得追着你把题念完。', '1-3194'],
    ['1873302', 'CDCCBCCCC', '提笔留声', '满座听完笑断肠，谁将更漏记笺旁？',
      '你往案前一坐，整座山就有了记性。杰哥一觉醒来，先来问你，昨晚他到底说了什么，怎么满山的狗都会背了？',
      '1264107', '你记下原话，他改掉错字。两份都得留着，不然这笑话就讲不明白了。', null],
    ['5941343', 'ACBCDDDBB', '炉火犹温', '人去香残更漏长，炉中犹有半分光。',
      '你说有事明天再问大鹅。茶童替你泡了壶茶，才温好第二只杯子，你就问了。掐指一算，焚香谷离明天只差三分二十秒。',
      '989610', '他说一万句宽心话，你把其中最要紧的一句留下。', '3-671'],
    ['142202974', 'ACDCADABC', '偏说顺路', '只说浮云任去留，千山绕尽又登楼。',
      '你说出门随便走走。罗盘一听文文来了，干脆往袖子里一躺。去子墨楼这条路，你闭着眼都认得。',
      '1509183', '他负责指路，你负责解释为什么绕了三座山还叫顺路。', '4-166'],
    ['28478604', 'DDADCBCAD', '一言四令', '四道军书一阵风，三军齐候药炉红。',
      '你连下四道急令，满堂以为要出兵。合起来一读，原来是催暖妹吃药。她若说药苦，你怕是还得补上第五道，问她吃不吃糖。',
      '1264107', '你教句式，他管大写。两人同秒落笔，连时辰都对仗。', '5-7774'],
    ['1264107', 'CDCDBACBC', '朱笔点情', '一横一竖辨分明，还替情书校字形。',
      '满堂都在揣摩一句话里有几分真心，你先把开头那个小写的 j 扶正。真轮到自己写，三个字就够了。',
      '28478604', '他负责把一句话拆成四行，你负责让四行都合规矩。', '6-6091'],
    ['32137528', 'DDDDCBDAB', '隔海传声', '万里关山夜夜风，一声螺响两边通。',
      '话到了你手里，就长出一双翅膀。别人传功先问心法，你先问这一声「做自己」该带哪一郡的口音。',
      '1220511', '一个放飞笺，一个吹海螺。天涯再远，也总有一份送到。', '7-170'],
    ['132461678', 'DBCDBBCDD', '一拍开坛', '惊雷一响满山来，昨日门生今上台。',
      '你刚说完「学会了」，转身就开了班。茶还没凉，前排已坐满，讲义上只写了五个字，烟皇好好学。',
      '16536', '你说开课，他自带点名钟。门外听着，还以为到了下课时辰。', '8-116'],
    ['1012229', 'BAABABDDA', '三响迎宾', '客在山门未上堂，迎宾先送三声汪。',
      '你不爱让人冷场。钱包里的鱼翅有定数，嗓子里的三声却从不赊账。等客人开口，你已替他把气氛暖好了。',
      '989610', '祖师负责写晚安，你负责把末尾那三个字唱出声。', '9-3259'],
    ['16536', 'BBABBBCDD', '五鹿叩山', '五鹿衔花过野亭，一声师父满山听。',
      '求师这件事，你讲究个先声夺人。旁人还在写拜帖，你已把祖师的名字一连喊了五遍，一声牵来一头鹿。',
      '140713931', '你把师父喊到堂前，他把师父的心法问到手。', '10-41'],
    ['140713931', 'CBABBCDAC', '追问到底', '铃响三回夜未央，半句如何算一章？',
      '祖师说「此事说来话长」，满座都懂得告退。只有你往前挪了挪蒲团，又给他续上满满一壶茶。',
      '16536', '他喊一声师父，你追一句下文。祖师今夜恐怕得讲通宵。', '11-168'],
    ['3089539', 'AADCABABA', '听潮寻羊', '自称只配守门墙，潮声一起便寻羊。',
      '你说自己只配当外门弟子。可别人还在学怎么说想念，你刚跟暖妹说完想羊羊，三十八秒后就已经告辞了。外门最大的好处，出门快。',
      '142202974', '一个总说顺路，一个只说路过。渡口艄公早把两张回程票备齐了。', 'yang-1'],
    ['1509183', 'DBDDDDAAC', '一窍通途', '雾锁千峰路渺茫，袖中一转见南方。',
      '旁人遇见心事，总想从天上求一支签。你替他摊开地图，指出山下还有条近路。签上只说有缘相见，你补了句，走这边，少爬三百级台阶。',
      '142202974', '他把一条路走成了相思，你把相思标成了常去地点。', '13-61'],
    ['1489865', 'CDBCCCACB', '袖里藏风', '阶前只扫落花红，耳畔收来四面风。',
      '你在人群边上扫地，笑得比人群正中间的还早。旁人追问是谁先起的哄，你把扫帚往肩上一扛，光明正大地认了。',
      '21679303', '你听见风声，他看守扫帚。满山最热闹的地方原来在墙根。', '14-19'],
    ['1220511', 'CDDCCBDCD', '飞笺去还', '纸翼乘风去复还，一声珍重未离关。',
      '你告辞时总有几分远行的气势。临走说好这个月不拿人打趣了。送行的茶还没凉，纸飞机又探进了窗缝。谁让今天是月底，再过一刻就换月呢。',
      '32137528', '一人折纸，一人借风。传道出关，就差给飞笺办张通关文牒。', 'jm16-20260930234642'],
    ['21679303', 'AABCDABCC', '锁尘留风', '千般旧事锁尘中，独留门缝好通风。',
      '宝帚收好了，阁门也锁好了。你刚说诸位散了吧，又从门缝里递出一道题，猜中还有彩头。于是满堂谁也没走。',
      '1489865', '雪绒把新鲜事扫到门口，你把它们编成灯谜。', 'jm17-20260831011741'],
    ['51542735', 'DACADABBA', '金算盘漏一更', '千金过手算分明，漏算窗前一夜星。',
      '你算得清整座金阙峰的账，唯独算不准自己几时睡。说好再看一眼，那一眼恰巧占了一整更。',
      '1959059', '他出门办事，你坐堂核账。报销条上写得最勤的是「又」。', '17-116229'],
    ['2650126', 'BDADCCCDC', '三点成洲', '檐前细雨落苏州，门外书童急借舟。',
      '少施施跟前，两张名帖一叠，你把「苏」和「洲」凑成了一家。书童一看，去时明明走的是陆路，怎么添了三点水，回来还得雇条船？',
      '19835248', '你添了水，他带了扇。船家刚说今日无风，你俩齐声答，有。', '18-24182'],
    ['19835248', 'CBDAACBDA', '席间问扇', '谈兵一席定江东，偏爱军师扇底风。',
      '苏阿灿席上说三国，讲到诸葛亮舌战群儒，你听得两眼放光。有人替你挪开茶壶，好让你看清舆图。你把舆图也挪开了，挡着看扇子。',
      '2650126', '他点七星灯，你摇回风羽扇。半夜里两人商量好，一个坐帐里，一个坐帐外。', '19-7642'],
    ['1988007', 'CDDDCACDC', '一呼百应', '案上惊堂震九垓，原来只等一人来。',
      '你在小冉席上问了一遍，充电宝在吗？一分零九秒，没等着回音。你把醒木往桌上一拍。后排忙举起十几只充电宝。你摆摆手，要那只会说话的。',
      '1229036', '你说他会反扑，他说他会撒娇。两位当面演了一遍，居然都对。', 'jm21-20261224191959'],
    ['1229036', 'ACBADDDAA', '一曲回春', '檐下铜铃响两回，分明旧曲又来催。',
      '你一进门，小冉就把歌簿合上了。你还没点呢！她把封皮翻过来。六天前你点的那首歌，连叹号都写在上头。你想了想，今天再添一个吧。',
      '1988007', '他替你鸣堂，你替他伴奏。醒木一响，铜铃一响，再来三声喵，正好收场。', 'jm22-20261209231650']
  ];
  const members = new Map(people.map((p) => [String(p.uid), p]));
  const signs = lots.map(([uid, code, name, verse, note, friend, bond, ref]) =>
    ({ uid, code, name, verse, note, friend: members.get(friend), bond, ref, person: members.get(uid) })
  ).filter((s) => s.person);
  const count = scenes.length;
  const total = scenes.reduce((sum, q) => sum + q[1], 0);
  const slot = 'mirror.v1';
  const letters = 'ABCD';
  const marks = '甲乙丙丁';
  let answers = '', cursor = 0, stored = true;

  function persist() {
    stored = JMFun.save(slot, { answers, cursor });
  }
  function read() {
    const old = JMFun.load(slot, null);
    if (!old || typeof old.answers !== 'string' || old.answers.length > count || /[^ABCD]/.test(old.answers) ||
        !Number.isInteger(old.cursor) || old.cursor < 0 || old.cursor > old.answers.length) {
      answers = '';
      cursor = 0;
      return;
    }
    answers = old.answers;
    cursor = old.cursor;
  }
  // 先数相合题的权重，再看相合题数、从末题往前的取舍。最后同分依签谱先后。
  function bestMatch() {
    if (answers.length !== count) return null;
    return signs.map((sign) => {
      let score = 0, mask = 0;
      const hits = [];
      for (let i = 0; i < count; i++) {
        if (sign.code[i] !== answers[i]) continue;
        score += scenes[i][1];
        mask |= 1 << i;
        hits.push(i);
      }
      return { sign, score, mask, hits };
    }).sort((a, b) => b.score - a.score || b.hits.length - a.hits.length || b.mask - a.mask)[0];
  }

  function render(content, key, replace) {
    openPane(`<section class="jmPlay jmMirror">${content}</section>`, '照心鉴', replace, key);
    inner.querySelector('.jmMirror h3, .mxIdentity h2')?.focus({ preventScroll: true });
  }
  function question(replace) {
    const [place, weight, ask, opts] = scenes[cursor];
    const editing = answers.length === count;
    const steps = scenes.map((q, i) =>
      `<button data-mr-to="${i}" aria-label="第${i + 1}问，${q[0]}${answers[i] ? '，已选' + marks[letters.indexOf(answers[i])] : ''}"
        ${i === cursor ? 'aria-current="step"' : ''} ${i > answers.length ? 'disabled' : ''}>${hanNumber(i + 1)}</button>`
    ).join('');
    const choices = opts.map((text, i) =>
      `<button data-mr-pick="${i}" aria-pressed="${letters[i] === answers[cursor]}"><i>${marks[i]}</i><span>${text}</span>${icon('arrow')}</button>`
    ).join('');
    render(`<div class="mxTop"><div><small>九镜问心　·　宗门戏作</small>
      <h2 tabindex="-1">测测你是杰门中的谁</h2></div><i aria-hidden="true">${numeral(cursor)}</i></div>
      <div class="mxSteps" role="group" aria-label="已答各题可回看">${steps}</div>
      <div class="mxClue"><b>${place}</b>第 ${cursor + 1} / ${count} 问　·　${weight} 分</div>
      <h3 tabindex="-1">${ask}</h3><div class="mxChoices">${choices}</div>
      <div class="mxTools"><span>${editing ? '改选一项，即可重新开签。' : answers.length ? '点上方题号，可回头改选。' : '没有标准答案，凭直觉选就好。'}</span>
      ${editing ? '<button class="jpBtn" data-mr-finish>回看签文</button>' : cursor ? `<button class="jpBtn" data-mr-to="${cursor - 1}">上一问</button>` : ''}</div>
      <p class="mxQuiet">${stored ? '答案只存在本机。分享签文时，别人看不到你的选择。' : '浏览器无法保存进度，刷新后需要重答。'}</p>`, 'mirror', replace);
  }

  function original(sign) {
    if (!sign.ref || archive.idx[sign.ref]?.[0] !== sign.person.i) return '';
    const q = getRef(sign.ref);
    if (q?.type !== '本人弹幕') return '';
    return `<figure class="mxOriginal"><figcaption>${esc(q.p.title)} · 原话</figcaption>
      <blockquote>${esc(q.m)}</blockquote><small>${esc(q.r)}　${esc(q.t)}</small></figure>`;
  }
  function breakdown(match) {
    const { score, hits } = match;
    const notes = scenes.map(([name, weight, , choices], i) => {
      const n = letters.indexOf(answers[i]);
      return `<button data-mr-to="${i}"><small>${name}　${hits.includes(i) ? '相合 +' + weight : '另有妙招'}</small>
        <span>${marks[n]}　${choices[n]}</span>${icon('arrow')}</button>`;
    }).join('');
    return `<div class="mxScore" data-mr-score="${score}">
       <b>相合 ${hits.length} / ${count} 问</b><span>${score} / ${total} 分</span>
       <progress max="${total}" value="${score}" aria-label="签谱相合分"></progress></div>
       <details class="mxLedger"><summary>逐题回看与改选　·　仅本机可见</summary>
       <p>观微照着门人的故事，给每人拟了一份答卷。每答一题，选项相同的门人便加上此题的分数。总分相同，先比相合题数，再从末题往前看谁先与你选到一处。还分不出，就按签谱次序。点题目可改选。</p>
       ${notes}</details>`;
  }
  function result(sign, replace) {
    const { person: p, friend } = sign;
    const own = bestMatch();
    const mine = own?.sign === sign;
    const key = 'mirror-' + sign.uid;
    const title = esc(p.title);
    const partner = friend ? `<button class="mxPartner" data-person="${friend.i}">${pic(friend.i)}<span>
      <small>最佳同门</small><strong>${esc(friend.title)}</strong>
      <span>${sign.bond}</span></span>${icon('arrow')}</button>` : '';
    const play = answers.length
      ? `<button class="jpBtn primary" data-mr-return>${own ? '看我的签' : '继续作答'}</button>`
      : '<button class="jpBtn primary" data-mr-new>我也测测</button>';
    render(`<div class="mxResult" data-mr-uid="${sign.uid}">
       <div class="mxIdentity">
         <div class="mxGlass">${pic(p.i)}</div>
         <div><small>${mine ? '鉴中人与你最相似' : '同门签谱'}　·　戏作</small>
           <h2 tabindex="-1">${title}</h2>
           <p>${p.dao && p.dao !== p.title ? esc(p.dao) + '　·　' : ''}${esc(p.pos)}</p>
           <b>${sign.name}</b>
         </div>
       </div>
       <div class="mxPoem">${sign.verse.replace('，', '，<wbr>')}</div>
       <p class="mxNote">${sign.note}</p>
       ${mine ? breakdown(own) : ''}
       <div class="mxButtons">${mine ? '' : play}
         <button class="jpBtn${mine ? ' primary' : ''}" data-share-route="${key}">分享此签 ${icon('arrow')}</button>
         <button class="jpBtn" data-person="${p.i}">访${title}</button>
         ${mine ? '<button class="jpBtn" data-mr-new>再照一次</button>' : ''}</div>
       <p class="mxQuiet">${mine ? (stored ? '只分享人物签文，不带分数和选项。' : '本机没能保存结果，记得先分享签文。') : '签文是照着宗门故事写的。分享的人选了什么，只有他自己知道。'}</p>
       ${partner}${original(sign)}
      </div>`, key, replace);
  }
  function show(replace) {
    if (cursor === count) result(bestMatch().sign, replace);
    else question(replace);
  }
  inner.addEventListener('click', (e) => {
    const b = e.target.closest('.jmMirror button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if (!('mrPick' in d || 'mrTo' in d || 'mrNew' in d || 'mrFinish' in d || 'mrReturn' in d)) return;
    // 旧页的选择不能代答新题，也不能清掉另一页刚改好的签文。
    const previous = answers, position = cursor;
    read();
    if (answers !== previous || cursor !== position) {
      show(true);
      toast('另一页已更新答卷，已为你接上进度');
      return;
    }
    if ('mrPick' in d) {
      if (cursor >= count || !letters[+d.mrPick]) return;
      answers = answers.slice(0, cursor) + letters[+d.mrPick] + answers.slice(cursor + 1);
      cursor = answers.length === count ? count : cursor + 1;
    } else if ('mrTo' in d && +d.mrTo <= answers.length && scenes[+d.mrTo]) {
      cursor = +d.mrTo;
    } else if ('mrNew' in d) {
      cursor = 0;
      answers = '';
    } else if ('mrFinish' in d && answers.length === count) cursor = count;
    else if ('mrReturn' in d) {
      if (answers.length === count) cursor = count;
    } else return;
    persist();
    show(true);
  });
  window.JMMirror = {
    open(key = 'mirror') {
      read();
      const requested = signs.find((sign) => key === 'mirror-' + sign.uid);
      if (requested) result(requested, false);
      else if (key === 'mirror' && signs.length) show(false);
    }
  };
})();
