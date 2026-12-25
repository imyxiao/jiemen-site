// 两席对读。只取公开的月度汇总，网页与战帖共用一份判词和算表。
(() => {
  'use strict';
  const east = 5,
    west = 6;
  const fmt = (n) => JMTian.fmt(n);
  const room = (id) => String(JMTian.room(String(id)) || JMStats.rooms[id] || id);
  const pairKey = (a, b) => (a < b ? a + '/' + b : b + '/' + a);
  const lines = {
    0: '杰哥披上隐身衣，特意敲锣知会一声',
    1: '罡哥五色幡一挥，五道分身抢着认领第一深情',
    3: '烟皇添了半炉香，怕风吹冷渡头那盏灯',
    4: '温华抱剑立在楼前，连剑穗都快垂成一个问号',
    5: '阿绿一展令旗，传功堂连夜加印三百份讲义',
    6: 'CS哥提尺巡视，连檐下的小写字母都站直了',
    7: '小火龙举螺传音，西域还没天亮就下了晚课',
    8: '牛汁哥醒木一拍，满座先把祖师请回讲台',
    9: '小畅吹了三声哨，山门内外齐齐竖起耳朵',
    10: '张震岳敲响点名钟，山上五头鹿各应了一声',
    11: '半梦道人连摇金铃，梦里都在催祖师讲下一章',
    12: '1哥把外门的课听了个遍，顺手誊了一份内门讲义',
    13: '阿东祭出罗盘，千山万水走得，山门口偏要开导航',
    14: '雪绒拄帚等风，叶子还没落，扫地的架势已摆齐',
    15: '御纸道人放出飞笺，半路折回来补了个落款',
    16: '塞克斯祭出鎏金净尘帚，身后两院落叶闻风而起',
    17: '苏少算盘一响，账房先给看热闹的也编了个号',
    18: '苏州哥布下七星阵，特意把过生辰的请到下风口',
    19: '帅宝羽扇一摇，满座密谋连山下卖瓜子的都听清了',
    20: '隐灾哥才拍一下醒木，四面山头各交来一份供词',
    21: '充电宝仰起下巴，猫铃还没响，隔壁的猫先来排队了'
  };
  const duets = {
    '18/19': [
      '一人掌灯，一人掌扇。',
      '苏州哥请帅宝照看七星灯。帅宝苦笑，你再仔细瞧瞧我手里拿的是什么。'
    ],
    '20/21': [
      '醒木催人起，猫铃催人眠。',
      '隐灾哥问充电宝服不服。充电宝指指枕月亭，只请他往旁边让半步。小冉还没看见我举爪呢。'
    ],
    '5/6': [
      '阿绿胜在千言万语，CS胜在一心一意。',
      '二人争执三日，未分高下。暖妹登堂，只说了一句「今天不播」，二人同时闭关。'
    ],
    '0/1': [
      '祖师才动念，五影已争先。',
      '杰哥只说了半句想念，罡哥五道分身已各接一句。族长听完沉吟半晌，悄悄把其中两句抄走了。'
    ],
    '0/5': [
      '祖师还在断句，阿绿已经开班。',
      '杰哥写了个开头便去等晚霞。待他回来，阿绿的弟子连这处留白都讲到了第三层。'
    ],
    '0/6': [
      '一人低头递帖，一字抬头过关。',
      '杰哥低头递上新经。CS哥一尺拦住，旁的都好商量，Jered 头一个字母得先站起来。'
    ],
    '0/9': [
      '一声来问道，三响便登堂。',
      '杰哥教小畅用心听。小畅依言吹哨三声，山下没听见，祖师倒隔着三道山门应了。'
    ],
    '0/11': [
      '一卷还无字，三更又响铃。',
      '杰哥把无字天书递给半梦道人，原想躲过今夜一课。半梦翻到背面，问这处留白明日几时讲。'
    ],
    '0/17': [
      '祖师无字传经，苏少有账可查。',
      '经书翻到最后，苏少算出纸墨分文未用。账房却多了两笔，一杯咖啡，和又一杯咖啡。'
    ],
    '3/4': [
      '炉中留一炷，楼下立三更。',
      '烟皇怕灯灭，温华怕楼空。守夜的更夫收了梆子，交代道「这两位若都回去了，再来叫我」。'
    ],
    '5/17': [
      '令箭飞得快，算盘追得紧。',
      '阿绿在倾云阙前连发四令，苏少拨了四颗算珠。堂主问算什么，苏少递来一张单子。传令的马，草料钱得另算。'
    ],
    '6/17': [
      '戒尺量字，算盘量银。',
      'CS哥查到一处笔误，苏少拨回一颗算珠。暖妹一开门，两人齐把手里的东西藏到了背后。'
    ],
    '7/13': [
      '螺声传万里，罗盘转三圈。',
      '小火龙人在西域，传音螺一响，阿东立刻指明方位。众人随他走了两步，到了山门口的驿站。'
    ],
    '8/11': [
      '醒木刚落桌，金铃已催更。',
      '一位请祖师上座，一位问下卷何时开讲。祖师坐在两人中间，终于懂了什么叫左右为难。'
    ],
    '11/12': [
      '内门催下卷，外门有全篇。',
      '半梦道人来问下一课，1哥谦称自己只是外门弟子。说罢从袖中取出下卷，附带三页眉批。'
    ],
    '14/16': ['一柄闻风，一柄鎏金。', '雪绒问金帚比旧帚强在哪儿。塞克斯指了指东院，又指了指西院。雪绒点头道，果然厉害，一人能顶两人使。']
  };

  function ruling(a, b, met, period) {
    const key = pairKey(a.i, b.i);
    if (key === '5/6' && period !== 'all')
      return ['传功堂翻出旧卷，戒律堂请来人证。', duets[key][1]];
    if (duets[key]) return duets[key];
    let punch;
    if (!a.total || !b.total) punch = '这段时间有人没发言，裁判先喝口茶。';
    else if (!met.count) punch = '两人各摆一座擂，送信的先跑断了腿。';
    else if (a.rooms[0]?.[0] && a.rooms[0][0] === b.rooms[0]?.[0])
      punch = '绕了半天江湖，常坐的竟是同一张茶桌。';
    else if (a.active === b.active) punch = '出勤簿上分不出高下，掌门只好查字迹。';
    else if ((a.active - b.active) * (a.total - b.total) < 0)
      punch = '一位来得勤，一位说得多。观微讨了双份笔墨钱。';
    else if (a.day && a.day === b.day) punch = '两位赶在同一天开讲，观微只得左右开弓。';
    else if (a.night + b.night > (a.total + b.total) / 4) punch = '夜话占了四分之一还多，判官先告个瞌睡假。';
    else
      punch = [
        '这场没伤刀剑，倒是写秃了三支笔。',
        '擂主还没定，抄书的先求饶。',
        '一招还未分胜负，门票已卖到下回。'
      ][(a.i + b.i) % 3];
    const [first, last] = [a.i, b.i].sort((x, y) => x - y);
    return [
      punch,
      `${lines[first] || people[first].title + '携帖登坛'}。${lines[last] || people[last].title + '拱手接招'}。`
    ];
  }

  function report(period, left, right) {
    const sheet = JMStats.periods[period];
    const seats = JMStats.periods.all.rows
      .map((r) => r.i)
      .filter((i) => i !== 2 && people[i] && people[i].uid !== '1873302')
      .sort((a, b) => a - b);
    if (!sheet || seats.length < 2) return;
    if (!seats.includes(left)) left = seats.includes(east) ? east : seats[0];
    if (!seats.includes(right) || left === right)
      right = seats.includes(west) && west !== left ? west : seats.find((i) => i !== left);
    const sides = [left, right].map((i) => {
      const row = sheet.rows.find((r) => r.i === i) || {
        i,
        total: 0,
        active: 0,
        rooms: [],
        peak: 0,
        chars: 0,
        night: 0
      };
      return {
        ...row,
        rooms: row.rooms.filter(([id]) => id),
        title: JMTian.honor(i).name,
        name: people[i].title
      };
    });
    const [a, b] = sides;
    const pair = sheet.pairs.find(([x, y]) => pairKey(x, y) === pairKey(left, right));
    const met = { count: pair?.[2] || 0, room: pair?.[3] ? room(pair[3]) : '', days: pair?.[4] || 0 };
    const metrics = [
      ['传音总数', (s) => s.total],
      ['发言天数', (s) => s.active],
      ['到访房间', (s) => s.rooms.length],
      ['单日最多', (s) => s.peak],
      ['凌晨发言', (s) => s.night],
      ['平均字数', (s) => (s.total ? s.chars / s.total : null)],
      ['常驻占比', (s) => (s.total && s.rooms[0] ? (100 * s.rooms[0][1]) / s.total : null)]
    ].map(([label, read], i) => {
      const values = sides.map(read);
      const max = Math.max(...values, 1);
      return {
        label,
        text: values.map((v) =>
          v === null ? '—' : i < 5 ? fmt(v) : i === 6 ? v.toFixed(1) + '%' : v.toFixed(2)
        ),
        lengths: values.map((v) => (v === null ? 0 : v / max))
      };
    });
    return { seats, period, span: JMTian.range(period), sides, met, metrics, verdict: ruling(a, b, met, period) };
  }

  const chevron =
    '<svg aria-hidden="true" viewBox="0 0 18 18" fill="none"><path d="M2.5 6.8 9 12.6l6.5-5.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path fill="currentColor" d="M9 4 11.1 6.1 9 8.2 6.9 6.1Z"/></svg>';
  const emblem =
    '<svg viewBox="0 0 120 120" aria-hidden="true"><g><circle cx="60" cy="60" r="54"/><circle cx="60" cy="60" r="49" stroke-dasharray="2 5"/><path d="m60 1 6 7-6 7-6-7zm0 104 6 7-6 7-6-7zM1 60l7-6 7 6-7 6zm104 0 7-6 7 6-7 6z"/></g></svg>';
  function duelist(s, id, seats) {
    const options = seats
      .map(
        (i) =>
          `<option value="${i}"${i === s.i ? ' selected' : ''}>${esc(people[i].title)} · ${esc(people[i].dao === people[i].title ? people[i].branch : people[i].dao)}</option>`
      )
      .join('');
    return `<div class="duFighter" data-fighter="${s.i}">
      <div class="duArt">${pic(s.i)}</div>
      <div class="duName"><span>${esc(s.title)}</span><strong>${esc(s.name)}</strong></div>
      <div class="duHand"><label>换人${chevron}<select data-duel-side="${id}" aria-label="更换${id ? '右' : '左'}席，当前为${esc(s.name)}">${options}</select></label>
      <button data-ming="${s.i}" aria-label="看${esc(s.name)}命簿">命簿 ↗</button></div>
    </div>`;
  }
  function statsLine(m, i) {
    return `<div class="duStat" data-duel-metric="${i}"><b>${m.text[0]}</b>
      <div class="duBar"><i style="width:${100 * m.lengths[0]}%"></i></div><span>${m.label}</span>
      <div class="duBar"><i style="width:${100 * m.lengths[1]}%"></i></div><b>${m.text[1]}</b></div>`;
  }
  function rooms(s) {
    const list = s.rooms
      .slice(0, 3)
      .map(([id, count]) => `<li><span>${esc(room(id))}</span><b>${fmt(count)}</b></li>`)
      .join('');
    return `<div><h4>${esc(s.name)}</h4>${list ? `<ol>${list}</ol>` : '<p>本期未见发言</p>'}
      ${s.day && s.total ? `<small>${esc(s.day.slice(5))} 最多 · ${fmt(s.peak)} 条</small>` : ''}</div>`;
  }
  function mount(root, period = 'all', left = east, right = west) {
    const data = report(period, left, right);
    if (!data) {
      root.textContent = '此期暂无两席可供对读。';
      return;
    }
    const {
      seats,
      sides: [a, b],
      met,
      metrics,
      verdict
    } = data;
    const note = !met.count
      ? '这段日子，未见同游记录。'
      : met.room && met.days
        ? `最常同游　${esc(met.room)} · ${fmt(met.days)} 天`
        : '同日同游，未必同时到访。';
    const homePair = a.i === east && b.i === west;
    const panel = document.createElement('section');
    panel.className = 'jmDuel';
    panel.setAttribute('aria-label', '同门斗法');
    panel.innerHTML = `<div class="duStage">
        ${duelist(a, 0, seats)}${duelist(b, 1, seats)}
        <button class="duSeal" data-duel-swap aria-label="调换左右两席" title="调换左右两席">${emblem}<b>斗</b><span>⇄</span></button>
      </div>
      <div class="duToolbar">
        <h2>${JMTian.periodName(period)} · 两人共 ${fmt(a.total + b.total)} 条传音</h2>
        <div class="duCommands"><button class="tjBtn" data-duel-lot>另抽两人</button><button class="tjBtn primary" data-duel-png>下载对决海报</button></div>
      </div>
      <div role="status" class="duStatus"></div>
      <div class="duRuling"><div><span>观微批曰</span>宗门戏作</div><p><strong>${esc(verdict[0])}</strong>${esc(verdict[1])}</p></div>
      <div class="duFacts">
        <div class="duMeet"><h3>同日同游 <b>${fmt(met.count)}</b> 次</h3><span>${note}</span></div>
        <p>两人同一天在同一间房都留过话，记一次同游。同日同游几间便记几次，未必同时在场。</p>
        <div class="duTable" aria-label="${esc(a.name)}和${esc(b.name)}的发言对比">
          <h3><span>${esc(a.name)}</span>七项对读<span>${esc(b.name)}</span></h3>
          ${metrics.map(statsLine).join('')}
        </div>
        <p>每条发言记作一次传音。凌晨从零点算到六点前。平均字数不计空格和换行。常驻占比看发言最多的那一间占本人总数的几成。横条只比同一项。</p>
        <h3 class="duSub">常去房间 <small>各取发言最多的三间 · 单位为条</small></h3>
        <div class="duRooms">${rooms(a)}${rooms(b)}</div>
        <div class="duAgain"><button class="tjBtn" data-duel-lot>另抽两人</button>${homePair ? '' : '<button class="tjBtn" data-duel-home>回看阿绿与CS哥</button>'}
        <button class="tjBtn primary" data-duel-png>下载对决海报</button></div>
      </div>`;
    root.replaceChildren(panel);
    const pick = (i, j, selector) => {
      JMTian.duel(i, j);
      const next = document.querySelector('#tjBody .jmDuel');
      if (!next) return;
      next.querySelector(selector)?.focus({ preventScroll: true });
      next.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    panel.addEventListener('change', (e) => {
      const select = e.target.closest('[data-duel-side]');
      if (!select) return;
      const side = +select.dataset.duelSide;
      const i = +select.value;
      if (i === (side ? a.i : b.i)) pick(b.i, a.i, `[data-duel-side="${side}"]`);
      else pick(side ? a.i : i, side ? i : b.i, `[data-duel-side="${side}"]`);
    });
    panel.addEventListener('click', (e) => {
      const button = e.target.closest('button');
      if (!button || button.disabled) return;
      const d = button.dataset;
      if ('duelPng' in d) return download(panel, data, button);
      if ('duelSwap' in d) return pick(b.i, a.i, '[data-duel-swap]');
      if ('duelHome' in d) return pick(east, west, '[data-duel-lot]');
      if ('duelLot' in d) {
        const options = seats.filter((i) => i !== a.i && i !== b.i);
        const pool = options.length > 1 ? options : seats.slice();
        const draw = () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        pick(draw(), draw(), '[data-duel-lot]');
      }
    });
  }

  // 原站画像前三类分别是四行四列合图、掌帚使双联画和独立肖像。
  async function picture(i) {
    const src =
      i === 16 ? '素材/掌帚使.webp' : i < 16 ? '素材/画像.webp' : people[i].portraitThumb || people[i].portrait;
    const img = new Image();
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('画像加载超时')), 8500);
      img.onload = () => {
        clearTimeout(timer);
        resolve();
      };
      img.onerror = () => {
        clearTimeout(timer);
        reject(Error('画像加载失败'));
      };
      img.src = jmAsset(src);
    });
    const side = i < 16 ? img.naturalWidth / 4 : Math.min(img.naturalWidth, img.naturalHeight);
    return [img, i < 16 ? (i % 4) * side : 0, i < 16 ? Math.floor(i / 4) * side : 0, side, side];
  }

  function poster(data, portraits) {
    const { sides, metrics, met, verdict, span } = data;
    const w = 1200,
      h = 1940;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    const gold = '#f2d198',
      ivory = '#fff3d8',
      grey = '#bcd3cc',
      dim = '#8e7a57';
    const tones = ['#9ae5d2', '#ffbf99'];
    const styles = getComputedStyle(document.documentElement);
    const kai = styles.getPropertyValue('--kai').trim(),
      serif = styles.getPropertyValue('--serif').trim(),
      sans = styles.getPropertyValue('--sans').trim();
    const write = (str, x, y, size, color, align = 'center', font = sans, max = 1040, weight = 500) => {
      c.fillStyle = color;
      c.font = `${weight} ${size}px ${font}`;
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.fillText(str, x, y, max);
    };
    const line = (x1, y1, x2, y2, color = dim, width = 1) => {
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    };
    const circle = (x, y, radius, stroke, fill, width = 2) => {
      c.beginPath();
      c.arc(x, y, radius, 0, Math.PI * 2);
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.lineWidth = width;
        c.strokeStyle = stroke;
        c.stroke();
      }
    };
    const glow = (x, y, r, color) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    };
    const banner = (y, label, half = 168) => {
      line(99, y, 590 - half, y);
      line(610 + half, y, 1101, y);
      circle(590 - half, y, 4, null, gold);
      circle(610 + half, y, 4, null, gold);
      write(label, 600, y, 33, gold, 'center', serif, 2 * half, 600);
    };
    c.fillStyle = '#0b2023';
    c.fillRect(0, 0, w, h);
    glow(125, 344, 690, '#2a756a');
    glow(1075, 344, 685, '#875039');
    glow(345, 1658, 540, '#163e3b');
    glow(1000, 1790, 540, '#3c2b24');
    // 水墨山势与天星只作装饰，和发言数无关。
    for (let j = 0; j < 155; j++) {
      const x = (j * 307) % w,
        y = 122 + ((j * j * 229) % 480);
      circle(x, y, j % 4 === 0 ? 2.4 : 1, null, '#fddc9d60');
    }
    for (let layer = 0; layer < 4; layer++) {
      c.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const wave = x + 83 * layer;
        const y =
          405 +
          layer * 68 +
          40 * Math.sin(wave * 0.012) -
          46 * Math.cos(wave * 0.027) +
          15 * Math.sin(wave * 0.096) +
          6 * Math.cos(wave * 0.37);
        c.lineTo(x, y);
      }
      c.lineTo(w, 760);
      c.lineTo(0, 760);
      c.closePath();
      c.fillStyle = ['#18323959', '#12252b92', '#0d2125c9', '#0b2023'][layer];
      c.fill();
    }
    const shade = c.createLinearGradient(0, 510, 0, 748);
    shade.addColorStop(0, '#0b202300');
    shade.addColorStop(1, '#0b2023');
    c.fillStyle = shade;
    c.fillRect(0, 510, w, 248);
    for (const inset of [27, 39]) {
      c.lineWidth = inset === 27 ? 3 : 1;
      c.strokeStyle = dim;
      c.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset);
    }
    for (const x of [39, w - 39])
      for (const y of [39, h - 39]) {
        c.save();
        c.translate(x, y);
        c.rotate(Math.PI / 4);
        c.fillStyle = gold;
        c.fillRect(-7, -7, 14, 14);
        c.restore();
      }
    write('同 门 斗 法', 600, 114, 70, ivory, 'center', kai, 440, 600);
    write('杰门  ·  天机阁', 92, 115, 30, gold, 'left', serif, 255, 600);
    write(span, 1108, 115, 27, grey, 'right', sans, 290);
    line(88, 174, 1112, 174);
    sides.forEach((s, k) => {
      const x = k ? 861 : 339;
      circle(x, 389, 189, '#ffe5ad8c', '#06171a', 2);
      circle(x, 389, 181, tones[k], null, 3);
      c.save();
      circle(x, 389, 172);
      c.clip();
      if (portraits) c.drawImage(...portraits[k], x - 172, 217, 344, 344);
      else {
        c.fillStyle = k ? '#642a20' : '#14423e';
        c.fillRect(x - 174, 215, 348, 348);
        c.translate(x, 389);
        c.rotate(-0.075);
        c.strokeStyle = tones[k];
        c.lineWidth = 3;
        c.strokeRect(-112, -112, 224, 224);
        c.strokeRect(-104, -104, 208, 208);
        const glyphs = [...s.title];
        for (let j = 0; j < 4; j++)
          write(glyphs[j] || '', j < 2 ? 50 : -50, j % 2 ? 47 : -47, 82, ivory, 'center', kai, 96, 600);
      }
      c.restore();
      write(s.name, x, 637, 68, ivory, 'center', kai, 422, 600);
      write(s.title, x, 704, 35, tones[k], 'center', serif, 392, 600);
    });
    circle(600, 389, 75, dim, '#241b18');
    c.setLineDash([2, 5]);
    circle(600, 389, 68, gold, null, 3);
    c.setLineDash([]);
    circle(600, 389, 59, dim, '#53281d');
    write('斗', 600, 391, 80, gold, 'center', kai, 91, 600);
    banner(784, '观微批曰  ·  宗门戏作', 207);
    write(verdict[0], 600, 857, 46, ivory, 'center', serif, 1010, 600);
    const sentence = [...verdict[1]];
    const mid = Math.ceil(sentence.length / 2);
    let split = sentence.findIndex((v, i) => i >= mid - 6 && i < mid + 6 && '，。！？'.includes(v));
    split = split < 0 ? mid : split + 1;
    write(sentence.slice(0, split).join(''), 600, 927, 36, '#f1e3c8', 'center', serif, 997);
    write(sentence.slice(split).join(''), 600, 977, 36, '#f1e3c8', 'center', serif, 997);
    c.fillStyle = '#07191da8';
    c.fillRect(78, 1032, 1044, 545);
    const meet = met.count && met.room ? ` · ${met.room}最多，${fmt(met.days)} 天` : '';
    write(`同日同游 ${fmt(met.count)} 次${meet}`, 600, 1084, 37, gold, 'center', serif, 965, 600);
    write('同一天在同一房间各有发言计一次，未必同时在场', 600, 1134, 27, grey);
    line(117, 1174, 1083, 1174);
    metrics.forEach((m, i) => {
      const y = 1214 + i * 53;
      write(m.label, 600, y, 31, ivory, 'center', serif, 156);
      m.text.forEach((text, k) => {
        write(text, k ? 1078 : 122, y, 33, tones[k], k ? 'right' : 'left', sans, 154, 600);
        const run = k ? 205 : -205,
          start = k ? 709 : 491;
        line(start, y, start + run, y, '#52716a6e', 9);
        line(start, y, start + run * m.lengths[k], y, tones[k], 9);
      });
    });
    banner(1624, '常去房间 · 传音总数', 207);
    line(600, 1674, 600, 1795);
    sides.forEach((s, k) => {
      const x = k ? 659 : 121;
      const rows = s.rooms.slice(0, 3);
      if (!rows.length) write('本期未见记录', x, 1684, 29, grey, 'left');
      rows.forEach(([id, n], j) => {
        write(room(id), x, 1684 + j * 48, 31, ivory, 'left', serif, 263);
        write(fmt(n), x + 420, 1684 + j * 48, 31, tones[k], 'right', sans, 144, 600);
      });
    });
    line(100, 1822, 1100, 1822);
    write('一条发言算一次传音 · 凌晨为北京时间零点到六点前', 600, 1863, 27, grey);
    return canvas.toDataURL('image/png');
  }

  async function download(panel, data, button) {
    const buttons = panel.querySelectorAll('[data-duel-png]');
    for (const b of buttons) b.disabled = true;
    const status = panel.querySelector('.duStatus');
    button.closest('.duToolbar,.duAgain').after(status);
    status.textContent = '正在落印…';
    try {
      // 本地双击时浏览器禁止导出绘有 file: 图片的画布，改用称号篆印。
      let portraits;
      if (location.protocol !== 'file:') {
        try {
          portraits = await Promise.all(data.sides.map((s) => picture(s.i)));
        } catch {}
      }
      if (!panel.isConnected) return;
      const url = poster(data, portraits);
      const a = document.createElement('a');
      a.download =
        '杰门斗法-' +
        data.sides.map((s) => s.name).join('与') +
        '-' +
        (data.period === 'all' ? '累计' : data.period) +
        '.png';
      a.href = url;
      a.textContent = '点此再存一份';
      const preview = document.createElement('details');
      const summary = document.createElement('summary');
      const img = new Image();
      img.alt = '同门斗法海报';
      img.src = url;
      summary.textContent = '查看海报，手机可长按保存';
      preview.append(summary, img);
      status.replaceChildren((portraits ? '画像版' : '朱印版') + '已生成。', a, preview);
      a.click();
    } catch {
      status.textContent = '海报未能生成，请重试或截图留存。';
    } finally {
      for (const b of buttons) b.disabled = false;
    }
  }
  window.JMDuel = { mount };
})();
