// 一人一境。山水铺在下层，名签、游径与小传共用固定席次。
(() => {
  const atlas = [
    // 横、纵坐标，选录下标，山志
    [644, 118, 0, '杰哥请人在山顶刻一句话，说名字就免了。石匠才凿到「某」字，山下已经有人喊英子了。'],
    [929, 166, 1, '山头插着五面旗，各朝一方。罡哥摇着扇子说，风往哪儿吹都行，自己的心只有一颗。等他把扇子摇慢了，观微数了数，扇面上画了五颗。'],
    [
      1170,
      119,
      null,
      '山上那盏灯，是观微挑亮的。杰哥半夜写了半句，天一亮就传遍了山门。有人要翻执笔人自己那一页。巧了，今天刚换的白纸。'
    ],
    [
      350,
      150,
      11,
      '烟皇到大鹅门前求一方房管印。众人见他高高举起，忙问谷主先封哪一个。只见他把大印往自己头顶一挡。'
    ],
    [1062, 317, 5, '山顶有个岔路口。左边去英子那儿，右边去找文文。徐哥站在左边劝杰哥勇敢一点，劝完看了看四下无人，提着剑往右拐了。'],
    [885, 453, 4, '阿绿在堂前挂了四面旗。前三面写着「我命令你」「立刻」「马上」。大伙儿披甲上马，第四面终于展开了。「去吃药！」'],
    [1188, 463, 0, '戒律堂前的台阶，第一级比别的高三寸。听说是CS哥亲自改的。写 Jered 的第一个字母要大写，修台阶也按这个规矩来。'],
    [101, 180, 0, '从中原到焚天峰，快马也得跑上好些天。小畅发一句招人，小火龙从西域跟一句，只用了十六秒。'],
    [481, 296, 1, '不到一分钟，牛汁哥就从听课的变成了讲课的。如今烟皇去逍遥阁只敢点凉茶，怕一杯热的还没吹凉，座上又多了个师父。'],
    [748, 631, 0, '门口挂了三只铃，原本是迎客用的。小畅一来，铃全闲了。罡哥才走到山脚，他那三声就传遍了全山。'],
    [214, 318, 1, '张震岳来听课，进门连喊五声阿杰。旁人拜师，是等师父点名。咱们这位首席大弟子，先点师父的名。'],
    [363, 450, 1, '站在这里说一句「族长！面子辣么重要吗？」，隔壁就会原样传回来。半梦道人起先以为是回声，翻墙一看，是1哥。'],
    [785, 312, 0, '1哥说自己学不会，坐外门就好。观微给他搬了张椅子，问朝哪边摆。他只关心一件事，坐这儿看得见羊羊吗？'],
    [104, 473, 2, '山前岔路多，大家都来问一窍道人。阿东摸了半天袖子，没掏出罗盘，掏出一部手机。高德开了，路也就通了。'],
    [223, 623, 0, '开饭了，雪绒一会儿喊侯爷，一会儿喊猴哥。厨房问到底来了几位客人。还没数清，就听见八戒已经喊饿了。'],
    [1069, 614, 0, '御纸道人说打起来他第一个跑。后来还真让他跑了个第一。就是方向没选对，一口气跑到队伍最前头喊出征去了。'],
    [514, 591, 1, '塞克斯换上金扫帚，牛汁哥也送了份贺礼。他拿笔在地图上轻轻一圈，塞克斯从此多扫一个院子。'],
    [
      735,
      461,
      0,
      '苏少把杰哥那句「小狗很欣慰」送给了暖妹，又送给了大鹅。有人来万宝阁问，独一无二的宝贝怎么有两件？厦门王答得快，本来就是一对。'
    ]
  ];
  const W = 1280,
    H = 740;
  const width = W + Math.ceil(Math.max(0, people.length - atlas.length) / 4) * 275;
  const newNotes = [
    '七灯峰年年缺一笔灯油。苏州哥亲自查了三回，终于发现，每逢有人做寿，峰顶都要重新点一遍。喜钱没收着，倒贴七根灯芯。',
    '听橘峰开讲，听众一人领半只橘子。帅宝把另一半贴在耳边，等着听上回落下的半段。',
    '伏雷峰的惊堂木传自讲武堂。前任用它开课，隐灾哥用它断案。如今还有第三样差事，给一只猫当枕头。',
    '栖猫峰的铜铃响了三声。观微问谁来了，充电宝把爪子往袖里一收，先说了声喵。'
  ];
  const sites = people.map((p, i) => {
    const extra = i - atlas.length;
    const [x, y, line, note] = atlas[i] || [
      W + 131 + Math.floor(extra / 4) * 275 + (extra % 2 ? 29 : -29),
      135 + (extra % 4) * 159,
      [4, 14, 15, 28][extra] ?? p.tags.findIndex(q => q.type === '本人弹幕'),
      newNotes[extra] || p.story || p.legend
    ];
    return {
      p,
      i,
      x,
      y,
      name: p.abode || p.mountain || '第' + hanNumber(i + 1) + '峰',
      note: note || p.pos,
      q: line === null ? null : p.tags[line] || p.tags[0]
    };
  });
  let chosen = 0;
  let drawing;

  // 固定笔触，重新开卷时山势不变。远峰、皴线和松影一次绘就。
  function landscape() {
    let seed = 1701;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const r = (n) => Math.round(n * 10) / 10;
    function stroke(x, y, X, Y, rough, steps) {
      if (!steps) return 'L' + r(X) + ' ' + r(Y);
      const mid = (x + X) / 2 + rough * (rnd() - 0.5) * 0.6;
      const h = (y + Y) / 2 + rough * (rnd() - 0.5);
      return stroke(x, y, mid, h, rough * 0.56, steps - 1) + stroke(mid, h, X, Y, rough * 0.56, steps - 1);
    }
    function ridge(y, fill) {
      let d = 'M-60 ' + y,
        h = y;
      for (let x = -60; x <= width; x += 90) {
        const e = y + (rnd() - 0.5) * 130;
        d += stroke(x, h, x + 90, e, 55, 4);
        h = e;
      }
      return '<path d="' + d + 'V750H-60Z" fill="' + fill + '"/>';
    }
    function mountain(x, y, sz, fire = false, temple = true) {
      let crags = '',
        pines = '';
      for (let j = 0; j < 10; j++) {
        const tx = 14 + j * 8;
        crags +=
          '<path d="M' +
          (j * 2 - 8) +
          ' 8' +
          stroke(j * 2 - 8, 8, tx, 118 - rnd() * 30, 26, 4) +
          '" opacity="' +
          r(0.2 + rnd() * 0.6) +
          '"/>';
      }
      for (let j = 0; j < 9; j++) {
        const side = j % 2 ? 1 : -1,
          off = r(30 + rnd() * 100);
        pines +=
          '<use href="#mpFir" transform="translate(' +
          off * side +
          ' ' +
          r(off * 0.79 + 14) +
          ') scale(' +
          r(0.25 + rnd() * 0.77) +
          ')"/>';
      }
      const left = stroke(-174, 132, -72, 82, 36, 4) + stroke(-72, 82, -14, 1, 26, 4);
      const right = stroke(16, 1, 61, 63, 32, 4) + stroke(61, 63, 177, 132, 35, 4);
      return (
        '<g transform="translate(' +
        x +
        ' ' +
        y +
        ') scale(' +
        sz +
        ')"><path d="M-174 132' +
        left +
        'L16 1' +
        right +
        'Z" fill="url(#mpRock)"/>' +
        '<path d="M-14 1L16 1' +
        right +
        'L91 118' +
        stroke(91, 118, -14, 1, 39, 5) +
        '" fill="url(#mpShade)"/>' +
        '<path d="M-174 132' +
        left +
        'L16 1' +
        right +
        '" fill="none" stroke="' +
        (fire ? '#f3b768' : '#d6ddb2') +
        '" stroke-width="1.6" opacity=".7"/>' +
        '<g stroke="#9fc7b7" stroke-width="1.4" fill="none" opacity=".4">' +
        crags +
        '</g>' +
        pines +
        (temple ? '<use href="#mpTemple"/>' : '') +
        (fire
          ? '<path d="M-12-28Q-34-43-10-78Q-11-58 0-54Q15-72 11-82Q36-48 12-29Z" fill="url(#mpFlame)"/>'
          : '') +
        '</g>'
      );
    }
    const defs = `<defs>
      <linearGradient id="mpSky" x2="0" y2="1"><stop stop-color="#182f38"/><stop offset=".23" stop-color="#8b9e8e"/><stop offset=".65" stop-color="#245357"/><stop offset="1" stop-color="#0e292d"/></linearGradient>
      <linearGradient id="mpRock" x2="0" y2="1"><stop stop-color="#487471"/><stop offset=".48" stop-color="#244f50"/><stop offset="1" stop-color="#22494b" stop-opacity=".08"/></linearGradient>
      <linearGradient id="mpShade" x2="0" y2="1"><stop stop-color="#0a2226"/><stop offset=".7" stop-color="#0c262c" stop-opacity=".88"/><stop offset="1" stop-color="#0c2225" stop-opacity="0"/></linearGradient>
      <linearGradient id="mpWater" x2="0" y2="1"><stop stop-color="#c7d6c0"/><stop offset=".3" stop-color="#74bab1"/><stop offset="1" stop-color="#418d92"/></linearGradient>
      <radialGradient id="mpMist"><stop stop-color="#d4e0c6" stop-opacity=".5"/><stop offset="1" stop-color="#c7dfd2" stop-opacity="0"/></radialGradient>
      <radialGradient id="mpFlame"><stop stop-color="#fff89e"/><stop offset=".64" stop-color="#f89746"/><stop offset="1" stop-color="#c65324"/></radialGradient>
      <g id="mpFir" fill="#102e2e"><path d="M-2 0L0-46L2 0M0-52L-9-32L-3-34L-13-21L-6-22L-16-9L-2-14L0-10L14-7L6-21L12-19L4-32L8-30Z"/><path d="M-13-9L-6-22M-9-23L-3-34" stroke="#83a18b" fill="none"/></g>
      <g id="mpTemple">
        <path d="M-23 1V-17H23V1ZM-11-13V-32H11V-13Z" fill="#783e2b" stroke="#efd299"/>
        <path d="M-18-2V-13M-11-2V-13M-4-2V-13M4-2V-13M11-2V-13M18-2V-13M-6-19V-28M0-19V-28M6-19V-28" stroke="#ffd793" stroke-width="3"/>
        <path d="M-34-19Q-27-16-16-20L-9-25H9L16-20Q27-16 34-19L26-13H-26ZM-22-34Q-14-28 0-43Q14-28 22-34L14-27H-14ZM0-40V-50" fill="#173335" stroke="#f6d5a3" stroke-width="1.6"/>
        <path d="M-30 1H30M-24 4H24" stroke="#ead9b4" stroke-width="2"/>
      </g>
      <g id="mpGate"><path d="M-33 4V-30H33V4H12V-8A12 11 0 0 0-12-8V4Z" fill="#233137" stroke="#c0ab82" stroke-width="2"/><use href="#mpTemple" y="-31"/></g>
      <g id="mpBoat" fill="#0b3033"><path d="M-22 0Q2 5 22-2L15 6H-14Z"/><path d="M0 0V-39M-10-2L-21 15" stroke="#876039" stroke-width="1.8"/><path d="M-1-38Q-12-22-17-6L-1-8ZM2-32L13-8L2-7Z" fill="#f3d598"/></g>
    </defs>`;
    let markup =
      '<svg class="jmLand" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 ' +
      width +
      ' ' +
      H +
      '">' +
      defs +
      '<rect width="100%" height="100%" fill="url(#mpSky)"/><ellipse cx="791" cy="75" rx="365" ry="170" fill="url(#mpMist)"/><g class="jmSun"><circle cx="790" cy="77" r="47" fill="#ffdfaa"/><circle cx="776" cy="64" r="40" fill="#fff7d3" opacity=".17"/></g>';
    markup += '<g class="jmSkyDots">';
    for (let n = 0; n < 60; n++)
      markup +=
        '<circle cx="' +
        r(rnd() * width) +
        '" cy="' +
        r(rnd() * 95) +
        '" r="' +
        r(0.5 + rnd()) +
        '" fill="#ecd5a2"/>';
    markup += '</g>';
    markup += ridge(141, '#527574') + ridge(201, '#315a5d') + ridge(266, '#1e4649');
    for (let y = 205; y < 740; y += 170) {
      for (let x = -60; x <= width + 90; x += 168)
        markup += mountain(x, y + r(35 * rnd()), r(0.6 + rnd() * 0.42), false, false);
    }
    markup +=
      '<path d="M625 181C690 259 479 230 607 327C742 431 368 445 553 500S860 510 514 765H720C1006 462 656 518 608 463S779 382 632 314C494 250 696 276 625 181" fill="url(#mpWater)" stroke="#efe3af" stroke-opacity=".74" stroke-width="2"/>';
    markup +=
      '<path d="M601 276C582 319 679 330 644 382S474 463 553 492M591 507Q981 545 587 755M625 509Q994 529 679 747" stroke="#bde7d9" stroke-width="2" stroke-opacity=".74" fill="none"/>';
    markup += '<g class="jmCloud">';
    for (let y = 135; y < 730; y += 155) {
      for (let x = -50; x < width; x += 245)
        markup +=
          '<ellipse cx="' +
          (x + r(110 * rnd())) +
          '" cy="' +
          (y + r(20 * rnd())) +
          '" rx="' +
          r(115 + 150 * rnd()) +
          '" ry="' +
          r(21 + 46 * rnd()) +
          '" fill="url(#mpMist)"/>';
    }
    markup += '</g>';
    const route =
      'M101 180Q255 92 350 150T644 118Q720 220 929 166T1170 119Q1240 269 1062 317Q931 265 785 312T481 296Q339 382 214 318Q65 237 101 180M214 318Q221 427 104 473Q231 520 363 450T481 296M1062 317Q926 345 885 453Q1081 521 1188 463T1062 317M1188 463Q1211 613 1069 614T748 631T514 591Q416 668 223 623Q69 671 104 473M363 450Q442 562 514 591M885 453Q851 620 748 631' +
      (sites[17] ? 'M644 118Q855 209 785 312Q674 353 735 461Q809 416 885 453M735 461Q838 551 748 631' : '') +
      sites.slice(atlas.length).map((s, k) => {
        const from = sites[k ? s.i - 1 : 2];
        return 'M' + from.x + ' ' + from.y + 'Q' + (from.x + 78) + ' ' + (s.y - 63) + ' ' + s.x + ' ' + s.y;
      }).join('') + (sites[21] ? 'M1440 612Q1300 665 1188 463' : '');
    markup +=
      '<path d="' +
      route +
      '" fill="none" stroke="#5d4834" stroke-width="6" opacity=".55"/><path d="' +
      route +
      '" fill="none" stroke="#f2ca7f" stroke-width="2.4" stroke-dasharray="7 5" opacity=".94"/>';
    for (const s of [...sites].sort((a, b) => a.y - b.y)) {
      markup += mountain(s.x, s.y, s.i === 0 ? 1.51 : s.i === 7 ? 1.08 : 1, s.i === 7, s.i !== 2);
      // 万宝阁临水，金瓦重檐，山径北通祖庭，东接四象峰。
      if (s.i === 17)
        markup += `<g transform="translate(${s.x} ${s.y})" stroke="#ffdf96" stroke-linejoin="round">
          <path fill="#bc772b" d="M-34-19Q-27-16-16-20L-9-25H9L16-20Q27-16 34-19L26-13H-26ZM-22-34Q-14-28 0-43Q14-28 22-34L14-27H-14Z"/>
          <path fill="none" stroke-width="2" d="M-27-12H27M-16-26H16M-29 0H29"/>
          <path fill="#ffe698" d="M0-57L5-50L0-43L-5-50Z"/>
        </g>`;
      if (s.i === 0)
        markup +=
          '<use href="#mpTemple" transform="translate(588 141) scale(.75)"/><use href="#mpTemple" transform="translate(702 139) scale(.75)"/>';
    }
    markup +=
      '<g transform="translate(597 431) rotate(-18)"><path d="M-75 0Q0-51 77 0V12Q0-35-75 12Z" fill="#573c30" stroke="#ffdfac" stroke-width="2"/><path d="M-75-7Q0-59 77-7" stroke="#ffdfac" stroke-width="2" fill="none" stroke-dasharray="4 3"/></g><use href="#mpGate" transform="translate(608 703) scale(1.06)"/><use href="#mpBoat" transform="translate(667 576) scale(.8)"/><use href="#mpBoat" transform="translate(544 467) scale(.6)"/>';
    markup += '<rect class="jmTwilight" width="100%" height="100%" fill="#00122c" opacity="0"/>';
    markup += '<path d="M0 737H' + width + '" stroke="#e2bc72" stroke-width="3" opacity=".6"/>';
    return (
      markup +
      '<path class="jmPilgrim" fill="none" stroke="#ffdf92" stroke-width="2.6" stroke-dasharray="3 8" stroke-linecap="round"/></svg>'
    );
  }
  // 独立一层放云水与人物，不移动山体、庙宇或文字。坐标沿用山志。
  function movingScene() {
    const repeat = (count, make) => Array.from({ length: count }, (_, i) => make(i)).join('');
    const near = (i, content, dx = 0, dy = 0) => {
      const peak = sites[i];
      return peak ? `<g transform="translate(${peak.x + dx} ${peak.y + dy})">${content}</g>` : '';
    };
    const defs = `<defs>
      <radialGradient id="jmGlow"><stop stop-color="#ffeb95" stop-opacity=".93"/><stop offset=".5" stop-color="#fd9847" stop-opacity=".44"/><stop offset="1" stop-color="#ffaa55" stop-opacity="0"/></radialGradient>
      <linearGradient id="jmBurn" x2="0" y2="1"><stop stop-color="#ffd074"/><stop offset=".44" stop-color="#ff7227"/><stop offset="1" stop-color="#bf2a0b" stop-opacity=".25"/></linearGradient>
      <linearGradient id="jmCascade" x2="0" y2="1"><stop stop-color="#f6fffc"/><stop offset=".6" stop-color="#b1e7df"/><stop offset="1" stop-color="#b7eaf2" stop-opacity=".25"/></linearGradient>
      <g id="jmCrane" stroke-linecap="round">
        <path d="M-7 0l-15-2m16 1-16 2" fill="none" stroke="#3e3a35" stroke-width=".9"/>
        <g class="jmPinion"><path d="M-3 0Q-9-13-21-16Q-15-6-13-4Z" fill="#fffde8"/><path d="M-22-16l10 4-4 3Z" fill="#283743"/></g>
        <path d="M-10-1Q-2-4 5-1Q12-7 16-4L23-3 16-2Q12-5 5 2Q-2 4-10-1" fill="#fff9dc"/>
        <g class="jmPinion"><path d="M-7 0Q1-12 13-17L5-3Z" fill="#fffde8"/><path d="M14-17l-4 8-4-3Z" fill="#213133"/></g>
        <path d="M16-3l8 1" stroke="#643a24"/><circle cx="15" cy="-4.4" r="1.1" fill="#b43e20"/>
      </g>
      <g id="jmCash"><circle r="8" fill="#d17910" stroke="#ffd681" stroke-width="1.5"/><circle cy="-1.4" r="7" fill="#ffd36b" stroke="#fff2ae"/>
        <path d="M-2-3.5H2V.5H-2Z" stroke="#c48424" fill="#845026"/><path d="M-5-4Q-1-9 4-5" fill="none" stroke="#fff9c6" stroke-width="2"/>
      </g>
      <g id="jmLamp">
        <circle class="jmGlowLight" cx="-14" cy="-22" r="46" fill="url(#jmGlow)"/>
        <path d="M-20-33Q-26-39-14-53Q-3-40-9-33" fill="#faa537"/><path d="M-18-32Q-20-40-15-45Q-9-40-12-32" fill="#fff9ca"/>
        <path d="M-31-32H3L-10-24V-8L0-2H-29L-18-8V-24Z" fill="#724124" stroke="#ffdb85" stroke-width="2"/>
        <path d="M4-1Q19-11 41-6L37 3Q18-1-1 6Z" fill="#ffe8b5" stroke="#d6ab68"/>
        <g class="jmNib"><path d="M16-6L34-54" stroke="#4f2415" stroke-width="6"/><path d="M14-6L32-54" stroke="#d78337" stroke-width="3"/>
          <path d="M12-1Q9-9 16-16L20-14Q22-9 12-1" fill="#182320"/><path d="M12-16L21-13M27-52L36-49" stroke="#ffe5a5" stroke-width="3"/></g>
      </g>
      <pattern id="jmDrizzle" patternTransform="matrix(1 0 -0.26666667 1 0 0)" width="120" height="150" patternUnits="userSpaceOnUse">
        ${repeat(14, (i) => `<path d="M${(i * 43) % 120} ${12 + ((i * 79) % 133)}l0 ${6 + (i % 7)}" fill="none" stroke="#c8f5f9" stroke-opacity="${0.22 + (i % 3) * 0.09}" stroke-width="1.3"/>`)}
      </pattern>
      <pattern id="jmSnow" width="160" height="180" patternUnits="userSpaceOnUse">
        ${repeat(16, (i) => `<circle cx="${4 + ((i * 53) % 150)}" cy="${4 + ((i * 73) % 172)}" r="${0.8 + (i % 4) * 0.45}" fill="#fffcde" opacity="${0.45 + (i % 3) * 0.2}"/>`)}
      </pattern>
    </defs>`;
    const sky = `<g transform="translate(650 49)"><g class="jmFlock"><use href="#jmCrane" transform="translate(56 -4) scale(.68)"/>
      <use href="#jmCrane" transform="translate(23 9) scale(.55)"/><use href="#jmCrane" transform="translate(-4 -8) scale(.48)"/><use href="#jmCrane" transform="translate(-37 10) scale(.4)"/></g></g>
      <g class="jmWisps" fill="none" stroke="#fffbdb" stroke-linecap="round">
        <path d="M78 95q77 3 142-10t89-4M410 192q91 12 141-3t104-6M758 93q55-10 91-2t110-6M981 182q103-15 231 12" stroke-width="5" opacity=".2"/>
        <path d="M92 103q83 0 149-16M386 196h70M766 100q37-7 87-1t68-2M967 191q97-17 209 5" stroke-width="2" opacity=".37"/>
      </g>`;
    const falls = `<g transform="translate(570 213)">
      <path d="M-8 0q10 9 19 0C0 34 13 46 8 84l-28 1Q-5 40-8 0" fill="url(#jmCascade)" opacity=".9"/>
      <g class="jmFalls" fill="none" stroke="#ecfff8" stroke-linecap="round">
        <path d="M-5 3Q2 36-12 85M0 5Q0 49-5 79M8 3Q6 52 6 84" stroke-width="2.7" stroke-dasharray="8 13"/>
        <path d="M-8 5Q-6 45-15 80M4 3Q5 52-1 79" stroke-dasharray="9 5 4 3"/>
      </g><ellipse cy="82" rx="34" ry="17" fill="url(#mpMist)"/><path d="M-22 84q14-10 33 0" fill="none" stroke="#f3fff3" opacity=".85"/>
      </g><g stroke="#edffe5" fill="none" stroke-width="1.5">
      ${[
        [585, 316],
        [630, 370],
        [575, 451],
        [513, 483],
        [609, 518],
        [707, 603],
        [645, 642]
      ]
        .map(
          ([x, y], i) =>
            `<g transform="translate(${x} ${y})"><ellipse class="jmRipple" rx="23" ry="6" style="animation-delay:-${i * 1.22}s"/></g>`
        )
        .join('')}
      <path class="jmStream" stroke-dasharray="16 28" opacity=".65" d="M608 320C737 418 368 445 558 504S853 520 537 765"/>
      </g>`;
    const valley = near(
      3,
      `<ellipse cx="-4" cy="-40" rx="72" ry="58" fill="url(#jmGlow)"/>
      ${[-32, -19, 0, 18, 32]
        .map(
          (x, i) => `<g transform="translate(${x} -21) scale(${i === 2 ? 1.16 : 0.66})">
        <g class="jmFlame" style="animation-delay:-${i * 0.41}s"><path d="M0 4Q-27 0-14-39Q-14-28-7-26Q-17-46 3-66Q0-44 12-38Q22-34 17-54Q36-7 0 4" fill="url(#jmBurn)"/>
        <path d="M-6 0Q-16-12-6-29Q-10-12 8-38Q20-8 1 1" fill="#ffd152"/><path d="M-3 0Q-9-9 5-20L6-4Z" fill="#fff7bb"/></g></g>`
        )
        .join('')}
      ${repeat(8, (i) => `<circle class="jmCinder" cx="${i * 9 - 30}" cy="-56" r="${1.2 + (i % 3) * 0.5}" style="animation-delay:-${i * 0.28}s" fill="#ffd574"/>`)}
      <use href="#mpTemple"/>`
    );
    const wyrm = near(
      7,
      `<g class="jmWyrm"><g class="jmDragonBody">
      <path d="M-67-1C-62-31-24-24-15-13S-13 7 6 16C32 31 44-31 80-19Q99-11 99 6" fill="none" stroke="#7d2216" stroke-width="16"/>
      <path d="M-67-1C-62-31-24-24-15-13S-13 7 6 16C32 31 44-31 80-19Q99-11 99 6" fill="none" stroke="#ee6a31" stroke-width="11"/>
      <path d="M-67-1C-62-31-24-24-15-13S-13 7 6 16C32 31 44-31 80-19Q99-11 99 6" fill="none" stroke="#ffc96c" stroke-width="7" stroke-dasharray="1 5"/>
      <path d="M-73-6Q-78 8-55 14L-62 6L-44 8L-62-4M-49-24L-53-38L-36-25L-36-33L-19-19M44-17L36-34L59-23L57-37L74-24" fill="#fa8035" stroke="#8f361b"/>
      <path d="M-26-9L-37 3L-24 13M39 6L53 16L66 7" stroke="#c14e28" stroke-width="5" fill="none"/>
      <path d="M-28 10l9 0m-8 2 5 6M63 9l8 2m-8-2 4-6" stroke="#ffdd83" fill="none" stroke-width="2"/>
      </g><g transform="translate(101 6)">
      <path d="M0-4L-25-27L-18-8L-41-19L-23 2L-38 8L-7 15L-14 24L4 16L30 13L33 6L16 3L11-9Z" fill="#cb4721" stroke="#ffb556" stroke-width="2"/>
      <path d="M2-6L-14-31L-10-14L-27-20M11-7L8-28L3-17L-8-26" fill="none" stroke-linecap="round" stroke="#ffe38c" stroke-width="2.8"/>
      <path d="M-6-2L12 2L8 6Z" fill="#fff49a"/><path d="M21 10Q44-2 46 13T62 16M26 15Q25 29 45 23" fill="none" stroke="#ffcf73" stroke-width="1.7"/>
      </g></g>`,
      4,
      -117
    );
    const gold = near(
      17,
      repeat(
        9,
        (i) =>
          `<g transform="translate(${((i * 23) % 81) - 55} ${-91 - (i % 3) * 9})"><g class="jmFallingCoin" style="--n:${i}"><use href="#jmCash"/></g></g>`
      )
    );
    const letter = near(
      0,
      `<g class="jmLetter"><path d="M-35-2H0M-29 4H-13" stroke="#ffeead" stroke-width="2" opacity=".68"/><rect x="-14" y="-10" width="28" height="20" rx="1" fill="#ffebbc" stroke="#9f5630"/>
      <path d="M-14-10L0 1L14-10" stroke="#a2632d" stroke-width="1.5" fill="none"/><circle r="3.4" fill="#b54124"/></g>`,
      10,
      -70
    );
    const blade = near(
      4,
      `<g stroke-linejoin="round" stroke-linecap="round">
      <path d="M-21 3L-53-31M-44-29L-50-22" fill="none" stroke="#e4bd7e" stroke-width="3"/>
      <path d="M-46-24L-9 10L-5 18L-13 13L-50-19Z" fill="#d7f6ef" stroke="#496b70"/>
      <path d="M-6-50Q-19-67-2-75Q11-82 9-65L15-59L9-57L7-51L0-50L2-40L-7-40" fill="#efc392"/>
      <path d="M7-74Q5-89-5-85Q-13-84-9-76Q-22-68-12-51L-34-23Q-8-25 1-66L12-66Z" fill="#0e2225"/>
      <path d="M-12-76L5-77" stroke="#dfc47d" stroke-width="2.5"/>
      <path d="M-4-50L8-44L12-18L43-6L50 7L5 7L-10 11L-32 7L-22-17L-16-40Z" fill="#fffee6" stroke="#9ababd"/>
      <path d="M-14 6L-4-19L13-8L32-4L40 5L5 3Z" fill="#a2c1c4"/>
      <path d="M-17-17L12-21" stroke="#405c61" stroke-width="5"/>
      <g class="jmCup"><path d="M1-42Q14-35 24-52L30-45L16-16L-3-28" fill="#ebf5e8" stroke="#a5bcc3"/>
        <path d="M24-49L20-59" stroke="#e1ae85" stroke-width="6"/>
        <path d="M12-67L31-67L24-56L18-56Z" fill="#fdeda7" stroke="#b37633"/></g>
      <path class="jmSash" d="M-10-46Q-36-38-52-49Q-37-32-7-41Z" fill="#eefae9"/>
      </g>`,
      58,
      -7
    );
    const weather = `<rect class="jmRain" x="-80" y="-152" width="120%" height="135%" fill="url(#jmDrizzle)"/>
       <rect class="jmSnowfall" x="-80" y="-185" width="120%" height="135%" fill="url(#jmSnow)"/>`;
    return `<svg class="jmLand jmLive" viewBox="0 0 ${width} ${H}" aria-hidden="true">${defs}${sky}${falls}${valley}${wyrm}${gold}${letter}${blade}${near(2, '<use href="#jmLamp"/>')}${weather}</svg>`;
  }

  const skyTools = `<div class="jmAtmos">
    <label>时辰<select aria-label="时辰" data-hours><option value="">随日月</option><option value="dawn">破晓</option><option value="noon">白昼</option><option value="sunset">晚霞</option><option value="night">月夜</option></select></label>
    <label>天气<select aria-label="天气" data-weather><option value="">随风云</option><option value="clear">晴空</option><option value="rain">烟雨</option><option value="snow">飞雪</option></select></label>
    <button data-freeze aria-pressed="false">暂停</button></div>`;
  const dispatchBar = `<div class="jmBulletin">
    <button class="jmReport" data-bulletin aria-haspopup="dialog"><span>宗门演义</span><strong></strong><span aria-hidden="true">›</span></button>
    <button data-draw-omen>换一则</button></div>`;
  // 前四项为演义，第五项为人物原笺索引。未曾题笺的执笔人只展示山志。
  const bulletins = [
    [
      0,
      '宗门异象',
      '祖师隐身，三息即破',
      '无名峰主再次施展隐身大法。啸月台传来消息，已发现其踪迹。本次隐身持续三息。守门弟子请教破法，答曰，等他自己来问，怎么知道我在。',
      [35, 57]
    ],
    [
      17,
      '万宝阁急报',
      '金雨落尽，尚欠三声',
      '掌财大尊今日散财无数。唯独祖师所授三声犬吠，至今尚欠。阁中账房不敢催讨，只在欠条末尾小小地画了三枚爪印。',
      [2, 5]
    ],
    [
      3,
      '焚香谷火报',
      '谷主举印，满堂噤声',
      '大鹅席前忽见火光，烟皇手捧朱印，满座都怕下一刻就开不了口。半晌才知，他连夜炼的那枚护身符，专护自己这张嘴。',
      [9, 10, 11]
    ],
    [
      4,
      '问情峰夜话',
      '剑客独酌，借号者未归',
      '楼下只温了一壶酒，杯子却摆了两只。温华说，今夜若再有一句好听的，便算那位借号的说的。酒倒好分，脸红归谁？',
      [5, 6]
    ],
    [
      7,
      '西关飞报',
      '赤龙衔帖，乡音未改',
      '赤龙自西关盘旋三匝，万里来投的弟子无数。使君先不问根骨，只让众人念一句招贤帖。念得最像伦敦郊外的，请坐头排。',
      [0, 1]
    ],
    [
      2,
      '藏经阁夜录',
      '观微峰灯明，雪上无人',
      '夜雪初停，阁中又添一卷。来客要寻执笔人，循着墨迹上山，只见一盏灯，一支笔，笔尖还悬着半个没写完的括号。',
      []
    ],
    [
      1,
      '五色峰告示',
      '五面幡上同题一心',
      '副座今夜立誓，心中只容一人。明月照过五座楼台，楼上各收一面锦旗，都写着独一无二。',
      [0, 1]
    ],
    [
      5,
      '传功堂急令',
      '三军披甲，药童出征',
      '头三道令下来，弟子们已牵马备剑。末一道令方到，唯有暖妹跟前的小药童，默默揭开了罐盖。',
      [1, 2, 3, 4]
    ],
    [
      6,
      '戒律堂驿报',
      '江湖一别，三十三秒',
      'CS哥作别暖妹，留下一句江湖再见。门房正要落锁，三十三秒后，门缝里又挤进三个字。',
      [22, 23]
    ],
    [
      8,
      '逍遥阁换座',
      '一盏未凉，师徒易位',
      '烟皇低头吹去一片茶叶。茶还烫嘴，方才同席喝茶的牛汁哥已登上讲席，低头看他学得用不用心。',
      [0, 1]
    ],
    [
      9,
      '迎仙峰传声',
      '三铃罢响，山客自来',
      '今日罡哥入山，迎客、通名、报喜三枚铜铃竟无一作响。听过小畅开嗓，铸铃的师傅连夜改了行。',
      [0]
    ],
    [
      10,
      '鸣钟峰传令',
      '首徒点名，祖师应到',
      '张震岳听课，头一声阿杰，祖师答应。喊到第五声，灵鹿也下了山，生怕再迟一步就要记作旷课。',
      [0, 1]
    ],
    [
      11,
      '回音峰奇闻',
      '两人隔墙，共写一笺',
      '半梦与锦鳞隔墙发问，分明各执一笔，偏偏同一秒落在同一个字上。守门人拆下门板，想看看两边的墨是不是透过来了。',
      [1]
    ],
    [
      12,
      '听澜峰传书',
      '求入内门，书案先行',
      '门槛内多了半张书案，问起锦鳞人呢？听说羊羊在山下栖铃汀，他竟抬着另半张，过桥去练情书了。',
      [0, 5]
    ],
    [
      13,
      '定方峰路引',
      '九十九岔，一指通山',
      '行人捧着罗盘向阿东问路。道人看过日月星辰，指间一亮，半座山都听见了那句熟悉的，前方路口请掉头。',
      [2]
    ],
    [
      14,
      '听风峰开席',
      '侯爷未到，八戒先来',
      '膳堂请的是侯爷，上桌的是猴哥。十二秒里换了两回席签，灶下还得替八戒多盛一碗。',
      [0, 1]
    ],
    [
      15,
      '飞笺峰捷报',
      '逃兵一转，竟成先锋',
      '御纸道人熟记每一条退路。今晨军鼓方响，前锋营已看不见他的背影。后来才知，昨夜标退路时，他把地图拿倒了。',
      [0, 2]
    ],
    [
      16,
      '锁尘峰告示',
      '金帚出匣，来客止步',
      '新赐金帚，东院西院一并扫了。两处石阶亮得能照见鞋底，司尘道人赶紧在门口补上四个字。',
      [1]
    ],
    [
      0,
      '水牛渡新笺',
      '旧笺添一字，满座知其名',
      '第一盏送上啸月台，尚有百余人可猜。第二盏只添了一个又字，渡口的船夫没翻账簿，径直把船划向无名峰。',
      [22, 25]
    ],
    [18, '七灯峰值夜', '今日生辰者请走偏门', '苏州哥讲过一回三国。谢彬点起七星灯向天借寿，徐杰推门进来，以为这七盏都是替他点的生日蜡烛，一口吹了个干净。打那以后，苏州哥值夜先锁帐门。第二天门还锁着，灯又灭了。查了半宿，听橘峰昨儿送来一把扇子。', [4]],
    [19, '听橘峰待客', '生客请坐，熟客也请坐', '文文寄橘子的故事，帅宝隔两天就要听一回。苏州哥认出这位熟客，笑他听了还要听。帅宝也不争，去取了把瓜子，回来就说是头一次上门。山上从此立了条规矩，听客领瓜子须凭名帖。再让他这样吃下去，招待新客的那一罐就空了。', [14]],
    [20, '伏雷峰急报', '今夜恐有反扑', '隐灾哥在小冉面前告了充电宝一状，说这位近来要反扑。观微把茶盏往里收了收。三十九秒后，那一头先喊了声主人。再等四十八秒，才听清动静。三声喵。惊堂木放回案上，省得把猫吓跑。', [14,15]],
    [21, '栖猫峰新规', '摸猫须本人点头', '充电宝先告诉小冉，想做她的猫。隐灾哥以为这只猫要找个地方蹭蹭，谁知人家有个更具体的心愿，想被摸下巴。观微怕弄错，立了一条规矩，得等猫自己点头。充电宝犯了难。下巴都仰好了，叫人家怎么点头？', [28,32]]
  ].filter(([id]) => sites[id]);
  // 新席还没写专篇时，用本人山志接上原话，既有异象分享编号不动。
  for (const site of sites) {
    if (bulletins.some(([id]) => id === site.i)) continue;
    const index = site.p.tags.findIndex(q => q.type === '本人弹幕');
    bulletins.push([site.i, site.name + '来信', site.p.title + '入山', site.p.story || site.note, index < 0 ? [] : [index]]);
  }
  let report,
    queue = [],
    freeze = false,
    sky = '',
    weather = '',
    tick = 0;
  const times = ['sunset', 'night', 'dawn', 'noon'];
  const conditions = ['clear', 'snow', 'clear', 'rain'];
  function roll(root) {
    if (!queue.length) queue = [...bulletins];
    let n = Math.floor(Math.random() * queue.length);
    if (queue.length > 1 && queue[n] === report) n = (n + 1) % queue.length;
    report = queue.splice(n, 1)[0];
    root.querySelector('.jmReport strong').textContent = report[1] + ' · ' + report[2];
    root.querySelector('[data-omen-here]')?.removeAttribute('data-omen-here');
    root.querySelector('[data-peak="' + report[0] + '"]').setAttribute('data-omen-here', '');
  }
  window.JMOmen = (n) => {
    if (!bulletins[n]) return false;
    report = bulletins[n];
    readReport();
    return true;
  };
  function readReport() {
    const [i, issue, title, tale, refs] = report;
    const s = sites[i];
    const rows = refs.map((index) => s.p.tags[index]).filter((q) => q?.type === '本人弹幕');
    focusId = -1;
    openPane(
      `<section class="chapter jmOmen">
      <small>宗门演义　·　${esc(issue)}</small><h2>${esc(title)}</h2>
      <p>${esc(tale)}</p>
      <div class="jmOmenActions"><button data-omen-site="${i}">赴${esc(s.name)}看异象 ${icon('arrow')}</button>
      <button data-person="${i}">访${esc(s.p.title)} · 读小传</button></div>
      ${rows.length ? '<h3>' + esc(s.p.title) + ' · 本人原话</h3>' + rows.map((q) => quote(q, true)).join('') : '<h3>' + esc(s.name) + ' · 山志</h3><p>' + esc(s.note) + '</p>'}
      </section>`,
      issue + ' · 宗门演义', false, 'omen-' + (bulletins.indexOf(report) + 1)
    );
  }

  // 地图仅在视野内运转。每轮一份通告，三轮一时辰。离开地图时释放定时器。
  let world = null,
    timerId,
    inView = false;
  function setSky(root) {
    const phase = Math.floor(tick / 3);
    root.dataset.light = sky || times[phase % times.length];
    root.dataset.weather = weather || conditions[Math.floor(phase / 2) % conditions.length];
  }
  function schedule() {
    clearTimeout(timerId);
    if (!world) return;
    if (!world.isConnected) {
      observer.disconnect();
      world = null;
      return;
    }
    const reduced = quiet();
    const stopped = reduced || freeze || document.hidden || !inView || !!document.querySelector('dialog[open]');
    world.toggleAttribute('data-halted', stopped);
    const control = world.querySelector('[data-freeze]');
    control.disabled = reduced;
    control.textContent = reduced ? '静景' : freeze ? '继续' : '暂停';
    control.setAttribute('aria-pressed', String(reduced || freeze));
    control.title = reduced
      ? '已跟随全站或系统动效设置'
      : freeze
        ? '恢复山河动效和异象通告'
        : '暂停山河动效和异象通告';
    if (stopped) return;
    timerId = setTimeout(() => {
      if (!world?.isConnected) return;
      tick++;
      setSky(world);
      const bar = world.querySelector('.jmBulletin');
      if (!bar.matches(':focus-within,:hover')) roll(world);
      schedule();
    }, 14000);
  }
  const observer = new IntersectionObserver((entries) => {
    const entry = entries.findLast((item) => item.target === world);
    if (entry) {
      inView = entry.isIntersecting;
      schedule();
    }
  });
  const changes = new MutationObserver(schedule);
  changes.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  changes.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', schedule);
  changes.observe(grid, { childList: true });
  document.addEventListener('visibilitychange', schedule);
  function startWorld(root) {
    observer.disconnect();
    world = root;
    inView = false;
    observer.observe(root);
    root.querySelector('[data-hours]').value = sky;
    root.querySelector('[data-weather]').value = weather;
    root.querySelector('[data-hours]').onchange = (e) => {
      sky = e.target.value;
      setSky(root);
    };
    root.querySelector('[data-weather]').onchange = (e) => {
      weather = e.target.value;
      setSky(root);
    };
    root.querySelector('[data-freeze]').onclick = () => {
      freeze = !freeze;
      schedule();
    };
    root.querySelector('[data-bulletin]').onclick = readReport;
    root.querySelector('[data-draw-omen]').onclick = () => {
      roll(root);
      schedule();
    };
    setSky(root);
    roll(root);
    schedule();
  }
  pane.addEventListener('click', (e) => {
    const target = e.target.closest('[data-omen-site]');
    if (!target) return;
    const i = Number(target.dataset.omenSite);
    closePane();
    if (!world?.isConnected) switchTab(3);
    if (!world) return;
    choose(world, i);
    const pin = world.querySelector('[data-peak="' + i + '"]');
    pin.focus({ preventScroll: true });
    world
      .querySelector('.jmViewport')
      .scrollIntoView({ block: 'center', behavior: quiet() ? 'instant' : 'smooth' });
  });

  function pin(s) {
    return (
      '<button data-peak="' +
      s.i +
      '" aria-pressed="false" style="left:' +
      (s.x / width) * 100 +
      '%;top:' +
      (s.y / H) * 100 +
      '%" aria-label="游' +
      esc(s.name) +
      ' · ' +
      esc(s.p.title) +
      '"><b>' +
      esc(s.name) +
      '</b><span>' +
      esc(s.p.title) +
      '</span></button>'
    );
  }
  function detail(s, peer) {
    const q = s.q;
    return (
      '<div class="jmOwner"><div>' +
      (s.i === 2
        ? '<svg class="jmScholar" role="img" aria-label="观微峰灯笔" viewBox="-59 -69 118 118"><use href="#jmLamp"/></svg>'
        : pic(s.i)) +
      '</div><div><small>' +
      esc(s.p.pos) +
      '</small><h3>' +
      esc(s.name) +
      '</h3><b>' +
      esc(s.p.title) +
      '</b></div></div>' +
      '<p>' +
      esc(s.note) +
      '</p>' +
      (s.i === 2
        ? '<div class="jmMapQuote"><small>藏经阁执笔</small><p>观微只替旁人记事。这一页若有引文，都是同门转述。</p></div>'
        : q
          ? '<div class="jmMapQuote"><small>' +
            (q.type === '水友转引' ? '水友转引' : '本人原话') +
            '</small><blockquote>' +
            esc(q.m) +
            '</blockquote></div>'
          : '') +
      (peer
        ? '<button class="jmCompanion" data-companion="' +
          peer.i +
          '"><small>循笺访友</small><b>' +
          esc(peer.name) +
          ' · ' +
          esc(peer.p.title) +
          ' →</b></button>'
        : '') +
      window.JMPortraitBook.trails(s.i, true) +
      window.JMArt.strip(s.i, true) +
      '<button class="jmVisit" data-person="' +
      s.i +
      '">访' +
      esc(s.p.title) +
      ' · 读小传 ' +
      icon('arrow') +
      '</button>'
    );
  }
  const quiet = () =>
    document.documentElement.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function centerMap(root, animate = false) {
    const frame = root.querySelector('.jmViewport');
    const pin = root.querySelector('[aria-pressed="true"][data-peak]');
    if (!pin || !frame) return;
    frame.scrollTo({
      left: pin.offsetLeft - frame.clientWidth / 2,
      top: pin.offsetTop - frame.clientHeight / 2,
      behavior: animate && !quiet() ? 'smooth' : 'instant'
    });
  }
  function choose(root, i, reveal = false) {
    chosen = (i + sites.length) % sites.length;
    const current = sites[chosen];
    root.dataset.summit = chosen;
    for (const b of root.querySelectorAll('[data-peak]'))
      b.setAttribute('aria-pressed', +b.dataset.peak === chosen);
    root.querySelector('.jmTrail select').value = chosen;
    const card = root.querySelector('.jmMapBio');
    const peer = sites[archive.tales[current.i]?.[4] ?? (current.i === 17 ? 0 : -1)];
    const route = root.querySelector('.jmPilgrim');
    if (peer && current !== peer) {
      const x = (current.x + peer.x) / 2,
        y = Math.min(current.y, peer.y) - 98;
      route.setAttribute(
        'd',
        'M' + current.x + ' ' + (current.y - 30) + 'Q' + x + ' ' + y + ' ' + peer.x + ' ' + (peer.y - 30)
      );
    } else route.removeAttribute('d');
    card.innerHTML = detail(current, peer);
    centerMap(root, reveal);
    if (reveal && card.getBoundingClientRect().top > innerHeight - 120) {
      root
        .querySelector('.jmExplorer')
        .scrollIntoView({ block: 'start', behavior: quiet() ? 'instant' : 'smooth' });
    }
  }

  window.renderMountains = () => {
    const root = document.getElementById('mountainMap');
    if (!root || !sites.length) return;
    drawing ||= landscape() + movingScene();
    root.innerHTML =
      '<div class="jmMapHeader"><h2>杰门山河图</h2><small>一人一境 · ' +
      hanNumber(sites.length) +
      '席</small>' +
      skyTools +
      '<button data-lineage>看师承 ↓</button></div>' +
      '<div class="jmExplorer"><div class="jmMapBody">' +
      dispatchBar +
      '<div class="jmTrail"><button data-walk="-1" aria-label="上一处">← 上一处</button><select aria-label="选一处山门">' +
      sites
        .map((s) => '<option value="' + s.i + '">' + esc(s.name) + ' · ' + esc(s.p.title) + '</option>')
        .join('') +
      '</select><button data-walk="1" aria-label="下一处">下一处 →</button></div>' +
      '<div class="jmViewport" tabindex="0" role="region" aria-label="杰门山河，点山名访同门">' +
      '<div class="jmScroll" style="--land-width:' +
      width +
      ';--land-height:' +
      H +
      '">' +
      drawing +
      sites.map(pin).join('') +
      '</div></div><p class="jmMapHelp"><span>左右滑动游山，</span>点山名访同门</p></div>' +
      '<article class="jmMapBio" aria-live="polite" aria-atomic="true"></article></div>';
    const frame = root.querySelector('.jmViewport');
    root.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if ('peak' in b.dataset) choose(root, +b.dataset.peak, true);
      if ('walk' in b.dataset) choose(root, chosen + +b.dataset.walk, true);
      if ('companion' in b.dataset) {
        choose(root, +b.dataset.companion, true);
        root.querySelector('[data-peak="' + chosen + '"]').focus({ preventScroll: true });
        root
          .querySelector('.jmExplorer')
          .scrollIntoView({ block: 'start', behavior: quiet() ? 'instant' : 'smooth' });
      }
      if ('lineage' in b.dataset) {
        const tree = grid.querySelector('.tree');
        tree?.scrollIntoView({ block: 'start', behavior: quiet() ? 'instant' : 'smooth' });
        tree?.querySelector('button')?.focus({ preventScroll: true });
      }
    };
    root.querySelector('.jmTrail select').onchange = (e) => choose(root, +e.target.value, true);
    frame.onkeydown = (e) => {
      const delta = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!delta) return;
      e.preventDefault();
      choose(root, chosen + delta, true);
      root.querySelector('[data-peak="' + chosen + '"]').focus({ preventScroll: true });
    };
    root.classList.toggle('jmMapLong', width > W);
    root.classList.toggle('jmPannable', frame.scrollWidth > frame.clientWidth + 1);
    choose(root, chosen);
    startWorld(root);
  };
  window.addEventListener('resize', () => {
    const root = document.getElementById('mountainMap');
    if (root) {
      const frame = root.querySelector('.jmViewport');
      if (frame) root.classList.toggle('jmPannable', frame.scrollWidth > frame.clientWidth + 1);
      centerMap(root);
    }
  });
})();
