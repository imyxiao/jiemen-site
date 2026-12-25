(() => {
  'use strict';

  // 六位依次为深情、嘴硬、隐身、忠诚、尊严、杰化。每折每项 0–4 分，结局按满分折算。
  // 情节、选项与评语均为戏作。实录只认名册中的永久引文编号。
  const traits = ['深情', '嘴硬', '隐身', '忠诚', '尊严', '杰化程度'];
  const chapters = [
    {
      place: '啸月台',
      name: '月下问心',
      art: 'tower',
      line: '英子今晚话少，往啸月台上一坐，轻轻叹了口气。换你当杰哥，第一句说什么？',
      choices: [
        ['别难过了', '安慰得很稳。英子点了点头，问你今日值守山门，这四个字已经说了几回？', '100141', 'soft', '460'],
        [
          '刷一发火箭',
          '纸火箭上了天，账房长舒一口气。你这一招，先哄好了管钱的。',
          '200322',
          'rocket',
          '107263',
          '纸上财神'
        ],
        [
          '你别慌，大不了我们从头再来',
          '她才叹了口气，你借着劝人的工夫，就把两个人合称「我们」了。',
          '400444',
          'pair',
          '413',
          '两字成双'
        ],
        [
          '主人晚安　汪汪汪',
          '人家才叹了半口气，你连物种都选好了。守夜的师兄收了梆子，今晚打更就靠你了。',
          '300404',
          'bark',
          '90',
          '一吠入门'
        ],
        [
          '披上隐身衣，先看看再说',
          '你在屏风后头急得直转圈。只记得隐去身形，忘了地上那条摇来摇去的影子。',
          '224333',
          'hide',
          '103673'
        ]
      ]
    },
    {
      place: '水牛渡',
      name: '再添一字',
      art: 'tea',
      line: '次日下山，你又到牛姐这儿给英子点咖啡。托她捎的那句话，偏偏漏了一个字。补哪个？',
      puzzle: '372',
      choices: [
        ['没', '你这杯咖啡是来赔礼的，还是来讨清白的？牛姐看了三遍，请你先统一口径。', '140131', 'ink', '372'],
        [
          '又',
          '一杯咖啡能瞒过姓名，一个「又」字却交代了前科。牛姐不必报你名号，照读即可。',
          '412424',
          'again',
          '372',
          '一字露馅'
        ],
        ['才', '说昨晚才惹的。牛姐翻开昨日那张单子，问你前一杯算不算预付。', '230232', 'cup', '372'],
        [
          '也',
          '一个「也」字，牛姐停了笔。昨晚还有哪位同门？你这封赔罪书，怎么写出了个同案犯？',
          '124211',
          'hide',
          '372'
        ]
      ]
    },
    {
      place: '无影阁',
      name: '此地无人',
      art: 'veil',
      line: '有人说贵宾席上空无一人。你已隐身两个时辰，如何替隐身的同门作证？',
      choices: [
        [
          '举手作证，譬如在下',
          '你一开口，所有人都信了，刚才确实有人隐身。可惜现在没了。',
          '234424',
          'hand',
          '111946',
          '隐身自首'
        ],
        [
          '一声不响，把屏风扶稳',
          '十年磨一剑，出鞘竟无声。此法天下第一，唯一的遗憾是没人见过你使。',
          '114341',
          'hide',
          '103673',
          '举世无名'
        ],
        [
          '先说我不隐身了，再说一遍',
          '头一句怕她没看见，第二句怕她真没看见。阁下修的原来是显形术。',
          '241313',
          'ink',
          '787'
        ],
        [
          '问她，你怎么知道我在？',
          '藏了两个时辰，原来就在等这一刻。满堂无人认得，偏有一人认得。',
          '423434',
          'pair',
          '554',
          '独你知我'
        ]
      ]
    },
    {
      place: '落霞渡',
      name: '镜里山河',
      art: 'sky',
      line: '晚霞烧红了半边天，英子却还低着头，一封封读信。你借来一面千里镜，想让她看看什么？',
      choices: [
        [
          '看看我，新练的剑舞',
          '好剑法！第一招叫长河落日。等你收剑，太阳果然已经下山了。',
          '110141',
          'star',
          '110076'
        ],
        [
          '先看风景，再看看自己',
          '好一面镜子。正着照，能夸这满山的霞光。翻过来，下一句夸谁都不用你开口。',
          '400444',
          'sun',
          '1204',
          '借景藏情'
        ],
        [
          '看看榜一，拿他打趣',
          '榜一送了三发火箭，没能让她抬头。你拿榜一开了句玩笑，她倒抬头笑了。榜一问你，咱俩这算不算合送？',
          '142233',
          'ink',
          '1737'
        ],
        [
          '我躲到镜外，替她挡风',
          '你藏得真好。半边身子都在画外，手还在画里给人遮风。',
          '414433',
          'hide',
          '118845'
        ]
      ]
    },
    {
      place: '灵兽堂',
      name: '尾巴归谁',
      art: 'dog',
      line: '灵兽堂清点名册，右下角多了一只小狗。堂主喊了声「过来」，你准备怎么答？',
      choices: [
        [
          '谁家的？我替他问问',
          '查来查去，狗牌是自己的。你赶紧把牌翻过来，背面还刻着「试探」。',
          '242213',
          'ink',
          '1582'
        ],
        ['先把右下角那只去掉吧', '右下角空了，左上角贵宾席还有一只。你这一手，叫挪窝。', '144223', 'hide', '364'],
        [
          '认领。顺便把我的名字也改了',
          '旁人改名只换三个字。你改个名字，连户主都一并填上了。',
          '300414',
          'bark',
          '20',
          '自带狗牌'
        ],
        [
          '汪汪汪！明日再来当值',
          '养一只寻常小狗还得管饭。你这只会自己记账，到点下值，还给明日排了班。',
          '400404',
          'bark',
          '232',
          '按时摇尾'
        ]
      ]
    },
    {
      place: '闭关洞',
      name: '封心大典',
      art: 'ink',
      line: '你当众宣布从此收起温柔。忽听帘后一声叹息，封条上的朱砂还没干，该怎么办？',
      choices: [
        [
          '不许叹气',
          '四个字，半句命令，半句心疼。那张封条倒没白写，撕下来正好给人扇风。',
          '440424',
          'ink',
          '460',
          '铁嘴棉心'
        ],
        [
          '替她把明日要办的事理好，悄悄放下',
          '温柔果然没开口。它连夜做了一张表，还知道把要紧的排在头一行。',
          '424443',
          'hide',
          '118823'
        ],
        [
          '我说到做到，封到明早',
          '牛姐把你那张封条抄下来，贴到了茶寮门上。反正你俩都是今晚打烊，明早照常开张。',
          '140142',
          'cup',
          '1077'
        ],
        ['请个道友替我驱散魅惑', '法师问你中了多久。你说先别驱，让我再待一会儿。', '220212', 'star', '56']
      ]
    },
    {
      place: '山门外',
      name: '去而复返',
      art: 'snow',
      line: '夜里九度，你留下一句「我走了」。十三秒后，手指又落在传音符上。你写什么？',
      choices: [
        [
          '都走到这儿了，就不写了',
          '说走就走，脚下生风。正道仙门连夜来函，问你肯不肯转个门派。',
          '004141',
          'hide',
          '491',
          '真能走啊'
        ],
        [
          '夜里凉，跳完早些歇',
          '人走出山门二里，叮嘱又跑回来三里。算一算，离人家还近了一里。',
          '410442',
          'soft',
          '411'
        ],
        [
          '你慢慢跳，我走了',
          '十三秒，一去一回。论轻功你排第二，第一是你说完「我走了」便飞回来的心。',
          '340414',
          'pair',
          '492',
          '十三秒轻功'
        ],
        [
          '没走，我在研究宇宙',
          '这理由好大。观微借你的千里镜看了一眼，漫天星斗都暗着，独有啸月台一盏灯。',
          '244223',
          'star',
          '119499'
        ]
      ]
    },
    {
      place: '问星台',
      name: '一生之运',
      art: 'sky',
      line: '天亮之前，命簿上还剩最后一笔运气。司命问你，留着抽签，还是另有用处？',
      choices: [
        [
          '留给自己，明日还要过日子',
          '难得。别人来问情，你来问明日几时开饭。山门的米缸总算有人惦记了。',
          '100141',
          'cup',
          '117706',
          '人间清醒'
        ],
        [
          '运气早就用在遇见某个人了',
          '司命找遍三界的姻缘簿，没找到那个人的姓名。你把「某」字念得太轻，满座却都听明白了。',
          '412444',
          'fate',
          '223',
          '一运倾城'
        ],
        [
          '不求签，只愿她天天开心',
          '人家求签总要问个归期。你把签筒轻轻一放，只替她求了个好天气。',
          '404444',
          'sun',
          '118922',
          '无字上签'
        ],
        [
          '当然是抽签。顺便问问她睡了没',
          '司命只许你问一件事。你把签推了回去，先问她那件。',
          '341323',
          'soft',
          '119513'
        ]
      ]
    }
  ];
  const cn = '一二三四五六七八九十';
  const badges = chapters.flatMap((c) => c.choices.map((o) => o[5]).filter(Boolean));
  const awards = progressSlot('jiemen.sim.v1');
  const record = { best: 0, medals: [] };
  let saved = true;
  function readAwards() {
    awards.sync((old) => {
      record.medals = Array.isArray(old?.medals) ? badges.filter((b) => old.medals.includes(b)) : [];
      record.best = Number.isFinite(old?.best) ? Math.min(100, Math.max(0, old.best)) : 0;
    });
  }

  const dlg = document.createElement('dialog');
  dlg.id = 'jmSim';
  dlg.setAttribute('aria-label', '杰学模拟器');
  const tower = archive.heroines.find((s) => s.place === '啸月台')?.preview || '素材/啸月台.png';
  dlg.style.setProperty('--tower', 'url("' + new URL(jmAsset(tower), document.baseURI).href + '")');
  document.body.append(dlg);
  const history = [];
  let turn = 0;
  // 回目进度与成就分开，重开一局不抹掉旧勋章。turn 用于区分揭晓中与已翻页。
  const progress = progressSlot('jiemen.sim.progress.v1');
  const edition = progressVersion(chapters.map((c) => c.choices.map(([label, , points, , id]) => [label, points, id])));
  let progressSaved = true;
  function restore(old) {
    turn = history.length = 0;
    if (
      old?.edition === edition &&
      Array.isArray(old.ids) && old.ids.length <= chapters.length &&
      Number.isInteger(old.turn) && old.turn >= 0 &&
      (old.ids.length === old.turn || old.ids.length === old.turn + 1) &&
      old.ids.every((id, i) => Number.isInteger(id) && id >= 0 && id < chapters[i].choices.length)
    ) {
      history.push(...old.ids);
      turn = old.turn;
    }
  }
  function saveProgress() {
    progressSaved = progress.save(history.length ? { edition, turn, ids: history } : null);
  }
  const entries = () => history.map((n, i) => chapters[i].choices[n]);
  const scores = () => {
    const choices = entries();
    return traits.map((_, i) =>
      Math.round((100 * choices.reduce((sum, c) => sum + Number(c[2][i]), 0)) / (4 * chapters.length))
    );
  };
  const earned = () =>
    entries()
      .map((c) => c[5])
      .filter(Boolean);
  function graduate() {
    readAwards();
    record.best = Math.max(scores()[5], record.best);
    record.medals = [...new Set([...record.medals, ...earned()])];
    saved = awards.save(record);
  }
  function verdict([heart, mouth, cloak, loyal, dignity, level]) {
    if (level >= 97) return ['一代杰帝', '此后山门不必再刻碑，拓下你的手书便是。'];
    if (level >= 80) return ['半步杰帝', '只差半步便能飞升。你说不急，等她道过晚安。'];
    if (cloak >= 55) return ['无影真君', '隐去一身容易，隐去一句关心很难。'];
    if (mouth >= 52) return ['铁嘴仙尊', '嘴上封山风雪横，心头偏有一灯明。'];
    if (loyal >= 75 && dignity < 55) return ['护山灵犬', '任他剑气扫千军，摇尾迎人独有君。'];
    if (heart >= 60) return ['问情真人', '半句相思寄晚霞，满山红到那人家。'];
    if (dignity >= 75) return ['清醒散仙', '满堂摇尾讨人欢，独坐清风整道冠。'];
    return level >= 45
      ? ['入室杰徒', '心法新抄墨未干，杯边添「又」已不难。']
      : ['山外过客', '清风两袖过溪桥，半点相思不肯招。'];
  }
  function original(id) {
    const q = getRef('0-' + id);
    return `<figure class="jsmRecord"><figcaption>杰哥原话 <span>${esc(q.r)} · ${esc(q.t)}</span></figcaption><blockquote>${esc(q.m)}</blockquote></figure>`;
  }
  function sceneLine(scene) {
    let intro = scene.line;
    if (turn === 2 && history[0] === 4)
      intro = '从啸月台一路隐到此地，偏有人说贵宾席上无人。你想如何证明自己一直都在？';
    if (turn === 4 && history[0] === 3)
      intro = '啸月台那三声传到了灵兽堂。堂主指着名册右下角的小狗，问这是不是你的画像。';
    if (turn === 5 && history[1] === 1)
      intro = '自从牛姐把「又」字念重了，你决定封心。帘后忽然传来一声叹息，封条上的朱砂还没干……';
    if (turn === 7 && history[6] === 0)
      intro = '你当真没再发一言。山外遇见司命，他问你手里最后一笔运气，要拿来换些什么？';
    const puzzle = scene.puzzle
      ? `<p class="jsmBlank">${esc(getRef('0-' + scene.puzzle).m).replace('又', '<b aria-label="空缺一字">？</b>')}</p>`
      : '';
    return `<p class="jsmIntro">${intro}</p>${puzzle}`;
  }
  const artWords = {
    soft: '莫愁',
    pair: '同心',
    hide: '隐',
    bark: '汪',
    again: '又',
    cup: '茶',
    ink: '落笔',
    hand: '在下',
    star: '星',
    sun: '晴',
    fate: '缘',
    rocket: '冲霄'
  };
  function flourish(effect, word) {
    const paw = `<svg viewBox="0 0 40 40" fill="currentColor"><ellipse cx="6" cy="17" rx="4" ry="6" transform="rotate(-20 6 17)"/><ellipse cx="15" cy="10" rx="4.5" ry="6.5"/><ellipse cx="25" cy="10" rx="4.5" ry="6.5"/><ellipse cx="34" cy="17" rx="4" ry="6" transform="rotate(20 34 17)"/><path d="M8 28Q20 7 32 28Q37 40 22 35Q20 34 18 35Q3 40 8 28"/></svg>`;
    const rocket = `<svg viewBox="0 0 64 110" fill="currentColor"><path fill="#c45232" d="M22 45 11 66V83L32 70 53 83V66L42 45Z"/><path d="M32 5Q52 29 42 68H22Q12 29 32 5Z"/><path fill="#c45232" d="M32 5Q39 13 42 24H22Q25 13 32 5Z"/><circle cx="32" cy="38" r="7" fill="#173b3f" stroke="#c45232" stroke-width="3"/><path class="jsmJet" d="M23 73Q23 86 32 104Q41 86 41 73Z" fill="#ef9c39"/><path d="M28 73Q28 85 32 92Q36 85 36 73Z" fill="#ffffb5"/></svg>`;
    const sparks = Array.from(
      { length: 12 },
      (_, j) => `<i style="--a:${j * 30}deg;--d:${(j % 3) * 65}ms"></i>`
    ).join('');
    const symbol = effect === 'rocket' ? rocket : effect === 'bark' ? paw.repeat(3) : word;
    return `<div aria-hidden="true" class="jsmSpell jsm-${effect}"><div class="jsmFlare"></div><div class="jsmSparks">${sparks}</div><strong>${symbol}</strong></div>`;
  }
  function stage(scene, choice) {
    let mark = '',
      name = scene.name,
      note = scene.place;
    if (choice) {
      const effect = choice[3];
      const word = scene.puzzle ? choice[0] : effect === 'pair' && turn === 0 ? '我们' : artWords[effect];
      mark = flourish(effect, word);
      name =
        choice[5] ||
        {
          ink: '落笔成章',
          hide: '隐去身形',
          star: '星河一转',
          soft: '春风入帘',
          cup: '杯中有戏',
          pair: '心意相通'
        }[effect] ||
        '尘埃落定';
      note = choice[5] ? '此行成就' : scene.place + ' · 后话';
    }
    return `<div class="jsmStage jsm-bg-${scene.art}${choice ? ' jsmAfter' : ''}"><div class="jsmStageText"><small>${note}</small><h2 tabindex="-1">${name}</h2></div>${mark}</div>`;
  }
  function question(scene) {
    return (
      stage(scene) +
      `<div class="jsmBody">${sceneLine(scene)}
      <div class="jsmChoices${scene.puzzle ? ' jsmChars' : ''}">${scene.choices.map(([label], i) => `<button data-sim-choice="${i}"><span>${'甲乙丙丁戊'[i]}</span>${label}${scene.puzzle ? '' : icon('arrow')}</button>`).join('')}</div>
      <p class="jsmHint">本局纯属戏作，不会发言或送礼</p></div>`
    );
  }
  function response(scene, choice) {
    let text = choice[1];
    if (turn === 4 && history[0] === 3 && history[4] === 2)
      text = '啸月台报了三声到，灵兽堂又补了姓名。如今风吹狗牌响，满山都知道你在。';
    if (turn === 6 && history[2] === 0 && history[6] === 2)
      text = '隐身时自己报到，告辞时自己挽留。你一个人坐在席上，硬是凑齐了主客双方。';
    const before = turn === 1 && history[turn] === 1 ? '308' : turn === 6 && history[turn] === 2 ? '491' : null;
    const after = choice[4] === '111946' ? '111947' : null;
    return (
      stage(scene, choice) +
      `<div class="jsmBody">
      <p class="jsmChosen"><span>${scene.puzzle ? '你填' : '你选'}</span>${choice[0]}</p>
      <div class="jsmVerdict"><h3>观微批曰</h3><p>${text}</p></div>
      ${before ? original(before) : ''}${original(choice[4])}${after ? original(after) : ''}
    </div>`
    );
  }
  function finale() {
    const stats = scores(),
      [title, comment] = verdict(stats),
      medals = earned();
    return `<div class="jsmStage jsm-bg-sky jsmFinal">
       <div class="jsmStageText"><small>${cn[chapters.length - 1]}折修行 · 获封</small><h2 tabindex="-1">${title}</h2></div>
       <div class="jsmGrade"><strong>${stats[5]}</strong><span>杰化程度</span></div>
     </div><div class="jsmBody"><p class="jsmIntro">${comment}</p>
       <div class="jsmStats">${traits.map((trait, i) => `<div><div>${trait}<b>${stats[i]}</b></div><span><i style="--result:${stats[i]}%"></i></span></div>`).join('')}</div>
       <h3>此行成就 <small>· 本机最高杰化 ${record.best}</small></h3>
       <div class="jsmMedals">${medals.map((m) => `<span>${m}</span>`).join('') || '这回没拿到成就，下次试试别的选项。'}</div>
       <details><summary>成就簿　${record.medals.length} / ${badges.length}</summary>
         ${chapters
           .map(
             (scene, i) =>
               `<div class="jsmLedger"><strong>${scene.name}</strong><div>${scene.choices
                 .filter((c) => c[5])
                 .map((c) => `<span>${record.medals.includes(c[5]) ? '◆ ' + c[5] : '◇ 待寻'}</span>`)
                 .join('')}</div></div>`
           )
           .join('')}
         <p class="jsmHint">${saved ? '成就与最高分记在本机，重开仍在。' : '未能保存成就与最高分。'}</p>
       </details>
       <details><summary>回顾这${cn[chapters.length - 1]}折</summary>
         ${entries()
           .map(
             (choice, i) =>
               `<div class="jsmReview"><h3>${chapters[i].name} · ${choice[0]}</h3>${original(choice[4])}</div>`
           )
           .join('')}
         <p class="jsmHint">每一折都给六项表现打分，每项最多四分。最后换算成百分制。「杰化程度」越高，说明你越像杰哥。</p>
       </details>
       <div class="jsmSaveMsg" role="status"></div>
     </div>`;
  }
  function draw() {
    const done = turn === chapters.length,
      scene = chapters[turn],
      choice = done ? null : scene.choices[history[turn]];
    const panel = done ? finale() : choice ? response(scene, choice) : question(scene);
    const restart = !done && history.length
      ? `<details class="jsmRestart"><summary>重新开始<span>${progressSaved ? '进度已存于本机' : '进度仅在本页保留'}</span></summary>
          <button data-sim-retry>清空本局，从第一折重来 ${icon('arrow')}</button></details>`
      : '';
    const foot = done
      ? `<button data-sim-retry>再玩一局</button><button class="jsmAction" data-sim-save>下载战绩海报</button>`
      : choice
        ? `<span>杰化程度 <b>${scores()[5]}</b></span><button class="jsmAction" data-sim-next>${turn === chapters.length - 1 ? '揭晓称号' : '下一折'} ${icon('arrow')}</button>`
        : '';
    dlg.innerHTML = `<div class="jsmTop"><strong>${icon('cast')}杰学模拟器</strong><span>${done ? '修行结算' : `第${cn[turn]}折 / 共${cn[chapters.length - 1]}折`}</span><button data-sim-close aria-label="关闭杰学模拟器">${icon('cross')}</button></div>
      <div class="jsmTrack" aria-hidden="true"><i style="width:${(100 * history.length) / chapters.length}%"></i></div>
      <div class="jsmPage">${panel}${restart}</div>
      ${foot ? `<div class="jsmFoot">${foot}</div>` : ''}`;
    dlg.querySelector('h2').focus({ preventScroll: true });
  }
  dlg.addEventListener('click', (e) => {
    e.stopPropagation();
    const button = e.target.closest('button');
    if (!button) return;
    const d = button.dataset;
    if ('simClose' in d) return dlg.close();
    if ('simSave' in d) return exportPoster(button);
    if (progress.sync(restore)) {
      readAwards();
      draw();
      const notice = document.createElement('p');
      notice.className = 'jsmHint';
      notice.setAttribute('role', 'status');
      notice.textContent = '另一页已更新本局，请从新进度继续。';
      dlg.querySelector('.jsmPage').prepend(notice);
      return;
    }
    if ('simRetry' in d) {
      turn = history.length = 0;
    } else if ('simChoice' in d && turn === history.length) {
      history.push(Number(d.simChoice));
    } else if ('simNext' in d && turn < history.length) {
      turn++;
      if (turn === chapters.length) graduate();
    } else return;
    saveProgress();
    draw();
  });
  dlg.addEventListener('keydown', (e) => {
    e.stopPropagation();
  });
  dlg.addEventListener('close', () => {
    document.dispatchEvent(new CustomEvent('jm:end', { detail: 'sim' }));
  });
  window.JMSim = {
    open() {
      if (dlg.open) return;
      progress.sync(restore);
      readAwards();
      draw();
      dlg.showModal();
      dlg.querySelector('h2').focus({ preventScroll: true });
    }
  };

  // 全部用本地路径、文字与形状作画，离线打开时也能导出无跨域污染的 PNG。
  function paintPoster() {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1520;
    const c = canvas.getContext('2d');
    const gold = '#f0c480',
      cream = '#fff2d0',
      green = '#97d9c6';
    const fonts = getComputedStyle(document.documentElement);
    const song = fonts.getPropertyValue('--serif').trim();
    const kai = fonts.getPropertyValue('--kai').trim();
    const stats = scores(),
      [title, comment] = verdict(stats);
    const labels = earned();
    function write(value, x, y, size, ink = cream, align = 'left', family = song, width = 870) {
      c.fillStyle = ink;
      c.textAlign = align;
      c.font = `600 ${size}px ${family}`;
      c.fillText(value, x, y, width);
    }
    function rect(x, y, w, h, ink) {
      c.fillStyle = ink;
      c.fillRect(x, y, w, h);
    }
    function ring(x, y, r, ink) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fillStyle = ink;
      c.fill();
    }
    function stroke(points, ink, line = 1) {
      c.strokeStyle = ink;
      c.lineWidth = line;
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    }
    const sky = c.createLinearGradient(0, 0, 0, 610);
    sky.addColorStop(0, '#081b23');
    sky.addColorStop(0.46, '#234748');
    sky.addColorStop(0.74, '#be9463');
    sky.addColorStop(1, '#091f22');
    rect(0, 0, 1080, 1520, sky);
    for (let i = 0; i < 145; i++) ring((i * 761) % 1080, (i * 317) % 393, 1 + (i % 3) * 0.4, '#fff5ba65');
    const halo = c.createRadialGradient(816, 260, 60, 816, 260, 385);
    halo.addColorStop(0, '#ebad60b3');
    halo.addColorStop(1, '#f2bc6700');
    rect(0, 0, 1080, 670, halo);
    ring(816, 260, 161, '#f1be78');
    ring(816, 260, 155, '#ffe4a6');
    for (let i = 0; i < 12; i++) {
      const x = 663 + ((i * 39) % 216),
        y = 184 + i * 17;
      rect(x, y, 124 + (i % 3) * 49, 3, '#f0b97558');
    }
    for (let j = 0; j < 5; j++) {
      const x = 852 - j * 46,
        y = 204 + (j % 3) * 19 + j * 9;
      stroke(
        [
          [x - 21, y - 8],
          [x - 6, y - 4],
          [x, y + 1],
          [x + 6, y - 6],
          [x + 16, y - 9]
        ],
        '#402c20',
        3 - j * 0.26
      );
    }
    const ridges = [
      [281, 345, 290, 355, 337, 369, 334, 366, 307, 343, 287, 353, 306, 337, 247, 290, 240],
      [412, 379, 347, 395, 348, 424, 389, 410, 376, 419, 396, 372, 317, 347, 313, 289, 317],
      [389, 436, 414, 457, 408, 468, 450, 475, 429, 434, 477, 430, 396, 366, 407, 324, 355],
      [429, 488, 472, 499, 475, 512, 549, 510, 532, 501, 540, 493, 508, 470, 423, 461, 401]
    ];
    ridges.forEach((ridge, i) => {
      c.beginPath();
      c.moveTo(0, 640);
      for (let x = 0; x <= 1080; x += 2) {
        const t = (x * 16) / 1080,
          j = Math.floor(t);
        const y =
          ridge[j] +
          ((ridge[j + 1] ?? ridge[j]) - ridge[j]) * (t - j) +
          7 * Math.sin(0.09 * x + i) +
          4 * Math.cos(0.27 * x + 2 * i) +
          3 * Math.sin(9 * x);
        c.lineTo(x, y);
      }
      c.lineTo(1080, 640);
      c.closePath();
      const shade = c.createLinearGradient(0, 270 + 54 * i, 0, 533 + 25 * i);
      shade.addColorStop(0, ['#766249', '#344340', '#173436', '#091f22'][i]);
      shade.addColorStop(1, ['#f6d797', '#93a597', '#4d756c', '#091f22'][i]);
      c.fillStyle = shade;
      c.fill();
    });
    c.strokeStyle = '#d2ad69';
    c.lineWidth = 2;
    c.strokeRect(36, 36, 1008, 1448);
    c.lineWidth = 1;
    c.strokeRect(46, 46, 988, 1428);
    for (const x of [0, 1080])
      for (const y of [0, 1520]) {
        c.save();
        c.translate(x, y);
        c.scale(x ? -1 : 1, y ? -1 : 1);
        stroke(
          [
            [36, 111],
            [73, 111],
            [73, 73],
            [111, 73],
            [111, 36]
          ],
          gold,
          3
        );
        c.restore();
      }
    write('杰 门   /   问 心 录', 111, 139, 34, gold);
    write(title, 97, 273, 105, cream, 'left', kai, 530);
    write(comment, 540, 584, 36, cream, 'center', kai, 885);
    const right = 946;
    stats.forEach((score, i) => {
      const x = i % 2 ? 578 : 134,
        y = 700 + 108 * Math.floor(i / 2);
      const shade = i === 5 ? gold : green;
      write(traits[i], x, y, 33, i === 5 ? gold : cream);
      write(String(score), x + 366, y, 45, shade, 'right');
      rect(x, y + 20, 366, 7, '#9abaab35');
      rect(x, y + 20, 3.66 * score, 7, shade);
    });
    stroke(
      [
        [134, 993],
        [right, 993]
      ],
      '#bca36aa0'
    );
    const best = entries().reduce((a, b) => (Number(b[2][5]) >= Number(a[2][5]) ? b : a));
    const ref = getRef('0-' + best[4]);
    write('祖 师 原 话', 540, 1061, 29, gold, 'center');
    write('「' + ref.m + '」', 540, 1134, 40, cream, 'center', kai, 900);
    write(`${ref.r}   ·   ${ref.t}`, 540, 1196, 27, '#b4cdc5', 'center');
    const medals = labels.length ? labels : ['风过无痕'];
    for (let i = 0; i < medals.length; i += 4) {
      write(
        medals.slice(i, i + 4).join('　·　'),
        540,
        (labels.length > 4 ? 1279 : 1307) + i * 14,
        35,
        gold,
        'center',
        song,
        874
      );
    }
    rect(309, 1400, 74, 2, '#d2ad69');
    rect(696, 1400, 74, 2, '#d2ad69');
    write('杰学模拟器 · 戏作', 540, 1411, 28, '#c8b696', 'center');
    return { canvas, title };
  }
  async function exportPoster(button) {
    const msg = dlg.querySelector('.jsmSaveMsg');
    button.disabled = true;
    try {
      const { canvas, title } = paintPoster();
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('PNG export failed');
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.href = url;
      link.download = `杰学模拟器-${title}.png`;
      dlg.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      msg.textContent = '战绩海报已生成，可在浏览器下载中查看。';
    } catch {
      msg.textContent = '此浏览器无法导出图片，可截图保存战绩。';
    } finally {
      button.disabled = false;
      msg.scrollIntoView({ block: 'nearest' });
    }
  }
})();
